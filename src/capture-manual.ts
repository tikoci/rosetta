#!/usr/bin/env bun

/**
 * capture-manual.ts — save manual.mikrotik.com as served, for the `manual-raw` branch (#283).
 *
 * MikroTik edits the manual almost daily and an old page can't be fetched again. The saved
 * copies let us run two extractors on one input (a difference is ours) or one extractor on two
 * inputs (a difference is MikroTik's).
 *
 * The output uses the extractors' own cache layouts, so `--from-cache --cache-dir=…` reads it:
 *   pages/                    extract-docusaurus.ts (`/docs` Markdown + llms.txt)
 *   cli-reference/<version>/  extract-cliref.ts (one tree per served manual version)
 *   html/docs/                the same /docs pages rendered, `<article>` only
 *
 * It reuses the extractors' discovery but never parses a page, so a format change that breaks
 * an extractor is still captured. Everything is fetched before anything is written: one failed
 * page fails the run and leaves the output as it was.
 *
 * Usage:
 *   bun run src/capture-manual.ts --out=DIR   # DIR: a checkout of the manual-raw branch
 */

import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { deriveRosettaId, parseSitemapLocs } from "./rosetta-id.ts";

const BASE = "https://manual.mikrotik.com";
const OUTPUT_DIRS = ["pages", "html", "cli-reference"];
const CONCURRENCY = 4;
const ATTEMPTS = 3;

/** Body of `url`, or null on a 404. Retries network errors, 429 and 5xx; throws on anything else. */
export async function get(url: string, retryDelayMs = 2_000): Promise<string | null> {
  for (let attempt = 1; ; attempt++) {
    let failure: string;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (res.ok) return await res.text();
      if (res.status === 404) return null;
      failure = `HTTP ${res.status}`;
      if (res.status !== 429 && res.status < 500) attempt = ATTEMPTS;
    } catch (e) {
      failure = String(e);
    }
    if (attempt >= ATTEMPTS) throw new Error(`${failure} fetching ${url}`);
    await Bun.sleep(retryDelayMs * attempt);
  }
}

/** First body served among `urls`; throws when all of them 404. */
async function getFirst(urls: string[]): Promise<string> {
  for (const url of urls) {
    const body = await get(url);
    if (body !== null) return body;
  }
  throw new Error(`HTTP 404 fetching ${urls.join(" and ")}`);
}

async function getMarkdown(urls: string[]): Promise<string> {
  const md = await getFirst(urls);
  if (/^\s*<!doctype html/i.test(md)) throw new Error(`${urls[0]} served an HTML page, not Markdown`);
  return md;
}

/**
 * The page's `<article>`, from the first opening tag to the last closing one: section index
 * pages nest an `<article>` per card. The wrapper around it changes on every site deploy.
 */
export function articleOf(html: string, url: string): string {
  const start = html.indexOf("<article");
  const end = html.lastIndexOf("</article>");
  if (start === -1 || end < start) throw new Error(`no <article> in ${url}`);
  return `${html.slice(start, end)}</article>\n`;
}

/** Fetch every file of one capture into memory, keyed by its path under the output directory. */
export async function fetchCapture(): Promise<Map<string, string>> {
  // Imported here because both extractors open the DB at import; main() points it at :memory:.
  const { isInScopeDocsUrl, markdownUrlsFor } = await import("./extract-docusaurus.ts");
  const { cacheName, cliRefSlug, parseLlmsToc, resolveTreesLive } = await import("./extract-cliref.ts");

  const files = new Map<string, string>();
  const jobs: Array<() => Promise<void>> = [];

  const llmsTxt = await getFirst([`${BASE}/llms.txt`]);
  const sitemapXml = await getFirst([`${BASE}/sitemap.xml`]);
  const sitemapUrls = parseSitemapLocs(sitemapXml);
  files.set("pages/_llms.txt", llmsTxt);

  // Sitemap ∪ llms.txt, so a page missing from one list is still captured. The sitemap's
  // spelling wins: it keeps the trailing slash markdownUrlsFor() needs.
  const llmsUrls = [...llmsTxt.matchAll(/\]\((https:\/\/[^)]+)\.md\)/g)].map((m) => m[1]);
  const docs = new Map<string, string>();
  for (const url of [...sitemapUrls, ...llmsUrls].filter(isInScopeDocsUrl)) {
    const id = deriveRosettaId(url);
    if (!docs.has(id)) docs.set(id, url);
  }
  if (docs.size === 0) throw new Error("no /docs pages found in sitemap.xml or llms.txt");
  for (const [id, url] of docs) {
    jobs.push(async () => {
      files.set(`pages/${id}.md`, await getMarkdown(markdownUrlsFor(url)));
    });
    jobs.push(async () => {
      files.set(`html/${id}.html`, articleOf(await getFirst([url]), url));
    });
  }

  const { trees, compareText } = await resolveTreesLive(new Map());
  if (compareText !== null) files.set("cli-reference/_cli-compare.json", compareText);
  for (const tree of trees) {
    const dir = `cli-reference/${tree.label}`;
    const { llmsTxt: treeLlmsTxt, archiveDir: _archive, ...meta } = tree;
    files.set(`${dir}/_tree.json`, `${JSON.stringify(meta, null, 2)}\n`);
    files.set(`${dir}/_llms.txt`, treeLlmsTxt);

    const cliPrefix = `${tree.docsPrefix}cli-reference/`;
    const { names, nonCliPages } = parseLlmsToc(treeLlmsTxt, cliPrefix);
    const slugs = new Set([...names.keys(), ...nonCliPages]);
    if (tree.isDefault) {
      files.set(`${dir}/_sitemap.txt`, sitemapXml);
      for (const url of sitemapUrls) {
        const slug = cliRefSlug(url);
        if (slug !== null) slugs.add(slug);
      }
    }
    if (slugs.size === 0) throw new Error(`no CLI Reference pages found for ${tree.label}`);
    jobs.push(async () => {
      files.set(`${dir}/_landing.md`, await getMarkdown([`${BASE}${tree.docsPrefix}cli-reference.md`]));
    });
    for (const slug of slugs) {
      jobs.push(async () => {
        files.set(`${dir}/${cacheName(slug)}`, await getMarkdown([`${BASE}${cliPrefix}${slug}.md`]));
      });
    }
    console.log(`CLI Reference ${tree.label}: ${slugs.size} pages`);
  }
  console.log(`/docs: ${docs.size} pages`);

  let next = 0;
  const worker = async () => {
    while (next < jobs.length) await jobs[next++]();
  };
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  // A deploy in the middle would mix two versions of the manual in one capture.
  if ((await getFirst([`${BASE}/llms.txt`])) !== llmsTxt) {
    throw new Error("llms.txt changed during the capture; run it again");
  }
  return files;
}

/** Replace the output directories with `files`. Paths come from fetched URLs, so each is checked. */
export function writeCapture(out: string, files: ReadonlyMap<string, string>): void {
  const root = resolve(out);
  // The output directories are deleted first. The extractors' own caches use the same names, so
  // only touch a git checkout, where the previous capture is in history.
  if (!existsSync(join(root, ".git"))) throw new Error(`${root} is not a git checkout; expected the manual-raw branch`);
  const targets = [...files].map(([path, body]) => {
    const target = resolve(root, path);
    if (!OUTPUT_DIRS.some((d) => target.startsWith(join(root, d) + sep))) {
      throw new Error(`${JSON.stringify(path)} resolves outside the output directories`);
    }
    return { target, body };
  });
  for (const d of OUTPUT_DIRS) rmSync(join(root, d), { recursive: true, force: true });
  for (const { target, body } of targets) {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, body);
  }
}

if (import.meta.main) {
  process.env.DB_PATH = ":memory:";
  const out = process.argv.find((a) => a.startsWith("--out="))?.slice("--out=".length);
  if (!out) {
    console.error("Usage: bun run src/capture-manual.ts --out=DIR   (DIR: a checkout of the manual-raw branch)");
    process.exit(1);
  }
  const files = await fetchCapture();
  writeCapture(out, files);
  console.log(`Wrote ${files.size} files to ${out}`);
}

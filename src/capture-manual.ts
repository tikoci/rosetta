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
import { parseManualVersion } from "./manual-version.ts";
import { deriveRosettaId, parseSitemapLocs } from "./rosetta-id.ts";

const BASE = "https://manual.mikrotik.com";
const BRANCH = "manual-raw";
const OUTPUT_DIRS = ["pages", "html", "cli-reference"];
const CONCURRENCY = 4;
const ATTEMPTS = 3;

/** Body of `url`, or null on a 404. Retries network errors, 429 and 5xx; throws on anything else. */
export async function get(url: string, retryDelayMs = 2_000): Promise<string | null> {
  for (let attempt = 1; ; attempt++) {
    let failure: string;
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (res.redirected && !res.url.startsWith(`${BASE}/`)) throw new Error(`redirected to ${res.url}`);
      if (res.status === 200) return await res.text();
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

function checkMarkdown(md: string, url: string): string {
  if (/^\s*(?:$|<!doctype|<html)/i.test(md)) throw new Error(`${url} served an empty or HTML page, not Markdown`);
  return md;
}

async function getMarkdown(urls: string[]): Promise<string> {
  return checkMarkdown(await getFirst(urls), urls[0]);
}

/**
 * The page's first `<article>`, up to its matching close: section index pages nest an
 * `<article>` per card. The wrapper around it changes on every site deploy.
 */
export function articleOf(html: string, url: string): string {
  let depth = 0;
  let start = 0;
  for (const m of html.matchAll(/<article\b|<\/article>/g)) {
    if (m[0] === "</article>") depth--;
    else if (depth++ === 0) start = m.index;
    if (depth === 0) return `${html.slice(start, m.index)}</article>\n`;
    if (depth < 0) break;
  }
  throw new Error(`no complete <article> in ${url}`);
}

/** Fetch every file of one capture into memory, keyed by its path under the output directory. */
export async function fetchCapture(): Promise<Map<string, string>> {
  // Imported here because both extractors open the DB at import; main() points it at :memory:.
  const { isInScopeDocsUrl, markdownUrlsFor } = await import("./extract-docusaurus.ts");
  const { cacheName, cliRefSlug, parseLlmsToc, reconcileTrailingDirs, resolveTreesLive } = await import("./extract-cliref.ts");

  const files = new Map<string, string>();
  const jobs: Array<() => Promise<void>> = [];

  const llmsTxt = await getFirst([`${BASE}/llms.txt`]);
  const sitemapXml = await getFirst([`${BASE}/sitemap.xml`]);
  const sitemapUrls = parseSitemapLocs(sitemapXml);
  if (sitemapUrls.length === 0) throw new Error("sitemap.xml lists no pages");
  files.set("pages/_llms.txt", llmsTxt);

  // Sitemap ∪ llms.txt, so a page missing from one list is still captured. The sitemap's
  // spelling wins: it keeps the trailing slash markdownUrlsFor() needs.
  const llmsUrls = [...llmsTxt.matchAll(/\]\((https:\/\/[^)]+)\.mdx?\)/g)].map((m) => m[1]);
  const docs = new Map<string, string>();
  for (const url of [...sitemapUrls, ...llmsUrls]) {
    // isInScopeDocsUrl() looks only at the path; never fetch another host a list happens to link.
    if (!url.startsWith(`${BASE}/`) || !isInScopeDocsUrl(url)) continue;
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

  const { trees, compare, compareText } = await resolveTreesLive(new Map());
  // It is the only list of older versions. The extractor can do without it because a release
  // archive also names them; here a 404 would drop those trees.
  if (compare === null || compareText === null) throw new Error("cli-compare.json is missing, so the served versions are unknown");
  // resolveTreesLive() read llms.txt again; a deploy in between can give it another default version.
  const version = parseManualVersion(llmsTxt);
  if (!trees.some((t) => t.isDefault && t.label === version)) throw new Error(`${BASE}/llms.txt changed during the capture; run it again`);
  files.set("cli-reference/_cli-compare.json", compareText);
  // Every list the inventory came from, re-read at the end.
  const lists = [
    [`${BASE}/llms.txt`, llmsTxt],
    [`${BASE}/sitemap.xml`, sitemapXml],
    [`${BASE}/cli-compare.json`, compareText],
  ];
  // 404s the capture accepts, also re-read at the end: one that has cleared was an outage or a
  // deploy, not a removed page. A version whose own index 404s is skipped, or read from /docs/.
  const absent = [...new Set([...trees.map((t) => t.label), ...compare.versions])]
    .filter((label) => !trees.some((t) => t.docsPrefix === `/docs/${label}/`))
    .map((label) => `${BASE}/docs/${label}/llms.txt`);
  for (const tree of trees) {
    const dir = `cli-reference/${tree.label}`;
    const { llmsTxt: treeLlmsTxt, archiveDir: _archive, ...meta } = tree;
    files.set(`${dir}/_tree.json`, `${JSON.stringify(meta, null, 2)}\n`);
    files.set(`${dir}/_llms.txt`, treeLlmsTxt);
    lists.push([tree.docsPrefix === "/docs/" ? `${BASE}/llms.txt` : `${BASE}${tree.docsPrefix}llms.txt`, treeLlmsTxt]);

    const cliPrefix = `${tree.docsPrefix}cli-reference/`;
    const { names, nonCliPages } = parseLlmsToc(treeLlmsTxt, cliPrefix);
    const slugs = new Set(names.keys());
    if (tree.isDefault) {
      files.set(`${dir}/_sitemap.txt`, sitemapXml);
      for (const url of sitemapUrls) {
        const slug = cliRefSlug(url);
        if (slug === null || slugs.has(slug)) continue;
        slugs.add(slug);
        console.log(`::warning::${tree.label}: ${slug} is in the sitemap but not llms.txt; extract-cliref will refuse this capture`);
      }
    }
    if (slugs.size === 0) throw new Error(`no CLI Reference pages found for ${tree.label}`);
    if (tree.isDefault) {
      try {
        reconcileTrailingDirs(sitemapUrls, slugs);
      } catch (e) {
        // extract-cliref refuses this inventory. Save what the site does list; don't lose the day.
        console.log(`::warning::${tree.label}: ${(e as Error).message}`);
      }
    }
    // Pages that document no CLI path. The extractor does without them, so a dead link is fine.
    for (const slug of nonCliPages) {
      jobs.push(async () => {
        const url = `${BASE}${cliPrefix}${slug}.md`;
        const md = await get(url);
        if (md === null) {
          absent.push(url);
          console.log(`::warning::${tree.label}: ${slug} is listed but returned 404`);
        } else files.set(`${dir}/${cacheName(slug)}`, checkMarkdown(md, url));
      });
    }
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

  // A changed list means a deploy landed mid-capture, and the pages may mix two versions of the
  // manual. An edit that changes no list isn't caught.
  for (const [url, before] of lists) {
    if ((await getFirst([url])) !== before) throw new Error(`${url} changed during the capture; run it again`);
  }
  for (const url of absent) {
    if ((await get(url)) !== null) throw new Error(`${url} returned 404, then a page; run the capture again`);
  }
  return files;
}

/**
 * A capture replaces whole directories, and the extractors' own caches use the same names. So
 * only accept a clean checkout of the capture branch, where everything replaced is in history.
 */
export function assertCaptureCheckout(out: string): void {
  const git = (...args: string[]) => {
    const result = Bun.spawnSync(["git", "-C", out, ...args]);
    return result.exitCode === 0 ? result.stdout.toString().trim() : null;
  };
  if (!existsSync(join(out, ".git")) || git("symbolic-ref", "--short", "HEAD") !== BRANCH) {
    throw new Error(`${resolve(out)} is not a checkout of the ${BRANCH} branch`);
  }
  if (git("status", "--porcelain", "--untracked-files=all", "--ignored") !== "") throw new Error(`${resolve(out)} has uncommitted changes`);
}

/** Replace the output directories with `files`. Paths come from fetched URLs, so each is checked. */
export function writeCapture(out: string, files: ReadonlyMap<string, string>): void {
  assertCaptureCheckout(out);
  const root = resolve(out);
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
  assertCaptureCheckout(out);
  const files = await fetchCapture();
  writeCapture(out, files);
  console.log(`Wrote ${files.size} files to ${out}`);
}

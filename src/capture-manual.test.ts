// Before anything loads an extractor: both open db.ts at import.
process.env.DB_PATH = ":memory:";

import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { articleOf, fetchCapture, get, writeCapture } from "./capture-manual.ts";

const BASE = "https://manual.mikrotik.com";
const fixture = (path: string) => readFileSync(join(import.meta.dirname, "..", "fixtures", path), "utf-8");

const llms = (version: string, pages: string[]) =>
  `# MikroTik RouterOS Manual\n\nIndex of the RouterOS ${version} manual, in documentation menu order.\n\n${pages
    .map((p) => `- [${p}](${BASE}${p}.md)`)
    .join("\n")}\n`;

/** A small site: a default 7.26 tree, a versioned 7.24 tree, and two /docs pages. */
function site(): Record<string, string | null> {
  const address = fixture("cli-reference/sample.md");
  const page = (body: string) => `<!doctype html><html><nav>build-1234</nav><article>${body}</article><footer></footer></html>`;
  return {
    [`${BASE}/llms.txt`]: llms("7.26", ["/docs/routing/dhcp", "/docs/only-in-llms", "/docs/cli-reference/ip/address", "/hardware/hap"]),
    [`${BASE}/sitemap.xml`]: `<urlset>${["/docs/routing/dhcp/", "/docs/cli-reference/ip/address/", "/docs/tags/", "/hardware/hap/"]
      .map((p) => `<url><loc>${BASE}${p}</loc></url>`)
      .join("")}</urlset>`,
    [`${BASE}/docs/routing/dhcp.md`]: "# DHCP\n\nLeases.\n",
    [`${BASE}/docs/routing/dhcp/`]: page("<h1>DHCP</h1>"),
    [`${BASE}/docs/only-in-llms.md`]: "# Only in llms.txt\n\nText.\n",
    [`${BASE}/docs/only-in-llms`]: page("<h1>Only</h1>"),
    [`${BASE}/cli-compare.json`]: JSON.stringify({ versions: ["7.24", "7.26"], pairs: {} }),
    [`${BASE}/docs/7.26/llms.txt`]: null,
    [`${BASE}/docs/cli-reference.md`]: fixture("cli-reference/landing-7.26.md"),
    [`${BASE}/docs/cli-reference/ip/address.md`]: address,
    [`${BASE}/docs/7.24/llms.txt`]: llms("7.24", ["/docs/7.24/cli-reference/ip/address"]),
    [`${BASE}/docs/7.24/cli-reference.md`]: fixture("cli-reference/landing-7.24.md"),
    [`${BASE}/docs/7.24/cli-reference/ip/address.md`]: address,
  };
}

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

function serve(respond: (url: string) => Response): void {
  globalThis.fetch = (async (input: string | URL | Request) => respond(String(input))) as unknown as typeof fetch;
}

function serveSite(routes: Record<string, string | null>): void {
  serve((url) => {
    if (!(url in routes)) throw new Error(`no route for ${url}`);
    const body = routes[url];
    return body === null ? new Response("not found", { status: 404 }) : new Response(body);
  });
}

function checkout(): string {
  const dir = mkdtempSync(join(tmpdir(), "rosetta-capture-"));
  mkdirSync(join(dir, ".git"));
  return dir;
}

describe("capture-manual", () => {
  test("captures every page of every tree, from both the sitemap and llms.txt", async () => {
    serveSite(site());
    const files = await fetchCapture();
    expect([...files.keys()].sort()).toEqual([
      "cli-reference/7.24/_landing.md",
      "cli-reference/7.24/_llms.txt",
      "cli-reference/7.24/_tree.json",
      "cli-reference/7.24/ip__address.md",
      "cli-reference/7.26/_landing.md",
      "cli-reference/7.26/_llms.txt",
      "cli-reference/7.26/_sitemap.txt",
      "cli-reference/7.26/_tree.json",
      "cli-reference/7.26/ip__address.md",
      "cli-reference/_cli-compare.json",
      "html/docs/only-in-llms.html",
      "html/docs/routing/dhcp.html",
      "pages/_llms.txt",
      "pages/docs/only-in-llms.md",
      "pages/docs/routing/dhcp.md",
    ]);
    expect(files.get("html/docs/routing/dhcp.html")).toBe("<article><h1>DHCP</h1></article>\n");
  });

  test("both extractors read the capture with --from-cache", async () => {
    serveSite(site());
    const dir = checkout();
    writeCapture(dir, await fetchCapture());
    const run = (script: string, cache: string, ...flags: string[]) => {
      const result = Bun.spawnSync(
        [process.execPath, "run", join(import.meta.dirname, script), "--from-cache", `--cache-dir=${join(dir, cache)}`, ...flags],
        { env: { DB_PATH: join(dir, `${cache}.db`) }, stdout: "pipe", stderr: "pipe" },
      );
      const output = `${result.stdout}${result.stderr}`;
      expect(result.exitCode, output).toBe(0);
      return output;
    };
    expect(run("extract-docusaurus.ts", "pages")).toMatch(/Pages:\s+2\n/);
    expect(run("extract-cliref.ts", "cli-reference", "--check-counts", `--reconcile-report=${join(dir, "r.tsv")}`)).toContain("Stored 2 tree(s)");
  });

  test.each([
    ["a missing page", `${BASE}/docs/routing/dhcp.md`, null, "HTTP 404"],
    ["a CLI Reference page missing from an older tree", `${BASE}/docs/7.24/cli-reference/ip/address.md`, null, "HTTP 404"],
    ["HTML served in place of Markdown", `${BASE}/docs/routing/dhcp.md`, "<!DOCTYPE html><html></html>", "not Markdown"],
    ["a page with no article", `${BASE}/docs/routing/dhcp/`, "<html><main></main></html>", "no <article>"],
  ])("%s fails the capture", async (_name, url, body, message) => {
    // markdownUrlsFor() falls back to <slug>/index.md after a 404.
    serveSite({ ...site(), [`${BASE}/docs/routing/dhcp/index.md`]: null, [url]: body });
    await expect(fetchCapture()).rejects.toThrow(message);
  });

  test("a deploy during the capture fails it", async () => {
    const routes = site();
    let served = 0;
    serve((url) => {
      if (url === `${BASE}/llms.txt` && ++served > 2) return new Response(llms("7.26", ["/docs/new-page"]));
      const body = routes[url];
      return typeof body === "string" ? new Response(body) : new Response("not found", { status: 404 });
    });
    await expect(fetchCapture()).rejects.toThrow("changed during the capture");
  });

  test("get retries 5xx, then gives up", async () => {
    let calls = 0;
    serve(() => (++calls < 3 ? new Response("busy", { status: 503 }) : new Response("ok")));
    expect(await get(BASE, 0)).toBe("ok");
    calls = -10;
    await expect(get(BASE, 0)).rejects.toThrow("HTTP 503");
    expect(calls).toBe(-7);
  });

  test("articleOf keeps nested card articles", () => {
    const html = "<main><article><h1>Index</h1><article>card</article><article>card</article></article></main>";
    expect(articleOf(html, BASE)).toBe("<article><h1>Index</h1><article>card</article><article>card</article></article>\n");
  });

  test("writeCapture replaces the last capture, and only inside a git checkout", () => {
    const dir = checkout();
    writeFileSync(join(dir, "README.md"), "kept");
    writeCapture(dir, new Map([["pages/docs/old.md", "old"]]));
    writeCapture(dir, new Map([["pages/docs/new.md", "new"]]));
    expect(existsSync(join(dir, "pages/docs/old.md"))).toBe(false);
    expect(readFileSync(join(dir, "pages/docs/new.md"), "utf-8")).toBe("new");
    expect(readFileSync(join(dir, "README.md"), "utf-8")).toBe("kept");

    expect(() => writeCapture(dir, new Map([["pages/../../escape.md", "x"]]))).toThrow("outside the output directories");
    expect(readFileSync(join(dir, "pages/docs/new.md"), "utf-8")).toBe("new");

    const cache = mkdtempSync(join(tmpdir(), "rosetta-cache-"));
    expect(() => writeCapture(cache, new Map([["pages/docs/new.md", "new"]]))).toThrow("not a git checkout");
  });
});

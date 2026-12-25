// Before anything loads an extractor: both open db.ts at import.
process.env.DB_PATH = ":memory:";

import { afterEach, describe, expect, test } from "bun:test";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { articleOf, assertCaptureCheckout, fetchCapture, get, writeCapture } from "./capture-manual.ts";

const BASE = "https://manual.mikrotik.com";
const fixture = (path: string) => readFileSync(join(import.meta.dirname, "..", "fixtures", path), "utf-8");

const llms = (version: string, pages: string[]) =>
  `# MikroTik RouterOS Manual\n\nIndex of the RouterOS ${version} manual, in documentation menu order.\n\n${pages
    .map((p) => `- [${p}](${BASE}${p}.md)`)
    .join("\n")}\n`;

/** A small site: a default 7.26 tree, a versioned 7.24 tree, and three /docs pages, two of them in only one list. */
function site(): Record<string, string | null> {
  const address = fixture("cli-reference/sample.md");
  const page = (body: string) => `<!doctype html><html><nav>build-1234</nav><article>${body}</article><footer></footer></html>`;
  return {
    [`${BASE}/llms.txt`]: llms("7.26", ["/docs/routing/dhcp", "/docs/only-in-llms", "/docs/cli-reference/compare-versions", "/docs/cli-reference/ip/address", "/hardware/hap"]),
    [`${BASE}/sitemap.xml`]: `<urlset>${["/docs/routing/dhcp/", "/docs/only-in-sitemap/", "/docs/cli-reference/ip/address/", "/docs/tags/", "/hardware/hap/"]
      .map((p) => `<url><loc>${BASE}${p}</loc></url>`)
      .join("")}</urlset>`,
    [`${BASE}/docs/routing/dhcp.md`]: "# DHCP\n\nLeases.\n",
    [`${BASE}/docs/routing/dhcp/`]: page("<h1>DHCP</h1>"),
    [`${BASE}/docs/only-in-llms.md`]: "# Only in llms.txt\n\nText.\n",
    [`${BASE}/docs/only-in-llms`]: page("<h1>Only</h1>"),
    [`${BASE}/docs/only-in-sitemap.md`]: "# Only in the sitemap\n\nText.\n",
    [`${BASE}/docs/only-in-sitemap/`]: page("<h1>Only</h1>"),
    [`${BASE}/docs/cli-reference/compare-versions.md`]: "# /compare-versions\n\nProse.\n",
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
  git(dir, "init", "-q", "-b", "manual-raw");
  return dir;
}

function git(dir: string, ...args: string[]): void {
  const result = Bun.spawnSync(["git", "-C", dir, "-c", "user.name=t", "-c", "user.email=t@example.com", ...args], {
    env: { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null" },
  });
  expect(result.exitCode, result.stderr.toString()).toBe(0);
}

function commit(dir: string): void {
  git(dir, "add", "-A");
  git(dir, "commit", "-q", "-m", "capture");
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
      "cli-reference/7.26/compare-versions.md",
      "cli-reference/7.26/ip__address.md",
      "cli-reference/_cli-compare.json",
      "html/docs/only-in-llms.html",
      "html/docs/only-in-sitemap.html",
      "html/docs/routing/dhcp.html",
      "pages/_llms.txt",
      "pages/docs/only-in-llms.md",
      "pages/docs/only-in-sitemap.md",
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
    expect(run("extract-docusaurus.ts", "pages")).toMatch(/Pages:\s+3\n/);
    expect(run("extract-cliref.ts", "cli-reference", "--check-counts", `--reconcile-report=${join(dir, "r.tsv")}`)).toContain("Stored 2 tree(s)");
  });

  test.each([
    ["a missing page", `${BASE}/docs/routing/dhcp.md`, null, "HTTP 404"],
    ["a CLI Reference page missing from an older tree", `${BASE}/docs/7.24/cli-reference/ip/address.md`, null, "HTTP 404"],
    ["HTML served in place of Markdown", `${BASE}/docs/routing/dhcp.md`, "<!DOCTYPE html><html></html>", "not Markdown"],
    ["an HTML error page served in place of Markdown", `${BASE}/docs/routing/dhcp.md`, "<html><body>Unavailable</body></html>", "not Markdown"],
    ["an HTML error page for a page that documents no CLI path", `${BASE}/docs/cli-reference/compare-versions.md`, "<html></html>", "not Markdown"],
    ["an empty page", `${BASE}/docs/routing/dhcp.md`, "\n", "not Markdown"],
    ["a missing version list", `${BASE}/cli-compare.json`, null, "served versions are unknown"],
    ["a sitemap with no pages", `${BASE}/sitemap.xml`, "<urlset></urlset>", "lists no pages"],
    ["a page with no article", `${BASE}/docs/routing/dhcp/`, "<html><main></main></html>", "no complete <article>"],
  ])("%s fails the capture", async (_name, url, body, message) => {
    // markdownUrlsFor() falls back to <slug>/index.md after a 404.
    serveSite({ ...site(), [`${BASE}/docs/routing/dhcp/index.md`]: null, [url]: body });
    await expect(fetchCapture()).rejects.toThrow(message);
  });

  test("a page listed only as .mdx in llms.txt is not skipped", async () => {
    const routes = site();
    routes[`${BASE}/llms.txt`] = String(routes[`${BASE}/llms.txt`]).replace("only-in-llms.md)", "only-in-llms.mdx)");
    serveSite(routes);
    expect((await fetchCapture()).has("pages/docs/only-in-llms.md")).toBe(true);
  });

  test("links to other hosts are not fetched", async () => {
    const routes = site();
    routes[`${BASE}/llms.txt`] += "- [Elsewhere](https://example.com/docs/elsewhere.md)\n";
    routes[`${BASE}/sitemap.xml`] = String(routes[`${BASE}/sitemap.xml`]).replace("</urlset>", "<url><loc>https://example.com/docs/other/</loc></url></urlset>");
    serveSite(routes); // throws on a URL with no route
    expect([...(await fetchCapture()).keys()].filter((f) => /elsewhere|other/.test(f))).toEqual([]);
  });

  test("lists the extractor would refuse are still captured", async () => {
    const routes = site();
    routes[`${BASE}/docs/cli-reference/compare-versions.md`] = null;
    // A menu category with no page of its own (#137).
    routes[`${BASE}/sitemap.xml`] = String(routes[`${BASE}/sitemap.xml`]).replace("</urlset>", `<url><loc>${BASE}/docs/cli-reference/ip/</loc></url></urlset>`);
    serveSite(routes);
    const files = await fetchCapture();
    expect(files.has("cli-reference/7.26/ip__address.md")).toBe(true);
    expect(files.has("cli-reference/7.26/compare-versions.md")).toBe(false);
  });

  // The root llms.txt is read once here and once by resolveTreesLive before any page.
  test.each([
    ["llms.txt", 2],
    ["sitemap.xml", 1],
    ["cli-compare.json", 1],
    ["docs/7.24/llms.txt", 1],
  ])("%s changing during the capture fails it", async (list, readsBefore) => {
    const routes = site();
    let served = 0;
    serve((url) => {
      if (url === `${BASE}/${list}` && ++served > readsBefore) return new Response("changed");
      const body = routes[url];
      return typeof body === "string" ? new Response(body) : new Response("not found", { status: 404 });
    });
    await expect(fetchCapture()).rejects.toThrow("changed during the capture");
  });

  test("a default version that changes and changes back fails the capture", async () => {
    const routes = site();
    routes[`${BASE}/docs/7.26/llms.txt`] = llms("7.26", ["/docs/7.26/cli-reference/ip/address"]);
    let served = 0;
    serve((url) => {
      if (url === `${BASE}/llms.txt` && ++served === 2) return new Response(String(routes[url]).replace("7.26", "7.24"));
      const body = routes[url];
      return typeof body === "string" ? new Response(body) : new Response("not found", { status: 404 });
    });
    await expect(fetchCapture()).rejects.toThrow("changed during the capture");
  });

  // An accepted 404 that clears by the end would otherwise save a capture without that page or tree.
  test.each([
    ["an older version's index", "docs/7.24/llms.txt"],
    ["the default version's own index", "docs/7.26/llms.txt"],
    ["a page that documents no CLI path", "docs/cli-reference/compare-versions.md"],
  ])("a 404 that clears during the capture fails it: %s", async (_name, path) => {
    const routes = site();
    let served = 0;
    serve((url) => {
      if (url === `${BASE}/${path}`) return ++served === 1 ? new Response("not found", { status: 404 }) : new Response("back");
      const body = routes[url];
      return typeof body === "string" ? new Response(body) : new Response("not found", { status: 404 });
    });
    await expect(fetchCapture()).rejects.toThrow(`${BASE}/${path} returned 404, then a page`);
  });

  test("a listed version that stays 404 is left out", async () => {
    serveSite({ ...site(), [`${BASE}/docs/7.24/llms.txt`]: null });
    const files = await fetchCapture();
    expect([...files.keys()].some((f) => f.startsWith("cli-reference/7.24/"))).toBe(false);
    expect(files.get("cli-reference/_cli-compare.json")).toContain("7.24");
  });

  test("a redirect to another host is refused", async () => {
    serve(() => Object.defineProperties(new Response("# Elsewhere"), { redirected: { value: true }, url: { value: "https://example.com/" } }));
    await expect(get(BASE, 0)).rejects.toThrow("redirected to https://example.com/");
  });

  test("a partial response is refused", async () => {
    serve(() => new Response("# Half a pa", { status: 206 }));
    await expect(get(BASE, 0)).rejects.toThrow("HTTP 206");
  });

  test("get retries 5xx, then gives up", async () => {
    let calls = 0;
    serve(() => (++calls < 3 ? new Response("busy", { status: 503 }) : new Response("ok")));
    expect(await get(BASE, 0)).toBe("ok");
    calls = -10;
    await expect(get(BASE, 0)).rejects.toThrow("HTTP 503");
    expect(calls).toBe(-7);
  });

  test("articleOf keeps nested card articles and stops at the matching close", () => {
    const html = "<main><article><h1>Index</h1><article>card</article><article>card</article></article><article>related</article></main>";
    expect(articleOf(html, BASE)).toBe("<article><h1>Index</h1><article>card</article><article>card</article></article>\n");
  });

  test("writeCapture replaces the last capture", () => {
    const dir = checkout();
    writeFileSync(join(dir, "README.md"), "kept");
    commit(dir);
    writeCapture(dir, new Map([["pages/docs/old.md", "old"]]));
    commit(dir);
    writeCapture(dir, new Map([["pages/docs/new.md", "new"]]));
    expect(existsSync(join(dir, "pages/docs/old.md"))).toBe(false);
    expect(readFileSync(join(dir, "pages/docs/new.md"), "utf-8")).toBe("new");
    expect(readFileSync(join(dir, "README.md"), "utf-8")).toBe("kept");

    commit(dir);
    expect(() => writeCapture(dir, new Map([["pages/../../escape.md", "x"]]))).toThrow("outside the output directories");
    expect(readFileSync(join(dir, "pages/docs/new.md"), "utf-8")).toBe("new");
  });

  test("only a clean manual-raw checkout is accepted", () => {
    const plain = mkdtempSync(join(tmpdir(), "rosetta-cache-"));
    expect(() => assertCaptureCheckout(plain)).toThrow("not a checkout of the manual-raw branch");

    const dir = checkout();
    assertCaptureCheckout(dir);
    writeFileSync(join(dir, "untracked.txt"), "x");
    git(dir, "config", "status.showUntrackedFiles", "no");
    expect(() => writeCapture(dir, new Map([["pages/docs/new.md", "new"]]))).toThrow("uncommitted changes");
    expect(existsSync(join(dir, "untracked.txt"))).toBe(true);
    commit(dir);
    git(dir, "checkout", "-q", "-b", "other");
    expect(() => assertCaptureCheckout(dir)).toThrow("not a checkout of the manual-raw branch");
  });
});

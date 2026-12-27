#!/usr/bin/env bun

/**
 * compare-extraction.ts — tell our extraction mistakes from MikroTik's edits (#283, B-0028 step 2).
 *
 * Both questions are answered by holding one side still, on saved copies of the manual:
 *
 *   code     one saved capture, two extractors (the last release's and this checkout's).
 *            Any difference is ours. Fails unless fixtures/extraction-baseline.json records it.
 *   manual   one extractor (this checkout's), two captures. Any difference is MikroTik's.
 *            Reports; never fails on a difference.
 *
 * Values are compared, not row counts: a parser that blanked one menu's descriptions would
 * still store every row.
 *
 * Usage:
 *   bun run src/compare-extraction.ts code                       # gate, as CI runs it
 *   bun run src/compare-extraction.ts code --accept="why (#NNN)" # record today's differences
 *   bun run src/compare-extraction.ts code --require-release=v0.12.2  # the baseline must be this (or one of a,b)
 *   bun run src/compare-extraction.ts manual                     # last two captures
 *   bun run src/compare-extraction.ts manual --from=X --to=Y     # git ref or directory
 *       [--report=FILE.md] [--issue=FILE.md]   # FILE for --issue is written only when needed
 */

import { Database } from "bun:sqlite";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const BASELINE_FILE = join(ROOT, "fixtures", "extraction-baseline.json");
const SAMPLES = 5;

// ── What is compared ──

interface Dataset {
  name: string;
  from: string;
  order: string;
  /** Output column → SQL. Together these name a row; repeats are numbered in `order`. */
  key: Record<string, string>;
  value: Record<string, string>;
}

const PAGE = { page: "p.rosetta_id" };
const CLI_PAGE = { version: "cp.manual_version", slug: "cp.slug" };
const CLI_ENTRY = { ...CLI_PAGE, entry: "e.source_path" };
const CLI_ORDER = "cp.manual_version, cp.source_order";

/** Left out on purpose: rowids, fetch times, and `pages.html_file` (the cache path). */
export const DATASETS: Dataset[] = [
  {
    name: "pages",
    from: "pages p",
    order: "p.rosetta_id",
    key: PAGE,
    value: { slug: "p.slug", title: "p.title", path: "p.path", depth: "p.depth", url: "p.url", text: "p.text", code: "p.code", code_lang: "p.code_lang" },
  },
  {
    name: "sections",
    from: "sections s JOIN pages p ON p.id = s.page_id",
    order: "p.rosetta_id, s.sort_order",
    key: { ...PAGE, anchor: "s.anchor_id" },
    value: { heading: "s.heading", level: "s.level", text: "s.text", code: "s.code", sort_order: "s.sort_order" },
  },
  {
    name: "tables",
    from: "page_tables t JOIN pages p ON p.id = t.page_id LEFT JOIN sections s ON s.id = t.section_id",
    order: "p.rosetta_id, t.sort_order",
    key: { ...PAGE, table: "t.sort_order" },
    value: {
      section: "s.anchor_id",
      raw_markdown: "t.raw_markdown",
      column_count: "t.column_count",
      data_row_count: "t.data_row_count",
      is_ragged: "t.is_ragged",
      cells: `(SELECT json_group_array(json_array(x.row_order, x.column_order, x.value)) FROM
        (SELECT r.row_order, c.column_order, c.value FROM page_table_rows r JOIN page_table_cells c ON c.row_id = r.id
         WHERE r.table_id = t.id ORDER BY r.row_order, c.column_order) x)`,
    },
  },
  {
    name: "properties",
    from: `properties pr JOIN pages p ON p.id = pr.page_id LEFT JOIN sections s ON s.id = pr.section_id
      LEFT JOIN page_table_rows r ON r.id = pr.source_table_row_id LEFT JOIN page_tables t ON t.id = r.table_id`,
    order: "p.rosetta_id, pr.sort_order",
    key: { ...PAGE, anchor: "s.anchor_id", property: "pr.name" },
    value: {
      type: "pr.type",
      default_val: "pr.default_val",
      description: "pr.description",
      section: "pr.section",
      source_table: "t.sort_order",
      source_row: "r.row_order",
    },
  },
  {
    name: "callouts",
    from: "callouts c JOIN pages p ON p.id = c.page_id LEFT JOIN sections s ON s.id = c.section_id",
    order: "p.rosetta_id, c.sort_order",
    key: { ...PAGE, callout: "c.sort_order" },
    value: { type: "c.type", content: "c.content", anchor: "s.anchor_id" },
  },
  {
    name: "cliref_trees",
    from: "cliref_trees t",
    order: "t.manual_version",
    key: { version: "t.manual_version" },
    value: {
      base_url: "t.base_url",
      is_default: "t.is_default",
      retained: "t.retained",
      llms_sha256: "t.llms_sha256",
      landing_sha256: "t.landing_sha256",
      cli_compare_mismatches: "t.cli_compare_mismatches",
    },
  },
  {
    name: "cliref_standard",
    from: "cliref_standard st",
    order: "st.manual_version, st.source_order",
    key: { version: "st.manual_version", section: "st.section", name: "st.name" },
    value: { description: "st.description_markdown", source_order: "st.source_order", source_line: "st.source_line" },
  },
  {
    name: "cliref_pages",
    from: "cliref_pages cp",
    order: CLI_ORDER,
    key: CLI_PAGE,
    value: { url: "cp.url", toc_name: "cp.toc_name", toc_group: "cp.toc_group", source_title: "cp.source_title", source_sha256: "cp.source_sha256", source_order: "cp.source_order" },
  },
  {
    name: "cliref_entries",
    from: "cliref_entries e JOIN cliref_pages cp ON cp.id = e.page_id LEFT JOIN cliref_entries pe ON pe.id = e.source_parent_id",
    order: `${CLI_ORDER}, e.source_order`,
    key: CLI_ENTRY,
    value: {
      heading: "e.source_heading",
      parent: "pe.source_path",
      type: "e.source_type",
      heading_level: "e.heading_level",
      package: "e.package",
      conditions: "e.conditions",
      syscap: "e.syscap",
      description: "e.description_markdown",
      source_order: "e.source_order",
      source_line: "e.source_line",
      source_end_line: "e.source_end_line",
    },
  },
  {
    name: "cliref_fields",
    from: "cliref_fields f JOIN cliref_entries e ON e.id = f.entry_id JOIN cliref_pages cp ON cp.id = e.page_id",
    order: `${CLI_ORDER}, e.source_order, f.source_order`,
    key: { ...CLI_ENTRY, kind: "f.field_kind", field: "f.name" },
    value: {
      type: "f.raw_type",
      mandatory: "f.mandatory",
      unsettable: "f.unsettable",
      syscap: "f.syscap",
      description: "f.description_markdown",
      source_order: "f.source_order",
      source_line: "f.source_line",
    },
  },
  {
    name: "cliref_flags",
    from: "cliref_flags fl JOIN cliref_entries e ON e.id = fl.entry_id JOIN cliref_pages cp ON cp.id = e.page_id",
    order: `${CLI_ORDER}, e.source_order, fl.source_order`,
    key: { ...CLI_ENTRY, flag: "fl.flag", name: "fl.name" },
    value: { description: "fl.description_markdown", source_order: "fl.source_order", source_line: "fl.source_line" },
  },
];

type Value = string | number | null;
type Row = Record<string, Value>;
export interface DatasetSnapshot {
  columns: string[];
  /** By rowId(). */
  rows: Map<string, Row>;
}
export type Snapshot = Map<string, DatasetSnapshot>;

/** Names a row: its key values, then which repeat of them it is, as JSON so that no two rows can share one. */
const rowId = (key: Value[], repeat: number): string => JSON.stringify([...key, repeat]);
const keyOf = (id: string): Value[] => (JSON.parse(id) as Value[]).slice(0, -1);

/** A rowId() for people to read. */
export function rowLabel(id: string): string {
  const repeat = (JSON.parse(id) as Value[]).at(-1) as number;
  return keyOf(id).map((v) => v ?? "-").join(" · ") + (repeat === 1 ? "" : ` #${repeat}`);
}

/**
 * Read every dataset from an extracted DB. The two DBs can have different schemas, so a table
 * or value column this one lacks is left out here and handled by diffSnapshots().
 */
export function snapshot(db: Database, datasets: Dataset[] = DATASETS): Snapshot {
  const missing = (sql: string): boolean => {
    try {
      db.prepare(sql).finalize();
      return false;
    } catch (e) {
      if (/no such (?:table|column)/.test(String(e))) return true;
      throw e;
    }
  };
  const out: Snapshot = new Map();
  for (const d of datasets) {
    if (missing(`SELECT 1 FROM ${d.from}`)) continue;
    const columns = Object.keys(d.value).filter((c) => !missing(`SELECT ${d.value[c]} FROM ${d.from}`));
    const keys = Object.keys(d.key);
    const select = [
      ...keys.map((c) => `${d.key[c]} AS "k_${c}"`),
      ...columns.map((c) => `${d.value[c]} AS "v_${c}"`),
    ];
    const rows = new Map<string, Row>();
    const seen = new Map<string, number>();
    for (const r of db.query(`SELECT ${select.join(", ")} FROM ${d.from} ORDER BY ${d.order}`).all() as Row[]) {
      const key = keys.map((c) => r[`k_${c}`]);
      const first = rowId(key, 1);
      const n = (seen.get(first) ?? 0) + 1;
      seen.set(first, n);
      rows.set(rowId(key, n), Object.fromEntries(columns.map((c) => [c, r[`v_${c}`]])));
    }
    out.set(d.name, { columns, rows });
  }
  return out;
}

// ── Differences ──

export interface Group {
  dataset: string;
  change: "added" | "removed" | "changed" | "column removed" | "dataset removed";
  /** Only for "changed" and "column removed". */
  column?: string;
  /** One per row; `id` is its rowId(). Empty if a removed dataset had no rows. */
  items: Array<{ id: string; old: Value; new: Value }>;
}

/** Group every difference by dataset, kind of change and column. Data only `after` has a column or dataset for isn't a difference. */
export function diffSnapshots(before: Snapshot, after: Snapshot): Group[] {
  const groups = new Map<string, Group>();
  const group = (dataset: string, change: Group["change"], column?: string): Group =>
    getOr(groups, groupId({ dataset, change, column }), () => ({ dataset, change, ...(column === undefined ? {} : { column }), items: [] }));
  for (const [name, b] of before) {
    const a = after.get(name);
    if (a === undefined) {
      const lost = group(name, "dataset removed");
      for (const [id, old] of b.rows) lost.items.push({ id, old: JSON.stringify(old), new: null });
      continue;
    }
    for (const c of b.columns.filter((c) => !a.columns.includes(c))) {
      const lost = group(name, "column removed", c);
      for (const [id, old] of b.rows) lost.items.push({ id, old: old[c], new: null });
    }
    const shared = b.columns.filter((c) => a.columns.includes(c));
    for (const [id, old] of b.rows) {
      const now = a.rows.get(id);
      if (now === undefined) group(name, "removed").items.push({ id, old: JSON.stringify(old), new: null });
      else for (const c of shared) if (old[c] !== now[c]) group(name, "changed", c).items.push({ id, old: old[c], new: now[c] });
    }
    for (const [id, now] of a.rows) if (!b.rows.has(id)) group(name, "added").items.push({ id, old: null, new: JSON.stringify(now) });
  }
  return [...groups.values()];
}

function groupId(g: { dataset: string; change: string; column?: string }): string {
  return [g.dataset, g.change, g.column].filter((s) => s !== undefined).join(" / ");
}

/** Identifies the exact set of differences, so a recorded one can't cover a new one. */
export function groupHash(g: Group): string {
  const lines = g.items.map((i) => JSON.stringify([i.id, i.old, i.new])).sort();
  return new Bun.CryptoHasher("sha256").update(lines.join("\n")).digest("hex");
}

// ── Recorded differences ──

export interface Accepted {
  dataset: string;
  change: string;
  column?: string;
  count: number;
  sha256: string;
  reason: string;
}

export interface Baseline {
  /** Release tag whose extractors are the old side. */
  release: string;
  /** Commit on `manual-raw` both sides read. Fixed, so a MikroTik edit can't change the result. */
  capture: string;
  accepted: Accepted[];
}

export interface Verdict {
  unrecorded: Group[];
  /** Recorded, but the difference is gone or is no longer the same set. */
  stale: Accepted[];
}

export function judge(groups: Group[], accepted: Accepted[]): Verdict {
  const matches = (g: Group, a: Accepted): boolean => groupId(g) === groupId(a) && groupHash(g) === a.sha256;
  return {
    unrecorded: groups.filter((g) => !accepted.some((a) => matches(g, a))),
    stale: accepted.filter((a) => !groups.some((g) => matches(g, a))),
  };
}

/** Record today's differences: known ones keep their reason, the rest get `reason`. */
export function accept(groups: Group[], accepted: Accepted[], reason: string): Accepted[] {
  return groups.map((g) => {
    const sha256 = groupHash(g);
    const known = accepted.find((a) => groupId(a) === groupId(g) && a.sha256 === sha256);
    const { items: _items, ...id } = g;
    return known ?? { ...id, count: g.items.length, sha256, reason };
  });
}

// ── What MikroTik changed ──

interface Share {
  described: number;
  total: number;
}

/** Settable fields with a description, per manual version and top-level menu. */
function describedShare(s: Snapshot): Map<string, Map<string, Share>> {
  const out = new Map<string, Map<string, Share>>();
  for (const [id, row] of s.get("cliref_fields")?.rows ?? []) {
    const [version, , entry, kind] = keyOf(id).map(String);
    if (kind !== "Argument") continue;
    const menu = `/${entry.replace(/^\//, "").split("/")[0]}`;
    const menus = getOr(out, version, () => new Map<string, Share>());
    const share = getOr(menus, menu, () => ({ described: 0, total: 0 }));
    share.total++;
    if (String(row.description ?? "").trim() !== "") share.described++;
  }
  return out;
}

function getOr<K, V>(m: Map<K, V>, k: K, make: () => V): V {
  let v = m.get(k);
  if (v === undefined) {
    v = make();
    m.set(k, v);
  }
  return v;
}

function propertiesPerPage(s: Snapshot): Map<string, number> {
  const out = new Map<string, number>();
  for (const id of s.get("properties")?.rows.keys() ?? []) {
    const page = String(keyOf(id)[0]);
    out.set(page, (out.get(page) ?? 0) + 1);
  }
  return out;
}

const pct = (s: Share | undefined): string =>
  s === undefined || s.total === 0 ? "none" : `${s.described}/${s.total} (${((100 * s.described) / s.total).toFixed(1)}%)`;
const signed = (n: number): string => (n > 0 ? `+${n}` : String(n));
const code = (s: string): string => `\`${s}\``;

export interface ManualReport {
  markdown: string;
  /** Losses a person should look at: content that moved, or that MikroTik dropped. */
  attention: string[];
}

export function manualReport(before: Snapshot, after: Snapshot, from: string, to: string): ManualReport {
  const attention: string[] = [];
  const lines = [`Extracted by the same code from ${from} and ${to}, so every difference is MikroTik's.`, ""];
  const groups = new Map(diffSnapshots(before, after).map((g) => [groupId(g), g]));
  const rowsOf = (dataset: string, change: string): string[] => groups.get(`${dataset} / ${change}`)?.items.map((i) => rowLabel(i.id)) ?? [];

  lines.push("| Data | Before | After | Change |", "|---|---:|---:|---:|");
  for (const [name, b] of before) {
    const n = after.get(name)?.rows.size ?? 0;
    lines.push(`| ${name} | ${b.rows.size} | ${n} | ${n === b.rows.size ? "" : signed(n - b.rows.size)} |`);
  }

  const list = (title: string, items: string[]): void => {
    if (items.length > 0) lines.push("", `### ${title} (${items.length})`, "", ...items.map((i) => `- ${i}`));
  };
  for (const [dataset, what] of [["pages", "Manual page"], ["cliref_trees", "CLI Reference version"], ["cliref_pages", "CLI Reference page"]]) {
    const removed = rowsOf(dataset, "removed");
    list(`${what}s added`, rowsOf(dataset, "added").map(code));
    list(`${what}s removed`, removed.map(code));
    attention.push(...removed.map((k) => `${what} removed: ${code(k)}`));
  }

  const propsBefore = propertiesPerPage(before);
  const propsAfter = propertiesPerPage(after);
  const moved: string[] = [];
  for (const page of [...new Set([...propsBefore.keys(), ...propsAfter.keys()])].sort()) {
    const b = propsBefore.get(page) ?? 0;
    const a = propsAfter.get(page) ?? 0;
    if (a === b) continue;
    moved.push(`${code(page)}: ${b} → ${a}`);
    if (a < b) attention.push(`Property rows on manual page ${code(page)}: ${b} → ${a}`);
  }
  list("Manual pages whose property rows changed", moved);

  const shareBefore = describedShare(before);
  const shareAfter = describedShare(after);
  const shareRows: string[] = [];
  for (const version of new Set([...shareBefore.keys(), ...shareAfter.keys()])) {
    const old = shareBefore.get(version);
    const now = shareAfter.get(version);
    for (const menu of [...new Set([...(old?.keys() ?? []), ...(now?.keys() ?? [])])].sort()) {
      const b = old?.get(menu);
      const a = now?.get(menu);
      if (b?.described === a?.described && b?.total === a?.total) continue;
      shareRows.push(`| ${version} | ${code(menu)} | ${pct(b)} | ${pct(a)} |`);
    }
  }
  if (shareRows.length > 0) {
    lines.push("", "### Settable CLI Reference fields with a description, where it changed", "");
    lines.push("| Version | Menu | Before | After |", "|---|---|---:|---:|", ...shareRows);
  }

  const blanked = (groups.get("cliref_fields / changed / description")?.items ?? [])
    .filter((i) => String(i.old ?? "").trim() !== "" && String(i.new ?? "").trim() === "")
    .map((i) => code(rowLabel(i.id)));
  list("CLI Reference fields that lost their description", blanked);
  attention.push(...blanked.map((k) => `CLI Reference field lost its description: ${k}`));

  // Tables and callouts are named by their position on the page, so one insertion shifts the rest.
  const edits = [...groups.values()].filter(
    (g) => g.change === "changed" && !["tables", "callouts"].includes(g.dataset) && !/^source_(?:order|line|end_line|table|row)$|^sort_order$/.test(g.column ?? ""),
  );
  if (edits.length > 0) {
    lines.push("", "### Rows edited in place", "", "| Data | Column | Rows |", "|---|---|---:|");
    lines.push(...edits.map((g) => `| ${g.dataset} | ${g.column} | ${g.items.length} |`));
  }
  if (attention.length > 0) {
    lines.splice(2, 0, `**${attention.length} loss(es) to look at:** pages or versions removed, manual property rows gone, or descriptions blanked.`, "");
  }
  return { markdown: `${lines.join("\n")}\n`, attention };
}

// ── Running the extractors ──

function run(cmd: string[], opts: { cwd?: string; env?: Record<string, string | undefined> } = {}): string {
  const p = Bun.spawnSync(cmd, { cwd: opts.cwd ?? ROOT, env: { ...process.env, ...opts.env }, stdout: "pipe", stderr: "pipe" });
  if (p.exitCode !== 0) {
    throw new Error(`${cmd.join(" ")} exited ${p.exitCode}\n${`${p.stdout}${p.stderr}`.trim().split("\n").slice(-15).join("\n")}`);
  }
  return p.stdout.toString().trim();
}

/** Resolve `ref` to a commit, fetching it from origin when this clone doesn't have it (CI checkouts are shallow). */
export function commitOf(ref: string, cwd = ROOT): string {
  for (const name of [ref, `origin/${ref}`]) {
    const p = Bun.spawnSync(["git", "rev-parse", "--verify", "--quiet", `${name}^{commit}`], { cwd, stdout: "pipe", stderr: "ignore" });
    if (p.exitCode === 0) return p.stdout.toString().trim();
  }
  // origin knows "manual-raw", not "origin/manual-raw~1": fetch the name, then step back from it here.
  const [, name, back] = ref.match(/^(?:origin\/)?(.+?)(?:~(\d*))?$/) ?? [];
  const steps = back === undefined ? 0 : Number(back || 1);
  // --depth only where the clone is already shallow: it would truncate a full one.
  const depth = run(["git", "rev-parse", "--is-shallow-repository"], { cwd }) === "true" ? [`--depth=${steps + 1}`] : [];
  const spec = /^v\d/.test(name) ? `refs/tags/${name}:refs/tags/${name}` : name;
  run(["git", "fetch", "--quiet", "--no-tags", ...depth, "origin", spec], { cwd });
  return run(["git", "rev-parse", "--verify", `FETCH_HEAD~${steps}^{commit}`], { cwd });
}

function unpack(ref: string, paths: string[], dir: string): void {
  mkdirSync(dir, { recursive: true });
  const tar = `${dir}.tar`;
  run(["git", "archive", "--format=tar", "-o", tar, commitOf(ref), ...paths]);
  run(["tar", "-xf", tar, "-C", dir]);
  rmSync(tar);
}

/** Run one checkout's two manual extractors on one capture, into a fresh DB. */
function extract(codeDir: string, capture: string, dbPath: string): Snapshot {
  // The extractors append to the job summary; two silent rebuilds would only repeat it.
  const env = { DB_PATH: dbPath, GITHUB_STEP_SUMMARY: undefined };
  run(["bun", "run", "src/extract-docusaurus.ts", "--from-cache", `--cache-dir=${join(capture, "pages")}`], { cwd: codeDir, env });
  run(
    ["bun", "run", "src/extract-cliref.ts", "--from-cache", `--cache-dir=${join(capture, "cli-reference")}`, `--reconcile-report=${dbPath}.tsv`],
    { cwd: codeDir, env },
  );
  const db = new Database(dbPath, { readonly: true });
  try {
    return snapshot(db);
  } finally {
    db.close();
  }
}

// ── Commands ──

const clip = (v: Value): string => {
  const s = JSON.stringify(v);
  return s.length > 160 ? `${s.slice(0, 160)}…` : s;
};

function printGroup(g: Group): void {
  console.error(`\n${groupId(g)}: ${g.items.length}`);
  for (const i of g.items.slice(0, SAMPLES)) {
    console.error(`  ${rowLabel(i.id)}`);
    if (g.column !== undefined) console.error(`    was ${clip(i.old)}`);
    if (g.change === "changed") console.error(`    now ${clip(i.new)}`);
  }
  if (g.items.length > SAMPLES) console.error(`  … and ${g.items.length - SAMPLES} more`);
}

function compareCode(tmp: string, opt: (name: string) => string | undefined): number {
  const baseline = JSON.parse(readFileSync(BASELINE_FILE, "utf-8")) as Baseline;
  const required = opt("require-release");
  if (required !== undefined && !required.split(",").includes(baseline.release)) {
    console.error(
      `::error::fixtures/extraction-baseline.json compares against ${baseline.release}, but this release needs ${required.replaceAll(",", " or ")}. ` +
        'Set "release" to the last stable release, "capture" to the manual-raw tip and "accepted" to [], then rerun (MANUAL.md, "Comparing extractors").',
    );
    return 1;
  }
  const capture = join(tmp, "capture");
  unpack(baseline.capture, ["pages", "cli-reference"], capture);
  // Under the repo, so the old code resolves its imports from this checkout's node_modules.
  mkdirSync(join(ROOT, ".scratch"), { recursive: true });
  const oldCode = mkdtempSync(join(ROOT, ".scratch", "extractor-"));
  let groups: Group[];
  let rows: number;
  try {
    unpack(baseline.release, ["src", "package.json"], join(oldCode, "code"));
    const before = extract(join(oldCode, "code"), capture, join(tmp, "old.db"));
    const after = extract(ROOT, capture, join(tmp, "new.db"));
    rows = [...after.values()].reduce((n, d) => n + d.rows.size, 0);
    if (rows === 0) throw new Error("nothing was extracted from the capture");
    groups = diffSnapshots(before, after);
  } finally {
    rmSync(oldCode, { recursive: true, force: true });
  }

  const what = `${baseline.release}'s extractors and this checkout's, on manual-raw ${baseline.capture.slice(0, 7)}`;
  const reason = opt("accept");
  if (reason !== undefined) {
    if (reason.trim() === "") throw new Error("--accept needs a reason");
    writeFileSync(BASELINE_FILE, `${JSON.stringify({ ...baseline, accepted: accept(groups, baseline.accepted, reason) }, null, 2)}\n`);
    console.log(`Recorded ${groups.length} group(s) of differences between ${what}.`);
    return 0;
  }
  const { unrecorded, stale } = judge(groups, baseline.accepted);
  if (unrecorded.length === 0 && stale.length === 0) {
    console.log(`OK: ${what}: ${rows} rows, ${groups.length === 0 ? "no differences" : `${groups.length} recorded group(s) of differences`}.`);
    return 0;
  }
  console.error(`Compared ${what}. The input is the same, so every difference is ours.`);
  for (const g of unrecorded) printGroup(g);
  for (const a of stale) console.error(`\nRecorded but no longer true: ${groupId(a)}: ${a.count} (${a.reason})`);
  console.error(
    `\n::error::Extraction differs from ${baseline.release} on the same pages: ${unrecorded.length} unrecorded group(s), ${stale.length} outdated record(s). ` +
      'Fix the extractor, or if this is intended run: bun run src/compare-extraction.ts code --accept="why (#NNN)"',
  );
  return 1;
}

function compareManual(tmp: string, opt: (name: string) => string | undefined): number {
  const side = (which: "from" | "to", fallback: string): { label: string; dir: string } => {
    const ref = opt(which) ?? fallback;
    const label = (cwd: string, commit: string): string => run(["git", "log", "-1", "--format=%h (%s)", commit], { cwd });
    if (existsSync(join(ref, "pages"))) {
      const dir = resolve(ref);
      return { label: existsSync(join(dir, ".git")) ? label(dir, "HEAD") : ref, dir };
    }
    const dir = join(tmp, which);
    const commit = commitOf(ref);
    unpack(commit, ["pages", "cli-reference"], dir);
    return { label: label(ROOT, commit), dir };
  };
  // Not the local branch: `git fetch` doesn't move it.
  const from = side("from", "origin/manual-raw~1");
  const to = side("to", "origin/manual-raw");
  const report = manualReport(
    extract(ROOT, from.dir, join(tmp, "from.db")),
    extract(ROOT, to.dir, join(tmp, "to.db")),
    from.label,
    to.label,
  );
  const reportFile = opt("report");
  if (reportFile === undefined) console.log(report.markdown);
  else writeFileSync(reportFile, report.markdown);
  const issueFile = opt("issue");
  if (issueFile !== undefined && report.attention.length > 0) writeFileSync(issueFile, `${report.attention.map((a) => `- ${a}`).join("\n")}\n`);
  return 0;
}

function main(argv: string[]): number {
  const [command, ...rest] = argv;
  const known = { code: ["accept", "require-release"], manual: ["from", "to", "report", "issue"] }[command ?? ""];
  const opts = new Map(rest.map((a) => [a.match(/^--([a-z-]+)=/)?.[1] ?? a, a.slice(a.indexOf("=") + 1)]));
  const unknown = [...opts.keys()].filter((k) => !known?.includes(k));
  if (known === undefined || unknown.length > 0) {
    console.error(`Usage: compare-extraction.ts code|manual [options]${unknown.length > 0 ? ` (unknown: ${unknown.join(", ")})` : ""}`);
    return 2;
  }
  const tmp = mkdtempSync(join(tmpdir(), "rosetta-compare-"));
  try {
    return (command === "code" ? compareCode : compareManual)(tmp, (name) => opts.get(name));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

if (import.meta.main) {
  process.exit(main(process.argv.slice(2)));
}

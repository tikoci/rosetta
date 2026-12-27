import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { accept, type Baseline, DATASETS, diffSnapshots, groupHash, judge, manualReport, snapshot } from "./compare-extraction.ts";

/** Just the tables and columns DATASETS reads, minus whatever a test drops. */
function fixtureDb(edit: (db: Database) => void = () => {}): Database {
  const db = new Database(":memory:");
  db.run("CREATE TABLE pages (id INTEGER PRIMARY KEY, rosetta_id, slug, title, path, depth, url, text, code, code_lang)");
  db.run("CREATE TABLE sections (id INTEGER PRIMARY KEY, page_id, heading, level, anchor_id, text, code, sort_order)");
  db.run("CREATE TABLE page_tables (id INTEGER PRIMARY KEY, page_id, section_id, raw_markdown, column_count, data_row_count, is_ragged, sort_order)");
  db.run("CREATE TABLE page_table_rows (id INTEGER PRIMARY KEY, table_id, row_order)");
  db.run("CREATE TABLE page_table_cells (row_id, column_order, value)");
  db.run("CREATE TABLE properties (id INTEGER PRIMARY KEY, page_id, name, type, default_val, description, section, section_id, source_table_row_id, sort_order)");
  db.run("CREATE TABLE callouts (page_id, type, content, section_id, sort_order)");
  db.run("CREATE TABLE cliref_trees (manual_version, base_url, is_default, retained, llms_sha256, landing_sha256, cli_compare_mismatches)");
  db.run("CREATE TABLE cliref_standard (manual_version, section, name, description_markdown, source_order, source_line)");
  db.run("CREATE TABLE cliref_pages (id INTEGER PRIMARY KEY, manual_version, slug, url, toc_name, toc_group, source_title, source_sha256, source_order)");
  db.run(`CREATE TABLE cliref_entries (id INTEGER PRIMARY KEY, page_id, source_parent_id, source_heading, source_path, source_type, heading_level,
    package, conditions, syscap, description_markdown, source_order, source_line, source_end_line)`);
  db.run("CREATE TABLE cliref_fields (entry_id, field_kind, name, raw_type, mandatory, unsettable, syscap, description_markdown, source_order, source_line)");
  db.run("CREATE TABLE cliref_flags (entry_id, flag, name, description_markdown, source_order, source_line)");

  db.run("INSERT INTO pages VALUES (1, 'docs/gps', 'gps', 'GPS', 'GPS', 1, 'u', 'text', '', NULL), (2, 'docs/dns', 'dns', 'DNS', 'DNS', 1, 'u', 'text', '', NULL)");
  db.run("INSERT INTO sections VALUES (1, 1, 'Properties', 2, 'properties', 'text', '', 0)");
  db.run("INSERT INTO page_tables VALUES (1, 1, 1, '| a |', 2, 2, 0, 0)");
  db.run("INSERT INTO page_table_rows VALUES (1, 1, 0), (2, 1, 1), (3, 1, 2)");
  db.run("INSERT INTO page_table_cells VALUES (2, 0, 'port'), (2, 1, 'The port.'), (3, 0, 'port'), (3, 1, 'Another port.')");
  db.run("INSERT INTO properties VALUES (1, 1, 'port', 'string', NULL, 'The port.', 'Properties', 1, 2, 0), (2, 1, 'port', 'string', NULL, 'Another port.', 'Properties', 1, 3, 1)");
  db.run("INSERT INTO cliref_trees VALUES ('7.26', 'b', 1, 0, 'x', 'y', 0)");
  db.run("INSERT INTO cliref_pages VALUES (1, '7.26', 'ip/dns', 'u', 'dns', 'ip', '/ip/dns', 'sha', 0)");
  db.run("INSERT INTO cliref_entries VALUES (1, 1, NULL, '/ip/dns', 'ip/dns', 'Directory', 1, NULL, NULL, NULL, '', 0, 1, 9)");
  db.run("INSERT INTO cliref_fields VALUES (1, 'Argument', 'servers', 'ip', 0, 0, NULL, 'DNS servers.', 0, 3), (1, 'Argument', 'cache-size', 'num', 0, 0, NULL, '', 1, 4)");
  edit(db);
  return db;
}

const snap = (edit?: (db: Database) => void) => snapshot(fixtureDb(edit));
const base = snap();

describe("comparing two extractions by value", () => {
  test("reads every dataset, and two equal extractions have no differences", () => {
    expect([...base.keys()]).toEqual(DATASETS.map((d) => d.name));
    for (const d of DATASETS) expect(base.get(d.name)?.columns).toEqual(Object.keys(d.value));
    expect(diffSnapshots(base, snap())).toEqual([]);
  });

  test("ignores rowids: only values and order count", () => {
    const renumbered = snap((db) => {
      db.run("UPDATE pages SET id = id + 50");
      db.run("UPDATE sections SET page_id = page_id + 50");
      db.run("UPDATE page_tables SET page_id = page_id + 50");
      db.run("UPDATE properties SET page_id = page_id + 50");
    });
    expect(diffSnapshots(base, renumbered)).toEqual([]);
  });

  test("sees a blanked description although no row count changed", () => {
    const after = snap((db) => db.run("UPDATE cliref_fields SET description_markdown = '' WHERE name = 'servers'"));
    expect(after.get("cliref_fields")?.rows.size).toBe(2);
    expect(diffSnapshots(base, after)).toEqual([
      {
        dataset: "cliref_fields",
        change: "changed",
        column: "description",
        items: [{ key: "7.26 · ip/dns · ip/dns · Argument · servers", old: "DNS servers.", new: "" }],
      },
    ]);
  });

  test("keeps repeated names apart and sees a table cell, a type and an anchor change", () => {
    const after = snap((db) => {
      db.run("UPDATE properties SET type = 'number' WHERE id = 2");
      db.run("UPDATE page_table_cells SET value = 'x' WHERE row_id = 3 AND column_order = 1");
      db.run("UPDATE sections SET anchor_id = 'props'");
    });
    const ids = diffSnapshots(base, after).map((g) => [g.dataset, g.change, g.column].join(" "));
    // A renamed anchor is a different section and a different property key.
    expect(ids).toEqual(["sections removed ", "sections added ", "tables changed section", "tables changed cells", "properties removed ", "properties added "]);
    const typeOnly = diffSnapshots(base, snap((db) => db.run("UPDATE properties SET type = 'number' WHERE id = 2")));
    expect(typeOnly.flatMap((g) => g.items.map((i) => i.key))).toEqual(["docs/gps · properties · port #2"]);
  });

  test("a table or column missing from the new side is a difference; one only the new side has is not", () => {
    const without = snap((db) => {
      db.run("DROP TABLE callouts");
      db.run("ALTER TABLE cliref_fields DROP COLUMN syscap");
    });
    const lost = diffSnapshots(base, without).map((g) => [g.dataset, g.change, g.column]);
    expect(lost).toEqual([["callouts", "dataset removed", undefined], ["cliref_fields", "column removed", "syscap"]]);
    expect(diffSnapshots(without, base)).toEqual([]);
  });

  test("a query that fails for another reason is an error, not a missing column", () => {
    expect(() => snapshot(fixtureDb(), [{ name: "x", from: "pages p", order: "1", key: { page: "p.rosetta_id" }, value: { bad: "p.slug +" } }])).toThrow("syntax error");
  });
});

describe("recorded differences", () => {
  const blank = (name: string) => diffSnapshots(base, snap((db) => db.run("UPDATE cliref_fields SET description_markdown = 'new' WHERE name = ?", [name])));

  test("a recorded difference passes, and only that exact one", () => {
    const groups = blank("servers");
    const accepted = accept(groups, [], "reworded (#1)");
    expect(accepted).toEqual([{ dataset: "cliref_fields", change: "changed", column: "description", count: 1, sha256: groupHash(groups[0]), reason: "reworded (#1)" }]);
    expect(judge(groups, accepted)).toEqual({ unrecorded: [], stale: [] });

    // Same dataset, column and count, another field.
    const other = blank("cache-size");
    expect(judge(other, accepted)).toEqual({ unrecorded: other, stale: accepted });
    // The difference went away.
    expect(judge([], accepted)).toEqual({ unrecorded: [], stale: accepted });
  });

  test("recording again keeps the reason of an unchanged difference", () => {
    const groups = blank("servers");
    const first = accept(groups, [], "first");
    const both = diffSnapshots(base, snap((db) => {
      db.run("UPDATE cliref_fields SET description_markdown = 'new' WHERE name = 'servers'");
      db.run("DELETE FROM pages WHERE id = 2");
    }));
    expect(accept(both, first, "second").map((a) => [a.dataset, a.reason])).toEqual([["pages", "second"], ["cliref_fields", "first"]]);
  });

  test("the committed baseline pins a stable release and a full commit, and every record has a reason", async () => {
    const b = (await Bun.file(`${import.meta.dirname}/../fixtures/extraction-baseline.json`).json()) as Baseline;
    expect(b.release).toMatch(/^v\d+\.\d+\.\d+$/);
    expect(b.capture).toMatch(/^[0-9a-f]{40}$/);
    for (const a of b.accepted) expect(a.reason.trim()).not.toBe("");
  });
});

describe("the report on MikroTik's changes", () => {
  test("names what moved out of the manual and what gained or lost a description", () => {
    const after = snap((db) => {
      db.run("DELETE FROM properties");
      db.run("DELETE FROM pages WHERE id = 2");
      db.run("UPDATE cliref_fields SET description_markdown = 'Cache size.' WHERE name = 'cache-size'");
    });
    const r = manualReport(base, after, "old", "new");
    expect(r.attention).toEqual(["Manual page removed: `docs/dns`", "Property rows on manual page `docs/gps`: 2 → 0"]);
    expect(r.markdown).toContain("| 7.26 | `/ip` | 1/2 (50.0%) | 2/2 (100.0%) |");
    expect(r.markdown).toContain("| properties | 2 | 0 | -2 |");
  });

  test("a blanked description needs a look, a gained one doesn't", () => {
    const lost = manualReport(base, snap((db) => db.run("UPDATE cliref_fields SET description_markdown = ' '")), "old", "new");
    expect(lost.attention).toEqual(["CLI Reference field lost its description: `7.26 · ip/dns · ip/dns · Argument · servers`"]);
    const gained = manualReport(base, snap((db) => db.run("UPDATE cliref_fields SET description_markdown = 'x'")), "old", "new");
    expect(gained.attention).toEqual([]);
  });
});

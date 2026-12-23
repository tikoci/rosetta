import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { createCommandVersionsSchema, replaceVersionPaths } from "./command-versions.ts";

function open(): Database {
  const db = new Database(":memory:");
  createCommandVersionsSchema(db);
  return db;
}

const rows = (db: Database) =>
  (db.prepare("SELECT command_path || '@' || ros_version AS r FROM command_versions ORDER BY r").all() as Array<{ r: string }>).map((x) => x.r);

/** Both invariants: no two sets hold the same versions, and no set is left without a path. */
function expectCanonical(db: Database): void {
  const sets = (db.prepare("SELECT set_id, ros_version FROM command_version_sets ORDER BY ros_version").all() as Array<{ set_id: number; ros_version: string }>)
    .reduce((m, r) => m.set(r.set_id, `${m.get(r.set_id) ?? ""},${r.ros_version}`), new Map<number, string>());
  expect(new Set(sets.values()).size).toBe(sets.size);
  const used = (db.prepare("SELECT DISTINCT set_id AS s FROM command_path_sets ORDER BY s").all() as Array<{ s: number }>).map((r) => r.s);
  expect(used).toEqual([...sets.keys()].sort((a, b) => a - b));
}

describe("command_versions storage", () => {
  test("paths with the same versions share one stored set", () => {
    const db = open();
    for (const v of ["7.1", "7.2", "7.3"]) replaceVersionPaths(db, v, ["/a", "/b", "/c"]);
    expect(db.prepare("SELECT COUNT(DISTINCT set_id) AS c FROM command_path_sets").get()).toEqual({ c: 1 });
    expect(rows(db)).toHaveLength(9);
    expectCanonical(db);
  });

  test("rewriting a version replaces its paths, and removing one merges the sets it told apart", () => {
    const db = open();
    replaceVersionPaths(db, "7.1", ["/a", "/b"]);
    replaceVersionPaths(db, "7.2", ["/a", "/new"]);
    expect(rows(db)).toEqual(["/a@7.1", "/a@7.2", "/b@7.1", "/new@7.2"]);
    expectCanonical(db);
    replaceVersionPaths(db, "7.2", []);
    expect(rows(db)).toEqual(["/a@7.1", "/b@7.1"]);
    expectCanonical(db);
  });

  test("merge adds to the paths a version already has", () => {
    const db = open();
    replaceVersionPaths(db, "7.1", ["/a", "/x86"]);
    replaceVersionPaths(db, "7.1", ["/a", "/arm64"], { merge: true });
    expect(rows(db)).toEqual(["/a@7.1", "/arm64@7.1", "/x86@7.1"]);
  });

  test("matches a plain row-per-version model over a random sequence of writes", () => {
    const db = open();
    const model = new Map<string, Set<string>>();
    let seed = 7;
    const rand = (n: number) => {
      seed = (seed * 48271) % 2147483647;
      return seed % n;
    };
    for (let i = 0; i < 200; i++) {
      const version = `7.${rand(8)}`;
      const paths = Array.from({ length: rand(12) }, () => `/p${rand(15)}`);
      const merge = rand(3) === 0;
      replaceVersionPaths(db, version, paths, { merge });
      model.set(version, new Set([...(merge ? (model.get(version) ?? []) : []), ...paths]));
      expect(rows(db)).toEqual([...model].flatMap(([v, ps]) => [...ps].map((p) => `${p}@${v}`)).sort());
      expectCanonical(db);
    }
  });

  test("converts a v12 table in place without changing its rows", () => {
    const db = new Database(":memory:");
    db.run("CREATE TABLE command_versions (command_path TEXT NOT NULL, ros_version TEXT NOT NULL, PRIMARY KEY (command_path, ros_version));");
    db.run("CREATE INDEX idx_cmdver_version ON command_versions(ros_version);");
    db.run("INSERT INTO command_versions VALUES ('/a','7.1'),('/a','7.2'),('/b','7.2'),('/c','7.1'),('/c','7.2')");
    const before = rows(db);
    createCommandVersionsSchema(db);
    createCommandVersionsSchema(db);
    expect(rows(db)).toEqual(before);
    expectCanonical(db);
    expect(db.prepare("SELECT name FROM sqlite_master WHERE name LIKE '%v12%' OR name = 'idx_cmdver_version'").all()).toEqual([]);
  });
});

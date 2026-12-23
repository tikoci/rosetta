/**
 * command-versions.ts — which RouterOS versions contain which command path.
 *
 * Readers query `command_versions` (command_path, ros_version), one row per path per version.
 * It is a view. Stored that way it was 3M rows and four fifths of the DB, yet nearly every path
 * shares its exact list of versions with thousands of others: 131 distinct lists cover 49,506
 * paths (v0.12.2). So each distinct list is stored once and each path points at its list.
 *
 *   command_version_sets  (set_id, ros_version)   the versions in each distinct list
 *   command_path_sets     (command_path, set_id)  the list each path has
 *
 * Write through replaceVersionPaths(); a view takes no INSERT or DELETE. It keeps two invariants:
 * no two sets hold the same versions, and every set has at least one path.
 */

import type { Database } from "bun:sqlite";

export function createCommandVersionsSchema(db: Database): void {
  const storedAs = () =>
    (db.prepare("SELECT type FROM sqlite_master WHERE name = 'command_versions'").get() as { type: string } | null)?.type;
  if (storedAs() === "view") return;

  // Immediate, and checked again inside: another process may convert the same DB first.
  db.transaction(() => {
    const existing = storedAs();
    if (existing === "view") return;
    db.run(`CREATE TABLE command_version_sets (
      set_id      INTEGER NOT NULL,
      ros_version TEXT NOT NULL,
      PRIMARY KEY (set_id, ros_version)
    ) WITHOUT ROWID;`);
    db.run(`CREATE TABLE command_path_sets (
      command_path TEXT PRIMARY KEY,
      set_id       INTEGER NOT NULL
    ) WITHOUT ROWID;`);
    db.run("CREATE INDEX idx_command_path_sets_set ON command_path_sets(set_id);");

    // Pre-v13 DBs stored one row per path per version in a table of the same name.
    if (existing === "table") {
      console.error("Converting this database to schema v13. This happens once and takes several seconds.");
      db.run("ALTER TABLE command_versions RENAME TO command_versions_v12;");
      const versions = db.prepare("SELECT DISTINCT ros_version AS v FROM command_versions_v12").all() as Array<{ v: string }>;
      const pathsOf = db.prepare("SELECT command_path AS p FROM command_versions_v12 WHERE ros_version = ?");
      for (const { v } of versions) {
        replaceVersionPaths(db, v, (pathsOf.all(v) as Array<{ p: string }>).map((r) => r.p));
      }
      db.run("DROP TABLE command_versions_v12;");
    }

    db.run(`CREATE VIEW command_versions AS
      SELECT p.command_path, s.ros_version
      FROM command_path_sets p
      JOIN command_version_sets s ON s.set_id = p.set_id;`);
  }).immediate();
}

/** Make `paths` the exact set of command paths in `version`. With `merge`, add to the paths it already has. */
export function replaceVersionPaths(
  db: Database,
  version: string,
  paths: Iterable<string>,
  { merge = false }: { merge?: boolean } = {},
): void {
  db.transaction(() => {
    const versionsOf = new Map<number, string[]>();
    for (const r of db.prepare("SELECT set_id, ros_version FROM command_version_sets").all() as Array<{
      set_id: number;
      ros_version: string;
    }>) {
      versionsOf.set(r.set_id, [...(versionsOf.get(r.set_id) ?? []), r.ros_version]);
    }
    const setOf = new Map(
      (db.prepare("SELECT command_path, set_id FROM command_path_sets").all() as Array<{ command_path: string; set_id: number }>)
        .map((r) => [r.command_path, r.set_id]),
    );

    const inVersion = new Set(paths);
    if (merge) {
      for (const [path, set] of setOf) if (versionsOf.get(set)?.includes(version)) inVersion.add(path);
    }

    // Each stored set splits into the paths that have this version and the paths that don't.
    const groups = new Map<string, { oldSet: number | null; has: boolean; paths: string[] }>();
    for (const path of new Set([...setOf.keys(), ...inVersion])) {
      const oldSet = setOf.get(path) ?? null;
      const has = inVersion.has(path);
      const key = `${oldSet}:${has}`;
      const group = groups.get(key);
      if (group) group.paths.push(path);
      else groups.set(key, { oldSet, has, paths: [path] });
    }

    // The larger half keeps the set's id, so only the paths that split off are rewritten.
    let nextId = Math.max(0, ...versionsOf.keys()) + 1;
    const idByVersions = new Map<string, number>();
    const taken = new Set<number>();
    const upsertPath = db.prepare("INSERT OR REPLACE INTO command_path_sets (command_path, set_id) VALUES (?, ?)");
    const deletePath = db.prepare("DELETE FROM command_path_sets WHERE command_path = ?");
    for (const { oldSet, has, paths: members } of [...groups.values()].sort((a, b) => b.paths.length - a.paths.length)) {
      const others = (oldSet === null ? [] : (versionsOf.get(oldSet) ?? [])).filter((v) => v !== version);
      const versions = (has ? [...others, version] : others).sort();
      if (versions.length === 0) {
        for (const path of members) deletePath.run(path);
        continue;
      }
      const key = JSON.stringify(versions);
      let id = idByVersions.get(key);
      if (id === undefined) {
        id = oldSet !== null && !taken.has(oldSet) ? oldSet : nextId++;
        idByVersions.set(key, id);
        taken.add(id);
      }
      if (id !== oldSet) for (const path of members) upsertPath.run(path, id);
    }

    db.run("DELETE FROM command_version_sets");
    const insertSet = db.prepare("INSERT INTO command_version_sets (set_id, ros_version) VALUES (?, ?)");
    for (const [key, id] of idByVersions) for (const v of JSON.parse(key) as string[]) insertSet.run(id, v);
  }).immediate();
}

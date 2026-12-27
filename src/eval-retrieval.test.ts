import { describe, expect, test } from "bun:test";

// Before the import: the eval opens the DB through query.ts, and test files share one connection.
process.env.DB_PATH = ":memory:";
const { lostMenus } = await import("./eval/retrieval.ts");

type Result = Parameters<typeof lostMenus>[0]["results"][number];
const result = (id: string, surface: Result["surface"], hit: boolean, skipped = false): Result => ({
  id, surface, surface_hit: hit, skipped, query: id, shape: "menu", recall_at_5: 0, recall_at_3: 0, reciprocal_rank: 0,
  classifier_ok: true, related_ok: true, topics_ok: true, top_pages: [], classified_actual: {}, notes: [],
});

describe("golden eval: lost menus (#271)", () => {
  test("only a menu the baseline found and this run misses fails", () => {
    const base = [result("found", "menu", true), result("lost", "menu", true), result("known-miss", "menu", false), result("skipped", "menu", true), result("skipped-before", "menu", true, true), result("video", "video", true)];
    const now = [result("found", "menu", true), result("lost", "menu", false), result("known-miss", "menu", false), result("skipped", "menu", false, true), result("skipped-before", "menu", false), result("video", "video", false), result("new", "menu", false)];
    expect(lostMenus({ results: now }, { results: base })).toEqual(['lost "lost" no longer finds its CLI Reference menu or field']);
  });
});

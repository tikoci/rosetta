---
id: B-0028-datasets-first-cli-reference-era
topic: Restructure rosetta around MikroTik's CLI Reference — datasets first, a search index built from them, and about five MCP tools
status: resolved
related_tasks: ["#269", "#271", "#257", "#173", "#104", "#230", "#250", "#219", "#220", "#221", "#279", "tikoci/restraml#132", "B-0011", "B-0016", "B-0024", "B-0025", "B-0027"]
created: 2026-12-23
last_revisited: 2026-12-23
---

# Question

Rosetta was built for the Confluence manual: long pages that were the only place a property was
described. MikroTik's manual no longer looks like that, models handle RouterOS better, and `centrs`
now owns command syntax. What should rosetta be now, and in what order do we get there?

This is the direction briefing #269 asks for. It replaces B-0024 and B-0025, and settles the open
parts of B-0011 (tool surface) and B-0016 (how agents see the CLI Reference).

# What's grounding this

Measured 2026-12-23 on the v0.12.2 release DB, the v0.11.2 release DB and the live site, unless noted.

## Property descriptions have moved

- Prose `properties` rows: 3,411 (v0.11.2) → 440 (v0.12.2), on 20 pages. What's left is mostly SwOS
  and hardware manuals, LTE, UPS, SMS and GPS.
- Share of settable CLI Reference fields with a description, by manual tree:

  | Tree | Fields | Described |
  |---|---:|---:|
  | 7.24 | 6,214 | 21.8% |
  | 7.25 | 6,301 | 48.1% |
  | 7.26 (default) | 6,560 | 86.0% |

- MikroTik fills in descriptions on the newest tree and does not go back. Where an older tree's field
  is blank, the same menu and field in 7.26 usually has text: 7.24 goes from 1,357 to 5,337 described
  of 6,195 distinct fields, and 7.25 from 3,026 to 5,430 of 6,282.
- Remaining gaps in 7.26: `/dude` 0%, `/iot` 25%, `/certificate` 57%, `/mpls` 63%, `/caps-man` 64%.

## Pages did not get smaller

| | v0.11.2 | v0.12.2 |
|---|---:|---:|
| Pages | 357 | 398 |
| Median page (characters) | 7,287 | 9,532 |
| Pages over 16K characters | 81 | 98 |

So section splitting stays. The page changes don't make it redundant.

## The site is better for agents, but it has no ranked search

`llms.txt` is 470 KB, roughly 118K tokens, for 1,900 links. It works for a research subagent. It is
heavy for a quick question in the main context, which is where rosetta still earns its place.
MikroTik's `cli-compare.json` and compare page cover 7.24 onward only.

## Version history was a storage problem

`command_versions` was 81% of the DB, but only 131 distinct version lists cover 49,506 paths. Storing
each list once takes the DB from 492 MB to 95 MB with the same rows (#279). Nothing needs pruning, so
B-0027's options are moot.

## What agents call

Calls to rosetta in one developer's Claude Code sessions, last 90 days, outside this repo (n = 384).
Small sample, one user:

| Tools | Calls |
|---|---:|
| `search` | 75 |
| `command_tree`, `version_check`, `explain_command`, `command_diff` | 100 |
| `get_page` | 46 |
| `search_changelogs` | 44 |
| `device_lookup`, `search_tests` | 47 |
| `lookup_property` | 31 |
| `stats`, `current_versions` | 24 |
| Dude tools | 17 |

Changelogs and devices, which the manual site does not
serve well, are used about as much as reading pages. The 14 tool definitions cost about 8K tokens in
every session.

## Other projects depend on the old shape

- **restraml** fills OpenAPI descriptions from `properties`. It went from 3,645 arguments to 397 on the
  same input, with no failure. Reading the CLI Reference first gives 10,307 (tikoci/restraml#132).
- **centrs** scrapes and parses the same CLI Reference pages itself. That was deliberate, to avoid
  waiting on this work. rosetta's dataset (#188) already agrees with centrs' parser.

# Decision

Accepted by the maintainer 2026-12-23.

1. **Datasets are the product.** Rosetta collects MikroTik's public information and publishes it as
   versioned datasets. SQLite is a search index built from them. MCP, TUI and CLI are thin readers.
2. **The CLI Reference is the property source.** Prose is prose. There is no second property store to
   rank against it.
3. **Version is a label in answers, not a separate manual to pick.** An answer starts from the current
   reference and says which versions have each menu and field. Text borrowed from a newer tree is
   allowed and always says so. This is how rosetta answers, not how the data is published: the CLI
   Reference dataset stays one snapshot per manual version, as MikroTik wrote it, because centrs needs
   the exact tree for a version. The merged view is built from those snapshots.
4. **MikroTik's own links are the page ↔ menu join.** The inferred join is deleted, not repaired.
5. **centrs owns syntax.** Rosetta normalizes a path well enough to find it, and stops there.
6. **About five MCP tools, with parameters instead of more tools.** This reverses the "Not pursuing"
   note in `DESIGN.md` → "Tool consolidation target". That note goes when the change ships.

Rejected: **datasets only, no MCP.** A quick ranked lookup without a subagent is still useful, and
changelogs and hardware have no equivalent on the manual site.

# Target shape

## Datasets

| Dataset | Source | State |
|---|---|---|
| CLI Reference, one snapshot per manual version | manual.mikrotik.com | published (#188, #199) |
| Manual pages and sections | manual.mikrotik.com | in the DB, not published |
| Page/section → menu/field links | links MikroTik wrote in the pages | **not extracted yet** |
| Command history: path → versions | restraml inspect data | in the DB (#279), not published |
| Changelog entries, plus links to changed menus | download server | in the DB; links are new |
| Products, aliases, test results, documents | product matrix, product pages | in the DB, partly exported (#104) |
| Videos and transcripts | YouTube | in the DB, not published |

Every dataset carries the same provenance (rosetta version, source, fetch date) and a format version.
Once restraml and centrs read them, a format change is a breaking change.

## MCP tools

| Tool | Takes | Replaces |
|---|---|---|
| `routeros_search` | query, optional kind and version | `search` (now also covering the CLI Reference) |
| `routeros_get` | a page, a page section, or a menu path; optional field and version | `get_page`, `lookup_property`, `explain_command`, `command_tree`, `command_version_check` |
| `routeros_changes` | a version or range; optional path, category, text, arch | `search_changelogs`, `command_diff` |
| `routeros_devices` | a product or filters; optional benchmark filters | `device_lookup`, `search_tests` |
| `routeros_status` | nothing | `stats`, `current_versions` |

The Dude tools become a skill (#219). Names are provisional.

`routeros_get` on a menu path returns the CLI Reference entry, where it is available, and the manual
pages that link to it. On a page, it returns the page and the menus it links to. That one pair of
links replaces most of today's cross-referencing.

## Linking changelogs to what changed

Changelogs get used a lot, and `routeros_changes` puts them next to the command diff. How far can the
two be joined? In the 7.22, 7.23, 7.24 and 7.25 releases:

| Signal | Changelog entries |
|---|---:|
| Category matches a menu segment | 785 of 1,145 (69%) |
| …and names an item that changed in that menu | 77 of 1,145 (7%) |

So the join is at **menu** level: `bgp` → `/routing/bgp`, with a small curated map for categories that
aren't menu names. Item-level links are worth storing when the text names the item, but most entries
describe fixes that change no command. Show the two side by side by menu. Don't claim an entry
explains a diff line unless it names it.

# What gets deleted

- Property extraction from page tables, its header and cell gates, and `properties`.
- `link-commands.ts` and `commands.page_id`, with the confidence tiers and precedence rules above them.
- Command parsing beyond path normalization in `canonicalize.ts`. `lsp-routeros-ts` shares that code,
  so check with it first.
- The legacy Confluence extractor and the `commands` compatibility table, once nothing reads them.

Two things to keep on purpose: the routing-filter language tables (#100), which the CLI Reference will
never cover, and `/console/inspect` structure, which has generic verbs and pre-7.24 history that the
CLI Reference lacks. In the other direction, 97 of the 1,113 menus and commands in the 7.26 CLI Reference
are in no inspect version, mostly hardware menus such as PoE and switch chips that a CHR can't show.
Neither replaces the other.

# How we test it

The content floors in `qa.yml` did their job: they are how we saw this migration. The trouble is that
one check mixes two questions, and both block a release.

| Question | Check | On failure |
|---|---|---|
| Did our extractor break? | Structural rules that hold wherever MikroTik puts the text: every `llms.txt` page stored, every table row parsed, every link resolves or is listed, stored rows equal parsed rows | Block |
| Did MikroTik move something? | Scheduled comparison with the last release: rows, described share per top-level menu, pages added and removed | Report, open an issue |
| Did an answer get worse? | Golden queries whose expected answer can be a page **or** a menu | Block, on a tolerance |
| Did a consumer lose data? | A floor in the consumer's own build (restraml's enriched share, tikoci/restraml#132) | Block there |

Then the question underneath all of this: **does rosetta beat the manual site for a current model?**
`bench-routeros-tools` last ran in June, before most of the migration. Rerun it with two arms, manual
site only and rosetta, and include quick in-context questions, version questions and hardware. The
result decides how small the tool surface gets, so it comes before the MCP change.

# Order

1. **Compress version history.** #279.
2. **Fix restraml's descriptions.** tikoci/restraml#132.
3. **Extract MikroTik's links** and store them as page/section → menu/field edges.
4. **Put the CLI Reference in search** (#271), using those links to pair a page with its menus.
5. **Rerun the benchmark** with the two arms above.
6. **Change the MCP surface in one breaking release**, with the agent-first CLI (#221) on the new
   tools, and delete the old join and property store in the same release.
7. **Publish the remaining datasets** (#173, #104, #230). centrs can then drop its scraper.

Steps 3 and 7 are independent of the MCP change and can move earlier.

# What this does to open issues

| Issue | Effect |
|---|---|
| #257 | Decision 2 settles precedence. Still to do: answer from `cliref_flags`, and the regression set |
| #203 | Direction settled. Still to do: standard properties and type descriptions in answers |
| #267 | Still open. Deleting `properties` in step 6 removes the column, but the deprecation notice and the export-consumer check come first |
| #268 | Unchanged |
| #220 | Moot: `explain_command` is folded, not renamed |
| #221 | Build the CLI on the new five tools rather than the current 14 |
| #223, #224 | Superseded: parity gaps in tools that go away |
| #271 | Step 4 |
| #5 | Shrinks to path normalization |

# Open questions (follow-up work)

- **Old and new tools side by side?** The lean is one breaking release with a clear note. npm shows
  about 2,500 downloads a month, so some users will notice.
- **How to say "text from a newer manual"** in an answer about 7.24: per field, or once per response.
- **Does centrs need inspect history too**, or only the CLI Reference? It decides how much of the
  command-history dataset becomes a contract.
- **Raw copies of the manual.** MikroTik posts documentation changes almost daily and serves only three
  versions. Keeping dated snapshots would let us explain drift later. Not needed for steps 1–6.

---
id: B-0028-datasets-first-cli-reference-era
topic: Restructure rosetta around MikroTik's CLI Reference — datasets first, a search index built from them, and about five MCP tools
status: resolved
related_tasks: ["#269", "#271", "#257", "#173", "#104", "#230", "#250", "#219", "#220", "#221", "#223", "#224", "#279", "#283", "tikoci/restraml#132"]
created: 2026-12-23
last_revisited: 2026-12-27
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

- MikroTik fills in descriptions on the newest tree and rarely goes back. Where an older tree's field
  is blank, the same menu and field in 7.26 usually has text: 7.24 goes from 1,357 to 5,337 described
  of 6,195 distinct fields, and 7.25 from 3,026 to 5,430 of 6,282.
- Remaining gaps in 7.26: `/dude` 0%, `/iot` 25%, `/certificate` 57%, `/mpls` 63%, `/caps-man` 64%.
- The prose rows that are left are mostly not duplicates. Of the 440, matched by name against the menus
  their page links to:

  | In the 7.26 CLI Reference | Rows |
  |---|---:|
  | Field has a description | 22 |
  | Field exists but is blank (`/iot/lora` `antenna-gain`, `gateway-id`) | 186 |
  | No such field in the linked menus (mostly SwOS, `/app` YAML, netinstall) | 232 |

  Some of the blank ones have since been filled: GPS, Modbus, Bluetooth and W60G moved on 2026-12-23.
- Older trees differ in more than missing text. `/certificate` `key-size` lists `secp256r1` in 7.26 but not
  in 7.24 or 7.25. Among fields that could borrow a 7.26 description, the type differs for at least
  34 in 7.24 and 18 in 7.25.

## Pages did not get smaller

| | v0.11.2 | v0.12.2 |
|---|---:|---:|
| Pages | 357 | 398 |
| Median page (characters) | 7,287 | 9,532 |
| Pages over 16K characters | 81 | 98 |

So section splitting stays. The page changes don't make it redundant.

## The site is better for agents, but a quick answer still costs a lot of context

The site has its own search index (Pagefind, about 2,100 pages), so ranked search alone is not what
rosetta adds. It adds one call, with a small response, that answers across the manual, changelogs,
hardware and version history. `llms.txt` is 470 KB, roughly 118K tokens, for 1,900 links. It works for a
research subagent. It is heavy for a quick question in the main context, which is where rosetta still
earns its place.
MikroTik's `cli-compare.json` and compare page cover 7.24 onward only.

## MikroTik's links cover more than the inferred join, and the HTML has the most

CLI Reference entries reached from the 396 manual pages in `llms.txt`, out of 1,113 in the default tree
(live site, 2026-12-23):

| Source | Pages with a link | Entries reached |
|---|---:|---:|
| Links in the rendered page | 315 | 657 |
| Links in the page's `.md` | 238 | 508 |
| Inferred join (`commands.page_id`, v0.12.2) | n/a | 361 |

The LoRa page shows the gap: its HTML header links seven menus and its `.md` links none. The inferred join
reaches 30 entries the links don't, eight of them under `/dude`. Links reach 1 of 23 `/dude` entries, 29 of
61 `/iot` and 10 of 26 `/certificate`. A link also isn't proof that the page describes the menu: the LoRa
page links `/system/logging`.

## Version history was a storage problem

`command_versions` was 80% of the DB, but only 131 distinct version lists cover 49,506 paths. Storing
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
  same input, with no failure. Reading the CLI Reference first gives 10,307 (tikoci/restraml#132). It also
  uses `commands.page_id` to pick the manual page for each `externalDocs` link.
- **centrs** scrapes and parses the same CLI Reference pages itself. That was deliberate, to avoid
  waiting on this work. rosetta's dataset (#188) already agrees with centrs' parser.

# Decision

Accepted by the maintainer 2026-12-23. Revised 2026-12-24 after an independent review of #280: decisions
2, 3, 4 and 6, the test plan and the order changed.

1. **Datasets are the product.** Rosetta collects MikroTik's public information and publishes it as
   versioned datasets. SQLite is a search index built from them. MCP, TUI and CLI are thin readers.
2. **The CLI Reference comes first for properties. Prose fills its gaps.** A described CLI Reference field
   wins, along with its flags and standard properties. Where it is blank or has no such field, the answer
   uses the prose row and names the page. `properties` is deleted only when a measured comparison of
   answers and exports shows nothing is lost.
3. **A requested version decides which tree answers.** Asked about 7.24, rosetta takes the field, its type
   and its presence from the 7.24 tree. With no version, it uses the default tree and says which versions
   have the menu and field. Newer text may be added when the older field is blank, the match is
   unambiguous and the type agrees. It is shown separately and labelled per field with its version. The
   published dataset stays one snapshot per manual version, as MikroTik wrote it, because centrs needs the
   exact tree for a version. MikroTik does sometimes fix older trees, so they are not frozen.
4. **MikroTik's own links are the page ↔ menu join, read from the rendered HTML.** Each edge records where
   the link was: page header, inline, or to a specific field. A link says the two are related, not that the
   page describes the menu. The inferred join is not repaired. It is deleted once what callers lose has been
   measured and restraml's `externalDocs` has a replacement.
5. **centrs owns syntax.** Rosetta normalizes a path well enough to find it, and stops there.
6. **About five MCP tools, with parameters instead of more tools.** This is the target, and the benchmark
   has to confirm it before it ships. It reverses the "Not pursuing" note in `DESIGN.md` → "Tool
   consolidation target". That note goes when the change ships.

Rejected: **datasets only, no MCP.** A quick ranked lookup without a subagent is still useful, and
changelogs and hardware have no equivalent on the manual site.

# Target shape

## Datasets

| Dataset | Source | State |
|---|---|---|
| CLI Reference, one snapshot per manual version | manual.mikrotik.com | published (#188, #199) |
| Manual pages and sections | manual.mikrotik.com | in the DB, not published |
| Page/section → menu/field links | links MikroTik wrote in the pages, from the HTML | **not extracted yet** |
| Command history: path → versions | restraml inspect data | in the DB (#279), not published |
| Changelog entries, plus links to changed menus | download server | in the DB; links are new |
| Products, aliases, test results, documents | product matrix, product pages | in the DB, partly exported (#104) |
| Videos and transcripts | YouTube | in the DB, not published |

Every dataset carries the same provenance (rosetta version, source, fetch date) and a format version.
Once restraml and centrs read them, a format change is a breaking change. Before a second dataset is
published, prove the contract with one consumer reading the existing CLI Reference asset. The contract
covers stable IDs (including repeated fields), format compatibility, pinning by version and sha256, and
how fresh and complete the data is.

**Rights come before republishing.** The manual carries a MikroTik copyright notice, and transcripts come
from YouTube. Check each source before publishing full page text, product documents or transcripts. Where
the answer is no or unclear, publish the facts and links instead.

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

`routeros_get` replaces five tools, so it carries the most risk. Before it ships, its contract has to cover
walking the command tree, finding a field by name without a menu, and version history. `explain_command`
also parses a full command line. If that goes to centrs, write down the handoff and check it for people who
only have the MCP server.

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

# What gets deleted, and when

Nothing here goes in the same release as the MCP change. Each has a condition:

- Property extraction from page tables, its header and cell gates, and `properties`: when a comparison of
  answers and exports shows no loss. For 418 of the 440 rows in v0.12.2, no linked menu has a described field to replace them.
- `link-commands.ts` and `commands.page_id`, with the confidence tiers and precedence rules above them: when
  the link edges are in, the loss is measured (30 entries in v0.12.2), and restraml no longer reads `page_id`.
- Command parsing beyond path normalization in `canonicalize.ts`. `lsp-routeros-ts` shares that code,
  so check with it first.
- The legacy Confluence extractor and the `commands` compatibility table, once nothing reads them. Keep a
  pinned archive of the old extractor, its input and its output first, so the old data can be rebuilt.

Two things to keep on purpose: the routing-filter language tables (#100), which the CLI Reference will
never cover, and `/console/inspect` structure, which has generic verbs and pre-7.24 history that the
CLI Reference lacks. In the other direction, 97 of the 1,113 menus and commands in the 7.26 CLI Reference
are in no inspect version, mostly hardware menus such as PoE and switch chips that a CHR can't show.
Neither replaces the other.

# How we test it

The content floors in `qa.yml` did their job: they are how we saw this migration. The trouble is that
one check mixes two questions, and both block a release.

Counting rows is not enough. If our parser blanked the descriptions of one menu, every row would still be
stored, every link would still resolve, and an average search score would barely move. To tell our mistake
from MikroTik's edit, hold one side still:

- **Same input, two extractors.** Run the last release's extractor and the new one on the same saved raw
  pages. Any difference is ours.
- **Same extractor, two inputs.** Run the new extractor on the saved pages and on today's. Any difference is
  MikroTik's.

The saved pages are on the `manual-raw` branch, both `.md` and HTML (#283).

| Question | Check | On failure |
|---|---|---|
| Did the fetch finish? | Every `llms.txt` page fetched, no partial or missing corpus | Block, and keep serving the last complete release |
| Did our extractor break? | Old and new extractor on the same saved pages, compared by value: descriptions, types, flags and anchors per menu. Plus the structural rules: rows parsed equal rows stored, links resolve or are listed | Block unless the difference is intended and recorded |
| Did MikroTik move something? | New extractor on saved and current pages, on a schedule: rows, described share per top-level menu, pages added and removed | Report, open an issue |
| Did an answer get worse? | Golden queries judged one by one, not only on average. Include known moved fields, flags and older-version answers. The expected answer can be a page **or** a menu | Block |
| Did a consumer lose data? | A floor in the consumer's own build. For restraml: described arguments over a fixed list of eligible ones, and `externalDocs` coverage (tikoci/restraml#132) | Block there |

Rows two and three run in CI since 2026-12-27 (`src/compare-extraction.ts`, #283). The current floors stay for
now, lowered by hand when a live page confirms a move, as in #281. Whether they can become report-only is a
separate decision, once the comparisons have been through a release.

Then the question underneath all of this: **does rosetta beat the manual site for a current model?**
`bench-routeros-tools` last ran in June, before most of the migration. Rerun it with three arms on the same
tasks: the manual site with its own search, today's MCP tools, and the proposed five. Include quick
in-context questions, version questions and hardware. Measure correct answers, tool choice, number of calls
and total context. The result decides how small the tool surface gets, so it comes before the MCP change.

# Order

1. **Compress version history** (#279), and **fix restraml's descriptions** (tikoci/restraml#132).
2. **Save raw copies of the manual**, `.md` and HTML, and build the two comparisons above on them. This comes
   early because a page MikroTik has changed can't be fetched again.
3. **Put the CLI Reference in search** (#271), as entries in their own right. Menus are a list of their own in
   search answers, `cli_reference`, until `routeros_get` can open them.
4. **Extract MikroTik's links** from the HTML, use them to expand search results, and measure what the
   inferred join still adds.
5. **Prove the dataset contract** with one consumer on the existing CLI Reference asset.
6. **Rerun the benchmark** with the three arms above.
7. **Change the MCP surface**, with the agent-first CLI (#221) on the new tools. Try it on the `next` channel
   first. This release deletes no tables or exports, so it can be rolled back.
8. **Delete the old join and property store**, each when its condition is met.
9. **Publish the remaining datasets** (#173, #104, #230), after the rights check. centrs can drop its scraper
   once the dataset is shown to build the same catalog.

Steps 5 and 9 don't depend on the MCP change. They can move earlier, in that order.

# What this does to open issues

| Issue | Effect |
|---|---|
| #257 | Decision 2 settles precedence: described CLI Reference field, then prose. Still to do: answer from `cliref_flags`, and the regression set |
| #203 | Direction settled. Still to do: standard properties and type descriptions in answers |
| #267 | Still open and not settled by this plan: `properties` stays until step 8, so the column needs its own deprecation notice and export-consumer check |
| #268 | Unchanged |
| #220 | Moot: `explain_command` is folded, not renamed |
| #221 | Build the CLI on the new five tools rather than the current 14 |
| #223 | Stays open. `skills` is missing from the TUI's stats output today, and `routeros_status` has to include it |
| #224 | Stays open until the new tools ship. The argument gaps in today's named commands are then rechecked against them, and the parity tests carry over |
| #271 | Step 3 |
| #5 | Shrinks to path normalization |

# Open questions (follow-up work)

- **Old and new tools side by side?** The lean is one breaking release with a clear note, after a `next`
  release has been tried. npm shows about 2,500 downloads a month, so some users will notice.
- **Does centrs need inspect history too**, or only the CLI Reference? It decides how much of the
  command-history dataset becomes a contract.
- **Where the raw copies live.** Settled 2026-12-25: the public `manual-raw` branch, checked daily and committed
  only on a change (#283). MikroTik knows about rosetta and the maintainer has no concern about cached manual pages
  on GitHub. The rights check still applies to product documents and transcripts.

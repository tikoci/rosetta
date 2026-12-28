# Design — rosetta

> **Audience:** LLM agents working on this codebase. Explains *why* things are the way they are.
> For project orientation and the routing map, see `AGENTS.md`.
> For install, operations, and schema reference, see `MANUAL.md`.
> For ideas and future work, see `BACKLOG.md`.

## SQL-as-RAG Pattern

SQLite FTS5 as the retrieval layer for retrieval-augmented generation, exposed over MCP so any LLM client can use it. FTS5 with porter stemming hits ~90% of embedding quality for domain-specific technical corpora where users and content share precise terminology. No vector DB, no embedding pipeline, sub-millisecond queries.

This pattern is used across several `tikoci` projects (forum archives, documentation, device specs). The key insight: for corpora under ~500K documents where users and content share precise jargon, lexical matching with BM25 ranking is the practical middle ground between "just grep it" and deploying a vector database.

## Data Sources

| Source | Location | Format | Coverage |
|--------|----------|--------|----------|
| Docusaurus manual `/docs` prose | <https://manual.mikrotik.com>, discovered via `sitemap.xml` | Raw Markdown (`{page}.md`; category pages `{category}.md`, falling back to `{category}/index.md`) | Current default prose source (T-0035); 360 in-scope `/docs` pages as of 2026-07-07, matching `llms.txt` exactly |
| Legacy Confluence HTML | `box/latest/ROS/` | 317 HTML files | March 2026 export, frozen; kept only for `make extract-legacy-confluence` historical rebuilds |
| inspect.json | [tikoci/restraml GitHub Pages](https://tikoci.github.io/restraml/) `<version>/extra/inspect.json` | JSON tree per version | Per-version command history; query `command_versions` for the built artifact's range |
| Product matrix | `matrix/2026-12-20/matrix.csv` | CSV, 34 columns | Committed 2026-12-20 snapshot (post price increase); query the built DB for counts |
| Product test results | `mikrotik.com/product/<slug>` | HTML (server-rendered) | 144 devices with tests, 127 with block diagrams |
| Changelogs | `https://download.mikrotik.com/routeros/{version}/CHANGELOG` | Plain text per version | All versions in ros_versions |
| YouTube transcripts | `https://www.youtube.com/@MikroTik/videos` via yt-dlp; cached in `transcripts/YYYY-MM-DD/videos.ndjson` | NDJSON cache (one `VideoCacheEntry` per line) | 750 videos, ~2,400 non-empty transcript segments |
| Agent skills | [tikoci/routeros-skills](https://github.com/tikoci/routeros-skills) | YAML frontmatter + markdown | 18 skills, ~30K words (community content) |

**restraml dependency:** Version discovery uses 1 GitHub API call (`api.github.com/repos/tikoci/restraml/contents/docs`); actual inspect.json files are fetched from GitHub Pages (no rate limit). For offline workflows, `extract-all-versions.ts` accepts a local docs directory and `extract-commands.ts` accepts a local file path.

**Version cadence:** The manual declares its version in each tree's `llms.txt` header. Extraction stamps `docs_manual_version` and `cliref_manual_version` into `db_meta`; stats, the TUI and export provenance surface them (#191). The default tree can document a development release, so its declared version must never be inferred from the stable channel. Prose still uses the default tree; CLI Reference stores every served tree, keyed by `manual_version`, and retains archived trees removed upstream (#188). Runtime property lookup uses the default CLI Reference tree; versioned storage/export does not imply version-scoped prose or answers (#186). The primary `commands` table independently uses the latest stable inspect dataset.

### Docusaurus manual (current primary prose corpus)

`src/extract-docusaurus.ts` (T-0035, landed 2026-07-07) replaced `extract-html.ts`'s role as the default prose source. It changes rosetta's source model, not just its URL base:

- **Discovery:** `sitemap.xml` (`https://manual.mikrotik.com/sitemap.xml`), filtered to `/docs/**` excluding `/docs/cli-reference/*` and `/docs/tags*` — 360 in-scope pages as of 2026-07-07, exactly matching the equivalently-scoped `llms.txt` entry count (verified live, both via a `--limit` smoke run and a full unthrottled run).
- **Fetch:** raw Markdown per page, `{url}.md` for leaf pages. Category/index pages (URLs ending in `/` in the sitemap) were served at `{url}index.md` on 2026-07-07 and at `{slug}.md` from 2026-10-06, each spelling 404ing while the other was live, so the extractor tries `{slug}.md` first and falls back to `index.md` on a 404.
- **Identity:** `pages.rosetta_id` — a lowercased, trailing-slash-stripped, `.md`/`.mdx`-suffix-stripped, version-prefix-tolerant URL path (e.g. `docs/network-management/dhcp`). See "H7 — Identity / rosetta-id design" in `briefings/B-0012-docusaurus-manual-migration.md` for the full derivation rationale and the T-0034 spike that validated it before T-0035 built on it. Legacy Confluence-sourced `pages` rows keep `rosetta_id = NULL` and their original Confluence-numbered `id`; the two identity shapes coexist in the schema but a single build populates one or the other, never both.
- **Parsing:** Every Markdown pipe table is retained generically in normalized `page_tables` → rows → cells storage (raw Markdown remains alongside decoded cells); table-derived properties consume that shared parse and link to the exact source row, while bullet properties stay a separate path. The property classifier remains intentionally narrow (`| Property |` or `| Parameter |`, both seen live) and tolerant of dhcp.md's malformed `check-gateway` emphasis (B-0012 H4). `:::type ... :::` admonitions → `callouts`; non-empty prose before the first real h1–h3 heading becomes a synthetic lead section (`level = 0`, `anchor_id = "_lead"`), followed by the ordinary h1–h3 `sections`. The parser excludes a real source quirk where the raw `.md` repeats the page's H1 title after the AI-generated summary blockquote. Relative Markdown links inside property descriptions are rewritten to live `manual.mikrotik.com` URLs (anchor fragment preserved) instead of left as broken relative paths.
- **CLI Reference:** handled by the separate, shipped `src/extract-cliref.ts` extractor and inspect crosswalk. It preserves menus, fields, flags, source Markdown and the landing page for each manual tree. The source-faithful overlay stays separate from inspect identity; see "CLI-Reference overlay: source vs inspect identity" below and MANUAL's data-source/export reference.
- **Remaining surface work:** CLI Reference and `/hardware` extraction have landed, and property lookup/explain already consume the overlay. Aligning answers, derived datasets and the tool surface with the new manual (CLI Reference first, MikroTik's own prose→CLI-Reference links) is tracked in #269, which supersedes the open B-0011/B-0025 questions. Standard landing-page rows are exported but not consumed by runtime answers (#203).

Directional options and the full research trail are recorded in `briefings/B-0012-docusaurus-manual-migration.md`.

### Legacy Confluence HTML archive (historical rebuilds only)

- **Export:** Confluence space export, March 2026, frozen — no further updates expected.
- **Format:** 317 HTML files plus attachments in `box/latest/ROS/` (symlink → `box/documents-export-2026-3-25`).
- **Structure:** Consistent Confluence classes (`confluenceTable`, `confluenceTh`, `syntaxhighlighter-pre`).
- **Property tables:** 605 tables with `"Property | Description"` headers across 147 pages.
- **Code blocks:** `data-syntaxhighlighter-params="brush: ros"` for RouterOS CLI.
- **Usage:** `make extract-legacy-confluence` (runs `extract-html` + `extract-properties`), not part of the default `extract`/`extract-full` pipeline. Kept only for rebuilding historical pre-migration release DBs — see `MANUAL.md` "Re-extracting a Local Database."

### Command tree (`inspect.json` / `deep-inspect.json`)

- **Source:** `inspect.json` and `deep-inspect.{x86,arm64}.json` from [tikoci/restraml](https://github.com/tikoci/restraml).
- **Access path:** Version discovery uses the GitHub API once; actual files come from GitHub Pages at `https://tikoci.github.io/restraml/<version>/extra/...`. Deep-inspect files are preferred when available; older versions fall back to `inspect.json`.
- **Generation:** restraml's GitHub Actions run RouterOS CHR under QEMU and publish both base (`routeros.npk` only) and `extra/` builds. Rosetta prefers the `extra/` variant.
- **Coverage:** Full RouterOS API from `/console/inspect` — 551 dirs, 5114 commands, and ~34K args in the current primary version. Deep-inspect adds `_completion` data (11K+ args with valid values and style hints) and dual-arch coverage.
- **Version tracking:** Query `command_versions` for actual coverage; `ros_versions` also contains metadata-only versions. The latest stable is auto-detected as primary for `commands`; per-version architecture coverage is disclosed separately (#91/#200).
- **Retention split:** `command_versions` keeps the full extracted history. `schema_node_presence` mirrors that history during extraction, then release GC prunes it to active channel heads only.
- **Multi-arch:** About 97% of paths are shared. The remainder is mostly arm64-only (`wifi-qcom`, `ethernet/switch`) with a very small x86-only set (`system/check-disk`, `console/screen`).
- **Coverage gap:** CHR lacks Wi-Fi hardware, so some packages (`wifi-qcom`, `zerotier`, architecture-specific extras) do not appear in inspect output even though the HTML docs cover them.

### Product matrix CSV

- **Source:** Manual browser export from <https://mikrotik.com/products/matrix>.
- **Format:** UTF-8 BOM CSV, 34 columns. `routeros_stats` reports the built DB's device count.
- **Location:** `matrix/2026-12-20/matrix.csv`; snapshots are date-stamped and committed. The path lives in exactly one place in code — `MATRIX_CSV_RELATIVE_PATH` in `src/paths.ts` — because five entry points read it and must agree; committing a new `matrix/YYYY-MM-DD/` without bumping that constant is a silent no-op.
- **Download path:** Use the site's export/download control, choose **All**, and save to `matrix/<ISODATE>/matrix.csv`.
- **Normalized fields:** RAM and storage are parsed to integer MB columns during extraction for structured filters.
- **Naming caveat:** Product names differ across the matrix, product codes, product-page slugs, and docs. Alias coverage is intentionally iterative rather than treated as solved.
- **Matrix = the *current* core-device set (load-bearing assumption).** MikroTik's product matrix lists actively-sold routers/switches/APs, so matrix membership is treated as the authoritative "current core device" signal — as distinct from the wider off-matrix universe (`hardware_catalog`), which is mostly discontinued gear plus accessories/modules/series pages. Grounded 2026-07-13 against the `discontinued` flag on `mikrotik.com/product` pages: **0 of 74** matrix-linked www products are discontinued, vs **54%** of off-matrix www products and **~95%** of off-matrix `kind = device` pages. This is why downstream surfaces can default to matrix-only ("current") and treat off-matrix as an opt-in legacy/derivative tier. See `briefings/B-0021-off-matrix-nomenclature-derivative-parts.md` and issue #70.
- **Leaving the matrix is not leaving the catalog.** A product MikroTik stops listing leaves `devices` but should stay in `hardware_catalog` as discontinued, with specs from its www page, so lookups by name or code still answer. A product with its own /hardware page gets that row automatically, under that page's `hw-<slug>` id (LHG XL 5 ac became `hw-lhg-xl-5-ac`), so its old matrix `rosetta_device_id` is not kept. One documented only on a shared page (a combined page, or a series page matched by other matrix rows) needs a curated `www_rows` entry in `hardware-www-map.toml`, which keeps the old matrix id; without it the product only reaches the drop ledger, which is how Groove 52 and SXTsq 5 ac went missing after the 2026-10-03 snapshot (#240).

### Product test results and block diagrams

- **Source:** Individual product pages at `https://mikrotik.com/product/<slug>`, parsed server-side with linkedom.
- **Coverage:** most matrix devices have benchmark tables (about 140 of 155 when last counted) and most expose block diagram URLs; `routeros_stats` has current counts, and the release gate floors `device_test_results` at 2,000 rows and block diagrams at 80 devices.
- **Benchmarks:** Ethernet bridging/routing at 64/512/1518-byte packets and IPSec throughput at 64/512/1400-byte packets with multiple cipher/config combinations.
- **URL slugs:** Slug discovery is the fragile part. The extractor tries several generated variants per product, including product-code forms, `plus` substitutions, and Unicode superscript normalization.
- **Storage shape:** Benchmarks live in normalized `device_test_results` rows, not JSON blobs, so cross-device filtering/sorting stays SQL-native.

### Agent skills (`tikoci/routeros-skills`)

- **Source:** [tikoci/routeros-skills](https://github.com/tikoci/routeros-skills), a community-created and human-reviewed corpus for agents.
- **Content:** 18 skills, roughly 30K words total, with YAML frontmatter and optional `references/` documents.
- **Attribution boundary:** Skills are explicitly **not** official MikroTik docs. Every resource read prepends provenance so agents can distinguish textbook facts from guide-style advice.
- **Extraction:** `src/extract-skills.ts` supports GitHub API fetch, `--local`, and `--from-cache`. CI builds fetch from GitHub; cached `skills/` content supports offline rebuilds.

## Historical Corpus Snapshot (legacy Confluence)

These figures are the March 2026 legacy Confluence snapshot shape — retired as the default prose source since the Docusaurus cutover (T-0035/T-0036). Kept here for historical reference; the current pipeline builds from `manual.mikrotik.com` instead (see "Docusaurus manual (current primary prose corpus)" above). Use `routeros_stats` for live counts on a built database.

- **Pages:** 317 Confluence-export pages with breadcrumb paths and legacy help.mikrotik.com URLs.
- **Text + code:** ~515K words and ~14K RouterOS code lines.
- **Callouts / sections / properties:** 1,034 callouts, 2,984 sections, 4,860 properties.
- **Command tree:** ~40K command entries plus 46 tracked RouterOS versions.
- **Linking coverage:** About 92% of command dirs link to a documentation page.
- **Hardware corpus:** 156 devices and 2,874 benchmark rows.
- **Supplemental corpora:** Parsed changelogs, 538 YouTube video records, archived Dude pages, and 8 community skill guides.

## Key Decisions

### v6 is out of scope

No inspect.json data exists for RouterOS v6. The documentation covers v7 only. Syntax, commands, and major subsystems (routing/BGP, firewall, bridging) all changed in v7 — v6 answers from this DB are significantly less reliable. Document as unknown territory in tool descriptions. Oldest version with command data is 7.9.

### Version accuracy degrades below long-term

The HTML docs aren't versioned — they reflect the then-current long-term release (~7.22, specifically 7.22.1 at export time). They don't pin to a version. This is why the extraction pipeline is careful about version tracking: the `commands` table and `command_versions` junction table provide structured version data that the prose docs don't.

**Accuracy tiers:**

- **Current long-term and above:** High confidence. Docs + command tree align well.
- **7.9–older stable:** Command tree data exists, but docs may not reflect older behavior. Callouts sometimes note version-specific differences — this is why we extract them.
- **Older than current long-term:** MikroTik does not backport fixes below the current long-term release. If a vulnerability is found in e.g. 7.11 and fixed in 7.11.1, it might get backported to the long-term branch but not to older stable branches. Recommend upgrading to at least the current long-term.
- **Below 7.9:** No command tree data at all.
- **v6:** Different syntax, different subsystems. Answers will be unreliable.

### RouterOS version scheme

MikroTik publishes current versions per channel at predictable URLs:

```text
https://upgrade.mikrotik.com/routeros/NEWESTa7.stable
https://upgrade.mikrotik.com/routeros/NEWESTa7.long-term
https://upgrade.mikrotik.com/routeros/NEWESTa7.testing
https://upgrade.mikrotik.com/routeros/NEWESTa7.development
```

Each returns a plain-text response with the version string (e.g., `7.22.1`). The **long-term** channel is our northstar — docs align best with whatever version is current there. The actual version at extraction was ~7.22.

### Version tracking stores each distinct version list once

`command_versions` reads as a (command_path, ros_version) junction — not per-version columns or per-version rows in `commands`. This scales to hundreds of versions without schema changes. It is a view: as a real table it was 3M rows and 81% of the DB, but only 131 distinct version lists cover all 49,506 paths (v0.12.2), so `command_version_sets` holds each list once and `command_path_sets` points every path at one. That took the DB from 492 MB to 95 MB with the same rows, which is why the history is kept in full instead of pruned to one patch per minor (B-0027). The `commands` table holds only the primary version (latest stable at extraction).

### Primary version = latest stable

The `commands` table is populated from the latest stable version. All other versions go into `command_versions` only (via `--accumulate` flag). This means `browseCommands()` always shows current-stable, while `browseCommandsAtVersion()` can show any tracked version.

### All versions extracted, filter at query time

Retain extracted history including betas and RCs. Prefer more data over less. The `channel` column in `ros_versions` allows filtering to stable-only if needed.

### FTS5 for text, SQL WHERE for structured queries

Pages, callouts, and properties use FTS5 with `porter unicode61` for natural language search. Device specs use a different strategy: `devices_fts` uses `unicode61` **without** Porter stemming, plus a LIKE-based substring fallback before FTS.

**Why no Porter for devices:** Product names/codes are model numbers (RB1100AHx4, CCR2216-1G-12XS-2XQ, C53UiG+5HPaxD2HPaxD), not natural language. Porter stemming is unpredictable on alphanumeric identifiers — it could mangle "RB1100AHx4" in ways that break matching. Plain `unicode61` gives case-folding and Unicode normalization without destructive stemming.

**Why LIKE fallback:** FTS5 does whole-token matching, so searching "RB1100" won't find token "RB1100AHx4". FTS5 prefix queries (`RB1100*`) handle the case where the search term is a prefix of a token, but LIKE handles arbitrary substrings. For 156 devices this is instant — no index overhead concerns. The search cascade is: exact match → LIKE substring → FTS prefix → FTS OR fallback → structured filters only.

### MCP resources complement tools, they do not replace them

VS Code Copilot surfaces MCP resources through explicit UI flows such as Add Context > MCP Resources and the MCP: Browse Resources command. That makes resources a good fit for bulk, read-only datasets that users want to attach deliberately for reporting tasks, such as CSV exports of benchmarks or device catalogs.

They are not a cure-all for context pressure. Attaching a large resource can still consume significant context, so tools remain the right default for ranked, filtered retrieval. The split is:

- **Tools** for targeted queries, ranking, filtering, and iterative drill-down
- **Resources** for whole-dataset export or deliberate reporting workflows

This is why rosetta exposes the device test and device catalog CSVs as resources but keeps `routeros_search_tests` and `routeros_device_lookup` as the main interactive paths.

### Callout FK ordering

Callouts have FK to pages. On re-extraction, delete callouts before pages. `extract-html.ts` handles this.

### Extra-packages and inspect.json coverage

RouterOS ships a base image (`routeros.npk`) and optional **extra-packages** (`iot.npk`, `container.npk`, `zerotier.npk`, `gps.npk`, `wifi-qcom.npk`, etc.). The term "extra" comes from MikroTik's download page: users download `routeros.npk` plus an `extra-packages.zip` containing the extras. Despite the name, some extras aren't optional — Wi-Fi driver packages like `wifi-qcom.npk` are required for wireless to function on hardware using that chipset. The current way to install extra packages in RouterOS is via `/system/package/enable <name>` after running a version check that fetches the available list.

The `inspect.json` files from restraml are generated via GitHub Actions that run RouterOS CHR under QEMU. Two builds are performed per version:

1. **Base build** — only `routeros.npk` → published at `<version>/inspect.json`
2. **Extra build** — all extra-packages available on CHR → published at `<version>/extra/inspect.json`

We prefer the `extra/` variant (see `extract-all-versions.ts` which checks for `extra/inspect.json` first). However, the extra-package list is architecture-dependent — CHR (x86_64) has most packages but misses some:

- **Wi-Fi driver packages** (VMs don't have wireless hardware, but MikroTik devices have several different wireless drivers)
- **zerotier.npk** and potentially other third-party integrations
- Architecture-specific packages not available on CHR

The documentation pages cover all packages regardless of architecture, so the HTML extraction has broader coverage than inspect.json for extra-package commands. See BACKLOG.md for the gap analysis item.

### `schema_nodes` — multi-arch command tree with enrichment

`deep-inspect.json` files from [tikoci/restraml](https://github.com/tikoci/restraml) carry richer data than `inspect.json`: dual-arch (x86/arm64) command trees, `_completion` objects with valid argument values (11K+ args), and extended `_meta` provenance. The `schema_nodes` table stores this enriched data alongside the existing `commands` table.

**Key design decisions:**

- **`commands` regenerated, not replaced.** `extract-schema.ts` populates `schema_nodes` first, then regenerates `commands` + `command_versions` from it (Option B from the plan). This is the zero-downstream-churn path — all existing queries in `query.ts`, `browse.ts`, and `link-commands.ts` work unchanged.
- **Sparse `_arch` column.** NULL means both architectures have the node; `'x86'`/`'arm64'` means platform-specific. No per-arch row duplication in `schema_node_presence`.
- **`_attrs` catch-all for completion.** `_completion` data stores as `{ completion: { "no": { style: "arg", preference: 96 }, ... } }` in `_attrs` JSON. Shape is stable but could evolve, so it lives in the catch-all until we're confident enough to promote to columns.
- **desc decomposition.** `desc_raw` is parsed into structured `data_type`, `enum_values`, `range_min`/`range_max`, `max_length` — making "what type does this arg take?" answerable via SQL without NLP.
- **`dir_role` derived deterministically.** `'list'` (has cmd children), `'namespace'` (only dir children), `'hybrid'` (both). Derived at import time from child types.
- **`_package` placeholder.** Column exists but is NULL until restraml emits `_package` metadata per node. No schema migration needed when it arrives.

### `_completion` data — now available

[tikoci/restraml PR #35](https://github.com/tikoci/restraml/pull/35) shipped and `argsWithCompletion` jumped from 0 to 11K+. Completion objects on `arg` nodes have `{ [value]: { style, preference, desc? } }` with 17 style types (`none`, `arg`, `dir,flag-title`, `syntax-meta`, etc.). Stored in `schema_nodes._attrs` as JSON. Exposed in `browseCommands()` and `browseCommandsAtVersion()` responses. Future: promote to structured columns once the shape is confirmed stable across versions.

### CLI Reference overlay: source vs inspect identity

The CLI-Reference overlay (`cliref_*` tables, issue #124) ingests `manual.mikrotik.com/docs/cli-reference/*` as a **source-faithful, version-less** layer *beside* the `inspect.json`-derived `schema_nodes` tree — never folded into it. The design rationale (full history: `briefings/B-0016-cli-reference-overlay-design.md`):

- **An entry has a path; a field does not.** The CLI Reference has exactly three entry kinds — Directory, Settings Directory, Command (1,094 entries across 1,087 pages as of 2026-10-06; see "CLI-Reference source reshaped" below). A heading path identifies one entry. Its Argument / Read-only Argument rows are *named fields* of that entry, and its Flag rows are print-output markers. `inspect.json` is a different tree whose `arg` nodes are serialized at coordinates like `/ip/address/add/address` — but that does **not** make the field's path `/ip/address/address`. So `cliref_fields` has a name and an entry FK, never a path. The field→inspect mapping is genuinely many-to-many (for example, `certificate.name` appears under seven commands). Only settable `Argument` rows participate; a same-name inspect input is not evidence that a `Read-only Argument` output field is the same thing.

- **Store the entry link; compute the field links.** `cliref_entry_schema_links` is a stored table because it carries the non-derivable exact-vs-alias resolution. Field links are a **`CREATE VIEW`** (`cliref_field_inspect_links`), never stored: they are fully derivable from (entry link + field name + inspect subtree), and *storing* them would pin the version-less overlay to one versioned `schema_nodes` snapshot, going stale silently on every RouterOS-version rebuild. The view stays correct by construction.

- **Occurrence identity, not semantic keys.** The source repeats four complete heading paths on one page (alternate hardware shapes) and 21 `(entry, kind, field name)` combinations, sometimes with different raw types. So identity is `id` + `source_order`, never a `UNIQUE` on path or name.

- **Aliasing is auditable, never silent — and scoped.** The manual used to leak internal module segments into headings (`caps-man/acl/access-list` → real `/caps-man/access-list`). The linker resolves these by dropping a single *internal* segment (never the root menu or leaf command — dropping the leaf would false-alias a genuinely-absent submenu onto its parent), stores `match_kind='alias'` with a human-readable `match_detail`, and leaves the source path unchanged. Ambiguous drops stay manual-only rather than guessing. The droppable-segment allowlist is **positional, not global** (#136): a segment is never dropped when the prefix ending at it is itself a published entry, because that makes it a real menu at that point in the path — `interface/ethernet/poe` and `interface/ethernet/switch/qos` are real hardware-gated menus, and dropping them linked PoE and QoS commands to the disjoint SFP/switch-port ones. 967 exact / 0 alias / 110 manual-only on the current corpus. Manual-only entries are first-class: they document commands a CHR `/console/inspect` cannot self-report (build-flag or hardware-gated menus), which is the overlay's whole point.

- **CLI-Reference source reshaped — discovery is a union, and its gap must fail loud (#137).** MikroTik decomposed the module pages (`interface/ethernet.md` with 62 headings) into per-command leaf pages whose slug *is* the CLI path, so a page now carries one entry (1,063 of 1,070 when #137 landed, 1,080 of 1,087 on 2026-10-06; the 7 exceptions publish two `syscap`-gated variants of one path, e.g. `musicswitch` vs `rbswitch`). Two consequences are durable. First, `source_parent_id` is now uniformly `NULL` — it is intra-page heading ancestry, and a one-heading page has none; `toc_group` (URL parent) is what remains for grouping. Second, and the reason this was a bug rather than a refresh: **the sitemap serves a branching menu as a trailing-slash category URL with no `.md` of its own**, while the menu's own Directory entry is published at `<dir>/<basename(dir)>.md` (`app/` → `app/app.md`) and appears only in `llms.txt`. Sitemap-only discovery therefore dropped 256 of 1,070 leaves — ~24% of the corpus, and the field-heavy quarter (fixing it moved fields 5,944 → 10,938). Discovery is now the union of both inventories, and `V-cliref-discovery` asserts every category dir contributes its leaf, so the next inventory change fails the build instead of quietly shrinking the corpus. (It did, on 2026-10-06: the menu pages moved to `<dir>.md` and the gate now accepts either shape.) The earlier "generated category stubs — every `.md` variant 404s" note was verified against the old corpus with the wrong candidate URLs; a 404 on a *probe* is evidence about the probe, not about the page.

- **`schema_nodes.inspect_type`.** Ingesting the overlay surfaced that `extract-schema.ts` collapses RouterOS' raw `path` node type to `dir`. The new `inspect_type` column preserves the raw `path`/`dir`/`cmd`/`arg` class while `type` keeps normalizing, so the crosswalk can reason about the real classification without breaking existing `type` consumers.

- **`raw_type` stays unparsed.** Enums (`enum (a | b)`), ranges (`num { 0..7 }`), and composites are kept verbatim; retaining each page's exact source Markdown (hashed) makes that deferral lossless rather than destructive.

### What each store is authoritative for — the layering model

B-0024 step 6 measured the vocabularies of the three stores against each other and found they are not
three views of one model; they are **three different layers**. Recorded here because it governs which
store should be the base for any future alignment work, and because two of the three facts are easy to
assume wrongly. Regenerate with `bun run src/eval/vocabulary-alignment.ts`.

| Store | Layer it models | Authoritative for | Blind to |
|---|---|---|---|
| `cliref_*` (version-less overlay) | the **element** layer — paths, named fields, platform/capacity | settable-vs-read-only (`field_kind`), `package` / `conditions` / `syscap`, hardware-gated menus | verbs, per-version presence |
| `schema_nodes` / `commands` (inspect) | the **CLI/expression** layer on top | verbs, per-version and per-architecture presence, settable inputs | read-only state, anything absent from the dumped architecture |
| `pages` / `sections` / `properties` (prose) | the **human** layer | descriptions in context — sections, callouts, examples | structure; it has no command coordinate at all (B-0024) |

Three measurements behind that table, each of which contradicts a plausible assumption:

- **The overlay has commands but not the CRUD verb layer.** Of its 441 `Command` entries, exactly **two**
  end in a standard CRUD verb (`app/remove`, `task/add`). The rest are *named operations* —
  `system/reboot`, `ip/dhcp-client/renew`, `interface/wifi/monitor`,
  `ipv6/firewall/filter/reset-counters-all`. So the overlay enumerates elements and the operations that
  are not derivable from them; it does not enumerate `add`/`set`/`print` per menu.

- **inspect is where the verbs live**, and it has them in bulk: `print` 540, `get` 539, `export` 442,
  `reset`/`edit` 433, `set` 428, `remove` 326, `add` 301, `enable`/`disable` 248 each, `unset` 145.

- **inspect's `arg` rows are a verb's *inputs*, which is not the same as a menu's fields.** Under
  `add`/`set` they are the settable properties (`/interface/bridge/add` → 51 args). Under `print`/`get`
  they are **CLI options**, not read-only state: `/interface/bridge/print` yields `detail`, `count-only`,
  `where`, `without-paging`, …, and `/interface/bridge/get` yields `as-string`, `number`, `value-name`.
  Read-only state fields are therefore absent from inspect **entirely** — `running`, `rx-packet`,
  `tx-byte`, `last-seen` and `actual-mtu` each appear **0** times as an `arg` anywhere in the tree.

The consequence is the B-0024 step 6 result: of the 1,271 property rows inspect has never heard of,
**52.7% are read-only fields it cannot represent** and **22.0% are settable fields absent from the
architecture that was dumped** (CRS1xx/2xx switch pages alone contribute 191; `/interface/ethernet/poe`
has 0 rows in `commands`). Only 24.3% are unknown to the overlay as well.

**Design direction, not yet a commitment.** This points at using the overlay as the **base** for paths
and attributes, with verbs filled in from inspect where they exist, and prose supplying descriptions —
rather than treating the inspect tree as the spine and everything else as enrichment. Two things gate
it, and neither is settled here: whether the overlay's path vocabulary can host inspect's verbs without
a new alias layer (a canonicalization question, tracked against `centrs`' `explain` work — see
`canonicalize.ts` below and the cross-references section), and whether `properties` can be given a
command coordinate at all (B-0024's open question). The reading that the overlay's verb-less,
field-typed shape reflects a WinBox/C-struct-style internal model is plausible and consistent with
everything above, but it is a **hypothesis about the upstream source**, not something this repo has
verified.

**The overlay answers property lookups beside the manual (#169, B-0025).** Upstream is moving
property tables out of manual pages and into the CLI Reference, where many fields carry their own
description. By October 2026, DNS, DHCP, NAT, IP addresses, routes, users, the scheduler, NTP and
`/system/note` had no prose table left. `lookupProperty` therefore consults `cliref_fields` at the
exact entry path only:

- An overlay row with a description leads unless the prose has a `high` row. A `medium` prose row
  is often a neighbouring menu's, such as the bridge firewall answering `/ip/firewall/filter`.
- A blank overlay row leads only when the prose has nothing better than `low`. 54% of settable
  overlay fields are blank, mostly Wi-Fi, and there the manual still holds the only description.

`explainCommand` reports a blank overlay answer as `no-description` (the argument is listed, so it
exists; only its description is missing) rather than as documented, and
also tries a command's own entry (`tool/fetch`). Overlay rows are labelled
`source: "cli-reference"`, so their missing version data is never mistaken for a prose row's.
Read-only fields are never accepted as settable arguments, for the same reason they are excluded
from the inspect crosswalk. This is an ordering rule, not the base-layer redesign above (B-0025
option D, still open), and it adds no join between the stores. `V-explain-grounding` makes the next
table move fail release QA instead of reaching an agent.

### CSV requires manual download

The old `curl -X POST -d "ax=matrix"` API is dead (late 2025). MikroTik's product matrix is now a Laravel Livewire/PowerGrid table. Export via browser: visit `mikrotik.com/products/matrix`, click export, choose "All". The column schema is the positional mapping in `src/extract-devices.ts` (`main()`), which assumes the export's header row as committed in the dated `matrix/<YYYY-MM-DD>/` snapshots.

### Product page test results + block diagrams

MikroTik publishes ethernet & IPSec benchmark tables and hardware block diagram images on individual product pages (`mikrotik.com/product/<slug>`). These are server-side rendered HTML (Laravel Livewire), parseable without JavaScript. Tables use `class="performance-table"` with CSS classes encoding packet size and metric type (`kpps size1518`, `mbps size512`).

**Slug discovery is the hard part.** MikroTik's product URL slugs follow no consistent pattern — some use lowercased product names with underscores, some use product codes with original casing, `+` sometimes becomes `plus`, sometimes `_`, sometimes nothing. Unicode superscript characters (², ³) in product names translate to regular digits. The extractor generates 4–6 candidate slugs per product and tries them sequentially. 15 products (mostly kits, bundles, discontinued) have no discoverable page. This is inherently fragile — MikroTik could change slugs or page structure at any time.

**The scrape fails loud, never quiet (#218).** next.123 shipped an empty `device_test_results` table after mikrotik.com 503'd the whole run, because every failure mode exited 0. Each product now classifies as ok / missing (every slug variant 404'd) / hard error (anything else surviving retries — including a 200 page with no benchmark rows and no block diagram, which is a soft-404, bot-wall page, or markup drift rather than a benchmark-less product), and the run exits non-zero on an empty result, over 10% hard errors (healthy: 0), or over 15% missing (healthy baseline 7/155 ≈ 5% genuine discontinuations, so 15% is ~3× headroom while a slug-scheme change drives missing toward 100%). A 15-minute global fetch deadline bounds hung-host CI burn (~17 minutes worst case instead of ~80). Nothing is written before the verdict passes, so a failed run keeps the previous table intact, and the release db-content gate floors the table at 2,000 rows as a second backstop.

**Test results live in `device_test_results`** (normalized: one row per device×test_type×mode×config×packet_size) rather than denormalized JSON blobs. This enables SQL filtering (e.g., "show all devices sorted by routing throughput at 512-byte packets"). Results are auto-attached to device lookups for exact/small result sets — no separate tool needed.

**Block diagram URLs** are stored on the `devices` row as `block_diagram_url` (CDN PNG URL), not downloaded locally.

### Manual-site versioning needs a new design

The old "wait for a second HTML export" plan is obsolete because the Confluence export stream has ended. Docusaurus pages should use stable URL paths plus content hashes for identity/version metadata. CLI Reference pages need separate provenance because they are generated from `/console/inspect`-derived data and may be updated independently from narrative docs. See `briefings/B-0012-docusaurus-manual-migration.md` before changing extractor schema or MCP/TUI result contracts.

### Changelogs: parsed entries, not blobs

MikroTik publishes per-version changelogs at `https://download.mikrotik.com/routeros/{version}/CHANGELOG` as plain text. Each entry is one `*)` (regular) or `!)` (breaking) line with a category prefix (subsystem name before ` - `). We parse into one row per entry rather than storing the whole changelog text per version — this enables FTS search across entries, category filtering, and breaking-only queries. The `is_breaking` flag corresponds to `!)` entries only; security-related entries are findable via FTS keyword search (no separate flag). Multi-line entries are concatenated into a single description. No FK to `ros_versions` — changelogs may be fetched for patch versions not in the command tree.

### Skills: dual-corpus RAG with attribution boundary

Agent skills from tikoci/routeros-skills are community-created supplemental guides, not official MikroTik documentation. The integration maintains a clear **attribution boundary**: every skill response (MCP resource read, TUI display) prepends a provenance header explaining the content is AI-generated, human-reviewed, may contain errors, and should be verified against official docs via `routeros_search`/`routeros_get_page`.

**Why resources, not tools:** Skills are complete documents (~2K–8K words each), not search results. With under 20 skills, there's nothing to search — agents browse a listing and read one. MCP Resources (`rosetta://skills/{name}`) are the right surface: deliberate context attachment, like the schema and CSV resources. This avoids adding tool #17, aligning with the North Star consolidation direction. If the corpus grows beyond ~20 skills, FTS5 is pre-built for future integration into the unified `routeros_search` via `related.skills`.

**Why include community content in an "unopinionated" project:** Rosetta's primary corpus is authoritative MikroTik docs. Skills are opinionated guides written for agents. The provenance system keeps them clearly separated — agents can choose how much weight to give each. The pattern is textbook + study guide: the system labels which is which. Since RouterOS training data is limited, having curated practical guidance available (with appropriate caveats) is net positive for agent effectiveness.

**Extraction:** GitHub API fetch at build time (in CI). Supports local path (`--local`) for development and `--from-cache` for offline/cached mode. Skills update when a new DB is built — no automatic sync.

### `canonicalize.ts` — vendoring intent and DB-backed verb resolver

`src/canonicalize.ts` parses any RouterOS-CLI-shaped input (well-formed scripts, prose, markdown, partial fragments) into `{ path, verb, args }` tuples. It is intentionally a **vendored module** rather than a published library. The same module is mirrored in [tikoci/lsp-routeros-ts](https://github.com/tikoci/lsp-routeros-ts) — the goal is shape parity, not code reuse.

**Why vendoring instead of a shared library:**

- Each consumer has different *data backends*. rosetta is offline but has the full `commands` table — every cmd verb at every menu, version-tagged. lsp-routeros-ts is online (it can ask `/console/inspect`) but has no prospective knowledge of paths until it tests them. A shared library would have to settle for the lowest-common-denominator data model.
- The "RouterOS logic" — tokenizer, scoping rules for `[…]` / `{…}` / `;`, path resolution, `..` navigation — is universally true. We want this part to stay aligned across consumers so that what we learn in one repo flows back to the others by manual diff, not a release cadence.
- The pure-module split lets each consumer plug in its own verb classifier. The parser asks "is `info` a verb at `/interface/wifi-qcom`?" via `CanonicalizeOptions.isVerb`. rosetta answers that with a SQL query against `commands`; lsp-routeros-ts answers with a static `verbs.json` (planned: see issue #4) augmented by classifications observed in `/console/inspect highlight` responses; standalone callers omit the option and get the small built-in universal-verb-set heuristic. The universal set remains active even when a resolver is supplied because the command tree does not enumerate every helper verb (for example `find`) under every parent path.

**rosetta-side wiring:** `src/canonicalize-resolver.ts` exports `makeDbVerbResolver(db)` returning an `(token, parentPath) => boolean` function backed by `SELECT 1 FROM commands WHERE name=? AND parent_path=? AND type='cmd'`, with per-resolver in-memory caching. `searchAll()` builds the resolver lazily and threads it through `classifyQuery({ isVerb })`. The pure module stays DB-free; the adapter is the only place that imports `bun:sqlite`.

**Hardening roadmap (issue #5, H1–H8):** H4 (this resolver), H6 (`extractMentions`), H7 (BOM/ZWSP), and H8 (confidence flag) shipped. H1 (lenient mode for prose-shaped input), H2 (`Tok.Var`), H3 (paren expression scope), H5 (`source={…}` as block value) remain — they all preserve the same `CanonicalizeOptions` shape so downstream consumers can pick up improvements by diff.

## Command validation pipeline — explain / validate / run

The cross-tikoci RouterOS command direction is a three-tier pipeline, not an API-to-MCP one-tool-per-endpoint mapping.

| Tier | Scope | Connects to a router? | Trust property |
|------|-------|-----------------------|----------------|
| **1. Rosetta** | Offline docs, command tree, properties, devices, changelogs, glossary, and skills. | **No.** | Read-only SQL-as-RAG over a baked SQLite DB. Rosetta does not modify or connect to a router. |
| **2. Validator** | Canonical command/script form, argument validation, version/package/arch notes, changelog warnings. | **No.** | Read-only reasoning over rosetta + restraml `deep-inspect.json`/schema data. |
| **3. Runner** | Executes validated RouterOS commands through REST, SSH, native API, or serial. | **Yes.** | Separate write-capable component with auth, dry-run, audit log, idempotency hints, and server-side re-validation. |

This split preserves rosetta's load-bearing trust claim while still giving agents a path from documentation to safe execution. A user can install tiers 1+2 and get useful syntax/version/package reasoning with zero router blast radius; tier 3 is an explicit, separate opt-in.

### Why endpoint-shaped MCP is not the answer

RouterOS has a very large, version-sensitive REST/CLI surface. Exposing every endpoint or menu+verb as an MCP tool is faithful to the API but poorly matched to how LLMs fail:

- Tool count explodes, reducing selection accuracy and causing descriptions to be truncated.
- Models are forced to fabricate exact property names (`disabled`, `chain`, `name`, and many overloaded menu-specific args) at the moment a call leaves the model and hits a router.
- "Ask docs first" disappears; wrong guesses become real router calls instead of validation errors or suggestions.

The better surface is compact and command-shaped: accept RouterOS CLI/script-like input, canonicalize it, annotate it with docs/schema/version context, and return typed warnings/errors the agent can fix and retry. The working reference pattern is the tikapp WebMCP flow in `restraml/docs/tikapp.html`: a write-shaped call validates immediately, returns `{ ok, valid, errors[] }`, and tells the agent to retry with corrected input until valid.

### Rosetta-owned pieces

Within rosetta's read-only scope, the ordered path is:

1. **`routeros_explain_command`** — shipped. Bundles what used to require `routeros_search` + `routeros_lookup_property` + `routeros_command_version_check` + `routeros_search_changelogs`: canonical path/verb/args, confidence, property matches, warnings, docs, changelogs, and version checks.
2. **Confidence plumbing** — shipped. `searchAll().classified.command_path_confidence` and `lookupProperty()` row confidence support downstream validation gating.
3. **Package metadata** — pending. `schema_nodes._package` exists as a placeholder; once restraml emits package provenance, command responses can distinguish "invalid command" from "valid command, package not installed/enabled."
4. **`routeros_validate_command`** — future. Same input family as `_explain`, but with target context (`target_version`, model/arch/package context) and `warnings` promoted to typed `errors[]` when the target makes them blocking.
5. **Bulk validation** — future. Validate scripts as ordered command lists, including read/modify/delete classification and cross-command dependencies.
6. **Code-mode / compact bulk helpers** — future research. Useful for large script audits, but only after validation primitives exist.

Validator output should carry explicit provenance such as `validated_against: { ros_version, arch, inspect_source, package_check }` so the human and agent know which facts were actually checked.

### Where rosetta ends

Rosetta may return commands an operator or runner could execute, but it must not execute router-specific commands or connect to a user's router. Network calls inside rosetta stay limited to documented, read-only public endpoints such as MikroTik's version channel files. Anything that needs router credentials or changes router state belongs in tier 3.

### External benchmark feedback loop

[tikoci/bench-routeros-tools](https://github.com/tikoci/bench-routeros-tools) is the benchmark harness that compares agentic RouterOS approaches. It treats rosetta as one grounding source alongside baseline model knowledge, skill-file context, and live-device checks. Its reports are **pilot evidence**, not rosetta's CI contract, but they are useful regression signals when changing retrieval, skills, `routeros_explain_command`, or future validation surfaces.

Durable lessons from the May 2026 live pilots:

- Retrieved rosetta context helped weaker models across vendors (`gpt-4.1`, Claude Haiku), but context was neutral or harmful for stronger/noisier models. Retrieval should stay task-aware and result-budgeted rather than "dump more context".
- Raw rosetta snippets beat skill-file framing in the Claude pilot. Keep the skill attribution boundary visible and avoid treating community skills as authoritative command truth.
- `route-blackhole` exposed a validation-tier gap: `/console/inspect` accepted both `blackhole=yes` and bare `blackhole`, while runtime execution on CHR accepted only the bare flag. Future `routeros_validate_command` output must say what was checked (`schema/static` vs runtime/device) and should not imply execution truth from inspect alone.
- Model price/tier did not monotonically buy RouterOS command correctness. Benchmark feedback should remain model-agnostic and device-grounded instead of optimizing docs for one current frontier model.

Use benchmark findings to seed fixtures and backlog items, not to weaken rosetta's trust boundary: rosetta remains tier-1 read-only documentation and schema context.

### Rosetta vs prompt steering and skills

Now that the official manual publishes machine-readable copies (`llms.txt`, per-page `.md` — see B-0012), a plain prompt or SKILL.md can steer any web-capable agent at the docs with zero install. That is not a substitute for rosetta; it is the bottom rung of a ladder (prompt steering → skill → rosetta → centrs) where each rung trades per-query cost and structure for ease of adoption. The bench data keeps this honest: the steering workflow cites real pages reliably but costs ~28K tokens just to fetch the `llms.txt` index and still misses every device-truth trap, while rosetta answers in one call from a ~6.3K always-on surface with version-aware, structured results. Since the vendor gives the prose away, rosetta's moat is **structure + versions + linking**, not "has the docs" — so every result should carry its live `manual.mikrotik.com` `.md` URL (rosetta as the best steering engine, not a steering competitor), the MCP surface should consolidate toward what steering can't replicate, and skills should be treated as *distribution* for rosetta's engine (one-shot CLI mode, T-0032) rather than a rival knowledge store. Full argument and grounding: `briefings/B-0013-steering-skills-rosetta-positioning.md`.

## Deployment strategy and MCP client diversity

MCP-client diversity is the deployment gate for cross-tikoci RouterOS tooling. Claude Desktop, Claude Code, VS Code Copilot, Copilot CLI, Codex, Cursor, and web clients all use different MCP config conventions. `bunx @tikoci/rosetta` collapses the runtime story, but not the config story; adding a separate validator and runner can multiply that burden.

Design constraints:

- **Bun remains required** for rosetta (`bun:sqlite`, `Bun.serve`, compiled binary path, and existing package/runtime assumptions).
- **Trust boundaries must be visible at install time.** Users must be able to tell which tools are read-only and which touch a router.
- **Do not grow one giant tool server by default.** A single `tikoci` MCP identity with rosetta + validator + runner tools would reduce config blocks but risks bloating the tool surface and blurring the read/write trust line.
- **Copilot/VS Code is the primary curated path today, but not the only client.** Claude-oriented docs still matter because Claude Code and Claude Desktop are used in parallel.

Current lean:

1. Keep rosetta's standalone install simple and read-only (`bunx @tikoci/rosetta`, `/app`, binary/container fallback).
2. Treat VS Code / `vscode-tikbook` as the most likely curated host for bundling rosetta + LSP + future validator because it can inject or manage workspace MCP config for the common Copilot workflow.
3. Keep per-client docs for other clients until the burden justifies an installer CLI.
4. Avoid a single write-capable `tikoci` MCP identity unless tooling can label trust boundaries clearly and keep tool selection manageable.

## Cross-References

| Project | Relationship |
|---------|-------------|
| [tikoci/restraml](https://github.com/tikoci/restraml) | Source of `inspect.json` command tree + RAML schema. GitHub Actions run CHR under QEMU to extract command AST via `/console/inspect`, daily checks for new versions. PR #35 adds deep-inspect. Also publishes [GitHub Pages tools](https://tikoci.github.io/restraml/) (see below). |
| [tikoci/routeros-skills](https://github.com/tikoci/routeros-skills) | Source of agent skill guides. Community-created RouterOS domain knowledge for AI agents. 18 skills with YAML frontmatter + markdown body. Embedded in rosetta DB via `extract-skills.ts`. |
| [tikoci/vscode-tikbook](https://github.com/tikoci/vscode-tikbook) | RouterOS script notebook for VSCode. Potential consumer of this DB for Copilot-assisted scripting. |
| [tikoci/lsp-routeros-ts](https://github.com/tikoci/lsp-routeros-ts) | Consumer: hover help, property docs, command path → URL mapping. |
| [tikoci/netinstall](https://github.com/tikoci/netinstall) | RouterOS REST API gotchas (HTTP verb mapping, property name differences). |
| [tikoci/bench-routeros-tools](https://github.com/tikoci/bench-routeros-tools) | Benchmark harness for structural and live-agent RouterOS command-generation tests. Uses rosetta as a grounding source and quickchr/CHR as device truth for selected cases. |

### restraml GitHub Pages tools

restraml publishes all `inspect.json` files and interactive tools on GitHub Pages:

- **Index:** <https://tikoci.github.io/restraml/> — version list, links to raw JSON
- **Lookup:** <https://tikoci.github.io/restraml/lookup.html> — command path lookup across versions
- **Diff:** <https://tikoci.github.io/restraml/diff.html> — diff command trees between two versions
- **Raw JSON:** `https://tikoci.github.io/restraml/<version>/extra/inspect.json` (e.g. [7.22](https://tikoci.github.io/restraml/7.22/extra/inspect.json))
  - Base (no extras): `<version>/inspect.json`
  - With extra-packages: `<version>/extra/inspect.json` (preferred — what we extract)

These tools use client-side JavaScript + GitHub API to navigate the inspect.json data. The lookup and diff tools are relatively popular — they answer questions like "was `/ip/firewall/raw` available in 7.15?" and "what changed between 7.21 and 7.22?".

This project has the same data in SQL form, which is more powerful for programmatic queries but less accessible for quick browser lookups. The two are complementary — the GitHub Pages tools are the public-facing interface, while this MCP server is the agent-facing interface to the same underlying command tree data.

## Distribution

### Compiled binaries (no runtime dependencies)

Testers are network admins, not developers — they won't have `bun`, `make`, or `git`. Compiled single-file executables via `bun build --compile` bundle the Bun runtime, `bun:sqlite`, and all dependencies into one binary per platform (~50–80 MB). Testers download a ZIP, run `--setup`, and paste a JSON snippet.

Cross-compilation from macOS to darwin-arm64, darwin-x64, windows-x64, linux-x64. The `--define` flag injects build-time constants (`VERSION`, `REPO_URL`, `IS_COMPILED`) so the binary knows its version and where to find the DB.

### `import.meta.dirname` problem

Bun bakes `import.meta.dirname` at compile time — a compiled binary looks for `ros-help.db` at the *original build path*, not next to the executable. Fixed by detecting the `IS_COMPILED` build-time constant and using `path.dirname(process.execPath)` instead.

### Database via GitHub Releases

The SQLite DB occupies about 95 MB on disk; compressed asset size varies by release. GitHub Releases has no bandwidth cap for public repos and allows 2 GB per asset. Setup tries the running version's release asset first, then `/releases/latest/download/ros-help.db.gz` as a fallback. Same-tag asset recovery is not automatically detected: users must stop owners and refresh that version/path, while normal corrected content should ship as a new patch.

Alternatives considered:

- **Git LFS:** Bandwidth-limited on free tier, clones include all versions
- **GitHub Pages:** 1 GB site limit, 100 MB per file
- **S3/R2:** Extra infrastructure for a testing release

### Binary doubles as setup tool

The `--setup` flag downloads the DB and prints MCP client config snippets for Claude Desktop, Claude Code, VS Code Copilot, Copilot CLI, Cursor, and Codex. This avoids a separate install script and keeps the tester workflow to two steps: run binary, paste config.

### MCP Registry namespace and publishing

Namespace: `io.github.tikoci/rosetta` — GitHub-based reverse-domain namespace. Requires GitHub OAuth for initial publish (`mcp-publisher login github`), no DNS domain verification needed. Chosen for speed over a custom domain namespace.

Publishing order: official MCP Registry (`registry.modelcontextprotocol.io`) first, then GitHub MCP Registry (`github.com/mcp`). The official registry is metadata-only — `server.json` declares the npm package identity and stdio transport. GitHub MCP Registry is a curated discovery surface.

Version policy: publish registry metadata only on tagged stable releases. `server.json` version must stay in sync with `package.json`. CI automation for registry publish deferred until OIDC auth is configured (see BACKLOG.md).

### Code signing deferred

macOS Gatekeeper and Windows SmartScreen warn on unsigned binaries. For v0.1 testing, documented workarounds are sufficient. Signing can be added when distribution goes wider.

### CI release workflow for provenance

Local `make release` works but builds are only as trustworthy as the laptop. The `release.yml` GitHub Actions workflow live-fetches manual.mikrotik.com's `/docs` tree via `extract-docusaurus.ts --check-counts --strict` (T-0036, cut over 2026-07-08 — the legacy Confluence HTML export pipeline is retired from this workflow entirely, surviving only as the local-only `make extract-legacy-confluence` target), creating a release with a traceable commit SHA, CI log, and DB stats in the release notes. This also prepares for eventual NPM publishing — CI-built artifacts have verifiable provenance.

### OCI image build: Dockerfile + docker buildx

OCI images are built with a standard `Dockerfile.release` + `docker buildx build --push --platform linux/amd64,linux/arm64`. The builder stage uses `--platform=$BUILDPLATFORM` (always the CI host — amd64) and Bun's `--target` cross-compilation to produce the arm64 binary without QEMU emulation. No crane required.

**Why not crane:** Multiple approaches using crane (single-layer hand-crafted tars; `crane append` + jq config modification) were tried and all failed identically on Docker 28's containerd image store — every exec call failed with `no such file or directory` despite `crane export` confirming file contents were correct. The root cause was never diagnosed. Docker buildx is the correct tool for standard images.

**Two Dockerfiles:**

- `Dockerfile` — base image without DB (for local dev use, DB mounted via `-v`)
- `Dockerfile.release` — release image with DB baked in (`COPY ros-help.db /app/`), used by `release.yml` CI

### npm via npmjs.org

Published as `@tikoci/rosetta` to the public npm registry. The canonical install command is `bunx @tikoci/rosetta` — this is the primary recommendation in the README and in `--setup` output.

The `bin/rosetta.js` shim detects the runtime — under Bun it imports `src/mcp.ts` directly, under Node it spawns `bun` as a subprocess (since the server requires `bun:sqlite`). If Bun is not installed, the Node path prints a clear error directing the user to install Bun and use `bunx`. The `files` whitelist includes `bin/`, `src/`, and `matrix/` — no database, no build artifacts. Published from the `release.yml` workflow by npm trusted publishing (OIDC): the `publish` job's `id-token` authenticates `npm publish` and `npm dist-tag`, with no stored npm token, and npm attaches a provenance attestation.

### DB path routing (`src/paths.ts`)

Three invocation modes with different DB default locations:

| Mode | Detection | DB location | Config output |
|------|-----------|-------------|---------------|
| **Compiled** | `IS_COMPILED` build-time constant | Next to executable | Full path to binary |
| **Dev** | `.git` exists in project root | Project root | `bun run src/mcp.ts` with `cwd` |
| **Package** | Neither compiled nor dev | `~/.rosetta/ros-help-<fullVersion>.db` | `bunx @tikoci/rosetta` |

`DB_PATH` env var overrides all modes. Package mode creates `~/.rosetta/` on first run. The `~/.rosetta/` path was chosen over platform-native data dirs (XDG, `~/Library/Application Support`, `%APPDATA%`) for simplicity — same path on all OSes, visible and predictable.

Package defaults are scoped by the full resolved package version, including prerelease counters, so one version never replaces another live client's database (#145). Same-version clients share the file and the download lock. Recursive parent creation before the download lock also covers `DB_PATH` / `--db` overrides (#146).

**Managed generation lifecycle (#151).** Package-mode files are immutable at runtime: downloads are converted to rollback-journal mode before they are published, and clients open them read-only. Each client holds a read transaction on a separate owner connection for its lifetime, so SQLite's own file lock proves liveness and the OS releases it on any exit, including `kill -9`. On startup, and after a refresh, a collector keeps the running version(s) plus the most recently used idle generation, and retires the rest. It retires a file only while holding `BEGIN EXCLUSIVE` (POSIX: renamed aside under the lock, then unlinked). Refresh obeys the same lock and refuses to replace a live file. Two facts forced this design, both measured on macOS: deleting a live DB breaks its readers in every open mode (`SQLITE_IOERR_VNODE`, even `immutable=1`), and WAL-mode clients are invisible to the exclusive-lock probe. So WAL files are never probed or converted in place. The legacy shared `ros-help.db`, which ≤0.11.2 writes on every startup, is never deleted. Its file times move only when an old client starts, not when it queries, so no age rule proves it unowned: a 14-day rule deleted it under a long-running 0.11.2 server, which then failed every call (#165). A WAL-client probe would need an `fcntl` byte-range lock on `-shm`, which Bun and Node do not expose. After 14 quiet days the collector reports the file so the user can remove it. Overrides naming a managed `ros-help-<semver>.db` inside `~/.rosetta/` are rejected, so caller-managed and managed files never overlap. When a newer generation exists locally, the server says so in its MCP instructions and in `routeros_stats` (`newer_local_versions`). This catches configs stuck on a stale package spec. Dev, compiled, and override databases keep read-write WAL behavior and are never collected.

This logic is shared via `src/paths.ts` (used by `db.ts`, `mcp.ts`, `setup.ts`) to avoid divergence between the three path resolution copies. `paths.ts` also exports `resolveVersion()` — reads `package.json` at runtime when the compile-time `VERSION` constant isn't defined, so `bunx @tikoci/rosetta --version` shows a real version number instead of "dev".

## Guiding Principles

These shape all development decisions. If a backlog item or PR conflicts with them, the item is wrong and should be reframed.

### Principle 1 — TUI and MCP are a pair, not a tool and its test harness

The `browse` TUI is a first-class path into the rosetta data, as legitimate as the MCP server. Both surfaces take short, NL-like input and lead the user through the same discovery chain: search → drill-down → related content. The TUI deliberately mimics the MCP tool shape (`s <query>` ≈ `routeros_search`, `page <id>` ≈ `routeros_get_page`, etc.) so improvements on one side reinforce the other.

**Implication:** logic lives in core functions in `query.ts`. `mcp.ts` and `browse.ts` are thin adapters. If a backlog item says "add X to the TUI" or "add X to MCP," first check whether it belongs in core — usually it does.

### Principle 2 — Dual-use is the feature, not a compromise

The TUI's dual role (user tool + test harness for MCP behavior) is deliberate. Gaps visible in `browse` almost always point to gaps in the MCP tool surface. Resist shoving more logic into `browse.ts` or `mcp.ts` — heuristics that could help both audiences belong in `query.ts`.

### Principle 3 — Fewer tools, smarter `routeros_search`

Agents in real sessions typically use `routeros_search` and `routeros_get_page`; anything beyond that is rare. The response is not more tool-description steering — it's making `routeros_search` answer more of the question before the agent asks again. See "North Star Architecture" below.

### Principle 4 — Command/schema work tracks restraml's output shape

The shape of `deep-inspect.json` drives the schema on this side. Structural work, per-arch presence, and completion data are all landed in `schema_nodes`. The `_attrs.completion` catch-all holds completion objects; promotion to structured columns is the next step once shape is confirmed stable across versions.

RouterOS commands have four parts: **Path** (`/ip/`), **Dir** (`/ip/address`), **Command** (`set|print|remove|add`), **Parameters** (named or positional). The `searchProperties()` query function exists for internal use (TUI, restraml enrichment), but was removed as an MCP tool — it was useless without command-tree context. Property data matters for other reasons (feeding restraml's enrichment pipeline).

## North Star Architecture — Unified `routeros_search`

**Status (2026-04-20):** Shipped. `classifyQuery` lives in `src/classify.ts` (pure module, 42 table-driven tests in `classify.test.ts`). `searchAll()` in `src/query.ts` wraps `searchPages` and runs classifier side queries. Both `routeros_search` (MCP) and the TUI `s` command are thin adapters over `searchAll()` per Principle 1. Folded standalone tools `routeros_search_callouts` and `routeros_search_videos` are gone — content surfaces in `related.callouts` / `related.videos`. Tool count dropped 15 → 13.

A single `routeros_search(query)` call that does enough preprocessing, cross-table lookup, and response synthesis that a typical RouterOS question gets a useful, multi-source answer in one roundtrip. Both MCP and TUI route through the same core function.

### Input classifier

Before any FTS query, pre-parse the input with cheap regex-based detectors. Each fires independently:

| Detector | Pattern | Side effect |
|---|---|---|
| **Command path** | `^/[\w-]+(/[\w-]+)*` | Look up in `commands`; return node + children + linked page |
| **Command fragment** | `foo=bar`, `add chain=forward` | Match tokens against `commands.name` and `properties.name` |
| **Version** | `\b7\.\d+(?:\.\d+)?(?:beta\d+\|rc\d+)?\b` | Check `ros_versions`, narrow results |
| **Changelog topic** | Matches a known category | Side query `changelogs` filtered by category |
| **Device model** | `RB\d+`, `CCR\d+`, `hEX`, `hAP`, `CRS\d+`, `CHR` | Side query `devices_fts` |
| **Property name** | Single short lowercase token in `properties.name` | Return property directly (only if no page/command match) |
| **Known topic** | Union of changelog categories + path segments | Soft signal for topic routing |

Detectors are non-exclusive. `bgp 7.22 route reflection` fires **topic**, **version**, and general FTS.

### Enriched response shape

```text
{
  query, classified: { version, topics, command_path, device, property },
  pages: [ ... ],
  cli_reference: [ ... ],   // CLI Reference menus and commands, each with its matched fields
  related: {
    command_node,    // single object (the matched command-tree node), not an array
    callouts, properties, changelogs, videos, skills, commands, devices, glossary
  },
  next_steps: [ ... concrete follow-up calls ... ]
}
```

All array `related` sections cap at 2–3 entries and scale with `limit` (the `relatedCaps(limit)` "hunger knob"). `command_node` is a single object when the classifier identified a command path. Empty sections are omitted.

`cli_reference` is ranked apart from `pages` and caps like `related`, but is always present (#271). MikroTik keeps moving property descriptions off the pages into the CLI Reference, so a menu is often the answer, not background to one. The two lists aren't merged into one ranking: BM25 scores from two indexes can't be compared, and `routeros_get_page` can't open a menu yet (B-0028 → "MCP tools"). A menu's fields are indexed as one document with it, because the words of a question are usually spread over the menu's path and several fields. Only the default tree is indexed.

### Zero-result handling

Never return bare empty results. Run OR fallback → re-run classifier side queries → return "nothing matched — you might try" block with concrete next queries informed by the classifier.

### Tool consolidation target

Baker's-dozen-ish ceiling is now 14 tools: the surface was consolidated from 15 to 13, then `routeros_explain_command` was added deliberately as a read-only bridge for write-shaped CLI questions. Lower targets (~8–10) would require merging structural drill-downs like `routeros_command_tree`, `routeros_lookup_property`, or `routeros_command_diff` into `routeros_search`, which trades clarity for compression. That is the shipped surface. B-0028 sets the next target, about five tools, and only if a benchmark confirms it.

**Folded into `routeros_search` side queries (shipped — no longer standalone MCP tools):**

- `routeros_search_properties` — removed: useless without command-tree context (function kept internally for TUI)
- `routeros_search_callouts` — surfaces in `related.callouts`. `searchCallouts()` kept as internal helper.
- `routeros_search_videos` — surfaces in `related.videos`. `searchVideos()` kept as internal helper and also used by `routeros_get_page` TOC-mode `related_videos`.

**Keep as standalone drill-downs:**

- `routeros_search_changelogs` — version range + category filters are too specific
- `routeros_search_tests` — packet-size + config combinatorics
- `routeros_get_page`, `routeros_device_lookup`, `routeros_command_tree`, `routeros_command_version_check`, `routeros_command_diff`, `routeros_lookup_property`, `routeros_stats`, `routeros_current_versions`

**Name:** keep `routeros_search`. Semantic drift is cheaper than a rename.

## History

What was built, in rough order (March 2026):

1. **PDF extraction** (archival) — `ros-pdf-to-sqlite.py`, `ros-pdf-assess.py`. Proved the concept but PDF parsing was lossy. Superseded by HTML extraction. These files have been removed from the working tree; they exist in git history.
2. **HTML extraction** — `extract-html.ts`, `extract-properties.ts`. 317 pages, 4,860 properties, 1,034 callouts.
3. **Command tree** — `extract-commands.ts`. Single-version first, then multi-version with `extract-all-versions.ts` (46 versions, 1.67M junction entries).
4. **Command linking** — `link-commands.ts`. Automated heuristic matching: code block paths + `<strong>`/`<code>` tag patterns. ~92% dir coverage.
5. **MCP server** — `mcp.ts` + `query.ts`. 11 tools with compound term recognition, BM25 ranking, AND→OR fallback.
6. **Knowledge boundaries** — Tool descriptions document data currency (March 2026 export, 7.9–7.23beta2 versions, no v6).
7. **Distribution** — Compiled single-file binaries via `bun build --compile`, `--setup` mode for DB download + MCP client config, GitHub Releases for assets.
8. **CI release workflow** — `release.yml` workflow_dispatch: quality gate → extraction pipeline → build artifacts → create GitHub Release. Establishes provenance for eventual NPM publishing. Originally downloaded a legacy Confluence HTML export by URL; cut over to the live Docusaurus extractor in T-0036 (2026-07-08).
9. **HTTP transport** — Streamable HTTP via `--http` flag for remote/LAN MCP clients (ChatGPT Apps, OpenAI platform). Uses `Bun.serve()` + `WebStandardStreamableHTTPServerTransport`. Optional TLS.
10. **MCP Registry metadata** — `server.json` manifest + CI validation for official registry publication.
11. **North Star (April 2026)** — Regex classifier (`classify.ts`) + `searchAll()` wrapper. Unified `routeros_search` now returns pages + `related` (command_node, properties, devices, callouts, videos, changelogs, skills, glossary) + classifier-informed `next_steps`. Folded `routeros_search_callouts` / `routeros_search_videos` into `related`. MCP tool count 15 → 13.
12. **Smart `get_page()` (April 2026)** — Budget-aware TOC mode. When `max_length` is exceeded, the TOC response now surfaces top properties + related videos + callout summary inline, so small-budget callers rarely need a second tool call.
13. **Canonicalize hardening + `routeros_explain_command` (late April 2026)** — Issue #5 H4/H6/H8 landed: `canonicalize.ts` gained a pluggable `isVerb` resolver (rosetta wires a DB-backed `commands`-table adapter; LSP plans a static `verbs.json` one), an `extractMentions()` for navigation-only path references, and a per-command `confidence` flag. Resolver hits *supplement* the curated universal verb set rather than replacing it (helpers like `find` aren't enumerated under every parent path in `/console/inspect`). On top of that, a read-only `routeros_explain_command` tool brought the MCP surface to 14 — read-only tier-1 explainer for write-shaped CLI questions, threading the new `confidence` through `args` + `warnings`. H1/H2/H3/H5 remain on the books with the same options shape preserved for downstream pickup.

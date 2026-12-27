# Rosetta User Manual

Extended reference for install options, configuration, release/re-extraction operations, and database details beyond the [README](README.md). For rationale, source provenance, and cross-project tradeoffs, see [DESIGN.md](DESIGN.md).

## Install from Binary

Download a compiled binary from [Releases](https://github.com/tikoci/rosetta/releases) — no Bun, Node.js, or other runtime needed.

| Platform | File |
|----------|------|
| macOS (Apple Silicon) | `rosetta-macos-arm64.zip` |
| macOS (Intel) | `rosetta-macos-x64.zip` |
| Windows | `rosetta-windows-x64.zip` |
| Linux | `rosetta-linux-x64.zip` |

```sh
./rosetta --setup    # downloads DB + prints MCP client config
```

> **macOS Gatekeeper:** `xattr -d com.apple.quarantine ./rosetta` or System Settings → Privacy & Security → Allow Anyway.
> **Windows SmartScreen:** Click **More info → Run anyway**.

## First-run MCP preparation

Run `--setup` before starting the MCP host so the database download finishes
outside the host's handshake timeout. For a package install, use the exact version
and DB destination configured in the host; for a compiled install, use that same
binary. See [local setup](README.md#quick-setup). Package versions have separate
default DB files. The printed package snippets use floating stable; preserve
your exact package version and DB override when configuring a pinned or prerelease
client. `--refresh` is a forced replacement, not necessary first-run
preparation; stop clients owning an existing destination before replacing it.
The asynchronous-startup redesign remains tracked in
[#167](https://github.com/tikoci/rosetta/issues/167).

## CLI Flags

| Flag | Purpose |
|------|---------|
| `browse` | Interactive terminal browser (REPL) |
| `browse <cmd> [args]` | Run any TUI command once, then open REPL (e.g. `browse changelog 7.20..7.22`) |
| `browse --once <cmd>` | Execute any TUI command and exit — no REPL (for piping) |
| `browse --once .help` | List MCP tools as pipeable JSON dot-commands (one per tool; stdout is pure JSON under `--once`) |
| `export <dir> [--force]` | Write DB-only dataset directory (TSV + manifest.toml); `--force` overwrites a non-empty directory with no rosetta manifest |
| `--setup` | Download DB + print MCP config |
| `--setup --force` | Re-download DB |
| `--refresh` | Shortcut for `--setup --force` (refresh DB) |
| `--version` | Print version |
| `--help` | Print usage |
| `--db <path>` | Use a specific database file (same as `DB_PATH`) |
| `--http` | Start with Streamable HTTP transport (instead of stdio) |
| `--port <N>` | HTTP listen port (default: 8080, env: `PORT`) |
| `--host <ADDR>` | HTTP bind address (default: localhost, env: `HOST`) |
| `--tls-cert <PATH>` | TLS certificate PEM file (enables HTTPS) |
| `--tls-key <PATH>` | TLS private key PEM file (requires `--tls-cert`) |
| *(none)* | Start MCP server (stdio) |

Human-rendered `browse` output (`browse --once stats`, `search`, …) is plain text when stdout is not a terminal: no ANSI escapes, and links render as `text (url)`. Set `NO_COLOR` to force plain output on a terminal too. Under `--once`, a dot-command (`.routeros_search`, …) writes exactly one JSON document to stdout; its args echo and diagnostics go to stderr, and errors exit non-zero.

## HTTP Transport

The [MikroTik /app install](README.md#install-on-mikrotik-app) is the easiest way to get an HTTP endpoint. For other setups, rosetta supports the [MCP Streamable HTTP transport](https://modelcontextprotocol.io/specification/2025-03-26/basic/transports#streamable-http) via `--http`:

```sh
rosetta --http                    # http://localhost:8080/mcp
rosetta --http --port 9090        # custom port
rosetta --http --host 0.0.0.0    # accessible from LAN
```

Then point your MCP client at the URL:

```json
{ "url": "http://localhost:8080/mcp" }
```

- **Read-only** — queries a local SQLite database, stores nothing.
- **No authentication** — designed for local/trusted-network use. Use a reverse proxy for public exposure.
- **TLS built-in** — `--tls-cert cert.pem --tls-key key.pem` for direct HTTPS without a proxy.
- **Defaults to localhost** — LAN binding (`--host 0.0.0.0`) requires an explicit flag.

HTTP/TLS env vars: `PORT`, `HOST` (lower precedence than CLI flags), `TLS_CERT_PATH`, `TLS_KEY_PATH` (lower precedence than `--tls-cert`/`--tls-key`).

## Container Images

Multi-arch OCI images (linux/amd64 + linux/arm64) are published with each release:

- `ghcr.io/tikoci/rosetta` (GitHub Container Registry)
- `ammo74/rosetta` (Docker Hub)

```sh
docker run --rm -p 8080:8080 ghcr.io/tikoci/rosetta:latest
```

These are the same images used by the [MikroTik /app install](README.md#install-on-mikrotik-app). Tags: `latest`, version (e.g., `v0.2.1`), and `sha-<commit>`.

### Disk sizing for /app installs

The `/app` install needs its storage disk to have room to spare (see the README prerequisites). Measured on CHR (RouterOS 7.25, `v0.12.0` image):

- Extracted app footprint: ~1 GB on x86, ~600 MB on arm64.
- First start copies the ~415 MB database aside (the image layer is read-only, so the first write duplicates the file into writable storage). The disk needs that much free *beyond* the extracted size: with under ~250 MB free the container crash-loops (`attempt to write a readonly database` is the symptom — the underlying failure is out-of-space on that copy), while ~450 MB free was enough. A 4 GB app disk leaves comfortable headroom on both architectures. Releases after v0.12.2 ship a ~95 MB database, so this copy needs much less.
- A swap file roughly matching RAM (~500 MB on a 512 MB CHR, ~1 GB on a 1 GB CHR) may also be created on the app disk automatically; allow for it.
- No LAN bridge is required: without one the app runs on an internal NAT network with automatic port redirects to the container's port 8080.
- With `use-https=no` the endpoint is plain HTTP through those redirects, not through the reverse proxy (which only serves `use-https=yes` apps).

### App integration runs (local + CI)

`scripts/app-integration.ts` (#245) proves the README install end to end: it boots a fresh disposable CHR, runs the README's own `/app/add` block (exactly two substitutions: `use-https=no` for CHR, the candidate image ref), and completes a real MCP session through the app's ui-url. The same script runs locally and in CI (`app-integration.yml`); the workflow only adds runner setup. Local prerequisites: QEMU with `qemu-img`, Bun, and exactly quickchr 0.5.4 (`bun install -g @tikoci/quickchr@0.5.4` — the script asserts the pin).

```sh
make app-integration ARCH=x86 IMAGE=ghcr.io/tikoci/rosetta:v0.12.0
make app-integration ARCH=arm64 IMAGE=ghcr.io/tikoci/rosetta:sha-abc123 VERSION=0.12.0
```

`ARCH` is `x86` or `arm64` (one leg per invocation); `ROS_VERSION` defaults to 7.25. `VERSION` is required for floating/sha tags (it is the provenance the smoke asserts) and defaults to the version parsed from a `vX.Y.Z` tag. Each run writes `app-integration-<machine>.json` (redacted evidence bundle: digests, timings, app/container state, smoke output) and removes its VM unless `--keep` is passed.

Dispatch CI from the Actions tab or:

```sh
gh workflow run app-integration.yml \
  -f image=ghcr.io/tikoci/rosetta:sha-abc123 -f version=0.12.0
```

Both legs (x86 on `ubuntu-latest` with KVM, arm64 on `ubuntu-24.04-arm` with TCG) must run and pass; a skipped leg is not a pass. The workflow is dispatch-only — release gating is #246's job. A green run proves the HTTP port-redirect path only (see Disk sizing above): it says nothing about certificate issuance or the reverse-proxy path, which need a real router with `/ip/cloud`.

## MCP Resources

If your MCP client supports resources, rosetta exposes datasets and supplemental content:

| Resource | Purpose |
|----------|---------|
| `rosetta://datasets/device-test-results.csv` | Full joined benchmark dataset as CSV |
| `rosetta://datasets/devices.csv` | Full device catalog with normalized fields and URLs |
| `rosetta://schema.sql` | Live SQLite DDL from `sqlite_master` |
| `rosetta://schema-guide.md` | Schema relationships, FTS5 query guidance, and join gotchas |
| `rosetta://skills` | Listing of all agent skill guides with names and descriptions |
| `rosetta://skills/{name}` | Full skill guide content with provenance header (community content) |

In VS Code Copilot, attach them via **Add Context > MCP Resources** or **MCP: Browse Resources**. Use tools for normal search and drill-down; use resources when you explicitly want the whole dataset as CSV or agent skill guides.

**Agent Skills** are community-created, human-reviewed guides from [tikoci/routeros-skills](https://github.com/tikoci/routeros-skills) — practical RouterOS domain knowledge written specifically for AI agents. Every skill response includes a provenance header noting that content is NOT official MikroTik documentation and may contain errors. Agents should verify claims using rosetta's official doc tools (`routeros_search`, `routeros_get_page`).

## Data Sources

The database combines multiple MikroTik data sources into a single SQLite file with [FTS5](https://www.sqlite.org/fts5.html) full-text search, [porter stemming](https://www.sqlite.org/fts5.html#porter_tokenizer), and [BM25 ranking](https://www.sqlite.org/fts5.html#the_bm25_function):

- **Docusaurus Documentation** — `/docs` prose from MikroTik's current manual at <https://manual.mikrotik.com>, discovered via `sitemap.xml` and fetched as raw Markdown (`{page}.md`; a category page tries `{category}.md`, then `{category}/index.md`). Populates `pages`, `sections`, `properties`, and `callouts` the same way the legacy Confluence extractor did, plus a `rosetta_id` identity column (see [DESIGN.md](DESIGN.md#docusaurus-manual-current-primary-prose-corpus)). The standalone `/hardware` section is out of scope for this extractor; the CLI Reference has its own extractor (below).

- **CLI Reference overlay** — `/docs/cli-reference/*` (current counts: `routeros_stats`; discovered as the union of `sitemap.xml` and `llms.txt`, because a branching menu's own Directory page is listed only in the latter — see `V-cliref-discovery`) parsed by `src/extract-cliref.ts` (build: `make extract-cliref`) into a source-faithful overlay with one row set per served manual tree (#188): `cliref_trees` (one row per tree, keyed by the version its `llms.txt` declares, with `is_default` marking the site's default `/docs/` tree; it also keeps the tree's CLI Reference landing page `cli-reference.md` verbatim), `cliref_standard` (#193: the landing page's argument types, standard list entry properties, standard print modifiers and address flags, one row each, descriptions verbatim), `cliref_pages` (byte-exact source Markdown + SHA-256), `cliref_entries` (Directory / Settings Directory / Command menus, with the manual-only `package`/`conditions`/`syscap` gates), `cliref_fields` (Argument / Read-only Argument), and `cliref_flags` (print-output markers). `src/link-cliref.ts` (`make link-cliref`, after `schema_nodes` is populated) resolves each entry to its inspect command node — exact, single-internal-segment alias, or manual-only — in `cliref_entry_schema_links`; the `cliref_field_inspect_links` **view** derives the zero-to-many field→argument mapping. An entry has a source path; a field has a name and zero-to-many inspect coordinates, never a path (see [DESIGN.md](DESIGN.md#cli-reference-overlay-source-vs-inspect-identity)). Issue #124. `release.yml` runs both steps so published DBs carry the overlay (#127); two blocking gates run in `qa.yml` db-content against the built DB — `make link-cliref-check` (`V-cliref-link-drift`: byte-compares the crosswalk against the committed `cli-reference-links.tsv` and rejects a non-allowlisted alias segment) and `make cliref-db-check` (`V-cliref-db-integrity`: structural + semantic invariants). After a corpus refresh that legitimately changes the crosswalk, regenerate the reviewable baseline with `make link-cliref-baseline` and commit `cli-reference-links.tsv`. `make extract-cliref-from-cache` re-runs offline from `manual/cli-reference/`, where each tree has its own `<version>/` directory with a `_tree.json`, `_llms.txt` and `_landing.md`. The default tree's directory also needs `_sitemap.txt`: since #137, the sitemap and `llms.txt` together are its page inventory. The sitemap lists no versioned URLs, so a versioned tree's inventory is its `llms.txt` alone.

  **Which trees (#188).** The default tree's declared version is resolved first. Every version MikroTik's `https://manual.mikrotik.com/cli-compare.json` lists, and every version the retention archive holds, is then probed at `/docs/<v>/llms.txt`:
  - A 200 is extracted. For the default's own version, this replaces `/docs/` as the same single tree.
  - A 404 on the default's own version is the normal state, and is silent.
  - A 404 on a version the archive holds **retains** the tree: it is re-parsed from the archived raw source through the same parser, keeps its original `fetched_at`, gets `retained = 1`, and logs a warning. It is stored under `/docs/<v>/` even if it was the default when archived.
  - A 404 on any other version warns and skips the tree.
  - A 200 whose `llms.txt` declares another version fails the build, and so does a served tree with a missing page or a count that doesn't reconcile.

  The run also compares each `cli-compare.json` pair with the same diff computed from rosetta's rows, as sets (`V-cli-compare-reconcile`). A mismatch never fails the build: `release.yml`'s `cli-compare-issue` job keeps one open tracking issue while it lasts, and closes that issue on the first clean run. Runtime answers (`routeros_lookup_property`'s CLI-Reference fallback) read the default tree only; `rosetta export` writes every tree (see "Dataset Export"). Each tree's mismatch count is stored in `cliref_trees.cli_compare_mismatches` (NULL when no pair naming the tree was compared), so the export can report it. Expect the release job's CLI-Reference step to take about three times as long as a single-tree build.

- **Legacy HTML Documentation** — Confluence space export from help.mikrotik.com (March 2026, frozen). 317 pages broken into sections, callouts, and property tables (~515K words). Kept only for rebuilding historical pre-migration release DBs — see "Re-extracting a Local Database" below.

- **Command Tree** — `inspect.json` / `deep-inspect.json` from [tikoci/restraml](https://github.com/tikoci/restraml), generated by running `/console/inspect` against RouterOS CHR under QEMU for every version since 7.9, more than 70 versions with command data. `routeros_stats.command_version_arches` lists the versions present in `command_versions`, grouped by architecture, and the MCP tool descriptions read the same endpoints at startup. `routeros_stats`' `ros_version_min`/`ros_version_max` are a broader range from `ros_versions`, which also holds metadata-only rows with no command data (7.1.1, 7.8), so its minimum reads lower. `command_versions` keeps full version history; `schema_node_presence` is release-pruned to active channel heads (stable, long-term, testing, development) to bound DB growth.

- **Product Matrix** — CSV export from mikrotik.com/products/matrix (about 155 products, 34 columns; `routeros_stats` has the count). Hardware specs, license levels, and pricing. The snapshot in use is `MATRIX_CSV_RELATIVE_PATH` in `src/paths.ts`.

- **Device Benchmarks** — Ethernet bridging/routing and IPSec throughput test results scraped from individual product pages on mikrotik.com (3,177 measurements across 144 devices; 64/512/1518-byte packets, multiple configurations). Also captures block diagram image URLs for 127 devices.

- **YouTube Transcripts** — Auto-generated English transcripts from the official [MikroTik YouTube channel](https://www.youtube.com/@MikroTik/videos) (750 videos, ~2,400 non-empty transcript segments). Split by chapter when available, with timestamps for deep linking. Extracted via yt-dlp, cached as NDJSON in the repo for reproducible CI builds.

- **Archived Dude Wiki** — Wayback Machine snapshots cached in `dude/pages/`, exposed through separate Dude tools because the retired GUI docs are not part of current RouterOS v7 help.

- **Agent Skills** — Community-created agent guides from [tikoci/routeros-skills](https://github.com/tikoci/routeros-skills) (18 skills, ~30K words). NOT official MikroTik documentation — AI-generated, human-reviewed, served with provenance attribution. Practical domain knowledge for topics like containers, QEMU CHR, netinstall, and RouterOS fundamentals.

Documentation covers RouterOS **v7 only**. v6 had different syntax and major subsystems — answers for v6 are unreliable. Prose is now sourced live from <https://manual.mikrotik.com>; its CLI Reference is ingested separately as the source-faithful overlay described above.

## Local DB grounding (dev checkouts)

In a checkout, dev mode serves the repo-root `ros-help.db` — a git-ignored file whose contents are arbitrary local state (a leftover `make extract` build, a partially-migrated corpus, or a schema bumped in place over stale data). **It is not trusted by default.** Before grounding a claim about shipped data on it, verify it.

- **`make db-doctor`** (or `bun run db:doctor`) prints the resolved DB path, its `db_meta` provenance, and a grounding verdict; exits non-zero when the verdict is not `ok`. In-session, one `routeros_stats` call returns the same `provenance.grounding` block.
- **`make db-sync`** (or `bun run db:sync`) fetches the newest CI-built release DB **matching this checkout's schema** into the resolved path — the **source of truth** for grounding claims, since it is what `bunx @tikoci/rosetta` consumers get. It uses `gh` to find the newest release that ships the DB asset, prereleases included (`--refresh` follows the running build's version; `db-sync` can select a matching prerelease schema). Stop clients owning the resolved path first: atomic rename does not make live SQLite WAL replacement safe. Requires the `gh` CLI.
- A local `make extract` build is intentionally **unstamped** (no `release_tag`/`source_commit`) — fine for extraction and pipeline work, but `db-doctor` reports it as `unstamped` to signal it is not a grounding source.

Verdict statuses: `schema_mismatch` (pragma ≠ code schema), `internal_inconsistent` (`db_meta.schema_version` ≠ pragma — a corpus bumped in place, the classic "which DB is this?" trap), `unstamped` (a local build with no release stamps), `provenance_incomplete` (claims release identity but is missing one of the four CI stamps — fail closed), `tag_behind`, and `ok`. `ok` means schema/release-**compatible** with this build, not that the DB was built from the exact checked-out commit (a release DB is built from an ancestor). In dev mode, MCP startup emits a loud but non-fatal banner when the verdict is not `ok` (it never fetches — a contributor's local build is never clobbered). See `.github/instructions/local-db-grounding.instructions.md`.

## Re-extracting a Local Database

`make extract` and `make extract-full` fetch `/docs` prose live from manual.mikrotik.com and rebuild the versioned command tree, devices, changelogs, video and Dude caches, skills, and CLI Reference:

```sh
make clean && make extract-full   # Full local build (clean first is required — see below)
```

- `make extract` runs the single-version ETL chain: Docusaurus `/docs` prose → commands (single version) → devices → hardware catalog → test results → changelogs → video cache → Dude cache → skills → CLI Reference → link.
- `make extract-full` runs the same pipeline with command/schema data for all tracked RouterOS versions, plus the CLI Reference crosswalk (`link-cliref`) at the end.
- Always `make clean` before rebuilding: the primary version's table rebuild runs inside the chain and fails on foreign-key constraints over a populated DB. Back up `ros-help.db` first if it holds the release DB you ground on — `make db-sync` re-fetches it.
- Skill extraction calls `api.github.com` and needs a token past the anonymous rate limit: `GITHUB_TOKEN=$(gh auth token) make extract-full`.
- `make gc-versions` is the release-retention step that prunes `schema_node_presence` down to active channel heads; local full extracts intentionally keep the full presence history until you run it.
- `make extract-docusaurus` runs the Docusaurus step alone, live-fetching every in-scope `/docs` page and caching each page's raw Markdown to `manual/pages/` (gitignored — not committed). `make extract-docusaurus-from-cache` re-runs from that cache with no network dependency, for fast local iteration; the cache holds the last complete live run (see "Local-only source refreshes"). `make extract-docusaurus-check-counts` compares the extracted page count against `llms.txt`'s scoped entry count (B-0012 H8, `V-docusaurus-docs-count`) — non-blocking, prints MATCH/MISMATCH.
- `extract-test-results` fails loud (`V-extract-test-results-fail-loud`): it exits non-zero — leaving the previous `device_test_results` table untouched — on an empty result, over 10% hard fetch errors, over 15% missing (404) pages, or the 15-minute global fetch deadline. A 200 page with no benchmark rows and no block diagram counts as a hard error (soft-404/bot-wall/markup drift), not a quiet success. Retries cover 5xx, 429 (honoring `Retry-After` up to 30s), network, and timeout failures; other statuses, including 403, fail at once. Raise `ROSETTA_EXTRACT_DEADLINE_MS` (milliseconds) on genuinely slow links.
- `extract-changelogs` fails loud the same way (`V-extract-changelogs-fail-loud`): it exits non-zero — leaving the previous `changelogs` table untouched — on an empty result, over 10% hard fetch errors, over 15% missing or unparsed versions, or 5 consecutive hard errors (download.mikrotik.com down). Before this, an outage skipped every version, wiped the table, and exited 0.

### Rebuilding a historical (pre-migration) Confluence release DB

The Confluence export is frozen (last shipped March 2026) and no longer the default pipeline, but the extractor is kept for rebuilding historical release DBs:

```sh
# Place the Confluence export in box/ and update the box/latest symlink.
make extract-legacy-confluence   # runs extract-html + extract-properties only
```

`extract-legacy-confluence` populates the same `pages`/`sections`/`properties`/`callouts` tables as `extract-docusaurus` — the two are not meant to run against the same DB in sequence; pick one prose source per build. See [DESIGN.md](DESIGN.md#docusaurus-manual-current-primary-prose-corpus) and [B-0012](briefings/B-0012-docusaurus-manual-migration.md) for the migration history and rationale.

### Video transcript refresh

`extract-videos` is intentionally outside the default extract chain because it requires `yt-dlp` and can take 30–60 minutes:

```sh
make extract-videos
make save-videos-cache
git add transcripts/
git commit -m "refresh transcript cache YYYY-MM-DD"
```

If YouTube answers the scrape with HTTP 429, pass browser cookies through `YTDLP_ARGS`. It holds extra yt-dlp arguments, split on whitespace with no quoting, and they're added to every yt-dlp call:

```sh
YTDLP_ARGS="--cookies-from-browser firefox" make extract-videos
```

Use Firefox while logged in to YouTube. It reads cookies without prompting, while Chrome needs a Keychain unlock and Safari needs Full Disk Access for the terminal. If a video still returns 429 with cookies, the block is probably on your IP address: wait and retry, or use a different source IP or proxy (`YTDLP_ARGS="--proxy …"`). yt-dlp's FAQ covers the other options. `YTDLP` still overrides the binary itself.

Release CI consumes committed NDJSON via `make extract-videos-from-cache`; it does not run a live YouTube scrape.

### Hardware catalog refresh

`extract-hardware-catalog` runs in the default `extract`/`extract-full` pipeline and in release CI,
building `hardware_catalog` + `device_aliases` from the **committed** `ros-hardware-assessment.json` /
`ros-www-assessment.json` research artifacts (no network) — see
`briefings/B-0017-hardware-overlay-device-resolution.md`. What stays manual/local is **refreshing those
committed artifacts** via the live-fetch `assess-*` tools; do that when the source pages change, then
rebuild and review the diff:

```sh
make assess-hardware   # refresh ros-hardware-assessment.json (live fetch)
make assess-www        # refresh ros-www-assessment.json (live fetch)
make extract-devices   # devices must be populated first for the device_id link
make extract-hardware-catalog
```

`make extract-devices` **must** run before `make extract-hardware-catalog`: the catalog's `device_id`
link is captured fresh from `devices.product_name` (UNIQUE, rename-stable) at build time, and the write
fails loudly if a stored `device_id` no longer resolves to a live `devices` row — so if you rebuild
`devices` afterwards, rebuild the catalog too.

Every run (re)writes the committed, deterministic **`fixtures/hardware-catalog/catalog.json`** — sorted
rows + aliases + a drop ledger (every input www product / `/hardware` page / matrix row is either attached
or listed there with a reason) + counted alias collisions. That file's git diff is the change-review gate:
review it before committing, since `writeCatalog()` inserts exactly what it contains. `--check-only`
regenerates it without touching the DB, which is how you inspect a proposed change.

The run enforces two layers of validation and leaves the DB untouched on any failure:

- **Hard output invariants** (always, not baseline-compared): a row's declared `Product code` must be among
  its own aliases; a www product attaches to at most one row (outside the small justified shared-kit
  allowlist); every www product is either attached or in the drop ledger; no row is nameless; every
  `hardware-www-map.toml` `www_rows` product has its own row. A violation
  is an attribution bug — the run fails outright.
- **Baseline canaries** against `fixtures/hardware-catalog/baseline.json`: a category-count drift, a www
  spec-field template change, matrix.csv coverage dropping below the floor, a previously-resolved device
  disappearing, an alias-collision or dropped-www surge, or a sharp www 404-rate swing.

If a flagged baseline drift is a confirmed, legitimate change to the source (not a silent breakage), re-run
with `--update-baseline` to accept the new numbers.

### Local-only source refreshes

**Live vs. `--from-cache` (#160).** Every extractor with a page cache follows one contract: `extract-docusaurus` (`manual/pages/`), `extract-cliref` (`manual/cli-reference/`), `assess-hardware` (`manual/pages/hardware/`), `assess-www` (`manual/pages/www/`) and `extract-dude` (`dude/pages/`).

- A **live run** (no `--from-cache`) re-fetches every page it discovers and overwrites that page's cache file. It never reads the cache as input, so a page MikroTik changed upstream can't be served from an older cached copy.
- After a **complete** live run (no `--limit`, no fetch errors), it deletes the cached pages the run did not discover and keeps the index files it wrote (`_sitemap.txt`, `_llms.txt`). The log line starts `Pruned N cached page(s)`. A partial run logs `Cache not pruned` and leaves older files in place; rerun it live before relying on the cache.
- A **`--from-cache` run** makes no network requests. Right after a complete live run it reproduces that run exactly (for `extract-cliref`, the same entry, field and flag counts). One exception, by design: `extract-docusaurus --from-cache --check-counts` fetches the live `llms.txt`, because `V-docusaurus-docs-count` (the `qa.yml` docusaurus-count gate) compares the cached pages against what MikroTik lists today.
- `extract-docusaurus` also skips the prune when `--check-counts` doesn't match, including when it couldn't fetch `llms.txt`, so a failed `--strict` run keeps its cache for a retry. A live `extract-dude` with any failed page fetch now fails before touching `dude_pages`.
- `extract-dude --force` now only re-downloads images already in `dude/images/`. Pages are always re-fetched on a live run, and `dude/images/` is never pruned.

Before cutting a corpus release, check these inputs separately from CI:

| Source | CI behavior | Local action when freshness matters |
| --- | --- | --- |
| YouTube transcripts | Imports the latest committed `transcripts/YYYY-MM-DD/videos.ndjson` cache. | Run `make extract-videos` for the live scrape, then `make save-videos-cache` (or `bun run src/extract-videos.ts --save-cache`) to write the committed cache. |
| Product matrix | Parses the committed matrix CSV path used by `src/extract-devices.ts`. | Export **All** from <https://mikrotik.com/products/matrix>, save `matrix/YYYY-MM-DD/matrix.csv`, then follow "Refreshing the product matrix" below. |
| Dude wiki | Imports committed `dude/pages/` HTML with `--skip-images`. | Rerun `make extract-dude` only when intentionally curating archived Wayback snapshots. It is not a routine current-source refresh. It rewrites every committed `dude/pages/` file, so review the diff before committing. |
| Changelog patch probing | Runs the normal live changelog extractor. | `make extract-changelogs-extended` is exploratory unless the release workflow is changed to use it. |
| RouterOS versions, product tests, skills | Fetched live in release CI. | No local cache refresh is required for normal release prep. |

### Raw copies of the manual

The [`manual-raw`](https://github.com/tikoci/rosetta/tree/manual-raw) branch holds copies of manual.mikrotik.com as served, one commit per capture that found a change (#283). It shares no history with `main` and is never merged. `.github/workflows/manual-capture.yml` runs `src/capture-manual.ts` daily and commits the result.

| Path on the branch | What |
| --- | --- |
| `pages/` | `/docs` pages as Markdown, plus `llms.txt` |
| `cli-reference/<version>/` | One CLI Reference tree per served manual version |
| `html/docs/` | The same `/docs` pages as rendered HTML, `<article>` only, because the page wrapper changes on every site deploy |

The first commit (2026-12-20) has no HTML. To rebuild from a capture, or run one by hand:

```sh
git fetch origin manual-raw
git worktree add ../manual-raw manual-raw       # latest capture; add --detach and a commit for an older one
export DB_PATH=/tmp/capture.db                  # not the repo's ros-help.db
bun run src/extract-docusaurus.ts --from-cache --cache-dir=../manual-raw/pages
bun run src/extract-cliref.ts --from-cache --cache-dir=../manual-raw/cli-reference --reconcile-report=/tmp/reconcile.tsv
bun run src/capture-manual.ts --out=../manual-raw   # about 4 minutes, 4,000 requests
```

`--out` must be a clean checkout of the `manual-raw` branch, not a detached older commit. One failed page fails the whole run and nothing is written or committed. If the push fails, the run keeps the capture as an artifact. If writing itself is interrupted, `git restore . && git clean -fd` in that checkout brings back the last capture. The capture never parses a page, so a day when MikroTik's format or its own page lists would stop an extractor is still saved, with a warning when the lists disagree. A listed version, or a listed page that documents no CLI path, is left out with a warning if it returns 404 both during the run and at the end of it. The tip matches what the site served that day: pages and versions MikroTik removed are only in the branch's history.

### Comparing extractors

`src/compare-extraction.ts` runs the two manual extractors on saved captures and compares the results value by value: page and section text, anchors, tables, properties, callouts, and every CLI Reference entry, field, flag, type and description. Row counts alone would miss a parser that blanked one menu's descriptions.

| Command | Held still | A difference is | Runs in |
| --- | --- | --- | --- |
| `make compare-extraction` | the capture; old code is the last release's | ours, and fails unless recorded | `test.yml` on every PR, `release.yml` |
| `make compare-manual` | the code; the inputs are the last two captures | MikroTik's, and is only reported | `manual-capture.yml` after each new capture |

Both read what they need from git (fetching it if this clone lacks it) and take a few seconds. `make compare-manual` compares the last two captures on `origin/manual-raw`, so run `git fetch origin manual-raw` first; a local `manual-raw` branch or worktree isn't used. For other captures: `bun run src/compare-extraction.ts manual --from=<commit> --to=<commit>`.

`fixtures/extraction-baseline.json` names the release and the capture. If a difference is intended, record it in the same PR:

```sh
bun run src/compare-extraction.ts code --accept="what changed and why (#NNN)"
```

The record holds a hash of the exact set of differences, so it can't cover a new one, and a record that no longer applies also fails. To test an extractor against markup MikroTik introduced after the pinned capture, move `capture` to a newer `manual-raw` commit and rerun.

**After each stable release**, set `release` to its tag, `capture` to the `manual-raw` tip and `accepted` to `[]`. The Release workflow refuses to run against an older baseline.

In the daily report, removed pages or versions, lost property rows and blanked descriptions also go to a tracking issue, "MikroTik moved or removed manual content". Everything else stays in the run's summary.

### Refreshing the product matrix

The five entry points that read the matrix (extract-devices, extract-hardware-catalog, build-device-map, assess-hardware, assess-www) all read `MATRIX_CSV_RELATIVE_PATH` in `src/paths.ts`. Committing a new `matrix/YYYY-MM-DD/` directory without bumping it changes nothing.

1. Save the export as `matrix/<ISODATE>/matrix.csv` and point `MATRIX_CSV_RELATIVE_PATH` at it.
2. `make assess-hardware assess-www device-map` (live). `device-map` exits non-zero on drift. A `STALE exception` means a `device-exceptions.toml` entry names a product that left the matrix: remove that entry.
3. A product that left the matrix keeps a `hardware_catalog` row (discontinued, from its www page) only if some /hardware page gives it one. If its only /hardware page is shared (a combined page, or a series page matched by other matrix rows), add it to that page's `www_rows` in `hardware-www-map.toml`, then rerun `make assess-www` so its product page is fetched. Check the drop ledger in `fixtures/hardware-catalog/catalog.json` for products that lost their row.
4. `make extract-devices`, then `bun run src/extract-hardware-catalog.ts --check-only` (use a scratch `DB_PATH`), and review the `catalog.json` diff.
5. Update the matrix path in `DESIGN.md` and add a CHANGELOG bullet naming added, removed and corrected products.

## Release Workflow

Published artifacts come from the GitHub Actions `Release` workflow (`workflow_dispatch`), not from local ad hoc release commands.

- **Inputs:** `version` (optional override — see "npm channel" below for how this interacts with prerelease dispatches), `docs_date`, `full_versions`, and `republish_assets`.
- **`full_versions`:** must stay `true` (the default) for a latest-channel release. The build job fails a bare-version dispatch with `full_versions=false`, because that build skips every older version's command tree, most changelogs and the CLI-Reference crosswalk. A `full_versions=true` build must also produce a command tree and the `command_versions_expected` stamp: the `qa` job is called with the same `full_versions`, and the CLI-Reference link step and `V-cliref-link-drift` fail instead of skipping when `schema_nodes` is empty. Single-version builds remain available for `next` dispatches and `qa.yml` rehearsals.
- **`republish_assets`:** reuploads GitHub Release assets and OCI tags for an existing version. It does **not** republish npm because npm versions are immutable, and it never moves a floating OCI tag (`:latest`/`:next`) on any channel. See "Prerelease republish semantics" below for prerelease-specific caveats.
- **npm authentication:** npm trusted publishing (OIDC), with no stored npm token. The `publish` job has `id-token: write` and installs npm ≥ 11.21.0, because Node 22 bundles npm 10 and moving a dist-tag by OIDC needs 11.21.0. The npm package's Trusted Publisher entry must name `tikoci/rosetta` and `release.yml`, and allow both **npm publish** and **npm dist-tag** (a stable release moves `next` when it is behind). Publish access can't be checked before the build: npm says `npm whoami` is not a check of trusted-publishing permissions, and `npm access` needs a token. A wrong Trusted Publisher entry therefore fails the npm publish step after the GitHub Release and the `sha-<short>` OCI image exist; fix the entry on npmjs.com and re-run the `publish` job.
- **Job graph (Phase B, #42; #176; #246):** `build` → `qa` → `publish` → {`smoke-oci` → `promote-oci`, `verify-dist-tags`, `smoke`}.
  - **`build`:** npm channel detection (+ workspace-only prerelease version rewrite) → CHANGELOG gate (latest only) → npm release-version preflight (version match, not already published) → fast-fail quality gate → live Docusaurus extraction (`extract-docusaurus.ts --check-counts --strict`, proving `V-docusaurus-docs-count` on every run) → extraction chain → transcript/Dude cache imports → skill extraction → command linking → `schema_node_presence` GC → DB-wipe guard → `db_meta` stamping → DB-stats collection. Uploads the built DB and the resolved `package.json` as artifacts.
  - **`qa`:** `uses: ./.github/workflows/qa.yml` with `db_source=artifact` — the single definition of the release-locked gates (contract, retrieval evals, DB-content floors, `db_meta` presence) runs here against the exact DB `build` produced. Nothing publishes if it's red.
  - **`publish`:** downloads the gated DB + resolved `package.json`, then sha-tagged OCI build/push → GitHub Release → npm publish (side effects only, keyed off `build`'s job outputs). Only the immutable `sha-<short>` OCI tag pushes here.
  - **`smoke-oci`:** one native-Docker leg per architecture (amd64 on `ubuntu-latest`, arm64 on `ubuntu-24.04-arm`). Each leg pulls both registries' `sha-<short>` tag, asserts the pulled image is its own architecture, and runs `scripts/smoke-oci.ts` — a real MCP session (initialize → tools/list → provenance match → search → chained get_page → command_tree → device_lookup). HTTP status alone no longer passes. The multi-arch manifest digest + per-platform digests land in the job summary; failures keep the container inspect state/exit/OOM line, the container logs, and the MCP error. Rehearse the script locally against any reachable server: `bun scripts/smoke-oci.ts http://127.0.0.1:<port>/mcp <version>`.
  - **`promote-oci`:** needs both `smoke-oci` legs, then copies the smoke-tested multi-arch manifest onto `$VERSION` (+ `:next`/`:latest` per the npm scheme) via `imagetools` — nothing is rebuilt. A failure in either leg leaves `:latest` / `:next` untouched.
  - **`verify-dist-tags`:** reads the npm dist-tags back (up to 15 minutes; see "npm channel" below). It is a separate job so that slow registry propagation fails the run without skipping the install smoke.
  - **`smoke`:** `uses: ./.github/workflows/release-smoke.yml`, the three-OS `bunx-smoke` and `bunx-upgrade-smoke` jobs. Both wait through the abbreviated install manifest Bun resolves from (`scripts/wait-for-registry.ts`, same 900s budget) — the full packument `npm view` sees can lead it, and that gap failed two releases (#202). `bunx-smoke` waits for the exact version, and its `--version` probe asserts the exact executed version; `bunx-upgrade-smoke` waits for the channel tag (`latest`/`next`) to resolve to the just-published version, then invokes the explicit-tag form with no `--refresh` and requires the new-release DB banner. The bare form is deliberately not gated: a warm bare `bunx` serves its cache with zero registry requests (decision B, #226); bare-form staleness is accepted behavior — see "How Updates Work".
- **Re-running a skipped smoke:** `release-smoke.yml` is also dispatchable on its own against an already-published version, e.g. `gh workflow run release-smoke.yml -f version=vX.Y.Z-next.N -f previous_version=vX.Y.Z-next.M`. Leave `previous_version` empty to run `bunx-smoke` only. `bunx-upgrade-smoke` resolves the dist-tag, so it can only pass for the version that is currently the tag's head.
- **Release notes (#22):** the GitHub Release body starts with the version's `CHANGELOG.md` block on a latest release, or the `[Unreleased]` block (headed "Changes since *last release* (unreleased)") on a `-next` release, then the DB stats and build info. `scripts/release-notes.ts` builds it from the checked-out `CHANGELOG.md`, so a `republish_assets` run from the same commit writes the same body.
- **Provenance:** release notes include DB stats, and the stamped `db_meta` keys (`release_tag`, `built_at`, `source_commit`, `schema_version`) let runtime surfaces report exactly what shipped.
- **Test coverage:** the fast-fail `bun test` step runs with `--coverage`, prints a per-file table to the workflow's step summary, and uploads `coverage/lcov.info` as a `coverage-lcov` workflow artifact. Informational only — not a gate.

The legacy Confluence pipeline (`extract-html.ts`/`extract-properties.ts`, `html_url` input) has been retired from `release.yml` (T-0036) — it survives only as the local-only `make extract-legacy-confluence` target for rebuilding historical pre-migration DBs; see "Rebuilding a historical (pre-migration) Confluence release DB" above.

### Rehearsing release quality gates without publishing (`qa.yml`)

Several `VALIDATION.md` invariants (`V-tool-shapes`, `V-tool-budget`, `V-retrieval-floor`, `V-retrieval-self`, `V-db-min-content`, `V-db-meta`, `V-docusaurus-docs-count`) are the release-locked gates — and since Phase B (#42) they live in exactly one place: **`qa.yml`**, which `release.yml`'s `qa` job calls (`db_source=artifact`). The **`QA` workflow (`qa.yml`, `workflow_dispatch`)** runs those *same* checks on any ref with **no npm publish, no OCI push, and no GitHub Release**, so you can ask "would the release gates pass on this branch?" without burning a version — the definition you rehearse is byte-for-byte the one the release runs. It is the intended way to rehearse changes to the release pipeline (extraction, content floors, eval) before a real dispatch.

Dispatch it from the Actions tab or:

```sh
gh workflow run qa.yml --ref <branch> \
  -f test_scope=all -f db_source=local-build
```

Inputs:

- **`test_scope`** — `all` (default) or a single gate: `contract`, `eval-golden`, `eval-self`, `db-content`, `db-meta`, `docusaurus-count`, `device-map`.
- **`db_source`** — `local-build` (default; runs the real extraction pipeline — live fetch, minutes — the path that rehearses the build + content floors) or `published` (downloads the latest Release DB).
- **`full_versions`** — `local-build` only: extract all RouterOS versions vs. the single primary.
- **`eval_self_blocking`** — treat the self-supervised eval as a hard gate (default `false`, matching `release.yml`'s non-blocking stance).

There is a third `db_source` — `artifact` — but it is **`workflow_call`-only** (no dispatch dropdown entry): `release.yml`'s `build` job uploads its freshly extracted DB and the `qa` job pulls it via `artifact_name`, so the gates validate the exact bytes about to publish. A manual dispatch has no upstream artifact, so it stays on `local-build`/`published`.

Caveat: `db_source: published` downloads the latest *non-prerelease* Release DB, which may predate a floor's introduction, or carry manual content MikroTik has since moved (property tables migrating into the CLI Reference). `db-content` is therefore excluded from an `all` run on `published` and is only meaningful on `local-build` (or the release `artifact` path); requesting `test_scope: db-content db_source: published` explicitly will honestly report the unmet floor.

### Version bumps are a manual step

CI no longer bumps `package.json` or promotes `CHANGELOG.md` for you, on **any** channel — the old `bump-version` job's blind `PATCH + 1` auto-commit is gone entirely. Before dispatching a release:

1. Edit `package.json`'s `version` by hand to the version you intend to publish (see "npm channel" below for the prerelease vs. latest shape).
2. For a **latest** (bare-version) release, promote `## [Unreleased]` in `CHANGELOG.md` to `## [<version>] — <date>` by hand, and start a fresh `## [Unreleased]` skeleton above it. The release workflow's "Verify CHANGELOG promotion for latest-channel release" step hard-fails if a matching `## [<version>]` heading isn't already there — this is the backstop for a forgotten promotion.
3. **Update the reference-style link definitions at the bottom of `CHANGELOG.md`** — add `[<version>]: <repo>/compare/v<previous>...v<version>` and update `[Unreleased]` to compare from `compare/v<version>...HEAD`. The version headings are reference links, so a heading promoted without its definition renders as literal `[0.11.0]` brackets and `[Unreleased]` keeps comparing from the *previous* release. **Nothing catches this**: the CHANGELOG gate only greps for the heading, and markdownlint's MD051 validates heading anchors, not undefined reference links — it was missed during the 0.11.0 promotion and caught only in PR review.
4. Check that `fixtures/extraction-baseline.json` names the last stable release (see "Comparing extractors"). The Release workflow fails early if it doesn't.
5. Commit these files, merge to `main`, then dispatch `Release`.

The existing "already published" npm preflight (`npm view <pkg>@<version>`) remains the backstop against re-dispatching an already-shipped version — loud failure, not silent, same as before.

### npm channel: latest vs. next

There are exactly two channels, `latest` and `next` (#152). `package.json`'s committed version is the **single source of truth for channel** — no separate CI input duplicates this:

- A **bare** version (`X.Y.Z`) means the **latest** channel: `npm publish` runs with no `--tag` (defaults to the `latest` dist-tag), and the OCI `:latest` tag pushes.
- A **prerelease** version of the form `MAJOR.MINOR.PATCH-next` or `MAJOR.MINOR.PATCH-next.N` means the **next** channel. Any other prerelease identifier — including the retired `alpha` / `beta` / `rc` — fails the workflow with a clear error.

**`next` is never behind `latest`.** Every run enforces it:

- A prerelease must be semver-newer than both the current `latest` and `next`, or the build job fails before extracting anything ("Verify prerelease is ahead of latest and next"). This catches the easy mistake of dispatching `X.Y.Z-next` after `X.Y.Z` already shipped stable — `X.Y.Z-next.N` sorts *below* `X.Y.Z`. Bump to the next unreleased version instead.
- A stable publish also moves `next` (npm dist-tag and OCI `:next`) when the current `next` is semver-lower. A newer prerelease already on `next` stays.
- After publishing, the `verify-dist-tags` job fails the run unless, within 15 minutes, the run's dist-tag resolves to the new version and `next` ≥ `latest`. Propagation has taken from ~135s (next.112) to over 300s (next.116), which is why this is no longer a `publish` step (#176).

For prerelease dispatches, the workflow's very first extraction-pipeline step rewrites `package.json`'s version **in the workspace only** (never committed) to `MAJOR.MINOR.PATCH-next.${GITHUB_RUN_NUMBER}` before any preflight or publish step reads it. This means:

- Repeated dispatches of the same committed prerelease version never collide on an already-published npm version — each run gets its own run-number suffix.
- `npm publish --tag next` ships the run.
- **Leave the `version` input blank for prerelease dispatches.** The true published version (with its run-number suffix) can't be predicted ahead of dispatch. Supplying `version` anyway will fail the npm release-version preflight loudly rather than silently publishing under the wrong version.
- OCI images get a floating `:next`, alongside the always-on `$VERSION` and `sha-$SHORT_SHA` tags. The bare `:latest` OCI tag **never** pushes on a prerelease run — this is the fix for the OCI-latest-clobber risk (an unguarded prerelease dispatch used to silently overwrite the production `/app` container's `:latest`).
- The GitHub Release is created with `--prerelease` so it doesn't show as "Latest" on the repo's Releases page.
- `^X.Y.Z-next`-style semver ranges are **not** a substitute for dist-tags — see the caveat in [README.md](README.md#prerelease-channel-optional).

### Prerelease republish semantics

`republish_assets: true` re-uploads GitHub Release assets and OCI tags for an already-published version without touching npm. Same-tag asset replacement is **not automatically detected** by the runtime's exact-tag freshness check (#80). Publish a new patch version for normal corrected DB content; reserve republishing for asset recovery. For same-tag recovery, stop clients owning the affected DB, run `--refresh` using their original package version and `--db` / `DB_PATH` destination, then restart them.

**On any channel**, no floating OCI tags move during a republish — `:latest` and `:next` are both left alone; only the exact-version and `sha-*` image tags are re-pushed. This applies regardless of whether the republished version is `latest` or a prerelease, so a republish of an older run (of either channel) can never regress what a floating tag currently points testers at.

For a **prerelease** version specifically, `republish_assets: true` has extra rules, since CI cannot recompute a past run's `$GITHUB_RUN_NUMBER`:

- `version` **must** be supplied as the exact already-published run-numbered version (e.g. `vX.Y.Z-next.42`) — the workflow fails fast if it's blank.
- `package.json` is **not** rewritten in this mode.
- No `npm dist-tag add` calls happen (npm publish is already fully skipped in `republish_assets` mode).

## Dataset Export

`rosetta export <dir>` writes a deterministic directory of spreadsheet-friendly datasets derived from the runtime database **alone** — dataset generation reads only the resolved SQLite DB, with no caches, no source artifacts, and no re-extraction. (Like every rosetta command, startup first ensures the DB is present and current, which may download or refresh it; that readiness step is the only network activity, and never a source for the exported data.) It is an audit surface for the artifact rosetta actually ships (rationale: `briefings/B-0022-runtime-sqlite-dataset-exports.md`).

```sh
bunx @tikoci/rosetta export /tmp/rosetta-datasets
```

The current pass writes one flat TSV per subject:

```text
rosetta-datasets/
├── manifest.toml       # provenance (from db_meta) + serialization contract + per-file row counts + disclosures
├── changelog.tsv       # changelogs: version, released, category, is_breaking, sort_order, description
├── callouts.tsv        # callouts joined to page rosetta_id + resolved section_anchor
├── properties.tsv      # properties joined to pages + resolved section_anchor
├── videos.tsv          # video metadata + per-video transcript segment/word/byte counts
├── commands.tsv        # command glossary: path, name, type, parent_path, page_id, description, ros_version
├── pages.tsv           # one row per page: its own word count + section/empty/table rollup counts — GitHub-readable
├── sections.tsv        # one row per section (incl. the '_lead' fragment): sizing + table counts (pivot-able)
└── tables.tsv          # one row per captured doc table: shape + size stats, is_property_source flag, page/section provenance, section deep-link (table_url)
```

`pages.tsv` and `sections.tsv` are the two views of the same core data: `pages.tsv` is one whole-page row (its own word count and `#sections`/`#empty`/table counts), small enough to read directly on GitHub; `sections.tsv` is one row per section, and grouping those rows by `page_id` in a spreadsheet pivots up to (near-)the page totals. The residual is heading-text lines that live in no fragment — `pages.tsv.word_count` is the authoritative whole-page figure, and a per-page sum over `sections.tsv` is the covered-body figure (~98%). `tables.tsv` is the inventory of every captured doc table — one row each with the table's shape (`column_count`/`data_row_count`/`is_ragged`), source size (`raw_bytes`), an `is_property_source` flag (`1` if and only if the table actually produced a row in the `properties` table — the data `routeros_lookup_property` surfaces — not merely that it looks property-shaped, so a property-headed table the extractor skipped is honestly `0`), page/section provenance, and a `table_url` deep-linking to the section that contains it. Columns are ordered human-readable-first (title, heading, stats) with the long URL columns last; it is the "what tables exist and where" list — the table **cell data** is not exported here. Product specs (`products/**`) and per-fragment table cell files (`pages/<slug>/**`) are not yet exported.

Serialization contract (stated in full in `manifest.toml`):

- **TSV**, UTF-8, LF line endings, a header row, and stable row/column ordering — a rebuild on the same DB is byte-identical.
- **Escaping** follows the Postgres COPY text convention: `\\`=backslash, `\t`=tab, `\n`=LF, `\r`=CR, applied as a general backstop to every value. A field exactly equal to `\N` is SQL NULL; an empty field is the empty string. This keeps the one-line-equals-one-record property (parseable by `awk -F '\t'`) while remaining losslessly reversible.

When the CLI-Reference overlay is populated, the export also writes a `cli-reference/` subtree holding **every** stored manual tree (issue #124; format 2, #188):

```text
cli-reference/
├── manifest.toml            # scoped manifest: provenance, contract, [[trees]], [[files]] relative to this dir, contract properties
├── trees.tsv                # one row per tree: manual_version, base_url, is_default, fetched_at, retained, rows_digest
├── pages.tsv  entries.tsv  fields.tsv  flags.tsv
├── standard.tsv             # the landing page's argument types, standard properties, print modifiers, address flags (#193)
├── entry-inspect-links.tsv  # the stored exact/alias crosswalk
├── field-inspect-links.tsv  # the zero-to-many field→argument view
└── source/<manual_version>/ # <slug>.md (byte-exact, hashes to pages.tsv source_sha256), _llms.txt, cli-reference.md (landing page)
```

Every TSV except `trees.tsv` leads with `manual_version`, the version the tree's `llms.txt` declares. Rows are ordered by tree (oldest first), then by the manual's own page and occurrence order, so a tree's rows don't depend on the ids it was stored under. `rows_digest` is a sha256 over that tree's `entries`, `fields`, `flags` and `standard` rows as serialized here, leaving out row ids and the inspect crosswalk columns (`manifest.toml` states the exact rule): a new release whose tree content didn't change keeps the same digest. The scoped `cli-reference/manifest.toml` makes the directory self-contained, so it can ship on its own; its `[[trees]]` rows add per-tree row counts, `cli_compare_checked`, and `cli_compare_mismatches` when checked. Its disclosures state the six contract properties a pinning consumer relies on: a row is positive evidence only (an absent page decides nothing), trees are labeled as declared (`7.24`, never `7.24.5`), identity is the declared version and `is_default` can move, rows are verbatim, freshness is rosetta's release cadence, and a pin is the release tag plus the asset's sha256. `fields.tsv` labels its entry column `entry_source_path` and deliberately carries **no** `field_path`: a settable Argument maps to zero-to-many inspect coordinates, which `field-inspect-links.tsv` exposes explicitly (a field's `inspect_link_count` is the count of those rows). Read-only fields have zero links: a same-name inspect input is not evidence that a CLI-Reference output field is the same thing. An entry with no crosswalk row is manual-only (a menu CHR `/console/inspect` cannot self-report, not an extraction gap). The crosswalk links every tree by path against one inspect snapshot, so it is not per-version evidence. These outputs appear only when the overlay has rows; an empty overlay exports nothing under `cli-reference/`.

Because the export reads only the DB, a column it cannot produce is omitted and disclosed in `manifest.toml` rather than recovered from a source artifact.

**Safe replacement.** `manifest.toml` is both the index and the ownership record: its `[[files]]` list names every file the export owns (each `name` is a directory-relative path, so `products/**` and `pages/<slug>/**` files are owned the same way as the flat TSVs). Re-running into a directory that already holds a manifest **rosetta wrote** adopts it — it rewrites the current file set and **prunes** any file the old manifest listed that the new run no longer produces (so a renamed page slug or dropped product leaves no stale file), cleaning up directories that empties. It only ever deletes files a prior rosetta manifest named, so files you added to the directory yourself are left untouched. Exporting into a **new or empty** directory just writes. Exporting into a **non-empty directory with no rosetta manifest** is refused, to avoid clobbering a directory the tool did not create — pass `--force` to override (on an interactive terminal you are prompted instead). Names are contained to the export root both lexically and through symlinks (a symlinked component can't make a write or prune act outside the directory). Ordering within a run is prune → write datasets → write `manifest.toml` last, so a file/directory name reused across runs transitions cleanly and the manifest never names half-written data. A run that crashes before writing `manifest.toml` leaves no manifest, so resuming into that directory needs `--force` once; the next successful run heals it. The directory is a regenerable **audit surface, not a transactional store**: a crash mid-run can leave individual dataset files as a mix of the previous and current export until the next successful run reconciles them.

## Database (Standalone)

The SQLite database is downloadable on its own from [GitHub Releases](https://github.com/tikoci/rosetta/releases):

```text
https://github.com/tikoci/rosetta/releases/latest/download/ros-help.db.gz
```

Each tagged release also publishes the same asset under its own version, so you can pin a specific snapshot:

```text
https://github.com/tikoci/rosetta/releases/download/v0.7.3/ros-help.db.gz
```

The version-pinned URL is what `bunx @tikoci/rosetta` uses internally — see [How Updates Work](#how-updates-work) below.

**CLI Reference dataset (#188).** Every release also publishes `rosetta-cli-reference.tar.gz`, the `cli-reference/` directory of [`rosetta export`](#dataset-export) format 2 (every stored manual tree, ~3.5 MB), with `rosetta-cli-reference.tar.gz.sha256` beside it. The release notes repeat the digest. A consumer that needs this data without the whole DB should pin both:

```sh
curl -LO https://github.com/tikoci/rosetta/releases/download/<tag>/rosetta-cli-reference.tar.gz
echo "<sha256>  rosetta-cli-reference.tar.gz" | sha256sum -c
```

Rosetta never deletes a release asset, but `republish_assets` can replace one under the same tag, so the tag alone is not an immutable pin; the sha256 is. Freshness is the release cadence: there is no moving `latest` dataset URL to follow. The asset is also rosetta's own archive: `release.yml` downloads the newest earlier release's copy (prereleases included), verifies its sha256, and passes its `cli-reference/` to `extract-cliref --archive`, so a tree MikroTik stops serving is retained rather than dropped. A failed download or a digest mismatch fails the build; no earlier release carrying the asset is the normal first-run state.

Use it with any SQLite client:

```sh
sqlite3 ros-help.db "SELECT title, url FROM pages_fts WHERE pages_fts MATCH 'DHCP lease' ORDER BY rank LIMIT 5;"
```

### Tables

> Row counts below are **order-of-magnitude orientation only** — the corpus grows every extraction, so no exact count is maintained here. Call `routeros_stats` on a built database for live figures (the single source of truth). Descriptions reflect the current Docusaurus-default schema; where a table still holds legacy Confluence rows, that difference is called out.

| Table | Rows | What's in it |
|-------|------|-------------|
| `pages` | ~360 | Doc pages (Docusaurus `/docs`) — title, breadcrumb path, full text, code blocks, source URL; legacy Confluence rows carry help.mikrotik.com URLs |
| `sections` | ~3K | Page chunks split by h1–h3 headings, with anchor IDs for deep linking |
| `callouts` | ~950 | Warning/Note/Info/Tip admonition boxes extracted from the docs |
| `page_tables` | ~850 | Every Docusaurus pipe table with raw Markdown, source heading, section attribution, width, and raggedness |
| `page_table_rows` | ~9K | Header (`row_order = 0`) and data rows for `page_tables` |
| `page_table_cells` | ~25K | Decoded cells at their actual source width; backslash-escaped pipe syntax is stored without the backslash |
| `properties` | ~2.5K | Command properties — name, type, default value, description (from doc tables) |
| `commands` | ~42K | RouterOS command hierarchy — dirs, commands, arguments from `/console/inspect` |
| `command_versions` | ~3M | View: which command paths exist in which RouterOS versions, expanded from the two tables below |
| `command_path_sets` | ~50K | Each command path and the `set_id` of the versions it exists in |
| `command_version_sets` | ~5K | The RouterOS versions in each distinct set (~130 sets) |
| `schema_nodes` | ~40K | Rich command-tree nodes from `deep-inspect.json` — arch tags, parsed descriptions, completion metadata |
| `cliref_trees` | ~3 | One row per CLI Reference tree MikroTik serves (`7.24`, `7.25`, default), with its `llms.txt`, landing page, `retained` and `cli_compare_mismatches` |
| `cliref_pages` / `cliref_entries` / `cliref_fields` / `cliref_flags` | ~3K / ~3K / ~33K / ~3K | CLI Reference pages (byte-exact source), their menus and commands, arguments, and print flags, per tree |
| `cliref_fts` | ~1.1K | Search index: one document per menu or command of the default tree (path, description, field names, field and flag text) |
| `cliref_standard` | ~160 | The landing page's argument types, standard list entry properties, print modifiers and address flags |
| `cliref_entry_schema_links` / `cliref_field_inspect_links` (view) | ~2.9K / derived | Entry → inspect node resolution (stored), field → inspect args (computed) |
| `schema_node_presence` | active heads only | Junction table: which `schema_nodes` exist in active channel-head versions; pruned during release builds |
| `ros_versions` | dozens | Tracked RouterOS versions with channel (stable/development) |
| `devices` | ~155 | MikroTik hardware — CPU, RAM, storage, ports, PoE, wireless, license level, MSRP |
| `device_test_results` | ~3K | Ethernet and IPSec throughput benchmarks — packet sizes, modes, Mbps/Kpps |
| `hardware_catalog` | ~260 | `/hardware` + `mikrotik.com/product` device overlay — superset of `devices` (accessories, legacy/EOL SKUs included); never-null `name`, `category` from the `/hardware` sidebar taxonomy, raw www spec fields + non-default IP + FCC/IC IDs as JSON, optional `device_id` link back |
| `device_aliases` | ~1.3K | Every observed device slug/code/name variant (matrix.csv, `/hardware` slug/link/table code, www requested/declared/compare code) resolved to one `hardware_catalog.rosetta_device_id` (priority-ranked, collision-counted) |
| `device_overview` (view) | ~260 | Documented read surface: `hardware_catalog` joined to `devices` spec columns with per-device alias counts |
| `changelogs` | varies | Parsed changelog entries per RouterOS version — category, description, breaking flag |
| `videos` | ~660 | MikroTik YouTube video metadata — title, description, duration, chapters |
| `video_segments` | ~2.2K non-empty | Chapter-level transcript segments with timestamps for deep linking |
| `dude_pages` | varies | Archived Dude wiki pages from Wayback/cache |
| `dude_images` | varies | Screenshot metadata for Dude wiki pages |
| `skills` | ~18 | Agent skill guides from tikoci/routeros-skills with provenance |
| `skill_references` | varies | Reference documents bundled with skills |
| `glossary` | varies | RouterOS terms, aliases, definitions, and search hints |
| `db_meta` | varies | Release provenance and schema/update metadata |

Each content table has a corresponding FTS5 index (e.g., `pages_fts`, `properties_fts`, `devices_fts`, `video_segments_fts`).

### Logical schema reference

The live authoritative DDL is available from the `rosetta://schema.sql` MCP resource or `sqlite_master`. This block mirrors the logical table layout and relationship model used throughout the codebase:

```sql
-- Pages (Docusaurus /docs prose since T-0035; legacy Confluence rows had no
-- rosetta_id and used a Confluence-numbered `id` — both shapes coexist in the
-- schema, but a single build populates one or the other, never both)
pages (
    id INTEGER PRIMARY KEY,  -- synthetic rowid for Docusaurus-sourced rows;
                              -- literal Confluence page ID for legacy rows
    rosetta_id,               -- TEXT, unique-when-not-null. URL-path-derived
                              -- (e.g. 'docs/network-management/dhcp'); NULL on
                              -- legacy Confluence rows. See DESIGN.md H7 / B-0012.
    slug, title, path,       -- path = 'docs > network-management > dhcp'
    depth, parent_id,
    url,                     -- https://manual.mikrotik.com/{rosetta_id}
    text, code, code_lang,
    author, last_updated,
    word_count, code_lines, html_file
)

-- FTS5 over pages
pages_fts USING fts5(title, path, text, code,
    content=pages, content_rowid=id,
    tokenize='porter unicode61'
)

-- Callouts (Note/Warning/Info/Tip from Confluence callout macros)
callouts (
    id, page_id REFERENCES pages(id),
    type,          -- 'Note' | 'Warning' | 'Info' | 'Tip'
    content TEXT,
    section_id,    -- REFERENCES sections(id); nullable when no section resolves
    sort_order
)

-- FTS5 over callouts
callouts_fts USING fts5(content, ...)

-- Sections (a synthetic Docusaurus lead fragment, then page chunks split by h1–h3 headings)
sections (
    id, page_id REFERENCES pages(id),
    heading, level,        -- heading text, 1/2/3; Docusaurus lead uses title + level 0
    anchor_id,             -- section anchor identity; Docusaurus lead reserves `_lead`
    text, code,
    word_count, sort_order
)

-- Every Docusaurus pipe table, without guessing what the table means. Exact source
-- Markdown preserves delimiter/alignment syntax; normalized children make cells queryable.
page_tables (
    id INTEGER PRIMARY KEY,
    page_id INTEGER NOT NULL REFERENCES pages(id),
    section_id INTEGER REFERENCES sections(id), -- enclosing h1-h3 or synthetic lead; nullable
    source_heading TEXT,                         -- nearest h1-h6 heading; nullable
    raw_markdown TEXT NOT NULL,
    column_count INTEGER NOT NULL,              -- header width
    data_row_count INTEGER NOT NULL,
    is_ragged INTEGER NOT NULL,                 -- 0|1; ragged rows keep actual width
    sort_order INTEGER NOT NULL,
    UNIQUE(page_id, sort_order)
)

page_table_rows (
    id INTEGER PRIMARY KEY,
    table_id INTEGER NOT NULL REFERENCES page_tables(id),
    row_order INTEGER NOT NULL,                 -- 0 = header; data starts at 1
    UNIQUE(table_id, row_order)
)

page_table_cells (
    row_id INTEGER NOT NULL REFERENCES page_table_rows(id),
    column_order INTEGER NOT NULL,
    value TEXT NOT NULL,                        -- decoded; `\\|` is stored as `|`
    PRIMARY KEY(row_id, column_order)
)

-- Properties derived from Docusaurus tables/bullets (or historical Confluence tables)
properties (
    id, page_id, name, type, default_val,
    description,
    section,               -- raw nearest-heading text, ANY level (h1–h6); kept for compat
    section_id,            -- REFERENCES sections(id); the resolvable identity, nullable
    source_table_row_id,   -- REFERENCES page_table_rows(id); exact source for table-derived
                           -- rows, NULL for bullet-derived and historical rows
    sort_order
)
-- No UNIQUE: (page_id, name, section) is not an identity in this corpus — a single section
-- can document one property name several times with different meanings (dot1x defines
-- `interface` twice under "Server": once for the server table, once for the client one).
-- The constraint plus INSERT OR IGNORE silently destroyed 141 distinct properties (issue #90).
-- Extractors assert parsed == stored instead, so a drop fails the build.
--
-- For a property under an h4–h6, `section` and `section_id` deliberately disagree: `section`
-- names the h4, `section_id` resolves to the enclosing h1–h3 section (`sections` also mints
-- a synthetic lead row for pre-heading prose). The h4 name remains recoverable from `section`.

-- FTS5 over properties
properties_fts USING fts5(name, description, ...)

-- RouterOS command tree (from inspect.json / deep-inspect.json)
commands (
    id, path UNIQUE,     -- '/ip/firewall/filter'
    name, type,          -- 'dir' | 'cmd' | 'arg'
    parent_path,
    page_id,             -- linked doc page (nullable)
    description,         -- from inspect.json desc field
    ros_version          -- primary version tag
)

-- Version tracking
ros_versions (
    version PRIMARY KEY, -- '7.22', '7.23beta2'
    channel,             -- 'stable' | 'development'
    extra_packages,      -- 0|1
    extracted_at,
    api_transport,       -- from deep-inspect _meta (e.g., 'rest')
    enrichment_duration_ms, -- deep-inspect enrichment time
    crash_paths_safe     -- deep-inspect crash safety metadata
)

-- View. One row per command path per version it exists in. Each distinct list of
-- versions is stored once and paths point at it (src/command-versions.ts).
command_versions (command_path, ros_version)

command_path_sets (
    command_path PRIMARY KEY,
    set_id
)

command_version_sets (
    set_id, ros_version,
    PRIMARY KEY (set_id, ros_version)
)

-- Multi-arch schema nodes (from deep-inspect.json — richer than commands table)
schema_nodes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    path TEXT NOT NULL,
    name TEXT NOT NULL,
    type TEXT NOT NULL,       -- 'dir' | 'cmd' | 'arg'
    parent_id INTEGER REFERENCES schema_nodes(id),
    parent_path TEXT,
    dir_role TEXT,            -- 'list' | 'namespace' | 'hybrid' (dirs only)
    desc_raw TEXT,            -- raw description from inspect.json
    data_type TEXT,           -- parsed: 'string' | 'integer' | 'time' | 'enum' | 'script' | 'range'
    enum_values TEXT,         -- JSON array of enum values
    enum_multi INTEGER,       -- 1 if multi-select enum (e.g., "ftp|read[,Permission*]")
    type_tag TEXT,            -- type tag from multi-select (e.g., "Permission")
    range_min TEXT,           -- lower bound for ranged types
    range_max TEXT,           -- upper bound for ranged types
    max_length INTEGER,       -- max string length
    _arch TEXT,               -- NULL=both arches, 'x86'/'arm64'=platform-specific
    _package TEXT,            -- future: package that provides this node
    _attrs TEXT,              -- JSON catch-all (completion data, future metadata)
    page_id INTEGER REFERENCES pages(id),
    UNIQUE(path, type)
)

-- schema_nodes version presence (flat junction — no arch column, arch is on schema_nodes)
schema_node_presence (
    node_id INTEGER NOT NULL REFERENCES schema_nodes(id),
    version TEXT NOT NULL,
    PRIMARY KEY (node_id, version)
)
-- Release DBs prune schema_node_presence to active channel heads
-- (stable, long-term, testing, development); command_versions keeps
-- the full extracted version history.

-- CLI Reference overlay (manual.mikrotik.com /docs/[<v>/]cli-reference/*,
-- extract-cliref.ts; #124, #188). One tree per manual version MikroTik
-- serves, keyed by the version its llms.txt declares ('7.24', never
-- '7.24.5'). is_default marks the site's /docs/ tree and can move between
-- trees. MCP/TUI answers read the default tree only; `rosetta export`
-- writes every tree. Source text is kept verbatim.
cliref_trees (
    manual_version TEXT PRIMARY KEY,
    base_url TEXT NOT NULL UNIQUE,
    is_default INTEGER NOT NULL,      -- 0/1; at most one row is 1
    fetched_at TEXT NOT NULL,
    retained INTEGER NOT NULL,        -- 1 = no longer served; re-parsed from
                                      -- the previous release's CLI Reference asset
    llms_txt TEXT NOT NULL,
    llms_sha256 TEXT NOT NULL,
    landing_markdown TEXT NOT NULL,   -- the tree's cli-reference.md landing page
    landing_sha256 TEXT NOT NULL,
    cli_compare_mismatches INTEGER    -- disagreements with cli-compare.json;
                                      -- NULL when no pair naming the tree was compared
)

-- The landing page's sections, one row per item, descriptions verbatim (#193)
cliref_standard (
    id INTEGER PRIMARY KEY,
    manual_version TEXT NOT NULL REFERENCES cliref_trees(manual_version),
    section TEXT NOT NULL,            -- 'Argument types', 'Standard list entry properties',
                                      -- 'Standard print modifiers', 'address-flags'
    name TEXT NOT NULL,
    description_markdown TEXT NOT NULL,
    source_order INTEGER NOT NULL,
    source_line INTEGER NOT NULL,
    UNIQUE(manual_version, section, name)
)

-- One row per CLI Reference page, byte-exact source
cliref_pages (
    id INTEGER PRIMARY KEY,
    manual_version TEXT NOT NULL REFERENCES cliref_trees(manual_version),
    slug TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    toc_name TEXT NOT NULL,
    toc_group TEXT NOT NULL,
    source_title TEXT,
    source_markdown TEXT NOT NULL,
    source_sha256 TEXT NOT NULL,
    source_order INTEGER NOT NULL,
    UNIQUE(manual_version, slug),
    UNIQUE(manual_version, source_order)
)

-- Menus and commands on a page
cliref_entries (
    id INTEGER PRIMARY KEY,
    page_id INTEGER NOT NULL REFERENCES cliref_pages(id),
    source_parent_id INTEGER REFERENCES cliref_entries(id),
    source_heading TEXT NOT NULL,
    source_path TEXT NOT NULL,        -- e.g. /ip/address
    source_type TEXT NOT NULL,        -- 'Directory', 'Settings Directory', 'Command'
    heading_level INTEGER NOT NULL,
    package TEXT,                     -- manual-only gates
    conditions TEXT,
    syscap TEXT,
    description_markdown TEXT NOT NULL,
    source_order INTEGER NOT NULL,
    source_line INTEGER NOT NULL,
    source_end_line INTEGER NOT NULL,
    UNIQUE(page_id, source_order)
)

-- An entry's arguments; a field has a name, never a path
cliref_fields (
    id INTEGER PRIMARY KEY,
    entry_id INTEGER NOT NULL REFERENCES cliref_entries(id),
    field_kind TEXT NOT NULL,         -- 'Argument' or 'Read-only Argument'
    name TEXT NOT NULL,
    raw_type TEXT NOT NULL,
    mandatory INTEGER NOT NULL,       -- 0/1
    unsettable INTEGER NOT NULL,      -- 0/1
    syscap TEXT,
    description_markdown TEXT NOT NULL,
    source_order INTEGER NOT NULL,
    source_line INTEGER NOT NULL,
    UNIQUE(entry_id, source_order)
)

-- Print-output flag markers
cliref_flags (
    id INTEGER PRIMARY KEY,
    entry_id INTEGER NOT NULL REFERENCES cliref_entries(id),
    flag TEXT NOT NULL,
    name TEXT NOT NULL,
    description_markdown TEXT NOT NULL,
    source_order INTEGER NOT NULL,
    source_line INTEGER NOT NULL,
    UNIQUE(entry_id, source_order)
)

-- One search document per entry of the default tree; rowid = cliref_entries.id. No triggers:
-- rebuildClirefSearch() (db.ts) refills it after every extract-cliref run
cliref_fts (path, description, field_names, field_text)  -- FTS5, porter unicode61

-- Stored entry -> inspect node resolution (link-cliref.ts); at most one link
-- per entry, ambiguous aliases stay unlinked (manual-only)
cliref_entry_schema_links (
    entry_id INTEGER PRIMARY KEY REFERENCES cliref_entries(id),
    schema_node_id INTEGER NOT NULL REFERENCES schema_nodes(id),
    match_kind TEXT NOT NULL,         -- 'exact' or 'alias'
    match_detail TEXT                 -- NULL for exact; the alias segment otherwise
)

-- VIEW cliref_field_inspect_links(field_id, schema_node_id): derived, never
-- stored. A settable field maps to zero-to-many inspect args against the
-- current schema_nodes snapshot (CLIREF_FIELD_VIEW_SQL in src/db.ts).

-- MikroTik product hardware specs (from product matrix CSV)
devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name UNIQUE, product_code,
    architecture,        -- ARM 64bit, ARM 32bit, MIPSBE, MMIPS, SMIPS
    cpu, cpu_cores, cpu_frequency,
    license_level,       -- 3/4/5/6
    operating_system,    -- RouterOS, RouterOS v7, RouterOS / SwitchOS
    ram, ram_mb,         -- original text + normalized MB
    storage, storage_mb,
    poe_in, poe_out, max_power_w,
    wireless_24_chains, wireless_5_chains,
    eth_fast, eth_gigabit, eth_2500,
    sfp_ports, sfp_plus_ports, eth_multigig,
    usb_ports, sim_slots, msrp_usd,
    product_url,         -- mikrotik.com product page URL
    block_diagram_url    -- CDN URL to block diagram PNG
)

-- FTS5 over devices (unicode61 only — no porter stemming for model numbers)
devices_fts USING fts5(product_name, product_code, architecture, cpu, ...)

-- Device performance test results (from mikrotik.com product pages)
device_test_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id REFERENCES devices(id),
    test_type,           -- 'ethernet' | 'ipsec'
    mode,                -- 'Bridging' | 'Routing' | 'Single tunnel' | '256 tunnels'
    configuration,       -- '25 ip filter rules' | 'AES-128-CBC + SHA1' | etc.
    packet_size INTEGER, -- 64, 512, 1400, 1518
    throughput_kpps REAL,
    throughput_mbps REAL,
    UNIQUE(device_id, test_type, mode, configuration, packet_size)
)

-- Hardware catalog: /hardware + mikrotik.com/product device overlay, superset of
-- `devices` (accessories, legacy/EOL SKUs included). `devices` itself is untouched.
-- See briefings/B-0017-hardware-overlay-device-resolution.md and src/extract-hardware-catalog.ts.
hardware_catalog (
    id INTEGER PRIMARY KEY,
    rosetta_device_id TEXT NOT NULL UNIQUE,  -- rosetta-curated stable key, not any one
                                              -- source's own slug (MikroTik does rename
                                              -- products, e.g. hEX -> hEX refresh)
    device_id INTEGER REFERENCES devices(id),  -- NULL for accessory/legacy-only rows;
                                                -- named to match device_test_results.device_id
    name TEXT NOT NULL,          -- display name: COALESCE(www title, /hardware title, matrix name)
    category TEXT,               -- from /hardware sidebar taxonomy (12 values today)
    discontinued INTEGER,        -- 0/1/NULL, from www's Discontinued badge
    specs_json TEXT,             -- raw www key/value spec fields as JSON, plus _non_default_ips
                                  -- and _fcc_id / _ic regulatory arrays (coverage drops off
                                  -- sharply outside a small universal core — see B-0017
                                  -- field-frequency census — so this is a blob, not ~40
                                  -- mostly-null columns)
    source_hardware_slug TEXT,   -- provenance: /hardware page this row came from
    source_www_code TEXT         -- provenance: mikrotik.com/product/<code> this row came from
)

-- Every observed slug/code/name variant -> one hardware_catalog.rosetta_device_id.
-- alias is stored normalized (trim + lowercase); source values: 'matrix.csv',
-- 'hardware-slug', 'hardware-link', 'hardware-table', 'www-title', 'www-code',
-- 'www-declared-code', 'www-compare-id', 'collapsed'. Assignment is priority-ranked and
-- collision-counted (extract-hardware-catalog.ts) so a shared code resolves to the
-- device that owns it, not whichever was processed first.
device_aliases (
    alias TEXT PRIMARY KEY,
    rosetta_device_id TEXT NOT NULL REFERENCES hardware_catalog(rosetta_device_id),
    source TEXT NOT NULL
)

-- Documented read surface: catalog + devices spec columns + per-device alias count.
-- Consumers (MCP, TUI, ad-hoc SQL) should read this rather than re-deriving the join.
device_overview AS
    SELECT hc.rosetta_device_id, hc.name, hc.category, hc.discontinued, hc.device_id,
           d.product_name, d.product_code, d.architecture, d.cpu,
           hc.source_hardware_slug, hc.source_www_code, hc.specs_json,
           (SELECT COUNT(*) FROM device_aliases da
             WHERE da.rosetta_device_id = hc.rosetta_device_id) AS alias_count
    FROM hardware_catalog hc LEFT JOIN devices d ON d.id = hc.device_id

-- Changelogs (parsed per-entry from MikroTik download server)
changelogs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    version TEXT NOT NULL,    -- '7.22', '7.22.1'
    released TEXT,            -- '2026-Mar-09 10:38'
    category TEXT NOT NULL,   -- subsystem: 'bgp', 'bridge', 'wifi'
    is_breaking INTEGER NOT NULL DEFAULT 0,  -- 1 for !) entries
    description TEXT NOT NULL,
    sort_order INTEGER NOT NULL,
    UNIQUE(version, sort_order)
)

-- FTS5 over changelogs
changelogs_fts USING fts5(category, description,
    content=changelogs, content_rowid=id,
    tokenize='porter unicode61'
)

-- YouTube video metadata (from yt-dlp transcript extraction)
videos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    video_id TEXT NOT NULL UNIQUE,   -- YouTube video ID
    title, description, channel,
    upload_date,                     -- YYYYMMDD string
    duration_s INTEGER,              -- duration in seconds
    url TEXT NOT NULL,               -- https://youtube.com/watch?v=...
    view_count INTEGER,
    like_count INTEGER,
    has_chapters INTEGER NOT NULL DEFAULT 0  -- 1 if yt-dlp provided chapters
)

-- FTS5 over video titles/descriptions
videos_fts USING fts5(title, description,
    content=videos, content_rowid=id,
    tokenize='porter unicode61'
)

-- Chapter-level transcript segments (one row per chapter, or one row for no-chapter videos)
video_segments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    video_id INTEGER REFERENCES videos(id),  -- FK to videos.id (INTEGER, NOT videos.video_id)
    chapter_title TEXT,              -- NULL if video has no chapters
    start_s INTEGER NOT NULL DEFAULT 0,
    end_s INTEGER,                   -- NULL for single-segment no-chapter videos
    transcript TEXT NOT NULL,        -- joined cue text for this segment
    sort_order INTEGER NOT NULL
)

-- FTS5 over transcript segments
video_segments_fts USING fts5(chapter_title, transcript,
    content=video_segments, content_rowid=id,
    tokenize='porter unicode61'
)

-- The Dude wiki documentation (archived from wiki.mikrotik.com via Wayback Machine)
dude_pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,   -- 'Probes', 'Device_discovery'
    title, path,                 -- path = 'The Dude > v6 > Probes'
    version TEXT NOT NULL DEFAULT 'v6',  -- 'v6' or 'v3'
    url,                         -- original wiki.mikrotik.com URL
    wayback_url,                 -- web.archive.org snapshot URL used
    text, code,
    last_edited,
    word_count
)

-- Dude page screenshots (downloaded from Wayback Machine)
dude_images (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    page_id INTEGER NOT NULL REFERENCES dude_pages(id),
    filename, alt_text, caption,
    local_path,                  -- 'dude/images/Dude-probes-all.JPG'
    original_url, wayback_url,
    sort_order
)

-- FTS5 over dude pages
dude_pages_fts USING fts5(title, path, text, code,
    content=dude_pages, content_rowid=id,
    tokenize='porter unicode61'
)

-- Agent skill guides (from tikoci/routeros-skills — community content, not official MikroTik docs)
skills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,       -- 'routeros-fundamentals'
    description TEXT,                -- from YAML frontmatter
    content TEXT NOT NULL,           -- full SKILL.md markdown (frontmatter stripped)
    source_repo TEXT NOT NULL DEFAULT 'tikoci/routeros-skills',
    source_sha TEXT,                 -- git commit SHA at extraction time
    source_url TEXT,                 -- GitHub URL to SKILL.md
    word_count INTEGER,
    extracted_at TEXT                -- ISO 8601
)

-- Reference docs for each skill
skill_references (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    skill_id INTEGER NOT NULL REFERENCES skills(id),
    path TEXT NOT NULL,              -- 'references/rest-api-patterns.md'
    filename TEXT NOT NULL,          -- 'rest-api-patterns.md'
    content TEXT NOT NULL,
    word_count INTEGER,
    UNIQUE(skill_id, path)
)

-- FTS5 over skills
skills_fts USING fts5(name, description, content,
    content=skills, content_rowid=id,
    tokenize='porter unicode61'
)

-- Glossary of RouterOS terms and abbreviations (seeded at DB init)
glossary (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    term TEXT NOT NULL UNIQUE,   -- canonical lowercase term
    definition TEXT NOT NULL,
    category TEXT NOT NULL,      -- 'product' | 'protocol' | 'subsystem' | 'concept'
    aliases TEXT,                -- comma-separated alternate names
    search_hint TEXT,            -- suggested search query for routeros_search
    UNIQUE(term)
)

-- DB provenance and update metadata (key/value to avoid schema churn).
-- Stamped by scripts/stamp-db-meta.ts in CI; read by mcp.ts startup banner
-- and the bunx auto-update flow. Standard keys: release_tag, built_at,
-- source_commit, schema_version. Added in SCHEMA_VERSION 5. The hardware
-- overlay ETL (extract-hardware-catalog.ts) stamps three more:
-- hardware_catalog_source, hardware_catalog_built_at, and
-- hardware_catalog_matrix_snapshot (the dated matrix/<date>/ snapshot the
-- device_id links were built from). extract-all-versions.ts stamps
-- command_versions_expected (how many RouterOS versions restraml listed),
-- which qa.yml's db-content gate compares with the versions that have
-- command data (#178). extract-docusaurus.ts and extract-cliref.ts stamp
-- docs_manual_version and cliref_manual_version: the version each read
-- tree declares in its llms.txt header (#187). extract-cliref fails when
-- the two disagree.
db_meta (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
)
```

## How Updates Work

Once configured as an MCP server, rosetta should keep itself up to date without manual intervention. Here's the model:

1. **Package updates (`bunx`).** `bunx @tikoci/rosetta` can reuse a cached package between registry checks. `bunx @tikoci/rosetta@latest` requests a fresh stable-version check on launch; do not assume a bare invocation observes a just-published release immediately. No manual cache cleanup is needed in normal operation. Pinned and prerelease specs keep their selected version/channel. For recovery, stop clients owning the DB and run your original invocation with `--refresh` and the same `--db` / `DB_PATH` override.

2. **Database updates (auto on first launch after a package update).** Package mode defaults to `~/.rosetta/ros-help-<fullVersion>.db`, so different versions (including prerelease counters) download separate files and can remain open concurrently. Same-version clients share the file and first-download lock. Old copies are cleaned up automatically (see item 8). Two older unpatched versions still share the legacy default: give them distinct absolute `DB_PATH` values or upgrade. The DB download URL is **pinned to the running package version** — `releases/download/v<VERSION>/ros-help.db.gz` — with `releases/latest/` as a fallback. On every launch, `ensureDbReady()` compares a non-null, stamped on-disk `db_meta.release_tag` against the running package's own version — not just its schema version — so a new package version fetches the matching DB on first launch **regardless of whether that release bumped the schema** (e.g. a content-only bump like `0.11.0-beta.92` → `beta.93`, #76/#23). Dev checkouts (running from a git clone) are exempt from the release-tag comparison — a locally-extracted DB isn't tied to any published release.

3. **Atomic, validated download.** Downloads go to `<dbPath>.tmp.<pid>` first. The file is checked for SQLite magic bytes, minimum size (~50 MB), expected `PRAGMA user_version`, and minimum row counts before being atomically renamed into place. Stale `.tmp.*`, `.db-wal`, and `.db-shm` artifacts are removed automatically when no active rosetta download lock exists. Validation failure leaves the existing DB untouched. Package-managed downloads are converted to rollback-journal mode and opened read-only. A refresh of a managed file that a live client holds is refused with a message naming the path. For `DB_PATH` / `--db` / dev databases (WAL mode, not lock-probed), stop clients owning the destination before an intentional replacement (`--refresh`, `--setup --force`, or `db-sync`): deleting WAL sidecars and renaming a live DB can break its open connections.

4. **Provenance.** Every released DB carries a `db_meta` table (`release_tag`, `built_at`, `source_commit`, `schema_version`). Rosetta logs a one-line provenance banner at startup: `rosetta v0.7.3 ready (DB schema v5, 317 pages, release v0.7.3).`

5. **Schema mismatch is a hard error; a content-only release-tag mismatch degrades gracefully.** If a download still doesn't match the expected schema after the auto-recovery attempt, the server exits with an actionable message instead of silently booting on unqueryable data — retry the selected package version with `--refresh` and the same resolved DB path after stopping its owners. But if the mismatch is release-tag-only (same schema, newer content published) and the refresh attempt itself fails — e.g. offline — rosetta logs a warning and keeps serving the existing, still-queryable DB instead of crashing startup.

   Set `ROSETTA_OFFLINE=1` to opt into this deliberately — rosetta skips the network attempt entirely instead of letting it time out. A release-tag-only mismatch still falls back to the existing DB with a warning; a genuine schema mismatch still fails hard (offline can't fix an unqueryable DB either way).

6. **Manual refresh.** Stop clients owning the DB, then append `--refresh` to your original invocation, preserving its version and `--db` / `DB_PATH` override. This downloads and validates without printing MCP config. Same-tag asset replacements are not automatically detected; normal corrected content should ship as a new patch version, with manual refresh reserved for recovery.

7. **`~/.rosetta/ros-help-<fullVersion>.db` is the default** for `bunx` / global installs. `DB_PATH` (highest priority) and `--db` override it, and missing parent directories are created recursively. Relative paths resolve from the current working directory; use absolute paths in MCP environment settings because `~` is not shell-expanded. Compiled binaries store the DB next to the executable; dev checkouts use `<repo>/ros-help.db`.

8. **Automatic cleanup (#151).** On startup and after a refresh, rosetta keeps every package version currently running plus the most recently used idle one, and deletes other `~/.rosetta/ros-help-<version>.db` files. It never deletes a file a running client holds (each client holds a SQLite read lock for its lifetime). The legacy shared `ros-help.db` (and its `-wal`/`-shm`) is never deleted automatically. Pre-0.11.3 clients only update its file times when they start, not when they query, so a client running for weeks looks idle, and deleting the file under it breaks every call with `disk I/O error` (#165). Once all three files have been untouched for 14 days, the startup log names the file and its size. Delete `~/.rosetta/ros-help.db*` by hand after stopping any ≤0.11.2 clients. Files with other names, WAL-mode files, symlinks, and `DB_PATH` / `--db` targets are never touched; an override naming a managed `ros-help-<semver>.db` inside `~/.rosetta/` is rejected. If a newer version's database is present, the server notes it in its MCP instructions and `routeros_stats.newer_local_versions`: check the MCP config's package spec (`@next` vs `@latest`).

## Troubleshooting

| Issue | Solution |
|-------|----------|
| **First launch is slow** | One-time database download (~100 MB through v0.12.2, ~23 MB after). Subsequent starts are instant. |
| **`npx @tikoci/rosetta` fails** | Not supported: this package requires Bun, not Node.js. Use `bunx` instead of `npx`. Without Bun on PATH, `npx` fails with `env: bun: No such file or directory` (the entry point has a `bun` shebang, #175). |
| **`npm install -g` then `rosetta` fails** | A global npm install works only if Bun is on PATH, because the `rosetta` command runs under `bun`. Prefer `bunx`: it's simpler and auto-updates. |
| **ChatGPT Apps can't connect** | ChatGPT Apps require a remote HTTPS MCP endpoint. Use the [MikroTik /app install](README.md#install-on-mikrotik-app) for a hosted endpoint, or Codex CLI for local stdio. |
| **Claude Desktop can't find `bunx`** | Claude Desktop on macOS may not inherit shell PATH. Use the full path to bunx (run `which bunx` to find it, typically `~/.bun/bin/bunx`). `bunx @tikoci/rosetta --setup` prints the full-path config. |
| **macOS Gatekeeper blocks binary** | Use `bunx` install (no Gatekeeper issues), or: `xattr -d com.apple.quarantine ./rosetta` |
| **Windows SmartScreen warning** | Use `bunx` install (no SmartScreen issues), or click **More info → Run anyway** |
| **How to update** | Bare `bunx` can reuse a cached package; explicit `@latest` requests a fresh stable-version check. The DB is version-pinned to the package and auto-downloads on first launch after a package update — see [How Updates Work](#how-updates-work). For binaries, re-download from [Releases](https://github.com/tikoci/rosetta/releases/latest). MikroTik /app with `auto-update: true` pulls the latest image on each boot. |
| **`bunx` is using a stale package** | Verify the selected dist-tag or exact version. Stop clients owning its DB, then refresh using that spec and the same DB path. |
| **"DB schema mismatch" or "Still incompatible after re-download"** | The selected build and DB disagree. Stop clients owning the reported path, then retry the diagnostic's command, which preserves that build and path. |
| **Same-tag DB asset was recovered** | Freshness checks cannot detect this. Stop owners, refresh the original version/path, then restart. Publish a new patch version for normal content corrections. |
| **"is in use by another rosetta client" on refresh** | A running client holds that version's database. Stop the MCP clients using it (or the editor sessions that launched them), then rerun the printed command. |
| **"rosetta vX has run on this machine; this client is vY"** | Another config resolves a newer rosetta. If this one is meant to follow it, update the package spec (e.g. it pins an exact version or a retired `@alpha` / `@beta` / `@rc` tag). |

# rosetta

RouterOS documentation as SQLite FTS5: one core data model exposed through three surfaces, an MCP
server for agents, a browse TUI for humans, and a command-tree/glossary layer for downstream
RouterOS tooling. This file is the entry point for every agent (Claude Code loads it through
`CLAUDE.md` = `@AGENTS.md`; Copilot's `.github/copilot-instructions.md` points here). It routes;
rules live in the narrow files it lists.

## First reads

- Read `DESIGN.md` before touching retrieval, MCP/TUI behavior, data sources, extraction, skills,
  command validation, or Docusaurus migration work. It holds the rationale those areas rest on.
- Then read the instruction files below that match the surface you touch.

## Where things live

| File / dir | Role |
|------------|------|
| `AGENTS.md` | This file: orientation, routing, house adoption |
| `README.md` | User-facing quick start |
| `CONTRIBUTING.md` | Developer setup |
| `DESIGN.md` | Durable rationale, data-source provenance, architecture tradeoffs |
| `MANUAL.md` | Install, operations, release/re-extraction steps, schema reference |
| `CHANGELOG.md` | User-visible shipped changes under `[Unreleased]` / releases |
| `VALIDATION.md` | Load-bearing invariants and how CI proves them |
| `BACKLOG.md` | Small-items home: Inbox, Triggers, briefings index |
| GitHub Issues | Committed work (`agent-ready` / `umbrella` / `blocked` labels) |
| `briefings/B-*.md` | Research notes and decision support |
| `tasks/` | Frozen archive of the pre-2026-07 file queue; no new task files |
| `.github/instructions/*.instructions.md` | Narrow rules, indexed below; no new files (house rule) |
| `.agents/skills/*/SKILL.md` | Repo skills; `.claude/skills` links to `../.agents/skills` |
| `.github/prompts/*.prompt.md` | Copilot prompt workflows |
| `.scratch/` | Gitignored temporary work (repro scripts, logs, drafts) |

Where a new piece of information goes: `where-does-this-go` (below). Short form: committed work →
issue (PRs `Closes #N`); research → briefing; loose thought → BACKLOG Inbox; waiting on an
external event → BACKLOG Triggers; rationale → DESIGN; procedure → MANUAL; shipped behavior →
CHANGELOG; invariant + proof → VALIDATION. An issue starts as discussion; `agent-ready` is earned
once acceptance criteria are settled.

## Instruction files

`.github/instructions/<name>.instructions.md`. Codex and other agents ignore `applyTo`, so read
the ones matching the surface you touch; each file's frontmatter `applyTo` gives its exact scope.

**Every change**

- `where-does-this-go`: the one home for each kind of information.
- `changelog-discipline`: exactly one `[Unreleased]` bullet per user-visible change.
- `capture-undone-work`: record breakage, workarounds and deferred items in project files before
  finishing.
- `issue-pr-linking`: a PR that implements an issue says `Closes #N`; partial landings open a
  follow-up first.
- `ci-pickup-verification`: name the CI workflow and step that proves the work; local-only
  checks don't count.

**Writing docs and agent files**

- `instruction-scopes`: AGENTS.md is the entry file, no new instruction files, one home per rule,
  smallest honest `applyTo`.
- `descriptive-prose-file-names`: instruction, task and briefing files get descriptive names.
- `llm-instruction-files-excluded-from-mdlint`: agent-facing files stay out of markdownlint.
- `markdownlint-fenced-code`: fenced, language-tagged code blocks (`routeros`, `text`).
- `tasks-vs-briefings`: issues are commitments, briefings are research, BACKLOG is loose
  thought, `tasks/` is an archive.

**Runtime and database**

- `bun-not-node`: Bun-native runtime and APIs; no Node substitutes.
- `database`: `src/db.ts` schema, journal modes, FTS5 triggers, FK deletion order.
- `local-db-grounding`: the checkout's `ros-help.db` is untrusted until `make db-doctor` says OK;
  the CI release DB is the source of truth.

**MCP, query and TUI**

- `mcp-server`: router for this area.
- `query-core-not-adapter`: shared behavior lives in `query.ts`; adapter-only heuristics are a
  smell.
- `tui-mcp-parity`: every MCP tool stays reachable from the TUI; dot-commands are the parity
  contract.
- `mcp-tool-descriptions`: descriptions teach navigation (next tool, empty-result hints,
  budgets).
- `tool-surface-change`: adding, removing or renaming a tool updates the registry, the frozen
  test list and the CHANGELOG together.
- `skill-attribution-boundary`: community RouterOS skills are supplemental, never presented as
  MikroTik docs.
- `canonicalize-vendored`: `canonicalize.ts` is a pure module shared with lsp-routeros-ts;
  rosetta wiring lives in the resolver.

**Extraction and data shape**

- `extraction`: router for this area.
- `extractor-idempotent`: extractors rebuild their tables deterministically (delete, then
  insert).
- `extractor-import-side-effects`: side effects only under `import.meta.main`; importing `db.ts`
  opens a real connection.
- `command-versions-vs-presence`: `command_versions` keeps full history; `schema_node_presence`
  is the pruned active-head view.
- `schema-roundtrip-compat`: `extract-schema.ts` regenerates `commands` / `command_versions` for
  existing consumers.
- `data-source-naming-product-matrix`: product names differ across matrix, codes, slugs and docs;
  matching is heuristic.
- `github-api-auth`: every GitHub API call is authenticated.

**Release and provenance**

- `release-via-ci`: releases go through the Release workflow, never local commands.
- `manual-version-bump`: a person bumps the committed version and promotes the CHANGELOG; CI never
  commits one (a `-next` run adds its run number in the workspace only).
- `npm-channel-source-of-truth`: the committed `package.json` version alone picks
  `latest`/`next`.
- `republish-assets-not-npm`: `republish_assets` re-uploads Release assets and OCI tags only.
- `db-meta-stamping`: released DBs carry CI-stamped `db_meta` provenance that runtime surfaces.

**PRs**

- `pr-review-bots`: how Copilot and CodeRabbit reviews appear and what wrapping a PR needs. Then
  run the `pr-review-gate` skill before calling a PR mergeable: green checks and
  `reviewDecision` do not mean mergeable, unresolved bot threads block `main`.

## Repo skills

In `.agents/skills/`: `pick-next-task` (next issue to work on), `promote-idea` (BACKLOG bullet →
issue or briefing), `pr-review-gate` (close bot review threads before merge), `re-extract`
(legacy Confluence rebuild only), `verify-task` (run an issue's `V-*` validation rows).

## House skills

House rules: <https://tikoci.dev/house/skills/tikoci-house/SKILL.md>. All are **referenced by
URL** (`https://tikoci.dev/house/skills/<name>/SKILL.md`); read the one that matches the task.
Where rosetta differs, House exceptions says how; adopt the rest as the work touches it.

- Adopted as written: `tikoci-house`, `tikoci-grounding`, `tikoci-crossref`.
- Partial (see exceptions): `tikoci-docs`, `tikoci-pr-flow`, `tikoci-release`, `tikoci-ci`,
  `tikoci-github`, `tikoci-dependencies`, `tikoci-data-contracts`, `tikoci-toolchain`,
  `tikoci-linting`, `tikoci-testing`, `tikoci-home`, `tikoci-cli-mcp`.

## House exceptions

- **Extra doc homes** (`tikoci-docs`): `MANUAL.md` (operations and schema), `VALIDATION.md`
  (invariants), `briefings/` (research) and the frozen `tasks/` archive predate the house layout
  and stay. CHANGELOG keeps its Keep-a-Changelog headings and `[Unreleased]` block.
- **`.github/instructions/`** (`tikoci-house`): the existing files stay and retire gradually; no
  new ones.
- **Copilot review** (`tikoci-pr-flow`): besides CodeRabbit (once, on ready), Copilot reviews
  PRs, and `copilot-gate.yml` fails while Copilot is still a pending reviewer. Agents never
  request a re-review from either bot.
- **Code and CI gaps**, tracked in #265, adopted as work touches them:
  - `tikoci-home`: data under `~/.rosetta/`, not `TIKOCI_HOME`.
  - `tikoci-toolchain`: no `packageManager` Bun pin; the Makefile is the main entry point.
  - `tikoci-ci`: workflows run `bun-version: latest`; no single required gate job; `release.yml`
    grants write permissions to the whole workflow; checkouts persist credentials; no
    `defaults.run.shell`.
  - `tikoci-dependencies` / `tikoci-github`: actions pinned by tag, not SHA.
  - `tikoci-release`: npm publishes by trusted publishing, but not from a `main`-only GitHub
    environment; `republish_assets` replaces assets with `--clobber`; the install smoke runs after
    publish.
  - `tikoci-linting`: tsc `strict` without `noUncheckedIndexedAccess` /
    `exactOptionalPropertyTypes`; `AGENTS.md` and the repo skills are left out of Markdown lint, and
    `.markdownlint.yaml` and `.markdownlintignore` sit beside `.markdownlint-cli2.yaml`.
  - `tikoci-testing`: tests live beside the code in `src/`, not in per-tier directories, and
    `src/mcp-stdio-client.test.ts` passes the whole `process.env` to its child.
  - `tikoci-data-contracts`: the release DB asset ships in WAL mode and installs convert it;
    `src/db.ts` opens its connection at import.
  - `tikoci-cli-mcp`: "shared core, thin adapters" is the target, not yet met; `src/mcp.ts` and
    `src/browse.ts` still carry logic that belongs in `src/query.ts`, and every surface that
    imports `src/db.ts` opens the database at import.

## Development defaults

- Bun + TypeScript. Use `bun`, `bun test`, `make verify`; no Node/npm substitutes.
- MCP, query, classifier, TUI and canonicalizer behavior goes through shared core code (usually
  `src/query.ts`); `src/mcp.ts` and `src/browse.ts` stay thin adapters.
- Rosetta is read-only documentation and schema context. It never connects to or changes a router.
- Dev MCP config: `.vscode/mcp.json` (VS Code) is committed; Claude-style clients need a local,
  gitignored `.mcp.json` (recipe in `CONTRIBUTING.md` → Development). Public setup
  snippets live in `README.md` and `src/setup.ts`; keep them and MANUAL aligned.

## Fast pointers

- **How** to run, release or rebuild → `MANUAL.md`.
- **Trust the local DB** before grounding a claim: repo-root `ros-help.db` is untrusted until
  `make db-doctor` says OK; `make db-sync` fetches the latest CI release DB (stop clients holding
  the file first).
- **What the manual said before**: MikroTik edits it almost daily. The `manual-raw` branch has daily raw
  copies, readable with `--from-cache --cache-dir`; see `MANUAL.md` → "Raw copies of the manual".
- **Current corpus counts** → `routeros_stats`, never numbers copied into docs.
- **Current direction**: `briefings/B-0028-datasets-first-cli-reference-era.md` (#269): datasets
  first, the CLI Reference first for properties with prose filling gaps, and about five MCP tools
  once a benchmark confirms them.
  It replaces B-0024 and B-0025; read it before planning retrieval, extraction or tool changes.
- **Manual-site migration**: MikroTik moved docs to Docusaurus at <https://manual.mikrotik.com>
  and keeps moving property tables into `/docs/cli-reference/`. Also read
  `briefings/B-0012-docusaurus-manual-migration.md` and #269 before extraction, MCP or TUI
  search work.
- **External benchmark**: [tikoci/bench-routeros-tools](https://github.com/tikoci/bench-routeros-tools)
  tests rosetta as one grounding approach; see `DESIGN.md` → "External benchmark feedback loop".
- **Work status** → `gh issue list`, `briefings/`, `BACKLOG.md`.

# rosetta

RouterOS documentation as SQLite FTS5: one core data model exposed through three surfaces, an MCP
server for agents, a browse TUI for humans, and a command-tree/glossary layer for downstream
RouterOS tooling. This file is the entry point for every agent (Claude Code loads it through
`CLAUDE.md` = `@AGENTS.md`; Copilot's `.github/copilot-instructions.md` points here). It routes;
rules live in the narrow files it lists.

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

Where a new piece of information goes: `.github/instructions/where-does-this-go.instructions.md`.
Short form: committed work → issue (PRs `Closes #N`); research → briefing; loose thought →
BACKLOG Inbox; waiting on an external event → BACKLOG Triggers; rationale → DESIGN; procedure →
MANUAL; shipped behavior → CHANGELOG; invariant + proof → VALIDATION. An issue starts as
discussion; `agent-ready` is earned once acceptance criteria are settled.

## Instruction files

Codex and other agents ignore `applyTo`, so read the files matching the surface you touch. Each
file's frontmatter `applyTo` gives its exact scope.

| Area | Files (`.github/instructions/<name>.instructions.md`) |
|------|------------------------------------------------------|
| Every change | `where-does-this-go`, `changelog-discipline` (one bullet per user-visible change), `capture-undone-work` (record breakage/deferrals before finishing), `issue-pr-linking`, `ci-pickup-verification` (name the CI step that proves it), `descriptive-prose-file-names` |
| Writing agent docs | `instruction-scopes`, `llm-instruction-files-excluded-from-mdlint`, `markdownlint-fenced-code` |
| Work tracking | `tasks-vs-briefings` |
| Runtime and DB | `bun-not-node`, `database` (`src/db.ts`), `local-db-grounding` (trust `ros-help.db` only after `make db-doctor`) |
| MCP, query, TUI | `mcp-server` (router), `query-core-not-adapter`, `tui-mcp-parity`, `mcp-tool-descriptions`, `tool-surface-change`, `skill-attribution-boundary`, `canonicalize-vendored` |
| Extraction and data shape | `extraction` (router), `extractor-idempotent`, `extractor-import-side-effects`, `command-versions-vs-presence`, `schema-roundtrip-compat`, `data-source-naming-product-matrix`, `github-api-auth` |
| Release and provenance | `release-via-ci`, `manual-version-bump`, `npm-channel-source-of-truth`, `republish-assets-not-npm`, `db-meta-stamping` |
| PRs | `pr-review-bots`, then the `pr-review-gate` skill before calling a PR mergeable: green checks and `reviewDecision` do not mean mergeable, unresolved bot threads block `main` |

## Repo skills

In `.agents/skills/`: `pick-next-task` (next issue to work on), `promote-idea` (BACKLOG bullet →
issue or briefing), `pr-review-gate` (close bot review threads before merge), `re-extract`
(legacy Confluence rebuild only), `verify-task` (run an issue's `V-*` validation rows).

## House skills

House rules: <https://tikoci.dev/house/skills/tikoci-house/SKILL.md>. All are **referenced by
URL** (`https://tikoci.dev/house/skills/<name>/SKILL.md`); read the one that matches the task.
Gaps between rosetta and a house rule are listed under House exceptions.

- `tikoci-house`: adopted (this file, `CLAUDE.md`, `.agents/skills`, `.scratch/`).
- `tikoci-docs`: adopted, with the exceptions below.
- `tikoci-pr-flow`, `tikoci-github`, `tikoci-ci`, `tikoci-testing`, `tikoci-grounding`,
  `tikoci-release`, `tikoci-cli-mcp`, `tikoci-crossref`: adopted as written.
- `tikoci-data-contracts`, `tikoci-toolchain`, `tikoci-linting`, `tikoci-dependencies`,
  `tikoci-home`: partial; see exceptions.

## House exceptions

- **Extra doc homes** (`tikoci-docs`): `MANUAL.md` (operations and schema), `VALIDATION.md`
  (invariants), `briefings/` (research) and the frozen `tasks/` archive predate the house layout
  and stay.
- **`.github/instructions/`** (`tikoci-house`): the 33 existing files stay and retire gradually;
  no new ones.
- **Code gaps** tracked in #265: data under
  `~/.rosetta/` rather than `TIKOCI_HOME` (`tikoci-home`); no `packageManager` Bun pin and the
  Makefile as the main entry point (`tikoci-toolchain`); actions pinned by tag, not SHA
  (`tikoci-dependencies`); tsc `strict` without `noUncheckedIndexedAccess` /
  `exactOptionalPropertyTypes` (`tikoci-linting`); the release DB asset ships in WAL mode and
  installs convert it (`tikoci-data-contracts`).

## Development defaults

- Bun + TypeScript. Use `bun`, `bun test`, `make verify`; no Node/npm substitutes.
- MCP, query, classifier, TUI and canonicalizer behavior goes through shared core code (usually
  `src/query.ts`); `src/mcp.ts` and `src/browse.ts` stay thin adapters.
- Rosetta is read-only documentation and schema context. It never connects to or changes a router.
- Community RouterOS skills are supplemental, not official MikroTik docs; keep the attribution
  boundary visible wherever they surface.
- Dev MCP config: `.mcp.json` (Claude-style clients), `.vscode/mcp.json` (VS Code). Public setup
  snippets live in `README.md` and `src/setup.ts`; keep them and MANUAL aligned.

## Fast pointers

- **Why** something works this way → `DESIGN.md`. **How** to run, release or rebuild → `MANUAL.md`.
- **Trust the local DB** before grounding a claim: repo-root `ros-help.db` is untrusted until
  `make db-doctor` says OK; `make db-sync` fetches the latest CI release DB (stop clients holding
  the file first). A Claude Code SessionStart hook (`.claude/settings.json`) runs the doctor.
- **Current corpus counts** → `routeros_stats`, never numbers copied into docs.
- **Manual-site migration**: MikroTik moved docs to Docusaurus at <https://manual.mikrotik.com>
  and keeps moving property tables into `/docs/cli-reference/`. Read `DESIGN.md` and
  `briefings/B-0012-docusaurus-manual-migration.md` before touching extraction, MCP or TUI search.
- **External benchmark**: [tikoci/bench-routeros-tools](https://github.com/tikoci/bench-routeros-tools)
  tests rosetta as one grounding approach; read `DESIGN.md` → "External benchmark feedback loop"
  before changing retrieval, skills or command-validation surfaces.
- **Work status** → `gh issue list`, `briefings/`, `BACKLOG.md`.

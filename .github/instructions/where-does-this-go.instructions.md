---
description: "Canonical routing rule for where information belongs: GitHub issue, briefing, backlog, DESIGN, MANUAL, CHANGELOG, VALIDATION, or AGENTS."
applyTo: "*.md, .github/instructions/**"
---
# Where does this go?

Use one canonical home for each kind of information:

- **Committed codebase work** → a GitHub issue. Issues start as discussion; add the `agent-ready` label only once acceptance criteria are settled. `umbrella` = theme tracking issue, `blocked` = waiting on a named event. PRs close issues via `Closes #N` (see `issue-pr-linking.instructions.md`). `tasks/` is a frozen archive — never add new `T-*.md` files.
- **Grounded research or decision support** → `briefings/B-*.md`
- **Loose thought with no shape yet** → `BACKLOG.md` Inbox
- **Waiting on a specific external event** → `BACKLOG.md` Triggers
- **Durable rationale or architecture tradeoff** → `DESIGN.md`
- **Operator, install, release, or re-extraction procedure** → `MANUAL.md`
- **Project orientation, routing map, house adoption and exceptions** → `AGENTS.md`
- **User-visible shipped behavior** → `CHANGELOG.md`
- **Load-bearing invariant and proof** → `VALIDATION.md`
- **Agent-specific entrypoint shim** → `CLAUDE.md` (only `@AGENTS.md`) or `.github/copilot-instructions.md` (a pointer to `AGENTS.md`)
- **A repeatable agent workflow** → `.agents/skills/<name>/SKILL.md` (never a new `.github/instructions` file)
- **Temporary work** (repro scripts, logs, drafts) → gitignored `.scratch/`; move anything worth keeping to its proper home

Other files should point at the canonical home, not restate it. The house version of this rule is <https://tikoci.dev/house/skills/tikoci-docs/SKILL.md>; rosetta's extra homes (MANUAL, VALIDATION, briefings) are listed as exceptions in `AGENTS.md`.

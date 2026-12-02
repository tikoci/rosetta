---
description: "Meta-rule for agent instruction files: AGENTS.md is the one entry file, no new .github/instructions files, one home per rule, pointers instead of duplicated prose."
applyTo: ".github/copilot-instructions.md, .github/instructions/**, .agents/skills/**, .github/prompts/**, CLAUDE.md, AGENTS.md, **/AGENTS.md"
---
# Instruction scopes

The house rule is <https://tikoci.dev/house/skills/tikoci-house/SKILL.md>. In this repo:

- `AGENTS.md` is the entry file for every agent. `CLAUDE.md` is only `@AGENTS.md`, and
  `.github/copilot-instructions.md` only points to AGENTS.md. A directory `AGENTS.md` (e.g.
  `matrix/`) gets a sibling `CLAUDE.md` containing `@AGENTS.md`.
- Do not add new `.github/instructions/*.instructions.md` files. A new repo workflow goes in
  `.agents/skills/<name>/SKILL.md`, with a frontmatter `name` matching the directory. A new rule
  goes in the existing file that governs it, or in AGENTS.md if it is short and repo-wide.
- When you edit, rename or retire an instruction file, update the index in AGENTS.md in the same
  change. Codex and other agents ignore `applyTo` and find these files only through that index.
- Give a file the smallest honest `applyTo` scope; broad scopes are fine when the rule is
  genuinely broad.
- Keep one normative home per rule. Other files point to it instead of copying the prose.
- Keep machine facts (home paths, host names, local checkouts, accounts) out of the repo. They
  belong in the operator's `~/.agents/AGENTS.md`.

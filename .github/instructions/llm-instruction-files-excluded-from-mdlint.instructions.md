---
description: "LLM-targeted instruction files are excluded from markdownlint so authoring rules for human docs do not distort agent-facing guidance."
applyTo: ".markdownlint.yaml, .markdownlintignore, .markdownlint-cli2.yaml, CLAUDE.md, AGENTS.md, .github/copilot-instructions.md, .github/instructions/**"
---
# Exclude LLM instruction files from markdownlint

Agent-facing instruction files are a different audience than README-style docs.

- Keep them excluded via `.markdownlintignore` and `.markdownlint-cli2.yaml` (keep the two lists identical).
- The exclusion set includes every `CLAUDE.md` and `AGENTS.md`, `.github/copilot-instructions.md`, `.github/instructions/**`, `.github/prompts/**` and `.agents/skills/**`.
- Put human-facing markdown style enforcement in the lint config, not in these files.

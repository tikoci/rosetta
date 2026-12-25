# MikroTik manual: raw copies

Raw copies of <https://manual.mikrotik.com>, one commit per capture that found a change. The text
is MikroTik's, © MikroTik; it is kept here so rosetta can tell its own extraction mistakes from
MikroTik's edits. For current documentation, read the live site.

This branch shares no history with `main` and is never merged. Nothing here is edited by hand.

| Path | What | Read it with |
|---|---|---|
| `pages/` | `/docs` pages as Markdown, plus `llms.txt` | `extract-docusaurus.ts --from-cache --cache-dir=<checkout>/pages` |
| `cli-reference/<version>/` | One CLI Reference tree per manual version | `extract-cliref.ts --from-cache --cache-dir=<checkout>/cli-reference` |
| `html/docs/` | The same `/docs` pages as rendered HTML, `<article>` only | |

The HTML is trimmed because the site's page wrapper changes on every deploy, and that would show
every page as changed. The first capture (2026-12-20) has no HTML.
The tip holds what the site served at the last capture; pages and versions MikroTik removed are in
the history.

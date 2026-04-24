# agents.md

## Purpose

Disk Sweep Command Center is a local-first storage cleanup planning product. It imports a folder in the browser, analyzes space usage, surfaces duplicate candidates and noisy directories, and exports a safe cleanup plan instead of pretending to delete files automatically.

## File Map

- `index.html`: app shell, bilingual UI structure, metrics, scan panels, candidate review, plan export, and snapshot compare
- `styles.css`: product styling, dashboard layout, bounded scrolling panels, and responsive behavior
- `app.js`: local scan logic, duplicate grouping, noise detection, plan builder, history snapshots, compare mode, and i18n
- `.github/workflows/deploy.yml`: GitHub Pages deployment workflow
- `docs/screenshot.png`: product screenshot for README
- `docs/demo.gif`: demo animation for README

## Guardrails

- Do not add automatic file deletion unless the capability is genuinely safe, explicit, and fully implemented
- Keep analysis local-first; do not upload imported files to a server
- Preserve layout stability with long paths, many cards, and dense candidate lists
- Keep Chinese and English toggle visible inside the product UI
- If duplicate detection is extended further, state clearly which confidence signal is used

## Next-Step Ideas

- Add optional checksum queues for larger files with user-selected limits
- Add archive recommendations for cold large files versus delete recommendations for cache folders
- Add scan diff export so users can compare before/after cleanup results over time

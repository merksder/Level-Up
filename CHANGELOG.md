# Changelog

Every version of Level Up, newest first. Developer-facing and in English; the player-facing
notes are the "Neu in Version N" entries in the in-game manual (`vHelp()`).

Format per version:

```
## vN — YYYY-MM-DD — Short title
**Type:** feature | fix | refactor | import | docs/tooling
### Added / Changed / Fixed / Removed
- …
### Verified
- how it was tested (browser, devices, check.py)
### Notes
- anything the next person needs to know (migrations, known issues)
```

Entries without a version number (e.g. pure tooling) use `## [setup] — date — title` and do not
bump `APPVER`.

---

## [setup] — 2026-12-19 — Clean project setup
**Type:** docs/tooling · Game code unchanged (still v128).
### Added
- `docs/`: PROJECT, ARCHITECTURE, ROADMAP, STATE, DECISIONS, ARTIFACT-IMPORT, CREDITS.
- `CLAUDE.md` with project rules, session protocol and end-of-version ritual.
- `.claude/skills/pickup` and `.claude/skills/wrap-up` (`/pickup`, `/wrap-up`).
- `tools/check.py` (local paths, external URLs, version consistency, JS syntax via Node if present).
- `.github/workflows/pages.yml`: check on pull requests; check + deploy `site/` on `main`.
- `.gitignore`, `.editorconfig`.
### Changed
- Game files moved to `site/` (`index.html`, `tex/`, `music/`, `fonts/`, `vendor/`); relative
  paths unchanged, so the game itself needed no edits.
- `start.sh` → `tools/serve.sh` (serves `site/`, optional port); `start.bat` → `tools/serve.bat`.
- README rewritten as a short entry point.
### Removed
- `.nojekyll` (not needed with the Actions deploy).
### Notes
- Found while testing: `site/voice/` (NPC voice recordings) was never exported, so voices are
  silent on the live site. Listed as a known issue; to be fixed with the final import.
- Pages source must be switched to "GitHub Actions" when this reaches `main`.

## v128 — 2026-12-17 — Artifact import: smooth flight, arena music
**Type:** import
- Imported the artifact export v128 and added the 8 music tracks in `music/`.
- Earlier artifact versions (≤ v127) are summarised in [docs/ROADMAP.md](docs/ROADMAP.md#version-history).

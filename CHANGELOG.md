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

## [setup 2] — 2026-12-19 — Plain-language rules, deploy routine, cleanup tool
**Type:** docs/tooling · Game code unchanged (still v128).
### Added
- CLAUDE.md rewritten: how to talk to the user (plain language), coding rules for a clean project,
  and the end-of-version routine: test → record → push (= deploy) → report → report again when live.
- `docs/GLOSSARY.md`: technical words in plain language.
- `tools/wait-for-deploy.sh`: waits until the pushed version is live.
- `tools/split-artifact.js` + `tools/split-plan.json`: the cleanup tool for step 2. Tested on v128
  (identical tabs, 3D world and phone size; no errors with a slowed-down server). Not applied yet.
- `tools/check.py`: checks that every `?v=` on CSS/JS links matches `APPVER`; knows `voice/` paths.
### Changed
- ROADMAP simplified to: import latest game file → cleanup → new features. Idea list instead of
  a "hardening" phase.
- Decisions D-003, D-006, D-007 accepted; D-005 rewritten for the split approach (proposed);
  new D-008 (work on main, deploy every version) and D-009 (plain language).
- `/pickup` and `/wrap-up` follow the new routine.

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

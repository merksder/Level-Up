# Decisions

> Append-only log. One entry per decision: what, why, who, status.
> To change a decision, add a new entry that supersedes the old one (don't edit history).
> Status: **Accepted** (user agreed) · **Proposed** (waiting for the user) · **Superseded by D-xxx**.

### D-001 — Static site, vanilla JS, no framework, no build step
- **Date:** 2026-12-19 · **By:** user · **Status:** Accepted
- **Why:** The game is already vanilla JS; a framework would mean a rewrite. GitHub Pages serves
  static files for free. Revisit only with a concrete reason.

### D-002 — Host on GitHub Pages, deployed by GitHub Actions from `site/`
- **Date:** 2026-12-19 · **By:** user (GitHub Pages) + Claude (Actions/`site/`) · **Status:** Accepted at setup
- **Why:** Keeps docs and tooling out of the public site, and lets CI run `tools/check.py` before
  every deploy. Needs the Pages source set to "GitHub Actions" once.

### D-003 — Version numbers continue the artifact numbering
- **Date:** 2026-12-19 · **By:** Claude · **Status:** Proposed
- **What:** Integer versions `vN` (the `APPVER` constant in the game), continuing after the last
  artifact version. Each released version gets a git tag `vN`, a CHANGELOG entry and a player-facing
  "Neu in Version N" entry in the in-game manual.
- **Why:** Players already see "Version 128" in the game; one number everywhere avoids confusion.

### D-004 — The artifact is retired after the final import
- **Date:** 2026-12-19 · **By:** user · **Status:** Accepted
- **What:** Once the final artifact version is imported, all development happens in this repo.
  No changes are ported back to the artifact.

### D-005 — The split keeps classic scripts and the original order
- **Date:** 2026-12-19 · **By:** Claude · **Status:** Proposed
- **What:** Phase 2 cuts the code into files without renaming or rewriting, loaded as classic
  `<script>` tags in the original order (shared global scope). ES modules are a later, separate step.
- **Why:** ES modules change scoping (no implicit globals), strict mode and load timing; doing that
  during the split would make regressions hard to find.

### D-006 — Language: docs and code in English, game UI in German
- **Date:** 2026-12-19 · **By:** Claude · **Status:** Proposed
- **What:** Docs, code comments, commit messages: English. Everything the player sees: German with
  Swiss conventions (no "ß", CHF), in the existing friendly "du" tone.

### D-007 — No new runtime dependencies from CDNs
- **Date:** 2026-12-19 · **By:** Claude · **Status:** Proposed
- **What:** Runtime code and assets are vendored into `site/`. Existing exception: Google Fonts
  (Sora, Inter), on the backlog to self-host.
- **Why:** Works offline, cannot break when a CDN changes, no third-party tracking.

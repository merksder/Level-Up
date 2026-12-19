# Decisions

> Append-only log. One entry per decision: what, why, who, status.
> To change a decision, add a new entry that supersedes the old one (don't rewrite old entries;
> only their status may be updated).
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
- **Date:** 2026-12-19 · **By:** Claude, approved by user · **Status:** Accepted
- **What:** Integer versions `vN` (the `APPVER` constant in the game), continuing after the last
  artifact version. Each released version gets a git tag `vN`, a CHANGELOG entry and a player-facing
  "Neu in Version N" entry in the in-game manual.
- **Why:** Players already see "Version 128" in the game; one number everywhere avoids confusion.

### D-004 — The artifact is retired after the final import
- **Date:** 2026-12-19 · **By:** user · **Status:** Accepted
- **What:** Once the final artifact version is imported, all development happens in this repo.
  No changes are ported back to the artifact.

### D-005 — The cleanup is a mechanical, verified 1:1 split
- **Date:** 2026-12-19 · **By:** Claude · **Status:** Proposed (tested on v128; confirm before step 2)
- **What:** `tools/split-artifact.js` moves the CSS and JS out of `index.html` into files, without
  renaming or rewriting code. The game files stay classic `<script>` tags in the original order,
  sharing one global scope (no ES modules). The only code-level changes: the outer `{ }` of the
  game block is removed (needed to split it), relative CSS `url()`s get `../`, and single function
  declarations may move to an earlier file when that file calls them during load (`hoist` in
  `tools/split-plan.json`; in one block a function's position had no effect).
- **Why:** "everything works exactly as before" must be provable. The tool checks that the pieces
  add up to the original and reports any code that would run before what it needs is loaded.
  ES modules or rewrites would change behaviour in ways that are hard to see.

### D-006 — Language: docs and code in English, game UI in German
- **Date:** 2026-12-19 · **By:** Claude, approved by user · **Status:** Accepted
- **What:** Docs, code comments, commit messages: English. Everything the player sees: German with
  Swiss conventions (no "ß", CHF), in the existing friendly "du" tone.

### D-007 — No new runtime dependencies from CDNs
- **Date:** 2026-12-19 · **By:** Claude, approved by user · **Status:** Accepted
- **What:** Runtime code and assets are vendored into `site/`. Existing exception: Google Fonts
  (Sora, Inter), on the idea list to self-host.
- **Why:** Works offline, cannot break when a CDN changes, no third-party tracking.

### D-008 — Work on `main`; every finished version goes live right away
- **Date:** 2026-12-19 · **By:** user · **Status:** Accepted
- **What:** No branches or pull requests in the normal flow. When a version is built and tested
  locally, Claude commits, pushes to `main` (which deploys it), tags it, waits for the deploy and
  then gives the user the link to test. No extra permission needed for that push.
- **Why:** Feels like the artifact workflow: describe a change, then play it. The automatic check
  still runs before every deploy.

### D-009 — Plain-language communication
- **Date:** 2026-12-19 · **By:** user · **Status:** Accepted
- **What:** Claude explains in plain words, talks about the game rather than the code, explains
  unavoidable technical terms (see GLOSSARY.md) and always reports when a deploy is live, with the link.

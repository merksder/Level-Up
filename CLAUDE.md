# CLAUDE.md — Level Up

**Level Up** ("Louis' Drachen-Insel") turns real life into an RPG: daily tasks and weekly quests
earn XP and levels, which unlock a 3D dragon-island game (three.js). Static site, vanilla
HTML/CSS/JS, no build step, hosted on GitHub Pages. Game UI in German; docs and code in English.
Full description: [docs/PROJECT.md](docs/PROJECT.md).

## Current state (auto-loaded)

@docs/STATE.md

## 1. Start of every session
1. Read the state above, then [docs/ROADMAP.md](docs/ROADMAP.md) ("Now" + current phase) and the
   top entry of [CHANGELOG.md](CHANGELOG.md). Run `git status` and `git log --oneline -5`.
2. If git disagrees with STATE.md (uncommitted work, other branch, newer commits), say so first.
3. Tell the user in 2–4 lines: current version, what was last done, the next agreed step.
   Then confirm the plan before writing code. (`/pickup` does all of this.)

## 2. Where things are

| Path | What |
|---|---|
| `site/` | **Everything deployed.** Only game files. Deployed as-is. |
| `docs/STATE.md` | Hand-off: current version, agreed next steps, open questions |
| `docs/ROADMAP.md` | The red line: phases, version history, backlog |
| `CHANGELOG.md` | Every version, in detail |
| `docs/DECISIONS.md` | Decision log (append-only) |
| `docs/ARCHITECTURE.md` | Code structure, runtime facts, target structure |
| `docs/ARTIFACT-IMPORT.md` | Bringing an artifact export into the repo |
| `docs/CREDITS.md` | Third-party code/assets and licences |
| `tools/` | `serve.sh`, `serve.bat`, `check.py` |

## 3. Commands
```bash
tools/serve.sh            # play locally: http://localhost:8000 (serves site/)
python3 tools/check.py    # must pass before every commit; CI runs it too
```
In the Claude desktop app the preview server is `level-up` in `.claude/launch.json` (same thing).
Test in a real browser (the preview browser is fine): desktop **and** a phone viewport
(375×812; touch disables the HDR graphics path). Check the console for errors.

## 4. Rules

### Product and code
- **Vanilla only.** No frameworks, bundlers, npm runtime deps or build steps (D-001). Proposing one
  is fine; adding one needs a recorded decision.
- **No CDNs for runtime code or assets** — vendor into `site/` (D-007). Add every new third-party
  file to `docs/CREDITS.md` with source and licence.
- **Never break saves.** Do not rename or change the meaning of saved fields or `lu_*`
  localStorage keys. If a save format must change, migrate old saves on load and note it in the
  CHANGELOG.
- **Keep the Claude-runtime fallbacks** (`window.claude?.use?.(…)` → localStorage / hidden UI)
  until a decision replaces them.
- **Refactors do not change behaviour**, and behaviour changes are not mixed into refactors.
  One kind of change per version where possible.
- The code is dense, artifact-style JS with very long lines. Edit surgically; do not reformat
  code you are not changing (formatting is its own planned version).
- Paths in `site/` are relative (`tex/…`, `music/…`) and some are built in JS strings — search the
  code before moving or renaming any asset.
- Phones matter: touch input, small screens, weaker GPUs. Check both.

### Language and tone
- Player-facing text: German, Swiss conventions (no "ß", "CHF", "grösser"), friendly "du", short
  sentences, like the existing UI.
- Docs, code comments, commit messages: English.

### Scope and agreement
- Do what was agreed. Ideas that come up go to "Proposed, not yet agreed" in STATE.md or the
  ROADMAP backlog — **never** straight into "Agreed next steps" or a roadmap phase.
- If a task turns out bigger or different than agreed, stop and ask.
- Commit, push, open PRs, merge and tag only after the user says so (one OK can cover a version).

## 5. Versions
- A **version** = one agreed scope, shipped together. Numbering continues the artifact: `vN` (D-003).
- Shipping a version means, in the same change:
  1. `APPVER=N` bumped in the game code.
  2. A player-facing "Neu in Version N" entry in `vHelp()` (German, newest first; the previous
     "Neu" entry becomes "Neu in Version N-1").
  3. A CHANGELOG entry in the documented format.
- Tooling/docs-only changes do not bump `APPVER`; they get a `[setup]`/`[docs]` CHANGELOG entry.
- Git: branch per version `vN/short-name` (or `import/vN`) → PR into `main` → merge deploys →
  tag `vN` on `main`. Commit messages: `vN: what changed` (imperative).

## 6. End of every version (the ritual — `/wrap-up` does this)
1. Verify: `python3 tools/check.py` passes; play-tested on desktop and phone viewport.
2. Update **CHANGELOG.md**, **ROADMAP.md** (tick items, move "Now", add a version-history line),
   **ARCHITECTURE.md** if the structure changed, **CREDITS.md** if assets were added.
3. Tell the user, briefly:
   - **Done:** what changed (and what was verified, and how)
   - **Not done / known issues**
   - **Proposed next steps:** numbered, with a one-line reason each
   - **Questions** that block the next step
4. Discuss. **Wait for the user to agree** (they may change, drop or reorder steps).
5. Only then write **docs/STATE.md**: version, date, agreed next steps (exactly as agreed),
   proposals that were not agreed, open questions, a 2–3 line summary. Add any decisions to
   **docs/DECISIONS.md**.
6. Commit/PR/tag when the user says so.

A new session must be able to continue from STATE.md alone. If it can't, STATE.md is incomplete.

## 7. Don'ts
- Don't put anything but game files in `site/` (it is public).
- Don't commit secrets, `.env` files or personal data beyond what the game already contains.
- Don't rewrite history on `main` (no force-push).
- Don't edit DECISIONS entries; supersede them with a new one.
- Don't mark something as done or tested that wasn't.

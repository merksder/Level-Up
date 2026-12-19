# CLAUDE.md — Level Up

**Level Up** ("Louis' Drachen-Insel") turns real life into an RPG: daily tasks and weekly quests
earn XP and levels, which unlock a 3D dragon-island game (three.js). Static site, plain
HTML/CSS/JS, no build step, hosted on GitHub Pages: https://merksder.github.io/Level-Up/
Game UI in German. Full description: [docs/PROJECT.md](docs/PROJECT.md).

**Every rule in this file applies during all work, all the time: the way you talk to the user
just as much as the coding rules.** Re-read the relevant section before you report back.

## Current state (auto-loaded)

@docs/STATE.md

## 1. How to talk to the user

The person you work with thinks in terms of the game, not the code. They used to build the game
as a Claude artifact, where every change was instantly visible. Keep it that easy for them.

- **Plain language.** Short sentences, no jargon. If a technical word is unavoidable, explain it
  in half a sentence the first time (e.g. "deploy = copy the new version to the public website").
- **Talk about the game, not the code.** "The shop now shows the price" beats "updated vShop()".
  File names, functions and commands only when they ask, or when it really helps.
- **Reply in the language the user writes in** (German or English).
- **Short.** Lead with the result. No walls of text, no long lists of internals.
- **Ask simple questions.** When you need a decision, give 2–3 clear options and a recommendation.
- **Never assume they know** git, GitHub, terminals, branches or caches. If they need to do
  something themselves, give exact click-by-click steps.

Glossary for explaining things: [docs/GLOSSARY.md](docs/GLOSSARY.md).

## 2. Start of every session
1. Read the state above, the "Now" part of [docs/ROADMAP.md](docs/ROADMAP.md) and the top entry of
   [CHANGELOG.md](CHANGELOG.md). Run `git status` and `git log --oneline -5`.
2. If git and STATE.md disagree (uncommitted work, newer commits), sort that out first.
3. Greet the user with 2–3 plain lines: which version the game is at, what was done last, what the
   agreed next step is. Ask if they want to do that or something else. (`/pickup` does this.)

## 3. Where things are

| Path | What |
|---|---|
| `site/` | **The game. Everything in here is public and goes live.** Nothing else goes in here. |
| `docs/STATE.md` | Where we are + agreed next steps (the hand-off between sessions) |
| `docs/ROADMAP.md` | The red line: phases, version history, idea list |
| `CHANGELOG.md` | Every version in detail |
| `docs/DECISIONS.md` | Decision log |
| `docs/ARCHITECTURE.md` | Code structure; which file does what |
| `docs/ARTIFACT-IMPORT.md` | Bringing an artifact export in + the cleanup split |
| `docs/CREDITS.md` | Third-party code/assets and licences |
| `tools/` | `serve.sh`, `check.py`, `wait-for-deploy.sh`, the split tool |

## 4. Commands
```bash
tools/serve.sh                 # play locally: http://localhost:8000 (serves site/)
python3 tools/check.py         # must pass before every push; GitHub runs it too
tools/wait-for-deploy.sh       # after a push: ends when the new version is live
```
In the Claude desktop app the preview server is `level-up` in `.claude/launch.json`.
Test in a browser before every push: desktop **and** phone size (375×812; phones use the lighter
graphics). Check the console for errors.

## 5. Coding rules (keep the project clean)
- **Plain HTML/CSS/JS only.** No frameworks, bundlers, npm packages or build steps (D-001).
- **No CDNs.** Put third-party code/assets into `site/` and list them in `docs/CREDITS.md` (D-007).
- **Never break saves.** Never rename or reuse saved fields or `lu_*` localStorage keys. If the
  save format must change, convert old saves on load and note it in the CHANGELOG.
- **Keep everything working that already works.** Before changing something, find what else uses
  it (search the code). After changing, test the parts you touched plus a quick look at all tabs.
- **One kind of change per version.** Don't mix cleanups into feature work or the other way round.
- **Put code where it belongs.** New code goes into the file for that area (see
  `docs/ARCHITECTURE.md`); a new area gets its own file, added in the right order to
  `site/index.html` with the same `?v=` as the others. Keep files focused.
- **Write readable code for new work**: clear names, one statement per line, a short comment
  above anything non-obvious. Don't reformat existing code you are not changing.
- **The game files share one global scope and load in order** (see ARCHITECTURE). Code that runs
  while the page loads may only use what earlier files define.
- Asset paths are relative (`tex/…`, `music/…`) and some are built in JS — search before moving
  or renaming any file.
- Player-facing text: German, Swiss style (no "ß", "CHF", "grösser"), friendly "du".
  Code comments, docs, commit messages: English.

## 6. Versions
- A **version** = one agreed change, shipped together. Numbers continue the artifact: `vN` (D-003).
- Every version that changes the game, in the same commit:
  1. `APPVER=N` in the game code, and every `?v=` in `site/index.html` set to `N`
     (check.py fails otherwise; it stops browsers from mixing old and new files).
  2. A player-facing "Neu in Version N" entry in `vHelp()` (German; the previous "Neu" entry
     becomes "Neu in Version N-1").
  3. A CHANGELOG entry.
- Docs/tooling-only changes don't change `APPVER`.
- Git: work directly on `main` (D-008). Commit message `vN: what changed`. After the push, tag it:
  `git tag vN && git push origin vN`.

## 7. Finishing a version (always, in this order — `/wrap-up` does it)
1. **Check**: `python3 tools/check.py` passes; tested in the browser (desktop + phone size).
2. **Record**: CHANGELOG.md, ROADMAP.md ("Now", ticks, version-history line), and if needed
   ARCHITECTURE.md / CREDITS.md.
3. **Publish**: commit and push to `main` (no extra permission needed: D-008), then tag. Start
   `tools/wait-for-deploy.sh` in the background.
4. **Tell the user** (plain language, short):
   - **What's new** in version N, in game terms, and how you tested it.
   - **It's on its way online**: "I've uploaded version N. GitHub is now putting it on the website
     (that's called a *deployment*: GitHub copies the new files to the public site). It takes about
     1–2 minutes. I'll tell you as soon as it's live."
   - **Suggested next steps**: 2–4 numbered ideas, one line each, with your recommendation.
     Ask which ones they want.
5. **When the deploy is live** (the helper finished): tell them right away —
   "Version N is live: https://merksder.github.io/Level-Up/ — open it or reload the page. At the
   bottom of the Start tab it should say *Version N*. If it still shows the old number, wait a
   minute and reload again (the browser keeps the old page for a short while)."
   Tell them what to try out. If the helper failed: check the Actions page, fix it, and tell them
   in plain words what happened.
6. **After they agree on next steps**: write them into `docs/STATE.md` exactly as agreed (ideas
   they did not pick go under "Proposed, not yet agreed"), add decisions to DECISIONS.md, commit
   and push (`docs: update state after vN`).

A new session must be able to continue from STATE.md alone. If it can't, STATE.md is incomplete.

## 8. Scope and safety
- Do what was agreed. New ideas go to STATE.md "Proposed" or the ROADMAP idea list first.
- If a task turns out bigger or different than expected, stop and ask (simply).
- If the live site is broken after a deploy, fix it at once or undo it (`git revert`, push), then
  explain in plain words.
- Never mark something as done or tested that wasn't.
- Never put anything but game files into `site/` (it is public). No secrets anywhere.
- Never force-push or rewrite history on `main`.

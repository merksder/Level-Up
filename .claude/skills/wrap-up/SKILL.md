---
name: wrap-up
description: Finish a Level Up version - check, record, publish (commit + push = deploy), tell the user in plain words what is new and that it is going online, report when it is live with the link, then record the agreed next steps in docs/STATE.md. Use when a version's work is done.
---

# Wrap up a version

Follow CLAUDE.md section 7. Concretely:

## A. Check (never skip, never fake)
- `python3 tools/check.py` passes.
- Tested via the local server on desktop and phone size (375x812): the things this version
  changed, a quick look at every tab, no console errors. Remember what was and was not tested.
- If the game changed: `APPVER` and every `?v=` in `site/index.html` are N, and a
  "Neu in Version N" entry exists in `vHelp()`.

## B. Record
- `CHANGELOG.md`: new top entry in the documented format.
- `docs/ROADMAP.md`: "Now", ticks, a version-history line.
- `docs/ARCHITECTURE.md` / `docs/CREDITS.md` if files, structure or assets changed.

## C. Publish
- `git add -A && git commit -m "vN: <what changed>" && git push origin main`
- `git tag vN && git push origin vN`
- Start `tools/wait-for-deploy.sh` in the background.

## D. Tell the user (plain language, their language, short)
**Version N is done:** what's new, in game terms (2–4 bullets) + how you tested it.
**Going online:** "I've uploaded it. GitHub is now putting it on the website (a *deployment*:
GitHub copies the new files to the public site). Takes about 1–2 minutes, I'll tell you when it's live."
**Next steps I'd suggest:** 2–4 numbered one-liners, your recommendation marked.
Ask which next steps they want.

## E. When the deploy helper finishes
- Live: "Version N is live: https://merksder.github.io/Level-Up/ (open it or reload). The Start tab
  should say *Version N* at the bottom; if not, wait a minute and reload." Plus what to try out.
- Not live: look at https://github.com/merksder/Level-Up/actions (`gh run list` if available),
  fix it, and explain in plain words.

## F. After the user agrees on next steps
- Rewrite `docs/STATE.md`: date, version, phase, **agreed next steps exactly as agreed**, other ideas
  under "Proposed, not yet agreed", open questions, known issues, a 2–3 line "Last session" summary.
- New decisions into `docs/DECISIONS.md`.
- `git commit -am "docs: update state after vN" && git push origin main`.

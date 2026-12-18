---
name: wrap-up
description: Finish a Level Up version - verify, update changelog and roadmap, summarise for the user, agree next steps, then record them in docs/STATE.md. Use when a version's work is done or the user wants to close the session.
---

# Wrap up a version

Follow section 6 of CLAUDE.md. Concretely:

## A. Verify (do not skip, do not fake)
- `python3 tools/check.py` passes.
- Play-tested via `tools/serve.sh` on desktop and a 375x812 phone viewport: start screen, the
  tabs touched by this version, no console errors. Note exactly what was and was not tested.
- If game code changed: `APPVER` bumped and a "Neu in Version N" entry exists in `vHelp()`.

## B. Record what happened
- `CHANGELOG.md`: new top entry in the documented format.
- `docs/ROADMAP.md`: tick finished items, update "Now", add a version-history line.
- `docs/ARCHITECTURE.md` / `docs/CREDITS.md` if structure or assets changed.

## C. Report to the user
Short, in this shape:

**Done (vN):** bullets
**Verified:** how
**Not done / known issues:** bullets (or "none")
**Proposed next steps:**
1. step — one-line reason
2. …
**Questions:** only ones that block a step

Ask the user which next steps they agree with. **Stop and wait.**

## D. After the user agrees
- Rewrite `docs/STATE.md`: date, version, phase, work in progress, **Agreed next steps exactly as
  agreed**, not-agreed proposals under "Proposed, not yet agreed", open questions, known issues,
  a 2-3 line "Last session" summary. Replace the old summary (history lives in the CHANGELOG).
- Add agreed decisions to `docs/DECISIONS.md` (new entry; never edit old ones).
- If the user approved committing: commit (`vN: ...`), and push / open a PR / tag `vN` as approved.

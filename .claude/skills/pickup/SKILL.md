---
name: pickup
description: Start a Level Up work session - read the project state, check git, and tell the user in plain words where we are and what the next agreed step is. Use at the start of a session or when the user asks "where are we?".
---

# Pick up where we left off

1. Read `docs/STATE.md`, the "Now" section of `docs/ROADMAP.md`, and the top entry of `CHANGELOG.md`.
2. Run `git status --short`, `git log --oneline -5`, and `git fetch -q && git status -sb | head -1`
   (skip the fetch if offline).
3. Compare: does git match STATE.md? Note uncommitted changes or commits that are not in the
   CHANGELOG. Fix small mismatches yourself; ask about bigger ones.
4. Run `python3 tools/check.py`.
5. Reply in **plain language** (CLAUDE.md section 1), in the user's language, 3–5 short lines:
   - which version the game is at and what was done last (in game terms)
   - the next agreed step
   - anything that needs their attention (only if there is something)
   End with one simple question: continue with the next step, or something else?

Do not start changing the game before the user says what they want.

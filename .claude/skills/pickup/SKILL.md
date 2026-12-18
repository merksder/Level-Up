---
name: pickup
description: Start a Level Up work session - read the project state, check git, and tell the user where we are and what the next agreed step is. Use at the start of a session or when the user asks "where are we?".
---

# Pick up where we left off

1. Read `docs/STATE.md`, the "Now" section and current phase of `docs/ROADMAP.md`, and the top
   entry of `CHANGELOG.md`.
2. Run `git status --short`, `git branch --show-current`, `git log --oneline -5`, and
   `git fetch -q && git status -sb | head -1` (to see if `main` moved; skip if offline).
3. Compare: does git match STATE.md (version, work in progress, branch)? Note any mismatch,
   uncommitted changes or commits not described in the CHANGELOG.
4. Run `python3 tools/check.py` and note failures.
5. Reply in this shape, short:

   **We're at:** vN · phase · branch
   **Last done:** 1–2 lines
   **Next agreed step:** the first open item of "Agreed next steps"
   **Heads-up:** mismatches, failing checks, open questions that block the step (omit if none)

   End with one question: start on the next agreed step, or something else?

Do not start changing code before the user confirms.

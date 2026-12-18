# STATE — session hand-off

> The project's "local db". Claude reads this first in every session (it is imported by CLAUDE.md).
> Keep it short and current. **Only user-agreed items go under "Agreed next steps".**
> History does not belong here: it goes to CHANGELOG.md and ROADMAP.md.

**Last updated:** 2026-12-19 · **By:** Claude (project setup session)
**Current version:** v128 (artifact export) · **Live:** https://merksder.github.io/Level-Up/
**Phase:** 1 — Final artifact import (see [ROADMAP.md](ROADMAP.md))
**Work in progress:** none

## Agreed next steps
1. [ ] Repo owner switches *Settings → Pages → Source* to **GitHub Actions** when this setup is
       pushed to `main` (otherwise the live site breaks, because `index.html` moved to `site/`).
2. [ ] When the artifact worker is done: import the final artifact into `site/index.html`
       following [ARTIFACT-IMPORT.md](ARTIFACT-IMPORT.md), **including the `voice/` folder**.
       That version is the baseline.
3. [ ] Phase 2: split `site/index.html` into `css/` and `js/` files, pure move, no behaviour change.

## Proposed, not yet agreed
- Phase 3 hardening items (see ROADMAP).

## Open questions for the user
- Where does the music come from, and under which licence? (needed for CREDITS.md)
- The repo and site are public and the game contains personal details (name, health/training
  info, allowance). Is that intended?
- Licence for the project itself (none yet = all rights reserved)?

## Known issues
- **NPC voices are missing** on the hosted site: the code loads `voice/index2.json` and the
  recordings from `site/voice/`, but that folder was never exported from the artifact. Bring it
  in with the final import (then remove it from `KNOWN_MISSING` in `tools/check.py`).
- Saves on the hosted site are per browser and device (`localStorage`); the Claude-artifact save
  is not carried over.

## Last session (summary)
Project setup: moved the game to `site/`, added docs, CLAUDE.md, skills, `tools/check.py`, CI
and Pages workflow. Game code unchanged.

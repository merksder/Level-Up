# STATE — session hand-off

> The project's "local db". Claude reads this first in every session (it is imported by CLAUDE.md).
> Keep it short and current. **Only user-agreed items go under "Agreed next steps".**
> History does not belong here: it goes to CHANGELOG.md and ROADMAP.md.

**Last updated:** 2026-12-19 · **By:** Claude (project setup)
**Current version:** v128 (artifact export) · **Live:** https://merksder.github.io/Level-Up/
**Step:** 1 — Bring in the latest game file (see [ROADMAP.md](ROADMAP.md))
**Work in progress:** none

## Agreed next steps
1. [ ] Repo owner: *Settings → Pages → Build and deployment → Source* → **GitHub Actions**.
       Until then every push starts two competing deploys and one of them can break the live site
       (after each push, check the site still loads; if not, re-run the "Check and deploy" workflow).
2. [ ] When the artifact chat has finished its update: Louis copies the latest game file over
       `site/index.html` (plus the `voice/` folder, if he can export it). Claude then follows
       [ARTIFACT-IMPORT.md](ARTIFACT-IMPORT.md) steps 1–6 and deploys it.
3. [ ] Cleanup (ROADMAP step 2): run `tools/split-artifact.js` on that file, test against the
       original, deploy. Nothing may change for the player. Don't over-engineer it.
4. [ ] After that: new features, one version at a time, as Louis describes them.

## Proposed, not yet agreed
- Ideas in the ROADMAP idea list.

## Open questions for the user
- Where does the music come from, and under which licence? (for CREDITS.md)
- The repo and site are public and the game contains personal details (health/training info,
  allowance). Is that intended?

## Known issues
- **NPC voices are missing** on the hosted site: the code loads `voice/index2.json` and recordings
  from `site/voice/`, but that folder was never exported from the artifact. Bring it in with the
  import (then remove it from `KNOWN_MISSING` in `tools/check.py`).
- Saves on the hosted site are per browser and device (`localStorage`); the Claude-artifact save
  is not carried over.

## Last session (summary)
Set up the project (docs, rules, automatic check + deploy). Wrote and tested the cleanup tool on
v128: the split version behaves the same on every tab, in the 3D world and on phone size. Not
applied yet: it will run on the newer artifact file. Game code unchanged.

# Roadmap — the red line

> Big picture: where we come from, where we are, where we go next.
> - **Only agreed items** go into the phases. Ideas live in the idea list until the user agrees.
> - Update at the end of every version: tick what is done, move "Now", add a version-history line.
> - The detailed per-version record is in [CHANGELOG.md](../CHANGELOG.md); the hand-off for the
>   next session is in [STATE.md](STATE.md).

## Now

**Version:** v128 (last artifact export in the repo) · **Step:** 1 — Bring in the latest game file
**Next:** as soon as the artifact chat has finished its update, Louis copies the latest game file
into this repo, then Claude does the cleanup (step 2).

## The plan

### Step 0 — Set up the project ✅ (2026-12-19)
- [x] Game in `site/`, docs and tools around it
- [x] Docs: project description, roadmap, state, changelog, decisions, architecture, credits, glossary
- [x] CLAUDE.md: how to talk to the user, coding rules, the end-of-version routine incl. deploy
- [x] Automatic check + deploy to GitHub Pages on every push to `main`
- [x] Cleanup tool written and tested on v128 (`tools/split-artifact.js`, see ARTIFACT-IMPORT.md)
- [ ] Switch GitHub Pages to "GitHub Actions" (repo owner, one-time; see README)

### Step 1 — Bring in the latest game file
- [ ] Louis copies the latest artifact file over `site/index.html` (and the `voice/` folder if it exists)
- [ ] Claude makes it run outside Claude, checks it, records it, deploys it ([procedure](ARTIFACT-IMPORT.md))
- [ ] From then on the artifact is retired: all changes happen in this repo

### Step 2 — Cleanup: a solid structure, nothing changes for the player
Keep it simple. The goal is a structure that is easy to keep building on, not perfection.
- [ ] Run the split tool on the new file: CSS into `site/css/`, code into `site/js/` and
      `site/js/game/` (13 files by area). Adjust `tools/split-plan.json` if the new file differs.
- [ ] Test it against the original: every tab, 3D world, music, save → reload, phone size
- [ ] Update ARCHITECTURE.md (which file does what), deploy, Louis plays it to confirm
- [ ] Remove the one-time split tool afterwards (it stays in the git history)

### Step 3 — New features (ongoing)
Louis describes what he wants, Claude builds it as the next version, deploys it and reports back.
Each version follows the routine in CLAUDE.md section 7. Ideas collect in the list below.

## Version history

One line per version. Repo era first, then the artifact era (from the in-game "Neu in Version" list).

| Version | Date | Summary |
|---|---|---|
| (setup 2) | 2026-12-19 | Plain-language rules, deploy routine, glossary, cleanup tool (tested, not applied yet). |
| (setup) | 2026-12-19 | Project structure, docs, rules, CI/deploy. Game code unchanged. |
| v128 | 2026-12-17 | Smooth flight and own arena music · imported with music files |
| v127 | artifact | Better music that follows what is happening |
| v126 | artifact | New orchestral music |
| v125 | artifact | Bigger, nicer arena |
| v124 | artifact | New voices |
| v123 | artifact | The harbour comes alive |
| v122 | artifact | The dragon island |
| v121 | artifact | Fights (enemy health bar) |
| v120 | artifact | Calm in the village |
| v119 | artifact | Lively market |
| v118 | artifact | Villagers look real |
| v117 | artifact | Dangerous-looking dragons |
| v116 | artifact | Dragons get a real skin |
| v115 | artifact | Smoother performance |
| v114 | artifact | Every person has their own voice |
| v113 | artifact | Old-style house, orchestra music, harder game |
| v112 | artifact | Hero points in the app, shop without prices, fire-spitting dragon |
| v111 | artifact | Dark-gold 3D HUD with compass |
| v110 | artifact | Dragon in the dragon tab roars and stretches its wings |
| v109 | artifact | All tabs dark-gold; dragons in 3D on a rock |
| v108 | artifact | Always 3 lives at start; dragons awake at night |
| v107 | artifact | Dark-gold menus; Louis on his island |
| v106 | artifact | Maja's armour on Louis, bow over the shoulder |
| v105 | artifact | Louis seen from behind |
| v104 | artifact | New sky and light |
| v103 | artifact | Real ground, trees and water (photo textures) |
| v102 | artifact | New graphics foundation (HDR, linear colour) on PC |
| ≤ v101 | artifact | Life app, quests, XP/levels, shop, map, dragons, Ritterland (v79), arena (v80), Halle, inventory (v84), hero points/missions (v85) … |

## Idea list (not agreed yet)

Ideas go here first. They become a version only after the user agrees.

- Save-game export/import (a file), so progress can move between devices
- Readable formatting of the existing code (very long lines) — only if it helps, as its own version
- Self-host the Sora and Inter fonts (no request to Google)
- Smaller music files / load tracks only when needed (faster start on phones)
- Offline support / install as an app on the phone (PWA)
- Replacements for Claude-only features (voice, "Claude fragen", reminders)

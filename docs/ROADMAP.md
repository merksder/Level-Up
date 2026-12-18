# Roadmap — the red line

> Big picture: where we come from, where we are, where we go next.
> - **Only agreed items** go into the phases. Ideas live in the backlog until the user agrees.
> - Update at the end of every version: tick what is done, move "Now", add a version-history line.
> - The detailed per-version record is in [CHANGELOG.md](../CHANGELOG.md); the hand-off for the
>   next session is in [STATE.md](STATE.md).

## Now

**Version:** v128 (last artifact export in the repo) · **Phase:** 1 — Final artifact import
**Next agreed step:** import the final artifact version as soon as the worker finishes it.

## Phases

### Phase 0 — Project setup ✅ (2026-12-19)
- [x] `site/` folder for everything deployed; repo root for docs and tooling
- [x] Docs: PROJECT, ARCHITECTURE, ROADMAP, STATE, DECISIONS, CHANGELOG, CREDITS, ARTIFACT-IMPORT
- [x] CLAUDE.md with rules, session protocol and the end-of-version ritual
- [x] `/pickup` and `/wrap-up` skills for Claude
- [x] `tools/check.py` (paths, external URLs, version consistency, JS syntax) + local serve scripts
- [x] GitHub Actions workflow: check on PRs, check + deploy `site/` on `main`
- [ ] Switch GitHub Pages source to **GitHub Actions** (repo owner, one-time, see README)

### Phase 1 — Final artifact import
- [ ] Copy the final artifact `index.html` to `site/index.html` ([procedure](ARTIFACT-IMPORT.md))
- [ ] Make it run outside Claude (vendor three.js, new assets, the missing `voice/` folder), check passes, play-tested
- [ ] Record it (CHANGELOG, version history, STATE) and tag the baseline version
- [ ] Retire the artifact: from here on, changes only in this repo

### Phase 2 — Clean split (no behaviour change)
- [ ] Move the 3 `<style>` blocks to `site/css/`
- [ ] Move the small scripts to `site/js/` (boot, gfx, louis3d)
- [ ] Split the main game script into `site/js/game/*.js` along its sections, same order, classic scripts
- [ ] Play-test after each step; update ARCHITECTURE.md
- [ ] Format the code for readability (separate version, still no behaviour change)

### Phase 3 — Hardening (to be scoped with the user)
- [ ] Save-game safety outside Claude (at least export/import of the save)
- [ ] Decide what replaces the Claude-only features (voice, "Claude fragen", reminders)
- [ ] Loading performance (music/texture size, lazy loading)
- [ ] Complete CREDITS.md (music source and licence)

### Phase 4+ — New game features
To be defined with the user. Candidates are in the backlog below.

## Version history

One line per version. Repo era first, then the artifact era (from the in-game "Neu in Version" list).

| Version | Date | Summary |
|---|---|---|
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

## Backlog (ideas, not agreed)

Ideas go here first. They move into a phase only after the user agrees.

- Save export/import button (JSON file) and/or a small sync backend
- Offline support / installable PWA (manifest + service worker)
- Self-host Sora and Inter fonts (no Google Fonts request)
- Compress music (e.g. lower bitrate or OGG/Opus) and load tracks on demand
- ES modules instead of global classic scripts (after Phase 2)
- Lightweight automated smoke test in a headless browser (start screen loads, no console errors)
- Replace Claude TTS with the browser's speech synthesis or pre-recorded audio

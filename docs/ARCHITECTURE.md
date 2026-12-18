# Architecture

> Keep this file true. When the structure changes, update it in the same version.

## Repository layout

```
Level-Up/
├── CLAUDE.md               Rules and workflow for Claude (and humans)
├── README.md               Short entry point
├── CHANGELOG.md            Every version, developer-facing
├── docs/
│   ├── STATE.md            Session hand-off: where we are + agreed next steps ("local db")
│   ├── ROADMAP.md          The red line: phases, done / now / next, version history, backlog
│   ├── DECISIONS.md        Decision log (what was decided, why, by whom)
│   ├── PROJECT.md          What the game is and where it is going
│   ├── ARCHITECTURE.md     This file
│   ├── ARTIFACT-IMPORT.md  How to bring an artifact export into the repo
│   └── CREDITS.md          Third-party code and assets, licences
├── site/                   ← DEPLOYED AS-IS to GitHub Pages. Only game files in here.
│   ├── index.html
│   ├── vendor/three.min.js (three.js r149, MIT)
│   ├── tex/                textures (*_c = colour, *_n = normal), Poly Haven CC0
│   ├── music/              soundtrack MP3s
│   ├── voice/              NPC voice recordings + index2.json (MISSING — see STATE.md)
│   └── fonts/              woff2 fonts
├── tools/
│   ├── serve.sh / serve.bat   local web server for site/
│   └── check.py               project checks (also run in CI)
├── .github/workflows/pages.yml  check on PRs; check + deploy on main
└── .claude/skills/         /pickup and /wrap-up session skills
```

## Current code structure (v128, single file)

Everything is in `site/index.html` (~2.1 MB, ~11.9k lines, some lines are 15–40 KB long because
the artifact code was written dense). Approximate layout (line numbers are from v128 and will move):

| Lines | What |
|---|---|
| 1–376 | `<head>`, base CSS (dragon dex, map overlay, HUD bits, …) |
| 377 | boot script: sets `window.UIG`, html classes `ug introon`, migrates `lu_ui` |
| 383–876 | main CSS |
| 877–1708 | `<style id="ugcss">` — the dark-gold UI (v107–v121): top bar, tabs, 3D HUD, pause menu, inventory, phone layout |
| 1709–1765 | markup: intro screen, HUD header, tab bar, `<main id="view">`, overlays |
| 1766 | `<script src="vendor/three.min.js">` |
| 1767–1870 | `window.GFX`: graphics foundation (linear colour, HDR post, textures, water/cloud noise, shared GLSL) |
| 1871–2187 | input helpers (double-tap guard), `Louis3D()` hero figure |
| 2188–11895 | **the game** (one block): data (`WORLDS`, quests, dragons, NPCs), state + save, views `vStart vHeute vWoche vWelten vShop vKarte vTroph vRew vHelp`, tab router, 2D map, 3D world (island, Ritterland, arena, Magierinsel, Louis' Halle), inventory/missions/combat, audio, intro |

### Runtime facts that matter when changing code
- **Classic scripts sharing one global scope.** Later blocks use top-level names from earlier ones.
  Load order is significant.
- Version: `const APPVER=128;` in the game script (shown on the Start tab); the "Neu in Version N" entries live in `vHelp()`.
- Tab router: `document.getElementById("view").innerHTML = tab==="start" ? … : …` (search `vHelp()`).
- Persistence: `window.claude?.use?.("db")` when running inside Claude, otherwise `localStorage`.
  Settings keys (all `lu_*`): `lu_ui lu_gfx lu_lite lu_fps lu_view lu_voice lu_sound lu_npc lu_mkt
  lu_port lu_arena lu_dform lu_dv lu_mlook lu_m3d lu_w3keys lu_orch lu_qord lu_qix lu_gq lu_dev lu_bak`.
  **Never rename these** — players would lose settings or saves.
- Asset paths are relative (`tex/…`, `music/…`, `fonts/…`, `vendor/…`) and some are built in code
  (`"tex/"+k+"_"+s+".jpg"`), so moving assets needs a code search, not only an HTML search.
- `window.GFX.on` is false on touch devices (`pointer:coarse`) and with `lu_lite=1`.

## Target structure (Phase 2, no behaviour change)

```
site/
├── index.html              markup + <link>/<script> tags only
├── css/
│   ├── base.css            from the head <style>
│   ├── main.css            from the second <style>
│   └── ui-gold.css         from <style id="ugcss">
├── js/                     classic <script> files, loaded in the original order
│   ├── boot.js             UIG flag, html classes
│   ├── gfx.js              window.GFX
│   ├── louis3d.js          input helpers + Louis3D
│   └── game/               the big block, split along its existing sections, e.g.
│       ├── data-*.js       WORLDS, quests, dragons, NPCs, quotes
│       ├── state.js        save/load, XP, levels
│       ├── views-*.js      app tabs
│       ├── map2d.js        2D map
│       ├── world3d-*.js    island, Ritterland, arena, Magierinsel, Halle
│       ├── audio.js        music, sounds, voices
│       └── main.js         router, intro, start-up
├── vendor/  tex/  music/  fonts/   (may move under assets/ later — needs code path updates)
```

Rules for the split (see DECISIONS D-005):
1. **Pure move.** Cut code into files in the same order; no renames, no rewrites, no reformatting
   in the same step. The game must behave identically.
2. Keep classic scripts (not ES modules) first. ES modules change scoping and timing; that is a
   later, separate step.
3. Verify after each cut: start screen, every tab, the 3D map, music, save/reload, desktop and
   phone viewport, no console errors.
4. Formatting/readability (Prettier-style) is a separate version after the split.

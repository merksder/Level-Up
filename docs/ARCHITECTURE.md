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
│   ├── ROADMAP.md          The red line: the plan, now / next, version history, idea list
│   ├── DECISIONS.md        Decision log (what was decided, why, by whom)
│   ├── PROJECT.md          What the game is and where it is going
│   ├── ARCHITECTURE.md     This file
│   ├── ARTIFACT-IMPORT.md  How to bring an artifact export into the repo + the cleanup
│   ├── GLOSSARY.md         Technical words in plain language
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
│   ├── check.py               project checks (also run in CI)
│   ├── wait-for-deploy.sh     waits until a pushed version is live
│   ├── split-artifact.js      one-time cleanup: single file -> css/ + js/ (step 2)
│   └── split-plan.json        where the split cuts and what each file is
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

## What the analysis of v128 found (2026-12-19)

- The game code (lines 2188–11895) is **one `{ … }` block**. Everything in it was private to the
  block, so it cannot just be cut into files: the split removes the outer braces, which turns its
  733 top-level names into shared globals. Checked: no name clashes with the other scripts or with
  protected browser names (`window`, `document`, `location`, `top`).
- Inside one block, functions are hoisted, so code could call a function defined further down.
  Across files that only works if the function's file is already loaded. The tool finds these
  cases. For v128 there were three: solved by keeping the 2D map in one file and moving the
  one-line helper `sm()` into an earlier file.
- **`buildWorld()` is a single function of ~5,000 lines** (the whole 3D world, half the game). It
  stays one file (`08-world3d.js`). Splitting it would mean real refactoring, so only if it ever
  becomes necessary, as its own version.
- 14 lines are longer than 2,000 characters (e.g. the manual text in `vHelp()`); about 500 are
  longer than 500. Formatting them is an optional later version.
- Tested: the split v128 renders every tab identically to the original (Karte varies by itself),
  the 3D world runs, phone size runs on the lighter graphics, and no errors appear even when the
  server is slowed down so the browser pauses between files.

## Target structure (step 2, nothing changes for the player)

Produced by `node tools/split-artifact.js --out site` from the plan in `tools/split-plan.json`:

```
site/
├── index.html                 markup + <link>/<script> tags (all with ?v=<APPVER>)
├── css/  base.css · main.css · ui-gold.css
├── js/   boot.js · gfx.js · louis3d.js
└── js/game/                   classic scripts, loaded in this order, one shared global scope
    ├── 01-life-app.js         life areas, quests, daily tasks, levels, quotes, HUD, Start/Heute/Woche
    ├── 02-dragons-app.js      dragon pictures, trophies, Drachen/Belohnungen tabs
    ├── 03-map.js              2D map: houses, Ritterland + arena tournaments, terrain, map background
    ├── 04-house-hero-items.js items, backpack, chest, smith, villagers, armour, hero
    ├── 05-world3d-setup.js    3D first-person setup, dragon kit, open/close 3D
    ├── 06-dragon-island.js    eggs, dragon island, trips, raids, Sokratis, dragon shop, duel
    ├── 07-magier-insel.js     Magierinsel: castle, terrain, enemies
    ├── 08-world3d.js          buildWorld(): the whole 3D world
    ├── 09-map-view.js         Karte tab, people loop, day/night, zoom, hero points, saving/loading
    ├── 10-audio.js            music, sounds, voices
    ├── 11-ui-gold.js          dark-gold UI: icons, HUD, settings, start view, dragon tab
    ├── 12-model3d.js          M3D(): 3D models in the app
    └── 13-start.js            start-up: first render, intro, loading the save, global handlers (last!)
```

Rules after the split:
1. Load order matters. Code that runs while the page loads may only use what earlier files define
   (functions called later, e.g. on a click, can be anywhere).
2. New code goes into the file of its area; a new area gets a new file, added to `index.html` in the
   right place with the same `?v=`.
3. Update the table above when files change.

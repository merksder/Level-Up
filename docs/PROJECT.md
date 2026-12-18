# Level Up — Project Description

> **Louis' Drachen-Insel — "Dein Leben. Dein Game."**
> Live: https://merksder.github.io/Level-Up/ · Repo: https://github.com/merksder/Level-Up

## 1. What it is

**Level Up** turns real life into an RPG. It is a personal habit and life-coaching app for one
player, **Louis**, wrapped in a 3D fantasy game. Real-world actions (sleep, journaling, training,
healthy food, chores, projects) earn **XP**, XP raises the player's **level**, and progress unlocks
things in a game world: dragons, gear, places and story.

It has two layers that feed each other:

| Layer | What the player does | Where |
|---|---|---|
| **Life app** | Ticks off daily tasks and weekly quests, keeps streaks, manages an allowance | Tabs *Start, Heute, Woche, Shop & Lohn* |
| **Game world** | Explores a 3D island, raises and fights dragons, does missions | Tabs *Karte, Drachen* (+ the 3D world) |

The UI language is **German (Swiss conventions: "CHF", no "ß", e.g. "grösser")**.

## 2. Features (as of v128, the last artifact version)

### Life app
- **Start**: Louis as a rotatable 3D figure, level and title (100 levels, each with a title), XP
  bar, stats (quests done, weekly streak, CHF left). Tapping Louis plays a quote (200+, German and
  English, no repeat until all have been shown).
- **Heute (today)**: fixed daily tasks (journal, ≥ 8 h sleep, healthy food, productive day, a daily
  training from a weekly plan) plus the player's own tasks. Every check asks "Did you really do
  it?". +10 XP per task, +20 bonus XP for a "perfect day". Resets at midnight; 7-day history and
  streak. Optional tasks (e.g. meal prep) give extra XP. The training plan adapts to an injury
  quest (no upper-body training while "Handgelenk auskurieren" is open).
- **Woche (week)**: 3 focus quests per week, broken into steps; a reflection question on
  completion. "Alle Quests" lists every quest by life area (body, projects, daily life, …).
- **Life areas ("Welten")** with real-world quests, some with a price (e.g. a smart light bulb).
- **Shop & Lohn**: an item shop and a CHF account with a countdown to pay day (the 25th).
- **Hero points** (from v112): skills/hero levels shown in the app.
- **Reminders** as push notifications (inside the Claude app).
- **Anleitung**: the in-game manual, including a player-facing "Neu in Version N" changelog.

### Game world (three.js, WebGL)
- **A large 3D island** high above the sea: snowy mountains, a glacier and stream, lake, river
  with bridge, a volcano with dragon nests, forests, paths, a village, market and harbour.
- **Louis' Halle**: first-person interior (room and bathroom).
- **Ritterland**: a bigger knights' village with a **dragon arena** and tournaments.
- **Magierinsel** in the north: dark island with a castle and the **Magierkönig**; it can be
  weakened with your dragon. **Magier attacks** on the village. Enemies and how to beat them.
- **NPCs** with their own voices and speech bubbles (e.g. *Kapitänin Runa* at the harbour, *Maja*,
  *Ole*), villagers that live, die and get replaced.
- **Dragons**: a collection ("dex") and gallery, the first dragon is *Momo*, new ones are bought
  with XP; dragons fly, fight, roar, spit fire.
- **Inventory** (backpack 24 slots, iron chest 27 slots), gold bars, missions, armour, lives,
  cold, compass, bow, stealth, smith.
- **Orchestral soundtrack** that changes with the situation (day, night, house, flight, dragon
  island, night attack, battle, arena) + shop music, UI sounds, wind.
- **Intro screen**: night sky, volcano, flying dragons; START begins the music.
- **Graphics**: on desktop a linear-colour HDR pipeline (bloom, ACES, grading) with CC0 photo
  textures; on phones a lighter classic renderer. Options: `lu_gfx`, `lu_lite`.

## 3. Technology

- **Plain HTML + CSS + JavaScript.** No framework, no bundler, no build step. The `site/` folder
  is deployed exactly as it is.
- **three.js r149** (`site/vendor/three.min.js`, vendored, MIT), used as the global `THREE`.
- **Assets**: `site/tex/` (photo textures, Poly Haven, CC0), `site/music/` (8 MP3 tracks),
  `site/fonts/` (Cinzel, Cormorant Garamond). Sora and Inter still load from Google Fonts and fall
  back to system fonts when offline.
- **Saving**: inside the Claude artifact runtime the game used `window.claude.use("db")` (synced
  across devices); outside Claude it falls back to the browser's `localStorage` (per browser and
  per origin). UI settings live in `localStorage` keys prefixed `lu_`.
- **Claude-only features** (`window.claude.use("tts")`, `"sample"`, "Claude fragen") are detected
  at runtime and hidden or silent on the hosted site.
- **Hosting**: GitHub Pages (free), deployed by a GitHub Actions workflow from `site/`.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the code structure.

## 4. History

- **Artifact era (v1 – v128+)**: developed as one single HTML file inside a Claude artifact.
  The in-game "Neu in Version" list documents v103–v128 (see [ROADMAP.md](ROADMAP.md#version-history)).
- **Dec 2026**: exported to this repo and hosted on GitHub Pages (`index.html` at the repo root).
- **2026-12-19**: project set up for clean development: `site/` folder, docs, roadmap, changelog,
  session state, rules for Claude, CI check and Pages deploy workflow.
- **Next**: import the final artifact version, then split the single 2 MB file into a clean
  structure without changing behaviour. From then on all development happens in this repo.

## 5. Where we want to go

**Agreed direction (from the team):**
1. One clean, understandable project instead of one 2 MB file: separate CSS and JS files, clear
   folders, readable code.
2. Every version and every change tracked (git, tags, changelog, roadmap).
3. Hosted for free on GitHub Pages as a static site.
4. No framework for now (vanilla JS). Revisit later only if there is a concrete reason.
5. A "red line": the roadmap and the session state make sure nothing gets lost between sessions
   and agents.

**Open for discussion (not decided yet)** — collected in [ROADMAP.md](ROADMAP.md#backlog-ideas-not-agreed):
- Save-game safety outside Claude: export/import of the save, or a small sync backend, since
  `localStorage` is per device.
- Replacements for Claude-only features (voice/TTS, "Claude fragen", push reminders).
- Performance and loading (20 MB music, 9 MB textures, a large JS file) — lazy loading, compression.
- Who plays it: only Louis, or a version other people can use with their own quests?
- Licence and credits for all assets (the music source has to be documented).

## 6. People and roles

- **Repo owner**: `merksder` (GitHub). Contributors work through branches and pull requests.
- **Claude** (Claude Code) does most of the implementation, following [CLAUDE.md](../CLAUDE.md):
  it proposes, the user decides, and only agreed steps go into the plan.

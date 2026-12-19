# Level Up — Louis' Drachen-Insel

*Dein Leben. Dein Game.* Real-life habits and quests earn XP and levels, which unlock a 3D
dragon-island game. Static web app in plain HTML/CSS/JavaScript with three.js.

**Play:** https://merksder.github.io/Level-Up/

## Run locally

```bash
tools/serve.sh        # macOS/Linux, then open http://localhost:8000
```

Windows: double-click `tools/serve.bat`. (Opening `site/index.html` directly from disk blocks the
textures and music; it needs a local web server.)

Before committing: `python3 tools/check.py`.

## Project docs

| | |
|---|---|
| [docs/STATE.md](docs/STATE.md) | Where we are right now and the agreed next steps |
| [docs/ROADMAP.md](docs/ROADMAP.md) | The red line: the plan, version history, idea list |
| [CHANGELOG.md](CHANGELOG.md) | Every version in detail |
| [docs/PROJECT.md](docs/PROJECT.md) | What the game is and where it is going |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Code structure |
| [docs/DECISIONS.md](docs/DECISIONS.md) | Decision log |
| [docs/GLOSSARY.md](docs/GLOSSARY.md) | The technical words, in plain language |
| [CLAUDE.md](CLAUDE.md) | Rules and workflow for Claude Code (and humans) |

## Structure

- `site/` — the game. Deployed as-is, nothing else goes in here.
- `docs/` — project documentation.
- `tools/` — local server, checks, deploy helper, the one-time cleanup tool.

## Deployment

Every push to `main` runs the checks and deploys `site/` to GitHub Pages
(`.github/workflows/pages.yml`); it is live after about 1–2 minutes (`tools/wait-for-deploy.sh`
reports when). Pull requests run the checks only.

One-time setting: *Settings → Pages → Build and deployment → Source: **GitHub Actions***.

## Saves

On the hosted site the save game lives in the browser's `localStorage`: per browser and device,
and only for this address. Clearing site data deletes it.

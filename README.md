# Level Up

**Live: https://merksder.github.io/Level-Up/**

## Deployment

This repo auto-deploys with GitHub Pages: every push to `main` publishes the site
to the URL above within a minute or two. There is no build step; the files in the repo
root are served as-is. You can follow each deploy under the repo's **Actions** tab
("pages build and deployment"). The empty `.nojekyll` file tells Pages to skip its
Jekyll processing and serve the files untouched.

Pages settings: *Settings → Pages → Source: Deploy from a branch → `main` / (root)*.

## About

This is your Claude artifact "Level Up", exported as a plain static web project
(HTML + JS + textures). The game code is unchanged.

## Run it

The page loads textures from `tex/`, so open it through a small local web server
(double-clicking index.html may block the textures):

- macOS/Linux: `./start.sh`   (or: `python3 -m http.server 8000`)
- Windows: double-click `start.bat`
- or with Node: `npx serve .`

Then open http://localhost:8000

## What changed vs. the artifact

- three.js (0.149.0) is now bundled in `vendor/` instead of loaded from a CDN, so it works offline.
- Nothing else. The page already had fallbacks for every Claude-only feature:
  - **Save game**: in Claude it synced across devices; here it saves to the browser's localStorage
    (per browser, per address – keep using the same URL/port). Your Claude save is NOT carried over.
  - **"Claude fragen" button**: hidden automatically (needs Claude). "Gib mir einen Schubs" still works.
  - **Voice (TTS)**: Claude's voice isn't available, so that is silent.
- Google Fonts (Sora, Inter) still load from the internet; offline it falls back to system fonts.

## Next steps if you want a "real" project

Everything lives in one big `index.html` (~1.8 MB). To put it in Vite/React etc. you'd split the
`<style>` and `<script>` blocks into files – no rewrite needed, it's vanilla JS.

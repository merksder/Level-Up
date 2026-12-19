# Importing an artifact export

The game was built as a Claude artifact up to v128 (+ the version a worker is finishing now).
This is the procedure to bring an exported artifact `index.html` into the repo. After the
**final** import the artifact is retired (DECISIONS D-004) and all work happens here.

## Steps

1. **Branch**: `git switch -c import/vNNN` (NNN = the `APPVER` in the new file).
2. **Copy** the exported file over `site/index.html`. Do not hand-edit it yet.
3. **Make it run outside Claude** (the same changes the earlier exports needed):
   - three.js from a CDN → `<script src="vendor/three.min.js"></script>`. If the version is not
     r149, replace `site/vendor/three.min.js` with the matching build and update CREDITS.md.
   - Any other CDN or external URL: vendor it into `site/` if possible (offline + stable).
   - New assets (textures, music, fonts, images) → put them in the matching `site/` folder with the
     exact relative path the code uses. Add them to CREDITS.md.
   - **Voice recordings**: the NPC voices are loaded from `voice/index2.json` + files in `voice/`.
     They are not inside `index.html`; export that folder from the artifact too → `site/voice/`.
4. **Check**: `python3 tools/check.py` and play-test with `tools/serve.sh`
   (start screen, every tab, 3D map, music, save → reload → still there, phone viewport).
5. **Record**:
   - CHANGELOG.md: an entry `## vNNN — YYYY-MM-DD — Artifact import` listing what changed since
     the previous import (take it from the "Neu in Version" entries in `vHelp()`).
   - ROADMAP.md version history: one line per new version.
   - STATE.md: current version, and tick the import step.
6. **Commit** `vNNN: import artifact export` → PR → merge → tag `vNNN` (after the user's OK).

## The cleanup (ROADMAP step 2), right after the import

Turns the single file into `css/` + `js/` files. Nothing changes for the player.

1. Dry run: `node tools/split-artifact.js`
   - If it says **STOP**: the new file has a different shape (more `<style>`/`<script>` blocks, an
     anchor line that changed). Fix `tools/split-plan.json` (add a file, adjust a `from` line).
   - **LOAD-TIME FORWARD REFERENCES** must be empty. If not, keep the two areas in one file, or
     add the needed function to `hoist` of the earlier file.
   - **CALLBACKS STARTED AT LOAD** are fine as long as they are clicks/keys/touch handlers or timers
     of a second or more. An animation-frame loop must sit in the same file as what it calls.
2. Write it: `node tools/split-artifact.js --out site`, then `python3 tools/check.py`.
3. Test against the original (serve the previous commit on another port): every tab, the 3D world,
   music, save → reload, phone size, no console errors.
4. Update ARCHITECTURE.md, CHANGELOG, ROADMAP, deploy, ask Louis to play it.
5. Delete `tools/split-artifact.js` and `tools/split-plan.json` (one-time tools; they stay in git).

## Useful commands

```bash
# version in the file
grep -o 'APPVER=[0-9]*' site/index.html | head -1
# all external URLs
grep -o 'https\?://[^"'"'"' )]*' site/index.html | sort -u
# what changed in size/lines vs. the last commit
git diff --stat
```

#!/bin/sh
# Wait until the live site serves the game version that is in site/ right now.
# Run it right after pushing to main (in the background); it ends when the new version is live.
#
#   tools/wait-for-deploy.sh [max-minutes]     (default 10)
#
# Exit 0 = live, 1 = not live in time (then check the repo's Actions tab).
LIVE="https://merksder.github.io/Level-Up"
MAX_MIN="${1:-10}"
cd "$(dirname "$0")/.." || exit 1

# the file that holds APPVER and the version in it
FILE=$(grep -rl --include='*.js' --include='*.html' 'APPVER=[0-9]' site | head -1)
VER=$(grep -ho 'APPVER=[0-9]*' "$FILE" | head -1 | cut -d= -f2)
[ -n "$VER" ] || { echo "no APPVER found in site/"; exit 1; }
REL="${FILE#site/}"

echo "Waiting for version $VER to be live at $LIVE/ (checking $REL) ..."
END=$(( $(date +%s) + MAX_MIN * 60 ))
while [ "$(date +%s)" -lt "$END" ]; do
  # ?nocache=… skips GitHub's cache so we see what is really deployed
  if curl -fsS "$LIVE/$REL?nocache=$(date +%s)" 2>/dev/null | grep -q "APPVER=$VER\b"; then
    echo "LIVE: version $VER is online at $LIVE/"
    exit 0
  fi
  sleep 15
done
echo "NOT LIVE after $MAX_MIN minutes: version $VER is not online yet. Check https://github.com/merksder/Level-Up/actions"
exit 1

#!/bin/sh
# Serve the game locally from site/ (textures and music need http://, not file://).
# Usage: tools/serve.sh [port]   (default 8000)
PORT="${1:-8000}"
cd "$(dirname "$0")/../site" || exit 1
echo "Level Up running at http://localhost:$PORT  (Ctrl+C to stop)"
exec python3 -m http.server "$PORT"

#!/bin/sh
# Rebuild the Bedah 3D style demo "Lewat mana listriknya?" (16 s, 1080×1920, 30 fps)
set -e
LIB=${LIB:-/root/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE/../bedah-3d-out}; mkdir -p "$OUT"; export OUT
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$OUT/events.json"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$OUT/video.mp4"
sh "$HERE/mux6.sh" "$OUT/video.mp4" "$OUT/mix.wav" "$OUT/test.mp4"
node core/render/still.mjs "$HERE" 9.0 --size 1080x1920 --prefix poster_ --out "$OUT"
echo "done: $OUT/test.mp4"

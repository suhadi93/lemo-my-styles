#!/bin/sh
# Bedah 3D batch film build: events -> mix -> video -> mux (-14 LUFS) -> reels copy
set -e
LIB=${LIB:-/root/lemo-opuscar}; export LIB
HERE=$(cd "$(dirname "$0")" && pwd); NAME=$(basename "$HERE")
OUT=${OUT:-$HERE/out}; mkdir -p "$OUT"; export OUT
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$OUT/events.json"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$OUT/video.mp4"
sh "$HERE/mux6.sh" "$OUT/video.mp4" "$OUT/mix.wav" "$HERE/$NAME.mp4"
ffmpeg -hide_banner -loglevel error -y -i "$HERE/$NAME.mp4" -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart "$HERE/${NAME}_reels.mp4"
node core/render/still.mjs "$HERE" 1.0 --size 1080x1920 --prefix poster_ --out "$OUT"
echo "done: $HERE/${NAME}_reels.mp4"

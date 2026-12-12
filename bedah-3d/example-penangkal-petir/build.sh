#!/bin/sh
# Rebuild "Kok Rumah Ini Nggak Kebakar Disambar Petir?" (Bedah 3D, 1080×1920, 30 fps, ~70 s)
# Put the narration recording, aligned to the film, at ./voice.wav to mix it in (music ducks under it).
set -e
LIB=${LIB:-/root/lemo-opuscar}
export LIB
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-$HERE/out}; mkdir -p "$OUT"; export OUT
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the Lemo-Opuscar library folder"; exit 1; }
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920 --out "$OUT/events.json"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --size 1080x1920 --out "$OUT/video.mp4"
sh "$HERE/mux6.sh" "$OUT/video.mp4" "$OUT/mix.wav" "$HERE/penangkal-petir.mp4"
node core/render/still.mjs "$HERE" 1.5 --size 1080x1920 --prefix poster_ --out "$OUT"
cp "$OUT/poster_1.5.jpg" "$HERE/poster.jpg"
node --input-type=module -e "import { CAP } from '$HERE/story.js'; import fs from 'fs'; fs.writeFileSync('$OUT/cues.json', JSON.stringify(CAP.map(c => ({ t0: c.t0, t1: c.t1, text: c.text.replace(/\*/g, '') }))));"
"$LIB/.venv/bin/python" core/render/srt.py "$OUT/cues.json" "$HERE/subtitles_id.srt"
echo "done: $HERE/penangkal-petir.mp4"

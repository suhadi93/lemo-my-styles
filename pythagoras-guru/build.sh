#!/bin/sh
# One command: narration -> events -> each scene rendered alone -> joined -> mix -> final MP4 (1920x1080, 30 fps)
set -e
LIB=${LIB:-/root/lemo-opuscar}
HERE=$(cd "$(dirname "$0")" && pwd)
NAME=pythagoras-guru
python3 "$HERE/voice/make_voice.py"
cd "$LIB"
node core/render/events.mjs "$HERE"
mkdir -p "$HERE/out"; : > "$HERE/out/scenes.txt"
for S in 1 2; do
  node core/render/video.mjs "$HERE" --fps 30 --workers 4 --q "scene=$S" --out "$HERE/out/scene$S.mp4"
  echo "file 'scene$S.mp4'" >> "$HERE/out/scenes.txt"
done
ffmpeg -y -loglevel error -f concat -safe 0 -i "$HERE/out/scenes.txt" -c copy "$HERE/out/video.mp4"
"$LIB/.venv/bin/python" "$HERE/mix.py"
# master to about -14 LUFS / -1.5 dBTP and mux (ffmpeg 6 compatible)
ffmpeg -y -loglevel error -i "$HERE/out/video.mp4" -i "$HERE/out/mix.wav" \
  -filter_complex "[1:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map 0:v -map "[a]" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart "$HERE/$NAME.mp4"
ffmpeg -y -loglevel error -ss 6.4 -i "$HERE/$NAME.mp4" -frames:v 1 -q:v 3 "$HERE/poster.jpg"
echo "$HERE/$NAME.mp4"

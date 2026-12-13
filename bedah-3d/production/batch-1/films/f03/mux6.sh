#!/bin/sh
# mux6.sh video.mp4 mix.wav out.mp4 — master to -14 LUFS without ffmpeg's loudnorm (ffmpeg 6 safe): measure with ebur128, gain + peak limit in Python, mux AAC
set -e
V="$1"; A="$2"; O="$3"; LIB=${LIB:-$HOME/lemo-opuscar}
I=$(ffmpeg -hide_banner -nostats -i "$A" -af ebur128 -f null - 2>&1 | sed -n 's/^ *I: *\(-\{0,1\}[0-9.]*\) LUFS.*/\1/p' | tail -1)
echo "measured $I LUFS"
TMP="${O%.mp4}_master.wav"
"$LIB/.venv/bin/python" - "$A" "$TMP" "$I" <<'PY'
import sys, numpy as np, soundfile as sf
x, sr = sf.read(sys.argv[1]); g = 10 ** ((-13.2 - float(sys.argv[3])) / 20); y = x * g
ceil = 10 ** (-1.5 / 20)
from scipy.ndimage import maximum_filter1d, uniform_filter1d
n = int(.005 * sr); pk = maximum_filter1d(np.abs(y).max(axis=1), 2 * n + 1); gg = uniform_filter1d(np.minimum(1, ceil / np.maximum(pk, 1e-9)), n)
y = y * gg[:, None]; sf.write(sys.argv[2], y.astype(np.float32), sr); print('gain dB', round(20 * np.log10(g), 2), 'peak', round(float(np.abs(y).max()), 3))
PY
ffmpeg -hide_banner -loglevel error -y -i "$V" -i "$TMP" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$O"
rm -f "$TMP"
ffmpeg -hide_banner -nostats -i "$O" -af ebur128 -f null - 2>&1 | grep -E "^ *I:|^ *Peak:" | tr -s ' '
ffprobe -v error -show_entries stream=codec_type,duration -of csv=p=0 "$O"

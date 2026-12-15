#!/bin/sh
# sheet.sh NAME t1 t2 ... -> film/out/NAME/sheet.jpg (landscape, 6 per row, time labels)
D=/home/user/long5/film; N=$1; shift
cd /root/lemo-opuscar && timeout 3000 node core/render/still.mjs "$D" "$@" --size ${SZ:-960x540} --out "$D/out/$N" 2>&1 | grep -i "error" | head -3
/root/lemo-opuscar/.venv/bin/python - "$D/out/$N" <<'PY'
import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; fs = sorted(glob.glob(d + '/t_*.jpg'), key=lambda f: float(os.path.basename(f)[2:-4]))
ims = [Image.open(f).resize((400, 225)) for f in fs]; c = min(len(ims), 6); r = (len(ims) + c - 1) // c
S = Image.new('RGB', (400 * c, 225 * r)); dr = ImageDraw.Draw(S)
for i, (im, f) in enumerate(zip(ims, fs)): S.paste(im, ((i % c) * 400, (i // c) * 225)); dr.text(((i % c) * 400 + 6, (i // c) * 225 + 4), os.path.basename(f)[2:-4], fill=(255, 255, 0))
S.save(d + '/sheet.jpg', quality=85)
PY

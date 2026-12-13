#!/bin/sh
# sheet.sh FILMDIR NAME t1 t2 ... -> FILMDIR/out/NAME/sheet.jpg
D=$1; N=$2; shift 2
cd /root/lemo-opuscar && timeout 1200 node core/render/still.mjs "$D" "$@" --size 540x960 --out "$D/out/$N" 2>&1 | grep -i "error"
/root/lemo-opuscar/.venv/bin/python - "$D/out/$N" <<'PY'
import sys, glob, os
from PIL import Image
d = sys.argv[1]; fs = sorted(glob.glob(d + '/t_*.jpg'), key=lambda f: float(os.path.basename(f)[2:-4]))
ims = [Image.open(f).resize((270, 480)) for f in fs]; c = min(len(ims), 6); r = (len(ims) + c - 1) // c
S = Image.new('RGB', (270 * c, 480 * r))
for i, im in enumerate(ims): S.paste(im, ((i % c) * 270, (i // c) * 480))
S.save(d + '/sheet.jpg', quality=85)
PY

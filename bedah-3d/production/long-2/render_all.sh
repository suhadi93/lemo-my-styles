#!/bin/sh
# resumable full build of long-1: events -> mix -> 8 video parts -> concat -> mux -> youtube copy
LIB=/root/lemo-opuscar; F=/home/user/long2/film; OUT=$F/out; export OUT LIB
cd $LIB
[ -f $OUT/mix.wav ] || { node core/render/events.mjs $F --size 1920x1080 --out $OUT/events.json && $LIB/.venv/bin/python $F/mix.py; } || exit 1
B=$(python3 -c "
import json,re
s=open('$F/story.js').read(); ch=json.loads(re.search(r'CH = (\[.*?\]\]);',s).group(1)); dur=float(re.search(r'DUR = ([0-9.]+);',s).group(1))
fr=[0]+[round((c[0]-.6)*30) for c in ch[1:]]+[round(dur*30)]
print(' '.join(f'{a/30:.4f}:{b/30:.4f}' for a,b in zip(fr,fr[1:])))")
k=0; : > $OUT/parts.txt
for pr in $B; do k=$((k+1)); p0=${pr%:*}; p1=${pr#*:}
  echo "file 'part$k.mp4'" >> $OUT/parts.txt
  [ -f $OUT/part$k.mp4 ] && continue
  echo "== part $k ($p0-$p1) start $(date +%T)"
  node core/render/video.mjs $F --fps 30 --workers 4 --size 1920x1080 --q "p0=$p0&p1=$p1" --out $OUT/tmp_part$k.mp4 > $OUT/part$k.log 2>&1 && mv $OUT/tmp_part$k.mp4 $OUT/part$k.mp4 || { echo "== part $k FAILED"; exit 1; }
  echo "== part $k done $(date +%T)"
done
ffmpeg -hide_banner -loglevel error -y -f concat -safe 0 -i $OUT/parts.txt -c copy $OUT/video.mp4 || exit 1
sh $F/mux6.sh $OUT/video.mp4 $OUT/mix.wav /home/user/long2/long2_master.mp4 || exit 1
ffmpeg -hide_banner -loglevel error -y -i /home/user/long2/long2_master.mp4 -c:v libx264 -crf 20 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart /home/user/long2/Plane_Loses_Both_Engines_1080p.mp4 || exit 1
echo "== ALL DONE $(date +%T)"

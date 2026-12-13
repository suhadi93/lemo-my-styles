#!/bin/sh
# build films in order, each after the previous one finished
for f in "$@"; do
  while pgrep -f "core/render/video.mjs" >/dev/null; do sleep 20; done
  echo "== $f start $(date +%T)"; sh "/home/user/batch1/$f/build.sh" > "/home/user/batch1/$f/out/build.log" 2>&1 && echo "== $f done $(date +%T)" || echo "== $f FAILED $(date +%T)"
done

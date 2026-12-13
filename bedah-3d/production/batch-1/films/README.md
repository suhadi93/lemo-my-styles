# Batch 1 films — sources

Each fNN/ is a complete Bedah 3D page (main.js, story.js generated from the voice alignment, mix.py).
To rebuild one: copy common/fonts from ../../../example-penangkal-petir/fonts (or demo/fonts) into fNN/fonts,
copy ../voice/NN.wav to fNN/voice.wav, then `sh fNN/build.sh` (needs the Lemo-Opuscar library at /root/lemo-opuscar).
tools/align.py = word alignment with pocketsphinx; tools/gen_story.py = captions (2–4 words, *key* words) from it.

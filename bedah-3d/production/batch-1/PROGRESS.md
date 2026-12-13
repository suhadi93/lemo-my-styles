# Bedah 3D batch 1 — production status

Scripts: ../../scripts/batch-1/NASKAH_EN.txt. Voices: voice/01..05.wav (AI Studio, 24 kHz mono).
Engine base: ../../example-penangkal-petir (+ ../../demo). Each film lives in NN-slug/ here;
finished reels go in out/. Resume rule: pick the first film whose status is not DONE.
Statuses: SCENE = page built and checked with stills (films/fNN), RENDER = full render running/needed, DONE = reels sent to the user.
Rebuild a film: see films/README.md, then `sh fNN/build.sh` (≈40 min on 4 CPUs).

| # | Film | Voice | Status |
|---|---|---|---|
| 01 | Why Pipes Burst in Winter | 68.2 s | DONE |
| 02 | What Happens When You Flush | 56.4 s | DONE (out/02_flush_reels.mp4) |
| 03 | The Outlet That Saves Your Life | 63.9 s | DONE (out/03_gfci_reels.mp4) |
| 04 | Why Your Water Heater Can Explode | 60.9 s | DONE (out/04_water_heater_reels.mp4) |
| 05 | The Silent Killer in Your Home | 65.6 s | DONE (out/05_carbon_monoxide_reels.mp4) |

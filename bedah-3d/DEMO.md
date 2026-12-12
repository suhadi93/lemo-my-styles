# Bedah 3D — demo: "Lewat mana listriknya?"

One example among many. Don't reuse its story, arc, shots, props or timings.

**Question**: when you flip a light switch, where does the current go? 16 s, 1080×1920, 30 fps, no narration; captions carry the words.

## Story and shots

| t (s) | Shot | Style element on screen |
|---|---|---|
| 0.0–1.3 | Fast push from the room to the wall above a switch; an orange seam draws itself with sparks | hook; belah tembus (seam) |
| 1.3–2.6 | The wall splits into two slabs (plaster face, brick cut faces), dust; the camera closes in | belah tembus (open) |
| 2.6–4.7 | Inside the wall: conduit, live (copper) and neutral (blue) wires; pill tag "kabel listrik" | cut faces, world tag, shallow DOF |
| 4.1–5.0 | Music drops to silence; a mannequin's hand presses the switch: "Klik." | silence → key sound |
| 5.0–7.0 | The orange current runs up the wire; the camera follows it into the ceiling, already split open | follow the glow |
| 7.05–9.6 | The bulb lights; the room turns warm; caption "sampai ke lampu" | one orange subject |
| 9.6–16.0 | Pull out of the room to its dollhouse section: the open wall and ceiling show the glowing path; tag "lampu" | whole-room cutaway |

## Palette

Walls #f3ece0 / #efe6d6, teak #7a4f2e, floor #e9e4dc, grass #5f9440, brick core #a8624a with mortar #d8cbb4; orange #ff7a1a (glow, seam, key words #ff9a3c); neutral wire blue #3c66b8.

## Score and sound

100 bpm, D–Bm–G–A. Kalimba arpeggio in eighths from 0 s, shaker from 1.2 s, kick from 2.4 s; cut at 4.1 s (silence), the switch click at 5.0 is the first sound after it; full groove (nylon strum, pizz bass, snaps) returns on the bulb at 7.05 and fades by 16 s. Foley: seam fizz, slab crack + scrape + dust hiss, whooshes on camera dives, tag ticks, the switch click, a rising zap for the current, bulb tick + hum + soft ding, room tone, birds through the window.

## Build

`sh build.sh` (set `LIB` to the library folder; `OUT` to where the output goes). About 7 minutes on 4 CPU cores with software WebGL (≈1.2 frames/s with GTAO).

`mux6.sh` masters to −14 LUFS without ffmpeg's `loudnorm` (measures with `ebur128`, gain and a peak limiter in Python), so it works on ffmpeg 6; with ffmpeg 7+ the library's `core/render/mux.sh` can be used instead.

## Which file draws what

| File | What it does |
|---|---|
| `world.js` | procedural textures (plaster, tiles, brick, roof tiles, grass, wood, soil strata), sky dome + PMREM environment + sun/hemisphere (`makeSky().aim()` fits the shadow camera per scene), wall panels with holes and brick cut faces, gable roof, tiled floor, `glowTube` (orange flow drawn between two fractions of a path) |
| `split.js` | `makeSplit()`: the belah tembus move — seam with a spark tip, two slabs with plaster face and core cut faces sliding apart, dust burst, cavity back; `update(u)` with u = seconds since the split starts |
| `people.js` | faceless mannequin on a joint rig; pose library (stand, reach, press, lookUp, flinch, sit…); `poseAt(keys, t)` eased blending |
| `caption.js` | overlay: mid-frame captions (2–4 words, `*key*` orange, pop-in), pill tags with leader lines, flash; reports texts for `readcheck` |
| `main.js` | the set, the timeline, the camera track, `render(t)`, sound events |
| `bedah_audio.py` | the style's sound kit: foley (fizz, crack, scrape, dust, switch click, zap, lamp, tick, room tone, birds) and the light-beat score generator |
| `mix.py` | this demo's score levels per section, foley from events, low-end control, limiter |

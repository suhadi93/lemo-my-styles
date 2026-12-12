# Bedah 3D (剖切三维讲解) — Style Prompt

Made from a blank page; techniques from Tilt-Shift Miniature (tilt-shift) in Lemo-Opuscar.
Default size: 1080×1920.

> A vertical "kok bisa?" explainer about one everyday thing: a clean, sunlit, realistic 3D world of Indonesian homes and streets, one unbroken camera that keeps travelling, and surfaces that split open along an orange seam so the camera can dive inside and see how it works. Short captions sit in the middle of the frame, one key word glowing orange.
> References (grammar only): vertical 3D explainer reels about household technology and disaster safety; architectural cutaway illustrations; product-film camera dives. Take the unbroken camera, the cut-open walls and the 2–4-word captions; never copy their characters, models, typefaces, logos or music.

## 1. Essence, and what it is not

- **One everyday thing, explained by looking inside it.** Every film answers one "kok bisa / kenapa / gimana" question about something the viewer has at home or sees daily. The answer is always *behind a surface*: in a wall, under the floor, in the ground, inside a casing.
- **Belah tembus is the signature.** An orange seam draws itself across a surface, the surface splits into two thick slabs that slide apart, and the camera flies through the gap. The cut faces are visible and honest (plaster, brick, soil layers, metal casing).
- **One unbroken camera.** The film is one long travelling shot, or very few: push, orbit, dive, rise. Scenes are joined by camera moves and splits, not by cuts.
- **Realistic, clean, sunny.** Real proportions in metres, real materials, soft daylight, nothing dirty or cluttered. Every object is recognisable at phone size.
- **One orange thing.** In each beat only the thing being explained is orange (a current, a heat flow, a part, a key word). Everything else is natural colour.

Not a tilt-shift miniature (no blur band, no saturated toy colour, no time-lapse stutter), not a cartoon (no faces, no expressions, no squash and stretch on objects), not a slide deck (no cards, headers, bullet lists), not a talking head.

## 2. Materials & rendering

- three.js r170, WebGL2, rendered headless; `core/three/post.js` (`makePost`) with GTAO on (`aoAmt` ≈ .6), physical depth of field kept shallow only for close inserts (f-number feel: `aper` 2–6, `maxCoc` ≤ 10 px), bloom only above 1.1 for the orange glow. `ssaa: 1` (1080×1920 is already dense; 2× costs 4×).
- **Light**: one sun (`DirectionalLight`, PCF soft shadows, 2048² map fitted to each scene), a hemisphere fill (sky blue / warm ground), a sky-gradient dome as background and PMREM environment at low intensity. Midday to mid-afternoon; cheat the sun azimuth per scene so the subject is front-lit. Interiors add one warm window light.
- **Materials**: `MeshStandardMaterial`, roughness high on plaster, tiles, soil and fabric (.8–.95), lower on metal (.25–.4, metalness .8–1) and glazed tile (.35). Colours are matte and slightly desaturated. Procedural detail only where it reads at phone size: tile grout, roof-tile rows, brick courses on cut faces, soil strata.
- **Cut faces** (the inside of a split): plaster skin 1–2 cm in off-white, then the core (red brick with mortar courses, grey concrete, brown soil layers), so a split always shows what the thing is made of.
- **Glow**: the orange subject is emissive (`#ff7a1a`, intensity 2–6) with bloom; currents and flows are tubes or particle streams along a curve with a bright head and fading tail.
- **People**: smooth faceless mannequins, about 1.65 m, skin `#c99a72`, plain clothes in muted colours; head, torso, pelvis and limbs are capsules/lathes on a joint rig; posed by keyframes, never snapped.

## 3. Colour logic

- **World**: warm off-white walls `#efe6d6`, terracotta roof `#b4553a`, ceramic floor `#e9e4dc`, teak wood `#7a4f2e`, grass `#5f9440`, sky `#7fb2e6` → `#cfe3f4` at the horizon, asphalt `#5d6066`.
- **Accent: orange `#ff7a1a`** (glow `#ffb36b`). Only the subject of the current beat. Never two orange things competing.
- **Second accent: ice blue `#7fd3ff`** only for cold, water or a "safe" state, never at the same time as a competing orange subject.
- **Danger** is not red: it is orange at full glow plus a white flash.
- Shadows stay soft and slightly blue; interiors never go darker than the subject can be read.

## 4. Type & captions

- **Captions**: Figtree ExtraBold (OFL), white `#ffffff`, a soft dark drop shadow (0 4 px 14 px at 55 %), no box. 2–4 words per caption, centred horizontally, at 58 % of the frame height (below the centre, above the platform UI zone); size 64–76 px at 1080 wide; maximum two lines.
- **Key word**: one word per caption is orange `#ff9a3c` when it names the subject or the answer.
- Captions follow the narration word for word (chunked into 2–4-word phrases) and change on the spoken phrase, popping in with a 120 ms scale from 92 % to 100 %; no typewriter. A chunk may stay under 1.8 s because it is heard as it is read; the whole line stays on screen (across its chunks) at least as long as it is spoken + 0.25 s. They are checked against the narration and exported as `subtitles_<lang>.srt`, not with `readcheck` (tags are).
- **Labels in the world**: small rounded tags (Figtree Bold, white text on a translucent charcoal pill) with a thin leader line to the part, used sparingly; numbers (+30 %, 1 m) as world-anchored tags.
- No title cards. The first word on screen is already part of the hook.

## 5. Motion quality

- Everything is smooth and continuous at 30 fps; no stepped motion.
- Objects that move mechanically ease in and out (`eio`); things that drop or snap use a short spring settle; electricity and flows are fast (0.2–0.6 s across a house), the camera is always slower than the flow it follows.
- Splits: seam draws in 0.25–0.4 s, a 0.1 s hold, slabs slide apart in 0.5–0.7 s with `eo` easing and a tiny overshoot; dust puffs from the cut edges.
- Mannequins: anticipation, action, follow-through; weight shifts on every step; holds of at least 0.6 s on a readable pose.

## 6. Camera grammar

A vocabulary, not a route. Opening and ending come from the topic.

| Move | What it expresses | Can serve |
|---|---|---|
| Fast push from wide to the thing in the first second | "look at this" | hooks; a problem appearing |
| Belah tembus dive (split, then fly through the gap) | going behind the surface | every "how does it work" beat |
| Follow the flow along its path inside the walls/ground | cause → effect | current, water, gas, heat, sound |
| Slow orbit around an opened object | understanding the whole | a device, a junction, a structure |
| Rise out to a cutaway of the whole house/street | the system at once | summary; scale; "and that's why" |
| Low eye-level with a mannequin | it happens to people like you | relatable set-ups; the payoff |
| Top-down plan, slowly rotating | layout, where things are | wiring routes; flood paths |

Framing: vertical; keep the subject between 25 % and 60 % of the frame height so captions never cover it. The camera never cuts inside a beat; at most three hard cuts per film, each on a loud sound.

## 7. Sound palette

- **Music**: a light, tidy beat at 96–112 bpm: muted plucks or marimba, soft kick and shaker, a bass with harmonics; sparse so narration sits on top (ducked ~10 dB under voice). It drops out for the hook impact and returns on the answer.
- **Foley for every action**, matched to the material: the seam's electric fizz, slabs scraping and thudding, plaster dust hiss, a whoosh on each camera dive, clicks for labels, water, wind, birds outside, room tone inside.
- **One real silence** before the answer; the first sound after it is the most important one in the film.
- **Voice**: the user's own recording in casual Indonesian; master −14 LUFS.

## 8. Native moves

- **Belah tembus.** An orange seam crosses a wall, floor, ground or casing; the slabs part; the camera dives inside. *Fits content like:* the wiring behind a socket; the pipe under a floor drain; the coil inside a speaker.
- **Follow the glow.** The orange subject travels and the camera chases it through split after split. *Fits content like:* where flushed water goes; how a phone charger's current gets to the battery; gas from the cylinder to the burner.
- **The whole-house cutaway.** Rise until the house becomes a section drawing with every system visible at once. *Fits content like:* a summary; comparing two houses; "it's everywhere around you".
- **Freeze and orbit.** Time stops mid-event (a drop in the air, a spark) and the camera orbits it. *Fits content like:* the exact moment something fails; a split second explained.

## 9. Pitfalls of the medium

- Software rendering is slow (≈2.5 s per 1080×1920 frame with AO here): keep geometry merged, shadow maps at 2048², no 2× supersampling, no reflections.
- A split shows nothing inside → model the interior first; the cut faces must have thickness and a core.
- Camera inside a wall clips the near plane → near plane 0.02 in close shots, and slabs must have moved out of the way before the camera passes.
- Orange everywhere → only the current subject glows; turn earlier glows back to natural colour.
- Captions over the subject → frame the subject in the top 25–55 % of the frame.
- Mannequin joints popping → pose with keyframed rotations and easing, never switch poses in an `if`; check a 0.2 s strip of every action.
- Interiors too dark under software AO → raise the hemisphere fill and add a window light; check stills enlarged.

- Sprites, points and additive glows (smoke, rain, dust, bolt halos) print as opaque squares in GTAO's depth-normal pass → hide them while the AO pass renders (wrap `post.dof.ao.render`).
- Narration recorded after the picture: lay the visuals out on a guide timeline, then warp film time → guide time piecewise-linearly through each spoken line's start and end (`WARP` in the film's `story.js`), so every beat lands on its words without re-keying the camera.

## 10. Engine

In [`demo/`](demo/) (three.js): `world.js` (procedural textures, sky dome + PMREM environment, sun fitted per scene, wall panels with brick cut faces, gable roof, tiled floors, `glowTube`), `split.js` (the belah tembus: seam with spark tip, slabs, dust, cavity), `people.js` (mannequin rig, pose library, eased pose keys), `caption.js` (captions with orange key word, pill tags, flash), `main.js` (set, timeline, camera track, `render(t)`, events), `bedah_audio.py` (foley kit and light-beat score), `mix.py` (section levels, low-end control, limiter), `mux6.sh` (−14 LUFS master that works on ffmpeg 6). Techniques from `$LIB/styles/tilt-shift/` (sky gradient dome, PMREM environment) and `$LIB/core/three/post.js` (GTAO, depth of field, bloom). See [DEMO.md](DEMO.md).

## 11. Variation space

You decide the question, the house or place, the cast, the path the camera takes through the walls, the opening, the ending and the music within the palette. Far from our demo:

- Structures: **follow one thing on its whole journey** (from the meter to the bulb); **wrong way, right way** (the same house twice, once failing, once working); **a countdown** (what happens in the 3 seconds after X).
- Openings: **the problem already happening** at full volume; **an innocent everyday moment** that a split suddenly interrupts; **a question on top of an impossible-looking image**.
- Endings: **rise to the whole-house cutaway**; **back to the opening shot, now understood**; **the mannequin doing the right thing**.

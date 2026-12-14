# lemo-my-styles: working rules

This repo holds my own Lemo-Opuscar styles (see `README.md`). Films are made with the
**lemo-opuscar** skill (an organization plugin, not stored here). That skill and each
style's `STYLE.md` always win. The helper skills in `.claude/skills/` only feed it
better input; they never change a style, its look or its pipeline.

## Helper skills and where they plug in

| Step of a film | Helper | How |
|---|---|---|
| 1. Choosing / sharpening the topic, before the treatment | `last30days` | `/last30days <topic in English and Indonesian>`. Use it to find the questions and myths people actually post about the thing (Reddit, YouTube, TikTok, X, HN). Put the 3–5 strongest real questions/myths and their sources in the film's `TREATMENT.md` under "Audience questions". The hook and the "bener nggak…?" beat come from these. Free sources (Reddit, HN, Polymarket, GitHub) need no key; skip it if the topic is evergreen and I already gave the angle. |
| 2. After `NASKAH*.md/.txt` is drafted, before I record | `humanizer` | One pass over the spoken lines only, under the narration guard below. |
| 3. Code (build scripts, `mix.py`, `world.js` helpers) | `ponytail`, `ponytail-review` | **Only when I type `/ponytail` or `/ponytail-review`.** They are opt-in on purpose. |
| 4. Making a *new* style, a thumbnail/cover, or a web page about a film | `ui-ux-pro-max` | For font pairing, contrast checks and palette ideas. Never applied to an existing style: its suggestions are web-UI oriented and would break e.g. Bedah 3D's orange-only accent. |

## Narration guard (humanizer on a script)

- Keep every line ID (`L01`…), the line count, the order, the timing columns, the facts, the numbers and the casual "kamu" register. Only rewrite wording.
- Keep each line within ±10 % of its word count, so the timing (~2.4 words/s) and the 2–4-word captions still fit.
- Indonesian AI tells to remove, besides humanizer's English list: "Di era digital ini", "Bukan hanya … tapi juga …", stacked adjectives ("inovatif, dinamis, transformatif"), "Mari kita …", "Tahukah kamu bahwa", "sangat penting untuk", "Dengan demikian", "Pada akhirnya", "merupakan", formal "Anda" in a casual script, and closing lines that just restate the point.
- Show me the changed lines as a before/after table. I approve before anything is recorded.

## Ponytail guard

Ponytail's "smallest version" rule applies to code structure only. It never removes
anything a `STYLE.md` asks for (splits, foley, captions, light, camera moves, render
quality) and never shortens a film or its beats.

## Updating the helper skills

Sources and pinned commits are in `.claude/skills/VENDORED.md`.

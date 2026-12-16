# Placeholder narration: offline espeak-ng + MBROLA id1 (Indonesian). Replace with the owner's recording.
import json, subprocess, sys, wave, os
here = os.path.dirname(os.path.abspath(__file__))
lines = json.load(open(os.path.join(here, "lines.json")))
dur = {}
for L in lines:
    raw = os.path.join(here, L["id"] + "_raw.wav"); out = os.path.join(here, L["id"] + ".wav")
    subprocess.run(["espeak-ng", "-v", "mb-id1", "-s", "168", "-p", "62", "-w", raw, L["say"]], check=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", raw, "-af",
        "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
        "highpass=f=90,acompressor=threshold=-20dB:ratio=3,aecho=0.8:0.5:40:0.12,aresample=48000",
        "-ac", "1", out], check=True)
    os.remove(raw)
    with wave.open(out) as w: dur[L["id"]] = round(w.getnframes() / w.getframerate(), 3)
json.dump(dur, open(os.path.join(here, "dur.json"), "w"), indent=1)
print(dur)

# 30 fps loudness envelope per line, for the teacher's mouth
import array
env = {}
for L in lines:
    with wave.open(os.path.join(here, L["id"] + ".wav")) as w:
        sr = w.getframerate(); a = array.array("h", w.readframes(w.getnframes()))
    hop = sr // 30; vals = []
    for i in range(0, len(a), hop):
        ch = a[i:i + hop]; vals.append((sum(x * x for x in ch) / max(1, len(ch))) ** 0.5)
    m = max(vals) or 1
    env[L["id"]] = [round(min(1, v / m * 1.4), 3) for v in vals]
json.dump(env, open(os.path.join(here, "env.json"), "w"))

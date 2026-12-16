# Score + foley + narration -> out/mix.wav. Everything procedural (no third-party samples).
# Reads events.json (exported from the page by core/render/events.mjs).
import json, os, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
ev = json.load(open(os.path.join(HERE, "events.json")))
DUR = ev["dur"]
N = int((DUR + 0.5) * SR)
voice = np.zeros(N); fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
rng = np.random.default_rng(11)

def place(buf, x, t, g=1.0, pan=0.0):
    i = int(t * SR); x = x[: max(0, len(buf) - i)]
    if buf.ndim == 1: buf[i:i + len(x)] += x * g
    else:
        buf[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2)
        buf[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2)

def lp(x, a):  # one-pole low-pass, a in (0,1): higher = brighter
    y = np.empty_like(x); s = 0.0
    for i, v in enumerate(x): s += a * (v - s); y[i] = s
    return y

def readwav(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    return a

ts = lambda d: np.arange(int(d * SR)) / SR

# ---- foley ----
def pop():
    t = ts(0.16); f = 300 + 900 * t / 0.16
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * 0.8
def buzz():
    t = ts(0.32); return np.sign(np.sin(2 * np.pi * 140 * t)) * 0.25 * np.exp(-t * 6) * (1 + 0.3 * np.sin(2 * np.pi * 30 * t))
def swish(d):
    t = ts(d + 0.15); n = rng.standard_normal(len(t))
    env = np.sin(np.pi * np.clip(t / (d + 0.15), 0, 1)) ** 2
    return (n - lp(n, 0.08)) * env * 0.25
def whoosh():
    t = ts(0.5); n = rng.standard_normal(len(t)); env = np.exp(-((t - 0.22) / 0.12) ** 2)
    return lp(n, 0.12) * env * 0.9
def chalk(d):
    t = ts(d); n = rng.standard_normal(len(t)); hp = n - lp(n, 0.35)
    # strokes: bursts of 60-140 ms with tiny gaps, a squeaky tone now and then
    env = np.zeros(len(t)); i = 0
    while i < len(t):
        L = int(SR * rng.uniform(0.06, 0.14)); g = int(SR * rng.uniform(0.01, 0.04))
        e = np.sin(np.pi * np.linspace(0, 1, min(L, len(t) - i))) ** 0.6 * rng.uniform(0.6, 1)
        env[i:i + len(e)] = e; i += L + g
    return hp * env * 0.22
def tick(i):
    t = ts(0.07); f = 700 * 2 ** (i / 24)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 70) * 0.35
def ding():
    t = ts(1.6); return sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * k) for f, a, k in [(1046.5, .5, 2.6), (1568, .25, 3.5), (2093, .15, 5)]) * 0.7

# ---- score: plucked Karplus-Strong ukulele-ish, C G Am F, 104 bpm ----
def pluck(f, d=1.2, bright=0.5):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); out = np.zeros(int(d * SR))
    for i in range(len(out)):
        out[i] = buf[i % n]; buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.996
    return lp(out, bright) * np.exp(-np.arange(len(out)) / SR * 1.5)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)
BPM = 104; beat = 60 / BPM
chords = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
cache = {}
def note(m, d=1.0, br=0.5):
    k = (m, d, br)
    if k not in cache: cache[k] = pluck(midi(m), d, br)
    return cache[k]
bar = 0; t0 = 0.0
while t0 < DUR:
    ch = chords[bar % 4]
    for b in range(4):
        tb = t0 + b * beat
        if tb >= DUR: break
        place(mus, note(ch[0] - 24, 1.4, 0.3), tb, 0.55 if b in (0, 2) else 0.0, 0)          # bass on 1 and 3
        for k, m in enumerate(ch):                                                          # strum
            place(mus, note(m + 12, 0.9, 0.45), tb + 0.012 * k + (beat / 2 if b % 2 else 0), 0.22 if b % 2 == 0 else 0.15, -0.3 + 0.3 * k)
        if b == 3: place(mus, note(ch[2] + 24, 0.8, 0.5), tb + beat / 2, 0.12, 0.4)
    bar += 1; t0 += 4 * beat

# ---- events ----
for e in ev["ev"]:
    ty, t = e["type"], e["t"]
    if ty == "vo": place(voice, readwav(os.path.join(HERE, "voice", e["id"] + ".wav")), t)
    elif ty == "pop": place(fx, pop(), t, 0.5, 0.2)
    elif ty == "buzz": place(fx, buzz(), t, 0.45, 0.2)
    elif ty == "swish": place(fx, swish(e["d"]), t, 0.6, 0.3)
    elif ty == "whoosh": place(fx, whoosh(), t - 0.22, 0.6, 0)
    elif ty == "chalk": place(fx, chalk(e["d"]), t, 0.8, 0.25)
    elif ty == "tick": place(fx, tick(e["i"]), t, 0.5, 0.1)
    elif ty == "ding": place(fx, ding(), t, 0.5, 0.15)

# duck the music under the voice
venv = np.convolve(np.abs(voice), np.ones(4800) / 4800, mode="same")
duck = 1 - 0.55 * np.clip(venv / (venv.max() * 0.25 + 1e-9), 0, 1)
rms = lambda x: np.sqrt(np.mean(x[np.abs(x) > 1e-4] ** 2))
voice = voice / (rms(voice) + 1e-9) * 0.16
mus = mus / (rms(mus) + 1e-9) * 0.16 * 10 ** (-13 / 20)
mus *= duck[:, None]
fade = np.clip((DUR - np.arange(N) / SR) / 0.6, 0, 1); mus *= fade[:, None]
mix = mus + fx * 0.7 + voice[:, None]
mix = mix[: int(DUR * SR)]
mix /= max(1.0, np.abs(mix).max() / 0.95)
os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
with wave.open(os.path.join(HERE, "out", "mix.wav"), "w") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("mix ok", round(DUR, 2), "s")

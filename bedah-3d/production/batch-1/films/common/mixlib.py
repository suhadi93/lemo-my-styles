"""Bedah 3D batch — shared mixer: score sections + foley by event type + voice ducking -> OUT/mix.wav"""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(sys.argv[0])); sys.path.insert(0, HERE)
from bedah_audio import *
rng = np.random.default_rng(7)

def T(d): return np.arange(int(d * SR)) / SR
def _fit(x, n): return x[:n] if len(x) >= n else np.pad(x, (0, n - len(x)))
_noise, _brown = noise, brown
def noise(d): return _fit(_noise(d), int(d * SR))
def brown(d): return _fit(_brown(d), int(d * SR))
def fade(x, a=.05, b=.2):
    n = len(x); e = np.ones(n); ia, ib = int(a * SR), int(b * SR)
    if ia: e[:ia] = np.linspace(0, 1, ia)
    if ib: e[-ib:] *= np.linspace(1, 0, ib)
    return x * e
# —— foley kit ——
def spray(d): t = T(d); return fade(norm(bp(noise(d), 1200, 9000) * (.8 + .2 * np.sin(2 * np.pi * 9 * t)) + bp(noise(d), 200, 900) * .3), .15, .4)
def water_run(d): t = T(d); return fade(norm(bp(noise(d), 300, 3500) * (.7 + .3 * lp(noise(d), 8) * 4)), .2, .4)
def creak(d=1.5):
    t = T(d); f = 60 + 30 * np.sin(2 * np.pi * .7 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sign(np.sin(ph)) * (rng.random(len(t)) > .7) ; return fade(norm(bp(x, 200, 2500)), .1, .3)
def wind(d): t = T(d); n = lp(brown(d), 900) + bp(noise(d), 400, 1400) * .3 * (1 + np.sin(2 * np.pi * .13 * t)); return fade(norm(n), .4, .6)
def draft(d): t = T(d); return fade(norm(bp(noise(d), 2500, 8000) * (.5 + .5 * np.sin(2 * np.pi * .9 * t) ** 2)), .3, .5)
def freeze(d=2.5):
    out = np.zeros(int(d * SR))
    for k in range(60):
        s = int(rng.random() ** .7 * (d - .1) * SR); L = int(.03 * SR); x = T(.03); f = 2500 + rng.random() * 5000
        out[s:s + L] += (np.sin(2 * np.pi * f * x) * np.exp(-x / .006) + hp(noise(.03), 3000) * np.exp(-x / .003)) * rng.random()
    return norm(out + creak(d) * .3)
def flow(d): t = T(d); return fade(norm(bp(noise(d), 300, 2000) * (1 + .4 * np.sin(2 * np.pi * 5 * t))), .1, .3)
def pressure(d):
    t = T(d); f = 50 + 80 * (t / d) ** 2; ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) * .5 + bp(noise(d), 150, 900) * (t / d) * .6 + creak(d) * .4 * (t / d)
    return fade(norm(x) * (.3 + .7 * t / d), .3, .05)
def burst():
    d = 1.2; t = T(d); ping = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / .25) for f in (1870, 2790, 4120)) * .25
    return norm(crack(1)[:len(t)] if False else 0 * t + hp(noise(d), 800) * np.exp(-t / .02) * 1.5 + lp(noise(d), 600) * np.exp(-t / .08) + ping)
def melt(d=1.4): t = T(d); return fade(norm(bp(noise(d), 3000, 9000) * (rng.random(len(t)) > .995) * 6 + bp(noise(d), 800, 3000) * .1), .1, .3)
def drip():
    d = .25; t = T(d); f = 900 + 1400 * np.exp(-t / .02); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .04))
def door():
    d = .9; t = T(d); cr = bp(noise(d), 600, 3000) * (.5 + .5 * np.sin(2 * np.pi * 23 * t)) * np.exp(-t / .5)
    out = cr * .5; c = click(.6, .8); out[:len(c)] += c; return norm(out)
def foam(d): t = T(d); return fade(norm(bp(noise(d), 500, 2500) * (.6 + .4 * np.sin(2 * np.pi * 3 * t))), .1, .2)
def hit():
    d = 1.0; t = T(d); return norm(lp(noise(d), 300) * np.exp(-t / .15) + np.sin(2 * np.pi * 55 * t) * np.exp(-t / .3))
def bubble(d):
    out = np.zeros(int(d * SR))
    for k in range(int(d * 14)):
        s = int(rng.random() * (d - .1) * SR); x = T(.06); f = 300 + rng.random() * 700; f = f * (1 + x * 8)
        out[s:s + len(x)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / .015) * rng.random()
    return norm(out)
def burner(d): t = T(d); return fade(norm(lp(brown(d), 400) + bp(noise(d), 200, 1200) * .4), .3, .3)
def steam(d): t = T(d); return fade(norm(hp(noise(d), 2500) * (.6 + .4 * np.sin(2 * np.pi * 11 * t))), .02, .5)
def boom():
    d = 3.0; t = T(d); return norm(lp(brown(d), 200) * np.exp(-t / .6) * 2 + hp(noise(d), 600) * np.exp(-t / .05) + np.sin(2 * np.pi * 45 * t) * np.exp(-t / .4))
def hum(d, f=120): t = T(d); return fade(np.sin(2 * np.pi * f * t) * .6 + np.sin(2 * np.pi * 2 * f * t) * .25, .2, .3)
def alarm(d):
    t = T(d); beep = ((t % .5) < .25) * ((t % 2.0) < 1.5); return fade(np.sin(2 * np.pi * 3100 * t) * beep * .6, .01, .05)
def heartbeat(d):
    out = np.zeros(int(d * SR)); k = 0
    while k * .9 < d - .3:
        for o, v in ((0, 1), (.22, .7)):
            s = int((k * .9 + o) * SR); x = T(.15); b = np.sin(2 * np.pi * 50 * x) * np.exp(-x / .04) * v
            out[s:s + len(x)] += b[:max(0, len(out) - s)]
        k += 1
    return norm(out)
def gas(d): t = T(d); return fade(norm(bp(noise(d), 150, 700) * .7), .8, .8)

FOLEY = {
    'spray': lambda e: (spray(e.get('dur', 2)), .16), 'water': lambda e: (water_run(e.get('dur', 2)), .2), 'creak': lambda e: (creak(e.get('dur', 1.5)), .25),
    'wind': lambda e: (wind(e.get('dur', 5)), .1), 'draft': lambda e: (draft(e.get('dur', 3)), .08), 'freeze': lambda e: (freeze(e.get('dur', 2.5)), .22),
    'flow': lambda e: (flow(e.get('dur', 1.5)), .14), 'pressure': lambda e: (pressure(e.get('dur', 4)), .3), 'burst': lambda e: (burst(), .6),
    'melt': lambda e: (melt(e.get('dur', 1.4)), .15), 'door': lambda e: (door(), .35), 'foam': lambda e: (foam(e.get('dur', 1.5)), .15),
    'warm': lambda e: (draft(e.get('dur', 2)), .05), 'hit': lambda e: (hit(), .45), 'tap': lambda e: (switch_click(), .3),
    'seam': lambda e: (fizz(.55), .45), 'crack': lambda e: (crack(), .5), 'slide': lambda e: (scrape(.9), .32), 'whoosh': lambda e: (whoosh(e.get('dur', 1)), .2),
    'tick': lambda e: (tick(), .22), 'zap': lambda e: (zap(e.get('dur', 1.5)), .3), 'cut': lambda e: (whoosh(.35), .15),
    'bubble': lambda e: (bubble(e.get('dur', 2)), .12), 'burner': lambda e: (burner(e.get('dur', 3)), .12), 'steam': lambda e: (steam(e.get('dur', 2)), .2),
    'boom': lambda e: (boom(), .85), 'hum': lambda e: (hum(e.get('dur', 3), e.get('f', 120)), .03), 'alarm': lambda e: (alarm(e.get('dur', 3)), .07),
    'heart': lambda e: (heartbeat(e.get('dur', 4)), .3), 'gas': lambda e: (gas(e.get('dur', 4)), .1), 'flush': lambda e: (water_run(e.get('dur', 2.5)), .35),
    'lamp': lambda e: (lamp_on(), .3),
}

def run(sections, bpm=104, prog=('Dmaj7', 'Bm7', 'Gmaj7', 'A6'), seed=9, extra=None):
    """sections: [(t_start, {layer: gain}), ...] in film seconds; 'drips' events are handled here."""
    OUT = os.environ.get('OUT', os.path.join(HERE, 'out')); os.makedirs(OUT, exist_ok=True)
    E = json.load(open(os.path.join(OUT, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR); tt = np.arange(N) / SR
    secs = sorted(sections)
    def level(t):
        L = {}
        for a, l in secs:
            if t >= a: L = l
        k = 1 - max(0, (t - (DUR - 2.0)) / 2.0); return {x: v * k for x, v in L.items()}
    mus = score(DUR + 3, bpm, list(prog), level, seed=seed)[:N]
    # click-free section edges into silence
    gate = np.ones(N)
    for i, (a, l) in enumerate(secs):
        if not l:
            b = secs[i + 1][0] if i + 1 < len(secs) else DUR
            gate *= 1 - np.clip((tt - a) / .12, 0, 1) * np.clip((b - tt) / .05, 0, 1)
    mus *= gate[:, None]
    fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
    for e in EV:
        ty = e['type']; t = e['t']; g = e.get('gain', 1)
        if ty == 'drips':
            k = 0
            while k * .7 < e.get('dur', 2): add(fx, drip(), t + k * .7 + .33, .18 * g, pan=.1); k += 1
        elif ty == 'room': add(amb, room_tone(int(e.get('dur', 5) * SR)), t, .5 * g)
        elif ty == 'birds': add(amb, birds(int(e.get('dur', 5) * SR)), t, .03 * g, pan=.4)
        elif ty in FOLEY:
            x, v = FOLEY[ty](e); add(fx if ty not in ('wind',) else amb, x, t, v * g, pan=e.get('pan', 0))
        elif extra and ty in extra:
            x, v = extra[ty](e); add(fx, x, t, v * g)
    vo = np.zeros(N); vpath = os.path.join(HERE, 'voice.wav')
    if os.path.exists(vpath):
        v, sr = sf.read(vpath); v = v.mean(axis=1) if v.ndim > 1 else v
        if sr != SR:
            import soxr; v = soxr.resample(v, sr, SR)
        v = compress(norm(v, .9), .2, 3.0); vo[:min(N, len(v))] = v[:N]
        envv = np.convolve(np.abs(vo), np.ones(4800) / 4800, mode='same'); duck = 1 - .68 * np.clip(envv / .05, 0, 1)
        mus *= duck[:, None]; fx *= (1 - .35 * np.clip(envv / .05, 0, 1))[:, None]
    mix = mus * .85 + fx + amb + vo[:, None] * .9
    from scipy.signal import butter as _bt, sosfiltfilt as _ff
    _sl = _bt(4, 130, 'low', fs=SR, output='sos')
    for c in range(2): lo = _ff(_sl, mix[:, c]); mix[:, c] = mix[:, c] - lo * .45
    mix = master(mix)
    sf.write(os.path.join(OUT, 'mix.wav'), mix.astype(np.float32), SR)
    print('mix.wav', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), 'voice' if vo.any() else 'no voice')

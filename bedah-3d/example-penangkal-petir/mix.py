"""Penangkal petir — mix: score (cue map in TREATMENT.md §6) + foley + ambience from events.json; optional narration (voice.wav) ducks the music → out/mix.wav"""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from bedah_audio import *
OUT = os.environ.get('OUT', os.path.join(HERE, 'out')); os.makedirs(OUT, exist_ok=True)
E = json.load(open(os.path.join(OUT, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR)
tt = np.arange(N) / SR
rng = np.random.default_rng(5)

# —— score layers by section (cue map) ——
def level(t):
    if t < 4.2: return {}
    if t < 13.2: return {'pluck': 1}
    if t < 22.0: return {'pluck': 1, 'hat': 1, 'kick': 1}
    if t < 29.0: return {'bass': 1}
    if t < 35.0: return {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1, 'pad': 1, 'snap': .8}
    if t < 37.0: return {}
    if t < 49.0: return {'bass': .9, 'kick': .6}
    if t < 50.0: return {}
    if t < 53.5: return {'pluck': .9}
    k = 1 - max(0, (t - (DUR - 2.0)) / 2.0)
    return {'pluck': k, 'hat': k, 'kick': k, 'bass': k, 'pad': k, 'snap': .8 * k}
mus = score(DUR + 3, 104, ['Dmaj7', 'Bm7', 'Gmaj7', 'A6'], level, seed=9)[:N]
# hard section edges: quick fades so a cut to silence never clicks
gate = np.ones(N)
for a, b in [(0, 4.2), (35.0, 37.0), (49.0, 50.0)]:
    gate *= 1 - np.clip((tt - a) / .12, 0, 1) * np.clip((b - tt) / .05, 0, 1)
mus *= gate[:, None]
# tension drone for the neighbour's house
drone = (np.sin(2 * np.pi * 73.4 * tt) + .5 * np.sin(2 * np.pi * 110 * tt + 1) + .3 * np.sin(2 * np.pi * 146.8 * tt)) * np.clip((tt - 37) / 1.5, 0, 1) * np.clip((49 - tt) / .4, 0, 1)
mus[:, 0] += drone * .03; mus[:, 1] += drone * .03

# —— foley ——
def thunder(big=1.0):
    d = 4.5; t_ = np.arange(int(d * SR)) / SR
    crack_ = hp(noise(d), 1500) * np.exp(-t_ / .05) * 1.2
    roll = lp(brown(d), 260) * (np.minimum(1, t_ / .08)) * np.exp(-t_ / 1.4) * (1 + .4 * np.sin(2 * np.pi * 2.3 * t_))
    return norm(crack_ + roll * 1.4) * big
def shatter():
    d = 1.4; out = np.zeros(int(d * SR))
    for k in range(26):
        s = int((k / 26) ** 1.6 * 1.0 * SR); f = 1600 + rng.random() * 3000; L = int(.05 * SR); x = np.arange(L) / SR
        c = (np.sin(2 * np.pi * f * x) * .5 + hp(noise(.05), 2000)) * np.exp(-x / .012); out[s:s + L] += c[:len(out) - s] * (.4 + .6 * rng.random())
    return norm(out)
def tv_pop():
    d = .6; x = np.arange(int(d * SR)) / SR
    return norm(hp(noise(d), 300) * np.exp(-x / .04) + np.sin(2 * np.pi * 15600 * x) * .2 * (x < .3) + np.sin(2 * np.pi * 60 * x) * np.exp(-x / .1) * .6)
def smoke_hiss(d):
    x = np.arange(int(d * SR)) / SR; return norm(bp(noise(d), 800, 6000) * np.minimum(1, x / .5) * np.minimum(1, (d - x) / 1.5)) * .7
def tv_murmur(d):
    x = np.arange(int(d * SR)) / SR; sy = bp(noise(d), 300, 2500) * (.5 + .5 * np.sin(2 * np.pi * 3.7 * x) * np.sin(2 * np.pi * 1.3 * x)); return norm(sy) * np.minimum(1, x / .5) * np.minimum(1, (d - x) / .5)

fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
for e in EV:
    t, gn = e['t'], e.get('gain', 1)
    ty = e['type']
    if ty == 'thunder': add(fx, thunder(), t, .9 * gn)
    elif ty == 'seam': add(fx, fizz(.55), t, .5 * gn)
    elif ty == 'crack': add(fx, crack(), t, .55 * gn); add(fx, dust(1.2), t, .12 * gn)
    elif ty == 'crackSoil': add(fx, crack(1), t, .6 * gn); add(fx, lp(brown(1.4), 500) * np.exp(-np.arange(int(1.4 * SR)) / SR / .4), t, .4)
    elif ty == 'slide': add(fx, scrape(.9), t, .35 * gn)
    elif ty == 'whoosh': add(fx, whoosh(e.get('dur', 1)), t, .22 * gn)
    elif ty == 'tick': add(fx, tick(), t, .25 * gn, pan=.3)
    elif ty == 'zap': add(fx, zap(e.get('dur', 1.5)), t, .3 * gn)
    elif ty == 'rumble': add(fx, rumble(e.get('dur', 3)), t, .5 * gn)
    elif ty == 'shatter': add(fx, shatter(), t, .5 * gn)
    elif ty == 'pop': add(fx, tv_pop(), t, .7 * gn); add(fx, fizz(.9), t + .05, .35)
    elif ty == 'smoke': add(fx, smoke_hiss(e.get('dur', 5)), t, .15 * gn)
    elif ty == 'tv': add(fx, tv_murmur(4.2), t, .06 * gn, pan=-.3)
# rain: held as a high hiss while time is frozen, real rain otherwise; muffled underground
rainN = bp(rng.standard_normal(N), 1500, 9000) * .6 + bp(rng.standard_normal(N), 300, 1500) * .3
frozen = (tt > .22) & (tt < 14.5)
under = np.clip((tt - 22.2) / .8, 0, 1) * np.clip((30.2 - tt) / .8, 0, 1)
rlev = np.where(frozen, .25, 1.0) * (1 - .8 * under)
rlev = np.convolve(rlev, np.ones(2400) / 2400, mode='same')
amb[:, 0] += rainN * rlev * .05; amb[:, 1] += np.roll(rainN, 999) * rlev * .05
hum = np.sin(2 * np.pi * 240 * tt) * .4 + np.sin(2 * np.pi * 360 * tt) * .2   # frozen bolt hum
amb += (hum * frozen * .02)[:, None]

# —— narration (when the user's recording is there): duck music ~10 dB under it ——
vo = np.zeros(N); vpath = os.path.join(HERE, 'voice.wav')
if os.path.exists(vpath):
    v, sr = sf.read(vpath); v = v.mean(axis=1) if v.ndim > 1 else v
    if sr != SR:
        import soxr; v = soxr.resample(v, sr, SR)
    v = compress(norm(v, .9), .2, 3.0); vo[:min(N, len(v))] = v[:N]
    envv = np.convolve(np.abs(vo), np.ones(4800) / 4800, mode='same'); duck = 1 - .68 * np.clip(envv / .05, 0, 1)
    mus *= duck[:, None]
mix = mus * .85 + fx + amb + vo[:, None] * .9
# tame the low end (thunder, kick, rumble): 20–120 Hz about 3 dB under the rest
from scipy.signal import butter as _bt, sosfiltfilt as _ff
_sl = _bt(4, 130, 'low', fs=SR, output='sos')
for c in range(2):
    lo = _ff(_sl, mix[:, c]); mix[:, c] = mix[:, c] - lo * .45
mix = master(mix)
sf.write(os.path.join(OUT, 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', round(float(np.abs(mix).max()), 3), 'voice' if vo.any() else 'no voice')

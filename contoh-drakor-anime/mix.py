"""Hujan di Lantai 27 · Eps 1: original city-pop score + foley, synthesised with numpy. Writes out/mix.wav (48 kHz stereo, 10.0 s).

96 BPM, one bar per shot (2.5 s). Bar 1: FM electric piano, filtered like a radio, opening up at the cut.
Bar 2: + slap bass, drum machine. Bar 3: + string pad, sax phrase. Bar 4: rain only, then a brass hit and
gated snare on the impact frame, a held Fmaj9, warbling as the tape runs out, cut by the tape click.
"""
import os, sys, json, numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, lp, hp, bp, noise, brown, norm, add, whoosh, thump, ding, click, limit  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
EV = {e['type']: e['t'] for e in json.load(open(os.path.join(HERE, 'events.json')))['ev']}
DUR, BPM = 10.0, 96
BEAT = 60 / BPM; BAR = 4 * BEAT
IMP, TRACK, CLICK = EV['impact'], EV['tapenoise'], EV['tapeclick']
N = int(DUR * SR)
rng = np.random.default_rng(27)
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
def env_adsr(d, a=.005, dec=.2, s=.5, r=.15):
    n = int(round(d * SR)); tt = np.arange(n) / SR
    e = np.where(tt < a, tt / a, s + (1 - s) * np.exp(-(tt - a) / max(dec, 1e-3)))
    rel = min(int(r * SR), n); e[n - rel:] *= np.linspace(1, 0, rel)
    return e

# —— instruments ——
def ep(m, d, v=.5):   # FM electric piano: bell transient + warm body
    f = mtof(m); tt = t_(d + .4); idx = 2.2 * np.exp(-tt / .25) + .3
    x = np.sin(2 * np.pi * f * tt + idx * np.sin(2 * np.pi * f * tt)) + .25 * np.sin(2 * np.pi * f * 14 * tt) * np.exp(-tt / .03)
    return x * env_adsr(d + .4, .003, .9, .35, .3) * v
def bass(m, d, v=.8, pop=False):   # slap bass
    f = mtof(m); tt = t_(d); ph = 2 * np.pi * f * tt
    x = np.sin(ph) + .45 * np.sin(2 * ph) + .2 * np.sin(3 * ph) + (.5 * np.sin(5 * ph) * np.exp(-tt / .02) if pop else 0)
    return lp(x, 1800) * env_adsr(d, .002, .12, .45, .05) * v
def pad(ms, d, v=.18):
    tt = t_(d); x = sum(np.sin(2 * np.pi * mtof(m) * (1 + k * .003) * tt + k) for m in ms for k in (-1, 1))
    return lp(x, 2400) * np.minimum(1, tt / .6) * np.minimum(1, (d - tt) / .4) * v
def sax(m, d, v=.32):
    f = mtof(m); tt = t_(d); vib = 1 + .006 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .25)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    x = np.tanh(2.2 * (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)))
    x = lp(x, 2600) + bp(noise(d), 1500, 4000) * .04
    return x * env_adsr(d, .04, .3, .75, .08) * v
def brass(ms, d, v=.5):
    tt = t_(d); x = 0
    for m in ms:
        for k in (-1, 0, 1):
            ph = 2 * np.pi * mtof(m) * (1 + k * .004) * tt; x = x + (2 * ((ph / (2 * np.pi)) % 1) - 1)
    cut = 900 + 3500 * np.exp(-tt / .18)
    y = np.zeros_like(x); a = 0.0                       # one-pole low-pass with a moving cutoff
    for i in range(0, len(x), 64):
        al = 1 - np.exp(-2 * np.pi * cut[i] / SR); seg = x[i:i + 64]
        out = np.empty_like(seg)
        for j, s in enumerate(seg): a += al * (s - a); out[j] = a
        y[i:i + 64] = out
    return y * env_adsr(d, .01, .35, .55, .3) * v / len(ms)
def kick(v=1):
    tt = t_(.35); f = 50 + 90 * np.exp(-tt / .04); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / .12) * v
def snare(v=.6, gate=.22):   # gated-reverb snare
    tt = t_(gate + .02); body = np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / .05)
    x = body * .6 + bp(noise(gate + .02), 1200, 7000) * (np.exp(-tt / .03) + .45 * (tt < gate))
    return x * v
def hat(v=.15): tt = t_(.05); return hp(noise(.05), 7000) * np.exp(-tt / .012) * v

M = np.zeros((N, 2))
def put(x, at, gain=1.0, pan=0.0): add(M, x, at, gain, pan)
CH = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60, 64], [55, 59, 62, 65]]   # Fmaj7, Em7, Dm9, G7
BASS = [41, 40, 38, 43]
for b in range(3):
    t0 = b * BAR
    for half in range(2):
        ch = CH[b] if not (b == 2 and half) else CH[3]
        for m in ch: put(ep(m + 12, BEAT * 1.8, .16), t0 + half * 2 * BEAT + (.0 if half == 0 else BEAT * .5), pan=-.2)
    if b >= 1:   # groove
        for k in range(8):
            tt = t0 + k * BEAT / 2
            if k in (0, 3, 5): put(bass(BASS[b] if not (b == 2 and k >= 4) else 43, BEAT * .45, .55, pop=k == 3), tt)
            if k in (2, 6): put(bass(BASS[b] + 12, BEAT * .2, .3, pop=True), tt)
            put(hat(.09 if k % 2 else .13), tt, pan=.3)
        for k in (0, 2.5): put(kick(.8), t0 + k * BEAT)
        for k in (1, 3): put(snare(.35), t0 + k * BEAT, pan=.05)
pad_ = pad([50, 57, 60, 64, 65], BAR); put(pad_, 2 * BAR, pan=0)
for (m, beat, d) in [(69, 0, .5), (72, .5, .5), (76, 1, 1.0), (74, 2, .5), (72, 2.5, .5), (74, 3, .9)]:   # sax phrase, bar 3
    put(sax(m, d * BEAT), 2 * BAR + beat * BEAT, pan=.15)
# bar 1 sounds like it comes from a small radio in the lobby, then opens up at the cut
first = int(BAR * SR); M[:first] = np.stack([bp(M[:first, i], 300, 2400) for i in range(2)], 1) * 1.6
# bar 4: true silence (music) until the impact; then brass + gated snare + held Fmaj9
put(brass([53, 57, 60, 64, 67], 1.1, .9), IMP); put(snare(.7, .3), IMP); put(kick(1), IMP)
put(pad([41, 53, 57, 60, 64, 67], CLICK - IMP + .05, .22), IMP)
for m in [65, 69, 72, 76, 79]: put(ep(m, 1.4, .11), IMP + .02 + (m - 65) * .008)
music = M.copy()
# tape running out: wow (pitch warble) on the music from TRACK, then the click cuts everything
a, b = int(TRACK * SR), int(CLICK * SR)
idx = np.arange(a, b).astype(float); idx += 220 * np.sin(np.linspace(0, 3 * np.pi, b - a)) * np.linspace(0, 1, b - a)
for ch in range(2): music[a:b, ch] = np.interp(idx, np.arange(N), M[:, ch])
music[b:] = 0

# —— foley ——
F = np.zeros((N, 2))
def fput(x, at, gain=1.0, pan=0.0): add(F, x, at, gain, pan)
rainL, rainR = hp(noise(DUR), 900) * .5 + lp(brown(DUR), 400) * .3, hp(noise(DUR), 900) * .5 + lp(brown(DUR), 400) * .3
tt = t_(DUR)
lvl = np.select([tt < BAR, tt < 2 * BAR, tt < 3 * BAR, tt < IMP, tt < EV['impact'] + .4], [.55, .22, .65, .35, .35 * np.exp(-(tt - IMP) / .1)], 0)
F[:, 0] += lp(rainL, 9000) * lvl; F[:, 1] += rainR * lvl
F[int(BAR * SR):int(2 * BAR * SR)] = np.stack([lp(F[int(BAR * SR):int(2 * BAR * SR), i], 1400) for i in range(2)], 1) * 1.3   # behind the glass
th = lp(brown(2.4), 160) * np.exp(-t_(2.4) / .7) * 1.6 + hp(noise(2.4), 2000) * np.exp(-t_(2.4) / .05) * .7
fput(th, EV['thunder'], .9)
sq = np.sin(2 * np.pi * np.cumsum(1300 + 500 * np.sin(np.linspace(0, 3, int(.22 * SR)))) / SR) * np.hanning(int(.22 * SR)) * .25
fput(sq, EV['squeak'] + .05, .7, -.3)
dtire = 1.1; tire = bp(noise(dtire), 500, 3000) * np.sin(np.linspace(0, np.pi, int(dtire * SR))) ** 2
for i, pan in enumerate(np.linspace(.8, -.6, 8)): fput(tire[i * len(tire) // 8:(i + 1) * len(tire) // 8], EV['tires'] + i * dtire / 8, .55, pan)
fput(whoosh(.5, .7), EV['door'] - .05, .5)
fput(thump(.6, 90), EV['door'] + .12, .5)
for k, tt0 in enumerate([EV['lighton'], EV['lighton'] + .13]):
    buzz = np.sign(np.sin(2 * np.pi * 100 * t_(.07))) * .08; fput(buzz, tt0, .6); fput(ding(.25), tt0, .25)
fput(lp(brown(1.0), 120) * np.exp(-t_(1.0) / .3), IMP, .9)   # impact sub
hiss = bp(noise(CLICK - TRACK), 2000, 8000) * .25 + bp(noise(CLICK - TRACK), 200, 600) * .15
fput(hiss, TRACK, .8); fput(click(.6), CLICK, 1.2); fput(thump(.5, 60), CLICK + .01, .6)
F[int((CLICK + .12) * SR):] *= 0

mix = music * .55 + F * .7
for ch in range(2): mix[:, ch] = limit(mix[:, ch], .92)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
print('mix.wav', mix.shape[0] / SR, 's, peak', float(np.abs(mix).max()))

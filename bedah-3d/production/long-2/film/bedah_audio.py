"""Bedah 3D — shared sound kit: light beat score (kalimba + nylon pluck + pizz bass + soft kick/shaker) and foley for splits, flows and switches.
Uses the library's sfx.py and pluck.py (LIB env var or ~/lemo-opuscar)."""
import os, sys, numpy as np
LIB = os.environ.get('LIB', os.path.expanduser('~/lemo-opuscar'))
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import *          # SR, noise, bp, lp, hp, env_exp, t_, norm, whoosh, click, thump, ding, add, compress, limit, brown
import pluck as P

rng = np.random.default_rng(31)

# —— foley ——
def fizz(d=.5, v=1.0):
    """electric seam: crackling hp noise + 100 Hz buzz, AM by random sparks"""
    tt = t_(d); n = hp(noise(d), 2500); am = (rng.random(len(tt)) > .985).astype(float); am = lp(am, 300) * 25
    buzz = np.sign(np.sin(2 * np.pi * 100 * tt)) * .15 + np.sin(2 * np.pi * 200 * tt) * .1
    e = np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .08)
    return norm(n * (.25 + am) + bp(buzz, 150, 3000)) * e * v

def crack(v=1.0):
    d = .45; tt = t_(d)
    x = hp(noise(d), 900) * env_exp(d, .012) + lp(noise(d), 500) * env_exp(d, .05) * .7 + np.sin(2 * np.pi * 70 * tt) * env_exp(d, .09) * .8
    return norm(x) * v

def scrape(d=.7, v=1.0):
    tt = t_(d); n = bp(noise(d), 300, 2500) * (1 + .5 * np.sin(2 * np.pi * 31 * tt)); e = np.sin(np.pi * np.clip(tt / d, 0, 1)) ** .7
    tail = thump(.8, 85); out = n * e * .6; out[-len(tail):] += tail[:len(out)] * .5 if len(tail) < len(out) else 0
    return norm(out) * v

def dust(d=1.2, v=1.0):
    tt = t_(d); return norm(hp(noise(d), 4000) * env_exp(d, .35)) * v

def switch_click(v=1.0):
    return norm(click(.55, 1) + np.pad(click(.8, .5), (int(.012 * SR), 0))[:len(click(.55, 1))]) * v

def zap(d=1.5, v=1.0):
    """current running: rising hum + crackle"""
    tt = t_(d); f = 90 + 160 * (tt / d) ** 1.5; ph = 2 * np.pi * np.cumsum(f) / SR
    saw = 2 * ((ph / (2 * np.pi)) % 1) - 1; x = bp(saw, 120, 4000) * .6 + hp(noise(d), 3000) * (rng.random(len(tt)) > .99) * 2
    e = np.minimum(1, tt / .04) * np.minimum(1, (d - tt) / .25)
    return norm(x) * e * v

def lamp_on(v=1.0):
    d = 2.0; tt = t_(d)
    tick = click(1.6, .6); hum = np.sin(2 * np.pi * 100 * tt) * .08 * np.minimum(1, tt / .1) * env_exp(d, 1.2)
    dg = ding(.25); out = hum.copy(); out[:len(dg)] += dg[:len(out)] * .5; out[:len(tick)] += tick
    return norm(out) * v

def tick(v=1.0):
    d = .12; tt = t_(d); return norm(np.sin(2 * np.pi * 1800 * tt) * env_exp(d, .015) + hp(noise(d), 5000) * env_exp(d, .002) * .3) * v

def room_tone(N):
    return norm(lp(np.cumsum(rng.standard_normal(N)) * .01, 300)) * .5 + bp(rng.standard_normal(N), 200, 1500) * .02

def birds(N, density=.25):
    out = np.zeros(N)
    t = 0.0
    while t < N / SR - .5:
        t += rng.exponential(1 / density)
        n = rng.integers(2, 6); f0 = 2800 + rng.random() * 1800
        for k in range(n):
            d = .05 + rng.random() * .07; tt = t_(d); f = f0 * (1 + .25 * np.sin(np.pi * tt / d)) * (1 + .1 * rng.random())
            x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d) ** 2
            s = int((t + k * .09) * SR); e = min(N, s + len(x))
            if s < N: out[s:e] += x[:e - s] * (.4 + .6 * rng.random())
    return out

# —— score ——
def kick(v=1.0):
    d = .4; tt = t_(d); f = 55 + 90 * np.exp(-tt * 35)
    return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .12) + lp(noise(d), 2000) * env_exp(d, .004) * .2) * v

def shaker(v=1.0):
    d = .09; tt = t_(d); return norm(bp(noise(d), 5000, 11000) * np.sin(np.pi * tt / d) ** 3) * v

def snap(v=1.0):
    d = .18; tt = t_(d); return norm(bp(noise(d), 1500, 6000) * env_exp(d, .03) + np.sin(2 * np.pi * 330 * tt) * env_exp(d, .02) * .3) * v

CH = {  # chords as MIDI lists (D major-ish, light and curious)
    'Dmaj7': [50, 57, 61, 64, 66], 'Bm7': [47, 54, 57, 62, 66], 'Gmaj7': [43, 50, 54, 59, 62], 'A6': [45, 52, 57, 61, 66],
    'Em7': [52, 59, 62, 66, 67], 'F#m7': [54, 57, 61, 64, 69], 'Fmaj7': [53, 60, 64, 65, 69], 'Dm7': [50, 57, 60, 65, 69], 'Bbmaj7': [46, 53, 57, 62, 65], 'C6': [48, 55, 60, 64, 69], 'Am9': [45, 52, 59, 60, 64], 'Cmaj7': [48, 55, 59, 64, 67], 'G6': [43, 50, 55, 59, 64],
}

def score(dur, bpm, prog, level, kit=None, seed=3):
    """prog: list of chord names, one per bar (cycled). level(t) → dict of layer gains in 0..1: 'pad','pluck','bass','kick','hat','snap'.
    kit: optional override functions. Returns stereo buffer."""
    N = int(dur * SR); buf = np.zeros((N, 2)); R = np.random.default_rng(seed)
    beat = 60 / bpm; bar = 4 * beat; nb = int(dur / bar) + 2
    for b in range(nb):
        t0 = b * bar; ch = CH[prog[b % len(prog)]]
        # kalimba arpeggio in 8ths
        pat = [0, 2, 3, 4, 2, 3, 1, 3]
        for i, k in enumerate(pat):
            t = t0 + i * beat / 2
            if t >= dur: break
            L = level(t)
            if L.get('pluck', 0) > .01:
                m = ch[k] + 12 + (12 if k >= 3 and i % 4 == 3 else 0)
                x = P.pluck('kalimba', m, .9, vel=.55 + .2 * R.random()); add(buf, x, t + R.random() * .006, .16 * L['pluck'], pan=(-.4 if i % 2 else .4))
            if L.get('hat', 0) > .01: add(buf, shaker(.6 + .4 * (i % 2)), t, .05 * L['hat'], pan=.3)
        for i in range(4):
            t = t0 + i * beat
            if t >= dur: break
            L = level(t)
            if L.get('kick', 0) > .01 and i in (0, 2): add(buf, kick(), t, .32 * L['kick'])
            if L.get('snap', 0) > .01 and i in (1, 3): add(buf, snap(), t, .12 * L['snap'], pan=-.1)
            if L.get('bass', 0) > .01 and i in (0, 2, 3):
                m = ch[0] - 12 + (7 if i == 3 else 0); x = P.pluck('upright_bass_pizz', m + 12, beat * 1.2, vel=.8); add(buf, x, t, .35 * L['bass'])
        L = level(t0)
        if L.get('pad', 0) > .01:   # soft nylon strum on bar start
            x = P.strum('nylon_guitar', ch[1:], bar * .95, vel=.5, spread=.03); add(buf, x, t0, .12 * L['pad'], pan=-.2)
    return buf

def master(buf, ceil=.89):
    for c in range(buf.shape[1]): buf[:, c] = limit(buf[:, c], ceil)
    return buf

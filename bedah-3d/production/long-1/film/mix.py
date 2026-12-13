import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run, T as TT, norm, SR, noise, brown, fade, bp, lp, hp
E = next(e for e in json.load(open(os.path.join(os.environ.get('OUT', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')), 'events.json')))['ev'] if e['type'] == 'beats'); T = E['T']; CH = E['CH']
def tone(f, d, k): t = TT(d); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t / k))
def pop(): d = .25; t = TT(d); f = 600 + 900 * np.exp(-t / .03); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .06))
def ding(): return norm(tone(1318, 1.6, .5) + .6 * tone(1760, 1.6, .35))
def twang(): t = TT(1.2); f = 180 + 900 * np.exp(-t / .08); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .3) + bp(noise(1.2), 2000, 7000) * np.exp(-t / .05) * .5)
def rewind(): d = 1.4; t = TT(d); f = 2400 * np.exp(-t / .5) + 200; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * .3 + bp(noise(d), 800, 4000) * .5), .05, .3)
def crowd(d): t = TT(d); return fade(norm(bp(brown(d), 200, 1500) * (1 + .3 * np.sin(2 * np.pi * .7 * t))), .8, 1.0)
def chop(): t = TT(.3); return norm(bp(noise(.3), 1500, 8000) * np.exp(-t / .03))
def gasp(): d = 1.4; t = TT(d); return fade(norm(bp(noise(d), 600, 3500) * np.exp(-((t - .35) / .25) ** 2)), .02, .3)
def clack(): t = TT(.4); return norm(bp(noise(.4), 900, 5000) * np.exp(-t / .02) + np.sin(2 * np.pi * 220 * t) * np.exp(-t / .06) * .6)
def rise(d): t = TT(d); f = 90 + 60 * t / d; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * .6 + lp(brown(d), 300) * .4), 1.0, 1.0)
def screech(d): t = TT(d); return fade(norm(bp(noise(d), 2500, 6000) * (.7 + .3 * np.sin(2 * np.pi * 23 * t)) + np.sin(2 * np.pi * 2900 * t) * .3), .03, .2)
def powerdown(): d = 1.5; t = TT(d); f = 120 * np.exp(-t / .6) + 20; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR)), .01, .3)
def plane(d): t = TT(d); return fade(norm(np.sin(2 * np.pi * 95 * t) * .5 + np.sin(2 * np.pi * 97.5 * t) * .5 + lp(brown(d), 500) * .6) * np.clip(t / d * 1.4, 0, 1) ** 1.5, .5, .05)
def bell(d): t = TT(d); return fade(norm(np.sin(2 * np.pi * 950 * t) * (np.sin(2 * np.pi * 18 * t) > 0)), .01, .1)
X = {'pop': lambda e: (pop(), .3), 'ding': lambda e: (ding(), .25), 'twang': lambda e: (twang(), .5), 'rewind': lambda e: (rewind(), .4), 'crowd': lambda e: (crowd(e['dur']), .25),
     'chop': lambda e: (chop(), .5), 'gasp': lambda e: (gasp(), .45), 'clack': lambda e: (clack(), .5), 'rise': lambda e: (rise(e['dur']), .35), 'screech': lambda e: (screech(e['dur']), .3),
     'powerdown': lambda e: (powerdown(), .5), 'plane': lambda e: (plane(e['dur']), .55), 'bell': lambda e: (bell(e['dur']), .2)}
c = lambda k: CH[k][0]
run([(0, {'pad': .5, 'pluck': .4}), (T['movies'], {'bass': .7, 'pad': .5}), (T['thing'], {'pad': .6, 'pluck': .6}), (T['open'], {'pluck': 1, 'hat': .7, 'kick': .6, 'bass': .8, 'pad': .5}),
     (c(1), {'pluck': .7, 'pad': .6, 'bass': .5}), (T['goesUp'], {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7}), (T['rails'], {'pad': .6, 'pluck': .6}),
     (c(2), {'pluck': .7, 'pad': .5, 'hat': .4}), (T['every'], {'bass': .8, 'pad': .5}), (T['anyway'], {'bass': .9, 'kick': .4}), (c(3) - .6, {'pad': .5}),
     (T['invented'], {'pluck': .8, 'pad': .6, 'bass': .5}), (T['after'], {'pluck': 1, 'hat': .8, 'kick': .7, 'bass': .8, 'pad': .6}), (T['modern'], {'pluck': .7, 'pad': .6}),
     (c(4), {'pluck': .7, 'pad': .6, 'bass': .5}), (T['tooFast'], {'bass': 1, 'kick': .7, 'hat': .6, 'pad': .5}), (T['stops'], {'pad': .6}), (T['noMatter'], {'pluck': .9, 'pad': .6, 'bass': .6}),
     (c(5), {'pluck': .7, 'pad': .6, 'bass': .5}), (T['power'], {'pad': .4}), (T['bottom'], {'pluck': .7, 'pad': .6, 'bass': .5}), (T['lCables'], {'pluck': 1, 'hat': .8, 'kick': .7, 'bass': .9, 'pad': .6}), (T['accidents'], {'pad': .6, 'pluck': .5}),
     (c(6) - .6, {'pad': .6, 'bass': .5}), (T['snapped'], {'bass': .9, 'kick': .5}), (T['survived'], {'pad': .7}), (T['how'], {'pluck': .7, 'pad': .6, 'bass': .5}), (T['months'], {'pluck': .9, 'pad': .7, 'bass': .6}),
     (c(7), {'pad': .6, 'pluck': .5}), (T['truth'], {'pluck': .9, 'pad': .7, 'bass': .7, 'hat': .5}), (T['want'], {'pluck': 1, 'hat': .7, 'kick': .6, 'bass': .8, 'pad': .6})],
    bpm=92, prog=('Fmaj7', 'Dm7', 'Bbmaj7', 'C6'), seed=61, extra=X)

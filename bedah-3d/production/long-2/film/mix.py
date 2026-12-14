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
def whoosh(): d = .6; t = TT(d); return fade(norm(bp(noise(d), 300, 3000) * np.exp(-((t - .25) / .12) ** 2)), .01, .1)
def thud(): t = TT(.5); return norm(lp(noise(.5), 300) * np.exp(-t / .05) + np.sin(2 * np.pi * 70 * t) * np.exp(-t / .12))
def splash(): d = 3; t = TT(d); return fade(norm(bp(noise(d), 300, 6000) * np.exp(-t / .7) + lp(brown(d), 200) * np.exp(-t / .5)), .01, .5)
def scrape(d): t = TT(d); return fade(norm(bp(noise(d), 1500, 7000) * (.6 + .4 * np.sin(2 * np.pi * 13 * t)) * np.exp(-t / (d * .6))), .02, .5)
def burst(): t = TT(.6); return norm(noise(.6) * np.exp(-t / .04) + lp(brown(.6), 200) * np.exp(-t / .2))
def rumble(d): t = TT(d); return fade(norm(lp(brown(d), 120) * (1 + .4 * np.sin(2 * np.pi * .5 * t))), 1.0, 1.5)
def spool(): d = 2.4; t = TT(d); f = 60 + 500 * (t / d) ** 1.3; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * .5 + bp(noise(d), 800, 5000) * (t / d) * .5), .2, .4)
def dive(d): t = TT(d); f = 300 + 500 * t / d; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * .4 + bp(noise(d), 500, 3000) * (t / d)), .3, .3)
def alarm(d): t = TT(d); return fade(norm(np.sin(2 * np.pi * 880 * t) * (np.sin(2 * np.pi * 3 * t) > 0) * .6 + np.sin(2 * np.pi * 660 * t) * (np.sin(2 * np.pi * 3 * t) <= 0) * .6), .02, .1)
X = {'whoosh': lambda e: (whoosh(), .12), 'thud': lambda e: (thud(), .6), 'splash': lambda e: (splash(), .55), 'scrape': lambda e: (scrape(e['dur']), .35), 'burst': lambda e: (burst(), .5),
     'rumble': lambda e: (rumble(e['dur']), .5), 'spool': lambda e: (spool(), .3), 'dive': lambda e: (dive(e['dur']), .3), 'alarm': lambda e: (alarm(e['dur']), .12),
     'powerdown': lambda e: (powerdown(), .45), 'rewind': lambda e: (rewind(), .4), 'clack': lambda e: (clack(), .5)}
c = lambda k: CH[k][0]
run([(0, {'pad': .5, 'bass': .4}), (T['oneByOne'], {'pad': .4}), (T['ladies'], {'pad': .3}), (T['most'], {'bass': .8, 'pad': .5}), (T['notWhat'], {'pluck': .7, 'pad': .5}), (T['today'], {'pluck': 1, 'hat': .7, 'kick': .6, 'bass': .8, 'pad': .5}), (T['atEnd'], {'pad': .6, 'bass': .5}),
     (c(1), {'pluck': .7, 'pad': .6, 'bass': .5, 'hat': .4}), (T['soWhen'], {'pad': .5, 'pluck': .5}), (T['fromCruise'], {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7, 'pad': .6}),
     (c(2), {'pluck': .7, 'pad': .5, 'hat': .4}), (T['onMany'], {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7}), (T['soCockpit'], {'pad': .6, 'pluck': .6}),
     (c(3), {'pluck': .8, 'pad': .6, 'bass': .5, 'hat': .5}), (T['swallow'], {'bass': .9, 'pad': .5}), (T['bold'], {'bass': .8, 'kick': .5, 'pad': .5}), (T['ferries'], {'pluck': .9, 'pad': .7, 'bass': .6}),
     (c(4), {'pluck': .7, 'pad': .6, 'bass': .5}), (T['at41'], {'pad': .5, 'bass': .6}), (T['tooHigh'], {'bass': .9, 'kick': .6, 'hat': .5, 'pad': .5}), (T['noseWheel'], {'pluck': .9, 'pad': .7, 'bass': .6}),
     (c(5), {'pluck': .7, 'pad': .6, 'bass': .5}), (T['oneStop'], {'pad': .5, 'bass': .7}), (T['piche'], {'bass': .8, 'kick': .5, 'pad': .5, 'hat': .4}), (T['hard'], {'pluck': .9, 'pad': .7, 'bass': .6}),
     (c(6), {'pad': .5, 'bass': .7}), (T['ashIs'], {'bass': .8, 'pad': .5}), (T['crew'], {'pad': .5}), (T['at13'], {'pluck': 1, 'hat': .8, 'kick': .7, 'bass': .9, 'pad': .6}), (T['nights'], {'pad': .6, 'pluck': .6}),
     (c(7), {'pad': .6, 'pluck': .5}), (T['every'], {'pluck': .9, 'pad': .7, 'bass': .7, 'hat': .5}), (T['want'], {'pluck': 1, 'hat': .7, 'kick': .6, 'bass': .8, 'pad': .6})],
    bpm=88, prog=('Am9', 'Fmaj7', 'Cmaj7', 'G6'), seed=73, extra=X)

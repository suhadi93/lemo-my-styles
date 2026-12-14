import json, os, sys, re
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run, T as TT, norm, SR, noise, brown, fade, bp, lp, hp, bubble, steam
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(HERE, 'story.js')).read()
WORDS = json.loads(re.search(r'export const WORDS = (\[.*?\]);', src).group(1)); CH = json.loads(re.search(r'export const CH = (\[.*?\]);', src).group(1))
def A(p, k=0):
    q = p.split(); c = 0
    for i in range(len(WORDS) - len(q) + 1):
        if all(WORDS[i + j]['w'] == x for j, x in enumerate(q)):
            if c == k: return WORDS[i]['t0']
            c += 1
    raise KeyError(p)
c = lambda k: CH[k][0]
def tone(f, d, k): t = TT(d); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t / k))
def ping():
    out = np.zeros(int(3.5 * SR)); p = tone(1480, 1.6, .35) + .3 * tone(2960, 1.6, .15)
    for k, (dl, g) in enumerate([(0, 1), (.42, .35), (.84, .15)]): s = int(dl * SR); out[s:s + len(p)] += p * g
    return norm(out)
def cutout(): d = .5; t = TT(d); return norm(bp(noise(d), 1000, 6000) * np.exp(-t / .08) * .6 + np.sin(2 * np.pi * 1000 * t) * (t < .06) * .5)
def implode(): d = 3.5; t = TT(d); return norm(lp(brown(d), 160) * np.exp(-t / .9) * 2.2 + bp(noise(d), 300, 3000) * np.exp(-t / .12) * .8 + np.sin(2 * np.pi * 38 * t) * np.exp(-t / .7) * 1.2)
def thud(): t = TT(.8); return norm(lp(noise(.8), 250) * np.exp(-t / .08) + np.sin(2 * np.pi * 55 * t) * np.exp(-t / .2))
def clank(): t = TT(1.2); return norm(sum(np.sin(2 * np.pi * f * t) * np.exp(-t / k) for f, k in [(420, .4), (1130, .25), (2210, .12)]) + bp(noise(1.2), 2000, 7000) * np.exp(-t / .02))
def powerdown(): d = 1.8; t = TT(d); f = 140 * np.exp(-t / .6) + 20; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR)), .01, .3)
def flyby(d): t = TT(d); env = np.exp(-((t - d / 2) / (d / 3.5)) ** 2); return fade(norm((lp(brown(d), 700) + bp(noise(d), 400, 2500) * .3) * env), .3, .3)
def amb(d): t = TT(d); return fade(norm(lp(brown(d), 380) * (1 + .5 * np.sin(2 * np.pi * .11 * t) ** 2) + bp(noise(d), 600, 2500) * .15 * (1 + np.sin(2 * np.pi * .11 * t + 1))), 2, 2)
def splash(): d = 1.2; t = TT(d); return norm(bp(noise(d), 400, 6000) * np.exp(-t / .18) + lp(noise(d), 300) * np.exp(-t / .1))
def morse(d):
    t = TT(d); pat = '...---...   -.-. --.- -..   ...---...'; g = np.zeros(len(t)); u = .07; x = 0
    for ch in pat * 3:
        n = {'.': 1, '-': 3, ' ': 0}[ch]; a = int(x * SR); b = int((x + n * u) * SR)
        if n: g[a:min(b, len(g))] = 1
        x += (n if n else 2) * u + u
        if x > d: break
    return fade(norm(np.sin(2 * np.pi * 820 * t) * g), .01, .2)
X = {'ping': lambda e: (ping(), .35), 'cutout': lambda e: (cutout(), .4), 'implode': lambda e: (implode(), .9), 'thud': lambda e: (thud(), .6), 'clank': lambda e: (clank(), .3),
     'bubbles': lambda e: (bubble(e.get('dur', 2)), .2), 'hiss': lambda e: (steam(e.get('dur', 2)), .18), 'powerdown': lambda e: (powerdown(), .4), 'amb': lambda e: (amb(e['dur']), .1),
     'splash': lambda e: (splash(), .35), 'morse': lambda e: (morse(e.get('dur', 4)), .12)}
S = [(0, {'pad': .5, 'bass': .45}), (A('then a hole smaller'), {'bass': .9, 'pad': .5, 'kick': .5}), (A("that's what happened"), {'pad': .5, 'bass': .5}), (A('so how does something'), {'pluck': .6, 'pad': .5, 'bass': .5}),
     (A('to understand it'), {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7, 'pad': .5}),
     (c(1), {'pluck': .8, 'pad': .6, 'bass': .5, 'hat': .45}), (A('a ship is mostly empty'), {'pluck': .9, 'hat': .5, 'kick': .4, 'bass': .6, 'pad': .5}), (A('the part of the hull'), {'pad': .6, 'bass': .6, 'pluck': .5}),
     (c(2), {'pad': .5, 'bass': .7, 'pluck': .4}), (A('so engineers divide'), {'pluck': .9, 'hat': .5, 'bass': .6, 'pad': .5}), (A('the iceberg opened'), {'bass': .9, 'pad': .5, 'kick': .5}), (A('from that moment'), {'pad': .3}),
     (c(3), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('but loose water'), {'bass': .8, 'pad': .5, 'kick': .4}), (A('in nineteen eighty seven'), {'pad': .5, 'bass': .6}), (A('and she rolled over'), {'bass': .9, 'pad': .4, 'kick': .5}), (A('one hundred ninety three'), {'pad': .3}),
     (c(4), {'pluck': .7, 'pad': .6, 'bass': .5, 'hat': .4}), (A('in nineteen ninety four'), {'bass': .8, 'pad': .5, 'kick': .4}), (A('eight hundred and fifty two'), {'pad': .3}), (A('power matters too'), {'pad': .5, 'bass': .5}), (A('none of those engineers'), {'pad': .3}),
     (c(5), {'pad': .5, 'bass': .5, 'pluck': .5}), (A('the ship that answered'), {'pluck': .8, 'pad': .6, 'bass': .6, 'hat': .4}), (A('another ship the californian'), {'pad': .5, 'bass': .6}), (A('today a sinking ship'), {'pluck': .9, 'pad': .6, 'bass': .6, 'hat': .5}),
     (c(6), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('for decades'), {'pad': .5, 'bass': .6}), (A('the stern had lifted'), {'bass': 1, 'pad': .4, 'kick': .5}), (A('modern ships are checked'), {'pluck': .8, 'pad': .6, 'bass': .5, 'hat': .5}),
     (c(7), {'pad': .5, 'bass': .5}), (A('the bigger danger'), {'bass': .8, 'pad': .5, 'kick': .4}), (A('below the ship keeps'), {'pad': .5, 'bass': .7}), (A('behind it a trail'), {'pad': .4, 'pluck': .4}),
     (c(8), {'pad': .4, 'bass': .5}), (A('experts describe'), {'pad': .5, 'bass': .6, 'kick': .3}), (A('more than one thousand five hundred'), {'pad': .3}),
     (c(9), {'pluck': .8, 'pad': .6, 'bass': .6, 'hat': .5}), (A('life rafts now launch'), {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7, 'pad': .6}), (A('ships still sink'), {'pad': .5, 'bass': .5}),
     (A("it's the beginning of a rescue"), {'pluck': 1, 'pad': .7, 'bass': .7, 'hat': .5, 'kick': .4})]
p = os.path.join(os.environ.get('OUT', os.path.join(HERE, 'out')), 'events.json'); E = json.load(open(p))
if not any(e['type'] == 'amb' for e in E['ev']): E['ev'].append({'t': 0, 'type': 'amb', 'dur': E['dur']}); json.dump(E, open(p, 'w'))
run(S, bpm=78, prog=('Am9', 'Fmaj7', 'Cmaj7', 'G6'), seed=53, extra=X)

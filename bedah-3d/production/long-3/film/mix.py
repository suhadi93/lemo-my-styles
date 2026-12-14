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
def amb(d): t = TT(d); return fade(norm(lp(brown(d), 160) * (1 + .3 * np.sin(2 * np.pi * .07 * t))), 2, 2)
X = {'ping': lambda e: (ping(), .35), 'cutout': lambda e: (cutout(), .4), 'implode': lambda e: (implode(), .9), 'thud': lambda e: (thud(), .6), 'clank': lambda e: (clank(), .3),
     'bubbles': lambda e: (bubble(e.get('dur', 2)), .2), 'hiss': lambda e: (steam(e.get('dur', 2)), .18), 'powerdown': lambda e: (powerdown(), .4), 'flyby': lambda e: (flyby(e.get('dur', 4)), .35), 'amb': lambda e: (amb(e['dur']), .12)}
S = [(0, {'pad': .5, 'bass': .45}), (A('then nothing') + .4, {'pad': .12}), (A('four days later'), {'pad': .4, 'bass': .4}), (A('so what really happens'), {'pad': .5, 'pluck': .6, 'bass': .5}),
     (A('to understand'), {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7, 'pad': .5}),
     (c(1), {'pluck': .8, 'pad': .6, 'bass': .5, 'hat': .45}), (A('but going down'), {'bass': .8, 'pad': .6, 'pluck': .5}), (A('that is like stacking'), {'pluck': .9, 'hat': .5, 'kick': .4, 'bass': .6, 'pad': .5}), (A('the only thing'), {'pad': .6, 'bass': .7}),
     (c(2), {'pad': .5, 'bass': .6, 'pluck': .5}), (A('and when a hull fails'), {'bass': .9, 'pad': .4}), (A("it's called an implosion"), {'pad': .25}),
     (c(3), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('near its test depth'), {'bass': .7, 'pad': .5}), (A('the thresher kept sinking'), {'bass': .9, 'pad': .5, 'kick': .4}), (A('nobody survived'), {'pad': .3}), (A('this disaster changed'), {'pluck': .8, 'pad': .6, 'bass': .6, 'hat': .5}),
     (c(4), {'pluck': .6, 'pad': .6}), (A('when a valve fails'), {'bass': .8, 'pad': .5}), (A('above them'), {'pluck': .9, 'pad': .7, 'bass': .6, 'hat': .5, 'kick': .4}), (A('it was the first time'), {'pluck': 1, 'pad': .7, 'bass': .7, 'hat': .6, 'kick': .5}),
     (c(5), {'pad': .6, 'bass': .5}), (A('a torpedo explodes'), {'bass': .9, 'pad': .5}), (A('and in the very back'), {'pad': .45}), (A('rescue attempts'), {'bass': .7, 'pad': .5, 'kick': .4}), (A('all one hundred and eighteen'), {'pad': .35}), (A('the kursk shows'), {'pad': .5, 'bass': .5}),
     (c(6), {'pluck': .6, 'pad': .6}), (A('then the contact'), {'pad': .4, 'bass': .6}), (A('ships planes'), {'pluck': .8, 'pad': .6, 'bass': .6, 'hat': .4}), (A('all fifty three'), {'pad': .35}), (A('indonesia remembers'), {'pad': .6, 'pluck': .5}), (A('below its limit'), {'pad': .3}),
     (c(7), {'pluck': .8, 'pad': .6, 'bass': .6, 'hat': .5}), (A('modern submarines make'), {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7, 'pad': .6}), (A('and titan'), {'pad': .5, 'bass': .6}), (A("the ocean doesn't"), {'pad': .5}),
     (A('but it can be respected'), {'pluck': 1, 'pad': .7, 'bass': .7, 'hat': .5, 'kick': .4})]
# ambience bed (underwater drone) through the whole film
p = os.path.join(os.environ.get('OUT', os.path.join(HERE, 'out')), 'events.json'); E = json.load(open(p))
if not any(e['type'] == 'amb' for e in E['ev']): E['ev'].append({'t': 0, 'type': 'amb', 'dur': E['dur']}); json.dump(E, open(p, 'w'))
run(S, bpm=80, prog=('Dm7', 'Bbmaj7', 'Fmaj7', 'C6'), seed=41, extra=X)

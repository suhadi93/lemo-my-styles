import json, os, sys, re
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run, T as TT, norm, SR, noise, brown, fade, bp, lp, hp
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
def powerdown(): d = 1.8; t = TT(d); f = 140 * np.exp(-t / .6) + 20; return fade(norm(np.sin(2 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(2 * np.pi * 2 * np.cumsum(f) / SR)), .01, .3)
def shot(): d = .9; t = TT(d); return norm(bp(noise(d), 300, 5000) * np.exp(-t / .035) * 1.4 + lp(noise(d), 200) * np.exp(-t / .12) + bp(noise(d), 800, 3000) * np.exp(-t / .35) * .15)
def amb(d): t = TT(d); return fade(norm(lp(brown(d), 300) * (1 + .4 * np.sin(2 * np.pi * .07 * t) ** 2)), 2, 2)
X = {'powerdown': lambda e: (powerdown(), .4), 'shot': lambda e: (shot(), .45), 'amb': lambda e: (amb(e['dur']), .06)}
S = [(0, {'pad': .5, 'bass': .6, 'kick': .3}), (A('february fifteenth'), {'pad': .5, 'bass': .5}), (A('and the grid starts'), {'bass': .8, 'pad': .5, 'kick': .4}), (A('operators have'), {'bass': .9, 'pad': .4, 'kick': .5}),
     (A('so what really happens'), {'pluck': .8, 'pad': .5, 'bass': .6, 'hat': .4}), (A('to find out'), {'pluck': .9, 'hat': .6, 'kick': .5, 'bass': .7, 'pad': .5}),
     (c(1), {'pluck': .8, 'pad': .6, 'bass': .5, 'hat': .45}), (A("here's the part"), {'pad': .6, 'bass': .6, 'pluck': .5}), (A('if demand is bigger'), {'bass': .8, 'pad': .5, 'kick': .4}), (A('so the grid is a balancing'), {'pluck': .8, 'pad': .5, 'bass': .6, 'hat': .4}),
     (c(2), {'pad': .5, 'bass': .5, 'pluck': .4}), (A('that alone'), {'pad': .5, 'bass': .6}), (A('as each line fails'), {'bass': .9, 'pad': .5, 'kick': .5, 'hat': .4}), (A('some areas got power'), {'pad': .5, 'bass': .5}),
     (c(3), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('within hours the problems'), {'pluck': .8, 'pad': .5, 'bass': .6, 'hat': .4}), (A('your fridge keeps'), {'pad': .5, 'pluck': .5}), (A("a grid failure isn't"), {'bass': .9, 'pad': .5, 'kick': .5}),
     (c(4), {'pad': .5, 'bass': .6}), (A("in a power company's"), {'pad': .4, 'bass': .7, 'kick': .3}), (A('one by one the hackers'), {'bass': .9, 'pad': .5, 'kick': .5, 'hat': .4}), (A('workers had to drive'), {'pad': .5, 'bass': .5, 'pluck': .5}), (A('and it had been'), {'pad': .4, 'bass': .6}),
     (c(5), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('hackers got into'), {'bass': .8, 'pad': .5, 'kick': .4}), (A('for about five days'), {'pluck': .8, 'pad': .5, 'bass': .6, 'hat': .4}), (A('one password a whole'), {'pad': .5, 'bass': .6}),
     (c(6), {'pad': .4, 'bass': .6}), (A('then gunmen open fire'), {'bass': 1, 'pad': .4, 'kick': .6}), (A('yet the lights'), {'pluck': .8, 'pad': .6, 'bass': .5, 'hat': .4}), (A('why do substations'), {'pad': .5, 'bass': .6, 'pluck': .5}),
     (c(7), {'pad': .4, 'bass': .6, 'kick': .3}), (A("they weren't stealing"), {'pad': .4, 'bass': .7}), (A('and the u s grid'), {'pad': .5, 'bass': .6, 'pluck': .4}), (A("that's why since"), {'pluck': .8, 'pad': .5, 'bass': .5, 'hat': .4}),
     (c(8), {'pad': .4, 'bass': .4}), (A('so engineers use'), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('then they slowly'), {'pluck': .9, 'hat': .5, 'kick': .4, 'bass': .6, 'pad': .5}), (A('connect too many'), {'bass': .9, 'pad': .4, 'kick': .5}), (A("that's why texas"), {'pad': .5, 'bass': .6}),
     (c(9), {'pluck': .8, 'pad': .6, 'bass': .6, 'hat': .5}), (A('but big outages'), {'pad': .5, 'bass': .6}), (A('so keep water'), {'pluck': .7, 'pad': .5, 'bass': .5}), (A('and next time you flip'), {'pluck': 1, 'pad': .7, 'bass': .7, 'hat': .5, 'kick': .4})]
p = os.path.join(os.environ.get('OUT', os.path.join(HERE, 'out')), 'events.json'); E = json.load(open(p))
if not any(e['type'] == 'amb' for e in E['ev']): E['ev'].append({'t': 0, 'type': 'amb', 'dur': E['dur']}); json.dump(E, open(p, 'w'))
run(S, bpm=84, prog=('Dm7', 'Bbmaj7', 'Fmaj7', 'C6'), seed=61, extra=X)

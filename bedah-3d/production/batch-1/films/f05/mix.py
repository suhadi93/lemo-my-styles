import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run, T as TT, norm, SR
T = next(e for e in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'events.json')))['ev'] if e['type'] == 'beats')['T']
def pop():
    d = .25; t = TT(d); f = 600 + 900 * np.exp(-t / .03); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .06))
run([(0, {'pad': .6, 'pluck': .5}), (T['cut'] + .4, {'pluck': .9, 'bass': .6}), (T['base'], {'pluck': 1, 'hat': .8, 'kick': .7, 'bass': .8}), (T['cracked'], {'bass': 1, 'kick': .6}),
     (T['spreads'], {'bass': .9, 'pad': .6}), (T['cutM'], {'bass': .6}), (T['signs'], {'pad': .5}), (T['asleep'], {}), (T['why'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1, 'pad': 1, 'snap': .8}),
     (T['expire'], {'pluck': 1, 'hat': .8, 'bass': .8, 'pad': .7})], bpm=96, prog=('Bm7', 'Gmaj7', 'Dmaj7', 'A6'), seed=44, extra={'pop': lambda e: (pop(), .3)})

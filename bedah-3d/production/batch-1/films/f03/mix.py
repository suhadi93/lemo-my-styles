import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run, T as TT, norm, hp, bp, noise, click, SR, fade
T = next(e for e in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'events.json')))['ev'] if e['type'] == 'beats')['T']
def splash():
    d = 1.2; t = TT(d); return norm(bp(noise(d), 300, 6000) * np.exp(-t / .25) + bp(noise(d), 1500, 8000) * np.exp(-t / .6) * .3)
def trip():
    c = click(.9, 1.0); d = .5; t = TT(d); out = np.zeros(len(t)); out[:len(c)] += c[:len(out)]; out += np.sin(2 * np.pi * 900 * t) * np.exp(-t / .03) * .4; return norm(out)
def pop():
    d = .25; t = TT(d); f = 600 + 900 * np.exp(-t / .03); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .06))
run([(0, {'bass': .5}), (T['look'], {'pluck': 1}), (T['out'], {'pluck': 1, 'hat': 1, 'kick': .8}), (T['dryer'], {'bass': 1, 'kick': .6}),
     (T['notices'], {'bass': .8}), (T['trip'] - .05, {}), (T['fast'], {'pluck': .9}), (T['us'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1, 'pad': 1, 'snap': .8}),
     (T['wear'], {'pluck': 1, 'hat': .7, 'bass': .8})], bpm=102, prog=('Dmaj7', 'A6', 'Bm7', 'Gmaj7'), seed=21,
    extra={'splash': lambda e: (splash(), .5), 'trip': lambda e: (trip(), .45), 'pop': lambda e: (pop(), .3)})

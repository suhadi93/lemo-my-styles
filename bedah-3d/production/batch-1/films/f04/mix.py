import json, os, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run, T as TT, norm, hp, bp, noise, SR
T = next(e for e in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'events.json')))['ev'] if e['type'] == 'beats')['T']
def pop():
    d = 1.0; t = TT(d); return norm(hp(noise(d), 1200) * np.exp(-t / .03) * 1.5 + bp(noise(d), 2000, 9000) * np.exp(-t / .5) * .5)
run([(0, {'bass': .7}), (T['cut'] + .4, {'pluck': 1, 'hat': .8}), (T['burner'], {'pluck': 1, 'hat': 1, 'kick': .8}), (T['heat'], {'bass': 1, 'kick': 1}),
     (T['crack'], {}), (T['cutB'], {'pluck': .8}), (T['pops'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1, 'pad': 1, 'snap': .8}), (T['problem'], {'pluck': .9, 'bass': .7}),
     (T['year'], {'pluck': 1, 'hat': 1, 'kick': .8, 'bass': .9})], bpm=98, prog=('Bm7', 'Gmaj7', 'Em7', 'F#m7'), seed=33, extra={'pop': lambda e: (pop(), .5)})

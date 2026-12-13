import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run
T = next(e for e in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'events.json')))['ev'] if e['type'] == 'beats')['T']
run([(0, {'pluck': .7}), (T['slice'] - .15, {}), (T['slice'] + 1.2, {'pluck': 1, 'hat': .8}), (T['rush'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': .8}),
     (T['notice'], {'pluck': .8, 'bass': .6}), (T['follow'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1}), (T['yard'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1, 'pad': 1, 'snap': .8}),
     (T['cut'] - .1, {'pluck': .9, 'pad': .8})], bpm=106, prog=('Gmaj7', 'A6', 'F#m7', 'Bm7'), seed=12)

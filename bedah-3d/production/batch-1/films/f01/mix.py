import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from mixlib import run
# film-time sections (from story beats): hook quiet tension, groove from the cut, drop at the burst, back for the fixes
T = next(e for e in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out', 'events.json')))['ev'] if e['type'] == 'beats')['T']
run([(0, {'bass': .6}), (T['cut1'], {'pluck': 1}), (T['cold'], {'pluck': 1, 'hat': 1, 'kick': .8}), (T['push'], {'bass': 1, 'kick': 1, 'hat': .6}),
     (T['crack'] - .1, {}), (T['notice'], {'pluck': .7}), (T['leak'], {'pluck': .9, 'bass': .8}),
     (T['stop'], {'pluck': 1, 'hat': 1, 'kick': 1, 'bass': 1, 'pad': 1, 'snap': .8})], bpm=100, prog=('Bm7', 'Gmaj7', 'Dmaj7', 'A6'))

"""Bedah 3D style demo — mix: score (drops before the click, returns on the lamp) + foley from events.json → out/mix.wav"""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from bedah_audio import *
OUT = os.environ.get('OUT', os.path.join(HERE, 'out')); os.makedirs(OUT, exist_ok=True)
E = json.load(open(os.path.join(OUT, 'events.json'))); DUR = E['dur']; EV = E['ev']; N = int(DUR * SR)
ev = lambda ty: [e for e in EV if e['type'] == ty]
tOut = ev('musicOut')[0]['t']; tIn = ev('musicIn')[0]['t']

def level(t):
    if t < tOut: return {'pluck': 1, 'hat': .8 if t > 1.2 else 0, 'kick': 1 if t > 2.4 else 0, 'bass': 0, 'pad': 0, 'snap': 0}
    if t < tIn: return {}
    k = 1 - max(0, (t - (DUR - 1.4)) / 1.4)
    return {'pluck': k, 'hat': k, 'kick': k, 'bass': k, 'pad': k, 'snap': k * .8}
mus = score(DUR + 2, 100, ['Dmaj7', 'Bm7', 'Gmaj7', 'A6'], level)[:N]
# fade the score smoothly at the drop (tape-stop feel: lowpass sweep is approximated by a quick fade) and at the end
tt = np.arange(N) / SR
g = np.ones(N); g = np.where((tt > tOut) & (tt < tIn), 0, g); g *= np.clip(1 - (tt - tOut) / .35, 0, 1) * (tt >= tOut) + (tt < tOut)
g = np.maximum(g, (tt >= tIn).astype(float)); g *= np.clip((DUR - tt) / 1.2, 0, 1)
mus *= g[:, None]
fx = np.zeros((N, 2)); amb = np.zeros((N, 2))
for e in EV:
    t, gn = e['t'], e.get('gain', 1)
    if e['type'] == 'seam': add(fx, fizz(.55), t, .5 * gn)
    elif e['type'] == 'crack': add(fx, crack(), t, .55 * gn); add(fx, dust(1.2), t, .12 * gn)
    elif e['type'] == 'slide': add(fx, scrape(.75), t, .35 * gn)
    elif e['type'] == 'whoosh': add(fx, whoosh(e.get('dur', 1)), t, .22 * gn)
    elif e['type'] == 'tick': add(fx, tick(), t, .25 * gn, pan=.3)
    elif e['type'] == 'click': add(fx, switch_click(), t, .8 * gn)
    elif e['type'] == 'zap': add(fx, zap(e.get('dur', 1.5)), t, .32 * gn)
    elif e['type'] == 'lamp': add(fx, lamp_on(), t, .45 * gn)
amb += (room_tone(N) * .035)[:, None]
b = birds(N, .5); amb[:, 0] += b * .025; amb[:, 1] += b * .012
mix = mus * .9 + fx + amb
from scipy.signal import butter as _bt, sosfiltfilt as _ff
_sl = _bt(4, 130, 'low', fs=SR, output='sos')
for c in range(2):
    lo = _ff(_sl, mix[:, c]); mix[:, c] = mix[:, c] - lo * .45
mix = master(mix)
sf.write(os.path.join(OUT, 'mix.wav'), mix.astype(np.float32), SR)
print('mix.wav', mix.shape, 'peak', np.abs(mix).max())

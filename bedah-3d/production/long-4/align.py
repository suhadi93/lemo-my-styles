# word-level forced alignment of the voice to the script (pocketsphinx), -> NN_words.json
import sys, re, json, os, numpy as np, soundfile as sf, soxr
from pocketsphinx import Decoder, get_model_path
TXT = open('/home/user/long4/NASKAH_norm.txt').read()
parts = re.split(r'^=+ (\d\d) — .*$', TXT, flags=re.M)
S = {parts[i]: parts[i + 1].strip() for i in range(1, len(parts), 2)}
mp = get_model_path(); D = {}
for l in open(os.path.join(mp, 'en-us/cmudict-en-us.dict')): D.setdefault(l.split()[0], 1)
EXTRA = {}
PH0 = {'dmitry': 'D M IY T R IY'}
PH = {'carpathia': 'K AA R P EY TH IY AH', 'joughin': 'JH AA K IH N', 'solas': 'S OW L AH S', 'waterline': 'W AO T ER L AY N', "titanic's": 'T AY T AE N IH K S', 'dmitry': 'D M IY T R IY', 'kolesnikov': 'K OW L EH S N IH K AA F', 'kursk': 'K ER S K', 'nanggala': 'N AA NG G AA L AH', 'squalus': 'S K W EY L AH S'}
def toks(text):
    out = []
    for w in re.findall(r"[A-Za-z']+", text):
        lw = w.lower()
        if lw in D or lw in PH: out.append((w, [lw]))
        else: out.append((w, EXTRA[lw]))
    return out
for n in sys.argv[1:]:
    x, sr = sf.read(f'/home/user/long4/voice/{n}.wav'); x = x.mean(1) if x.ndim > 1 else x
    y = (soxr.resample(x, sr, 16000) * 32767 * .9 / np.abs(x).max()).astype(np.int16)
    tk = toks(S[n]); oov = [w for w, p in tk if len(p) > 1 or p[0] != w.lower()]
    dec = Decoder(samprate=16000, bestpath=False)
    for w, p in PH.items(): dec.add_word(w, p, True)
    dec.set_align_text(' '.join(p for _, ps in tk for p in ps))
    dec.start_utt(); dec.process_raw(y.tobytes(), full_utt=True); dec.end_utt()
    segs = [(s.word, s.start_frame / 100, (s.end_frame + 1) / 100) for s in dec.seg() if s.word not in ('<s>', '</s>', '<sil>', '[NOISE]')]
    words = []; k = 0
    for w, ps in tk:
        a = segs[k][1]; b = segs[k + len(ps) - 1][2]; k += len(ps); words.append({'w': w, 't0': round(a, 2), 't1': round(b, 2)})
    json.dump(words, open(f'{n}_words.json', 'w'))
    print(n, len(words), 'oov', oov, 'last', words[-1])

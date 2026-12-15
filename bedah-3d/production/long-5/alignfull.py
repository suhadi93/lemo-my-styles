import re,json,os,numpy as np,soundfile as sf,soxr
from pocketsphinx import Decoder,get_model_path
T=open('NASKAH_norm.txt').read(); p=re.split(r'^=+ (\d\d) — .*$',T,flags=re.M)
S={p[i]:p[i+1].strip() for i in range(1,len(p),2)}
mp=get_model_path(); D={}
for l in open(os.path.join(mp,'en-us/cmudict-en-us.dict')): D.setdefault(l.split()[0],1)
PH0={'ercot':'ER K AA T','sisa':'S IY S AH','colonial':'K AH L OW N IY AH L','metcalf':'M EH T K AE F','volt':'V OW L T','typhoon':'T AY F UW N','ransomware':'R AE N S AH M W EH R','hydroelectric':'HH AY D R OW IH L EH K T R IH K'}
PH0.update({'cyberattack':'S AY B ER AH T AE K','cybersecurity':'S AY B ER S IH K Y UH R IH T IY','substations':'S AH B S T EY SH AH N Z'})
PH={k:v for k,v in PH0.items() if k not in D}
toks=[];chap=[]
for c in range(1,11):
    for w in re.findall(r"[A-Za-z']+",S[f'{c:02}']):
        lw=w.lower(); toks.append((w,lw)); chap.append(c)
miss=sorted({lw for _,lw in toks if lw not in D and lw not in PH}); print('OOV',miss)
x,sr=sf.read('voice/full.wav'); y=(soxr.resample(x,sr,16000)*32767*.9/np.abs(x).max()).astype(np.int16)
dec=Decoder(samprate=16000,bestpath=False)
for w,ph in PH.items(): dec.add_word(w,ph,True)
dec.set_align_text(' '.join(lw for _,lw in toks))
dec.start_utt(); dec.process_raw(y.tobytes(),full_utt=True); dec.end_utt()
segs=[(s.word,s.start_frame/100,(s.end_frame+1)/100) for s in dec.seg() if s.word not in('<s>','</s>','<sil>','[NOISE]')]
print('tokens',len(toks),'segs',len(segs))
json.dump({'toks':toks,'chap':chap,'segs':segs},open('full_align.json','w'))

import sys,re,json,numpy as np,soundfile as sf,soxr
sys.argv=['x']; exec(open('align.py').read().split('for n in sys.argv')[0])
U='/root/.claude/uploads/55206155-c14f-5479-a13f-50b02222040f/'
F=['440d3427-1_dan_2','37daa9c1-3_dan_4','9879109f-5_dan_6','40332ecc-7_dan_8','803cbaf0-9_dan_10']
for i,f in enumerate(F):
    a,b=f'{2*i+1:02}',f'{2*i+2:02}'
    x,sr=sf.read(U+f+'.wav'); x=x.mean(1) if x.ndim>1 else x
    y=(soxr.resample(x,sr,16000)*32767*.9/np.abs(x).max()).astype(np.int16)
    ta,tb=toks(S[a]),toks(S[b]); tk=ta+tb
    dec=Decoder(samprate=16000,bestpath=False)
    for w,p in PH.items(): dec.add_word(w,p,True)
    dec.set_align_text(' '.join(p for _,ps in tk for p in ps))
    dec.start_utt(); dec.process_raw(y.tobytes(),full_utt=True); dec.end_utt()
    segs=[(s.word,s.start_frame/100,(s.end_frame+1)/100) for s in dec.seg() if s.word not in('<s>','</s>','<sil>','[NOISE]')]
    na=sum(len(p) for _,p in ta)
    if len(segs)<na+1: print('FAIL',f,len(segs)); continue
    e,s2=segs[na-1][2],segs[na][1]; cut=(e+s2)/2
    print(a,b,'last A',segs[na-1][0],round(e,2),'first B',segs[na][0],round(s2,2),'gap',round(s2-e,2))
    c=int(cut*sr); sf.write(f'voice/{a}.wav',x[:c],sr); sf.write(f'voice/{b}.wav',x[c:],sr)

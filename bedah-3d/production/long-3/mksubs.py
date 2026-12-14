import json,re
def chaps(p,hdr):
    out=[];cur=None
    for l in open(p):
        l=l.strip()
        if re.match(hdr,l): cur=[];out.append(cur);continue
        if cur is not None and l: cur+= [x for x in re.split(r'(?<=[.?!"])\s+(?=[A-Z"])',l) if x]
    return out
en=chaps('NASKAH_EN.txt',r'^=== \d'); nm=chaps('NASKAH_norm.txt',r'^=+ 0\d')
off=json.load(open('offsets.json'))['off']; subs=[]
tok=lambda s:[w for w in re.split(r"[^A-Za-z0-9']+",s) if w]
for i,(E,N) in enumerate(zip(en,nm)):
    W=json.load(open(f'0{i+1}_words.json')); k=0
    if len(E)!=len(N): print('MISMATCH',i+1,len(E),len(N))
    for e,n in zip(E,N):
        c=len(tok(n)); a=W[min(k,len(W)-1)]; b=W[min(k+c-1,len(W)-1)]; k+=c
        subs.append([round(off[i]+a['t0'],2),round(off[i]+b['t1'],2),e])
    print(i+1,'words',k,len(W))
json.dump(subs,open('subs_en.json','w'))
def ts(t): h=int(t//3600);m=int(t%3600//60);s=t%60;return f"{h:02}:{m:02}:{int(s):02},{int((s%1)*1000):03}"
def srt(lines,fn):
    with open(fn,'w') as f:
        for j,(s,t) in enumerate(zip(subs,lines)):
            e=min(s[1]+0.3, subs[j+1][0]-0.05) if j+1<len(subs) else s[1]+0.5
            f.write(f"{j+1}\n{ts(s[0])} --> {ts(e)}\n{t}\n\n")
srt([s[2] for s in subs],'Submarine_Subtitles_EN.srt')
import os
if os.path.exists('subs_id.txt'):
    L=[l.strip() for l in open('subs_id.txt') if l.strip()]; print('ID',len(L),len(subs))
    if len(L)==len(subs): srt(L,'Submarine_Subtitles_ID.srt')
print(len(subs))

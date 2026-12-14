import sys,re,numpy as np,soundfile as sf
TXT=open('NASKAH_norm.txt').read(); parts=re.split(r'^=+ (\d\d) — .*$',TXT,flags=re.M)
S={parts[i]:parts[i+1] for i in range(1,len(parts),2)}; nw=lambda t:len(re.findall(r"[A-Za-z']+",t))
U='/root/.claude/uploads/55206155-c14f-5479-a13f-50b02222040f/'
for i,f in [(int(a),b) for a,b in (s.split(':') for s in sys.argv[1:])]:
    a,b=f'{2*i+1:02}',f'{2*i+2:02}'; x,sr=sf.read(U+f+'.wav')
    est=len(x)/sr*nw(S[a])/(nw(S[a])+nw(S[b]))
    hop=int(sr*.02); e=np.array([np.sqrt(np.mean(x[k:k+hop]**2)) for k in range(0,len(x)-hop,hop)])
    q=e<max(e.max()*0.02,np.percentile(e,15)*1.5)
    best=None;k=0
    while k<len(q):
        if q[k]:
            j=k
            while j<len(q) and q[j]: j+=1
            mid=(k+j)/2*.02; L=(j-k)*.02
            if abs(mid-est)<10:
                sc=L-abs(mid-est)*0.05
                if not best or sc>best[0]: best=(sc,mid,L)
            k=j
        else: k+=1
    print(a,b,'est',round(est,1),'cut',round(best[1],2),'sil',round(best[2],2))
    c=int(best[1]*sr); sf.write(f'voice/{a}.wav',x[:c],sr); sf.write(f'voice/{b}.wav',x[c:],sr)

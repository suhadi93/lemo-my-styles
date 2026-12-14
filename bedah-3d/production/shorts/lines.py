import json,sys
d=sys.argv[1]; off=json.load(open(d+'/offsets.json'))['off']
for i,o in enumerate(off):
    W=json.load(open(f'{d}/{i+1:02}_words.json')); cur=[];st=None;prev=None
    for w in W:
        if prev is not None and w['t0']-prev>0.45:
            print(f"{st:7.2f} {' '.join(cur)}"); cur=[]; st=None
        if st is None: st=o+w['t0']
        cur.append(w['w']); prev=w['t1']
    print(f"{st:7.2f} {' '.join(cur)}"); print('-- end',round(o+prev,2))

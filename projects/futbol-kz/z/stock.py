"""Хватает ли клипа до конца фразы и не попадает ли внутрь чужая склейка: python3 z/stock.py src/g45.tsx src/y9time.json (из remotion2)"""
import re,sys,json,subprocess,numpy as np,os
g=open(sys.argv[1]).read();T=json.load(open(sys.argv[2]));bad=0;C={}
def info(n):
    if n not in C:
        f=f"public/{n if '/' in n else 'z/'+n}.mp4";b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=90:160','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
        x=np.frombuffer(b,'u1').reshape(-1,160,90).astype('f4');d=np.abs(np.diff(x,axis=0)).mean((1,2));m=np.median(d);C[n]=(len(x)/30,[round((i+1)/30,2) for i,v in enumerate(d) if v>20 and v>3.5*m],[i+1 for i,v in enumerate(d) if v<max(.25,.22*m) and v<1.2])
    return C[n]
for k,l in re.findall(r"'([^'\n]+)': seq\(\[(\[.*?\])\],? ?\(a\)",g):
    q=next((q for q in T if k in q.get('cap','').replace('*','')),None)
    if not q:continue
    R=re.findall(r"\['([\w/-]+)', ([\d.]+), ([\d.]+)(?:, (\{.*?\}))?\]",l);s=sum(float(r[2]) for r in R)
    for j,(n,s0,w,o) in enumerate(R):
        s0=float(s0);r=re.search(r'\br: ([\d.]+)',o or '');r=float(r[1]) if r else 1;d=q['d']*float(w)/s*r+(.24 if j==len(R)-1 else .04);D,c,du=info(n);e=s0+d
        ic=[x for x in c if s0<x<e];dd=[x for x in du if s0*30<x<e*30]
        if e>D or ic or len(dd)>1 or r!=1:bad+=1;print(f'{k[:22]:22s} {n:12s} {s0:.2f}→{e:.2f} из {D:.2f}',f'НЕ ХВАТАЕТ {e-D:.2f}' if e>D else '','склейки '+str(ic) if ic else '','повторы '+str(dd) if len(dd)>1 else '',f'замедл {r}' if r!=1 else '')
print('проблем',bad)

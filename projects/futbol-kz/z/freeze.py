"""Микрофризы: повторённые кадры в видеовставках (верх кадра, без плашек) + разрывы на склейках. python3 z/freeze.py ролик.mp4 [time.json]"""
import sys,json,subprocess,numpy as np
W,H=135,240;f=sys.argv[1]
b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf',f'scale={W}:{H}','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
x=np.frombuffer(b,'u1').reshape(-1,H,W)[:,26:112].astype('f4');d=np.abs(np.diff(x,axis=0)).mean((1,2))
T=json.load(open(sys.argv[2])) if len(sys.argv)>2 else []
cap=lambda t:next((q.get('cap') or q['id'] for q in T[::-1] if t>=q['a']-.01),'')
cut=[i for i in range(1,len(d)) if d[i]>18 and d[i]>3*np.median(d[max(0,i-6):i+7])]
out={}
for i,v in enumerate(d):
    if v<.35:out.setdefault(cap((i+1)/30),[]).append(i+1)
for k,l in out.items():
    run=best=1
    for a,c in zip(l,l[1:]):run=run+1 if c==a+1 else 1;best=max(best,run)
    near=[j for j in l if any(0<=j-c-1<=5 or 0<=c+1-j<=5 for c in cut)]
    print(f'{l[0]/30:6.2f} повторов {len(l):3d} подряд до {best:2d} у склейки {len(near):2d}  {k}')
print('склеек',len(cut),'повторов всего',sum(map(len,out.values())))

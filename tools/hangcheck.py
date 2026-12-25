#!/usr/bin/env python3
"""«Висячие» планы готового ролика: python3 tools/hangcheck.py ролик.mp4 [--still 1.0] [--shot 2.6]
still — картинка почти не меняется дольше N секунд; shot — между крупными сменами кадра больше N секунд (смотреть глазами: есть ли событие внутри)."""
import argparse,subprocess,numpy as np
a=argparse.ArgumentParser();a.add_argument('f');a.add_argument('--still',type=float,default=1.0);a.add_argument('--shot',type=float,default=2.6);a=a.parse_args()
R=10;w,h=54,96
b=subprocess.run(['ffmpeg','-v','error','-nostdin','-i',a.f,'-an','-vf',f'fps={R},scale={w}:{h}:flags=area,format=gray','-f','rawvideo','-'],capture_output=True,check=True).stdout
f=np.frombuffer(b,np.uint8).reshape(-1,h,w).astype(np.float32);d=np.abs(np.diff(f,axis=0)).mean((1,2));bad=0
def runs(m,n):
    s=None
    for i,x in enumerate(list(m)+[False]):
        if x and s is None: s=i
        if not x and s is not None:
            if (i-s)/R>=n: yield s/R,i/R
            s=None
for s,e in runs(d<.45,a.still): print(f'✗ висит {s:.1f}–{e:.1f} с');bad=1
# «висит» и тогда, когда план длинный, а внутри почти ничего не меняется (25.12.2026: карта без имён 3,3 с)
t=f[:,:68];g=np.array([np.abs(t[k+R]-t[k]).mean() for k in range(len(t)-R)])  # без зоны подписи, сдвиг в секунду
for s,e in runs(g<6,1.0):
    e+=1;L=e-s>=3;bad|=L;print(f'{"✗" if L else " "} вялый план {s:.1f}–{e:.1f} с: картинка почти не меняется')
for s,e in runs(d<14,a.shot): print(f'  план {s:.1f}–{e:.1f} с ({e-s:.1f}) — проверить событие внутри')
print(f'hangcheck: {len(f)/R:.1f} с, крупных смен {int((d>=14).sum())}, застывших {"есть" if bad else "нет"}');raise SystemExit(bad)

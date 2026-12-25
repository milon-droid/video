#!/usr/bin/env python3
"""Чёрная полоса у края кадра (фон не дотянут): python3 tools/edgecheck.py ролик.mp4
Печатает секунды и сторону; ночные кадры и тёмные рамки могут давать ложные строки — смотреть глазами."""
import subprocess,sys,numpy as np
W,H=180,320
r=subprocess.run(['ffmpeg','-nostdin','-v','error','-i',sys.argv[1],'-vf',f'fps=5,scale={W}:{H}','-f','rawvideo','-pix_fmt','gray','-'],capture_output=True).stdout
a=np.frombuffer(r,np.uint8).reshape(-1,H,W).astype(float)
for i,f in enumerate(a):
    o=[]
    for n,l in (('верх',f),('низ',f[::-1]),('лево',f.T),('право',f.T[::-1])):
        m=l.mean(1); k=0
        while k<40 and m[k]<4: k+=1
        if 0<k<40 and m[k+1]-m[max(k-1,0)]>6: o.append(f'{n} {k*4}px')
    if o: print('внимание',f'{i/5:.1f} с',*o)

"""Повторы и внутренние склейки в исходных клипах: python3 z/clipdup.py a.mp4 …"""
import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
def go(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=180:320','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
    x=np.frombuffer(b,'u1').reshape(-1,320,180).astype('f4');d=np.abs(np.diff(x,axis=0)).mean((1,2));m=np.median(d)
    dup=[i+1 for i,v in enumerate(d) if v<max(.25,.22*m) and v<1.2];cut=[round((i+1)/30,2) for i,v in enumerate(d) if v>22 and v>4*m]
    return f.split('/')[-1][:-4],len(x),round(float(m),2),len(dup),dup[:14],cut
for r in P(4).map(go,sys.argv[1:]):
    if r[3] or r[5]:print(*r)

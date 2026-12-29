"""Клипы 25→30 с повторами → public/sm/<имя>.mp4: повторы выкинуты, настоящие кадры подряд. Кейн — плавное замедление. Запуск из remotion2"""
import subprocess,numpy as np,os,json
from concurrent.futures import ThreadPoolExecutor as P
def fr(f):
    b=subprocess.run(['ffmpeg','-v','error','-i',f,'-vf','scale=180:320','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout;return np.frombuffer(b,'u1').reshape(-1,320,180).astype('f4')
def go(n):
    f=f'public/{n}.mp4'
    if '/' in n and n[0]=='z' and os.path.exists('public/w/'+n[2:]+'.mp4') and 0:f='public/w/'+n[2:]+'.mp4'
    x=fr(f);d=np.abs(np.diff(x,axis=0)).mean((1,2));m=np.median(d);dup=[i+1 for i,v in enumerate(d) if v<max(.25,.22*m) and v<1.2] or [9999]
    o='public/sm/'+n.split('/')[-1]+'.mp4';sel="select='not("+'+'.join(f'eq(n\\,{i})' for i in dup)+")',setpts=N/30/TB"
    if n=='z/le_kane':sel=f"select='between(n\\,6\\,42)*not("+'+'.join(f'eq(n\\,{i})' for i in dup)+")',setpts=N/30/TB,minterpolate=fps=66:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=2.2*PTS"
    if n=='z/wf_ref':sel="select='lt(n\\,38)*not("+'+'.join(f'eq(n\\,{i})' for i in dup)+")',setpts=N/30/TB,minterpolate=fps=96:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,setpts=3.2*PTS"
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-i',f,'-vf',sel,'-r','30','-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p',o],check=True);return n,len(x),len(dup),len(fr(o))
import sys
for r in P(4).map(go,sys.argv[1:] or ['z/y_bus1','z/y_bus2','z/le_kane','z/ky_hold','z/ky_lift','z/rn_back','z/rn_face','z/rn_wave','z/rn_smile','z/t-mun1p','z/t-mun2p','rv/e-cel','z/wf_ref','z/rn_walk','z/rn_hug','z/rn_kick','z/rn_goal1','z/rn_slide','z/rn_tun']):print(*r)

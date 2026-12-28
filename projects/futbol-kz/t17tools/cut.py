# cut.py < строки: имя сегмент старт длит вид x-ключи (t:x,t:x) — вид w (общий план), c (крупный), b (низ кадра, водяной знак размыт)
import sys,subprocess,os
from concurrent.futures import ThreadPoolExecutor as T
Z='/home/user/video/projects/futbol-kz/remotion2/public/z/'
def one(l):
    n,s,a,d,k,x=l.split();o=f'{Z}t-{n}.mp4'
    if os.path.exists(o) and 'RE' not in os.environ: return 'есть '+n
    y,h={'w':(100,815),'c':(50,870),'b':(190,890),'m':(130,830)}[k];w=int(h*.7611)//2*2
    K=[tuple(map(float,q.split(':'))) if ':' in q else (0,float(q)) for q in x.split(',')]
    e=f'{K[-1][1]}'
    for (t0,x0),(t1,x1) in reversed(list(zip(K,K[1:]))): e=f'if(lt(t,{t1}),{x0}+({x1-x0})*(0.5-0.5*cos(PI*(t-{t0})/{t1-t0})),{e})'
    f=(r"delogo=x=690:y=925:w=530:h=95," if k in 'bm' else '')+f"crop={w}:{h}:'min(max(1920*({e})-{w}/2,0),{1920-w})':{y},scale=720:946:flags=lanczos,unsharp=5:5:0.4,setsar=1"
    r=subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',a,'-t',d,'-i',f'm/{s}.mp4','-vf',f,'-an','-c:v','libx264','-crf','17','-preset','fast','-g','15','-pix_fmt','yuv420p',o],capture_output=True,text=True)
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',a,'-t',d,'-i',f'm/{s}.mp4','-vn','-ac','2','-ar','48000',f'a/{n}.wav']);return r.stderr[:300] or n
os.makedirs('a',exist_ok=True)
with T(4) as p:
    for r in p.map(one,[l for l in sys.stdin if l.strip()]): print(r,end=' ')

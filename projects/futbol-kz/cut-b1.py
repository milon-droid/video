# B1 (v2): нарезка кадров → remotion2/public/rv/b-*.mp4 (не в git). Запуск из папки с тремя файлами archive.org:
# trailer.mp4 = home-alone_202109/Home Alone.ia.mp4 · arsenal.mp4 = thearsenalstadiummystery/The Arsenal Stadium Mystery.mp4 · city.mp4 = a-day-in-london-1930s-1080p/…(720p).mp4
# python3 -I cut-b1.py 650:476:15:2 704:520:8:28 1000:712:158:4 (обрезка чёрных полей)
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
O='/home/user/video/projects/futbol-kz/remotion2/public/rv/'
C=dict(t=sys.argv[1],a=sys.argv[2],c=sys.argv[3]);F=dict(t='trailer.mp4',a='arsenal.mp4',c='city.mp4')
# имя: (фильм, старт, длина в источнике, во сколько раз замедлить)
L=dict(run=('t',66.96,.98,2.2),fam=('t',23.4,3.15,1),van=('t',28.24,.96,1.6),airport=('t',31.52,2.4,1),plane=('t',35.7,3.5,1),mom=('t',66.08,.8,2.2),seat=('t',44.98,2,1),title=('t',68.0,3,1),kid=('t',71.12,1.05,1.6),gun=('t',78.78,1.15,1.3),stairs=('t',84.66,1,2),burn=('t',88.72,1,1.2),slip=('t',83.5,1.05,1.2),night=('t',53.78,2.4,1),shoot=('t',80.55,.95,1.5),
ref=('a',595.96,7,1),attack=('a',640.65,3.7,1),attack2=('a',4523.6,5.9,1),keeper=('a',1030.52,.7,5),behind=('a',1031.3,2,1.8),alone=('a',4862,8,1),clock=('a',649.45,2.9,1.2),cop=('a',887.5,5,1),bath=('a',1515,26,1),change=('a',1549,7,1),stadium=('a',495,5.5,1),tunnel=('a',563,5,1),crowd=('a',1051.6,3.4,1),boots=('a',605,6,1),city1=('c',50,12,1),city2=('c',12,10,1))
def g(k):
    f,s,d,sl=L[k];v=f'crop={C[f]},'+(f'setpts={sl}*PTS,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc,' if sl>1.5 else (f'setpts={sl}*PTS,' if sl!=1 else ''))+'fps=30,scale=1286:960:flags=lanczos,setsar=1,unsharp=5:5:.6'
    r=subprocess.run(['ffmpeg','-v','error','-y','-ss',str(s),'-t',str(d),'-i',F[f],'-vf',v,'-an','-c:v','libx264','-crf','17','-g','15','-pix_fmt','yuv420p',O+f'b-{k}.mp4'],capture_output=True,text=True);return k,r.stderr[-150:]
with ThreadPoolExecutor(4) as e:
    for k,r in e.map(g,L):
        if r: print(k,r)

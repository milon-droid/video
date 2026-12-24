import subprocess,torch,time,os
from up import load,frames,run
torch.set_num_threads(4);m=load();O='/home/user/video/projects/futbol-kz/remotion2/public/rv/'
# имя: файл, старт, длина, замедление
L=dict(count=('t',28.4,2.45,1),stairs=('t',84.66,.92,2.4),forget=('t',62.6,1.75,1),plane=('t',35.9,1.4,1),gun=('t',78.78,1.1,1),burn=('t',88.72,.95,1),title=('t',68.7,1.5,1),airport=('t',31.52,1.3,1),
keeper=('a',1030.52,.68,5),ref=('a',596.2,2.1,1),behind=('a',1031.9,1.4,1.6),attack=('a',640.65,2.4,1),cop=('a',888.3,3.2,1),bath=('a',1523,1.5,1),change=('a',1549.2,2.2,1),stadium=('a',498.9,1.4,1),
kevin=('t',65.84,1.2,1),run=('t',66.96,.96,2.2),house=('t',70.78,3.65,1),outro=('t',113.8,2.85,1))
for n,(f,s,d,sl) in L.items():
    if os.path.exists(O+f'b-u_{n}.mp4') and n not in('kevin',): continue
    T=time.time();fp=25 if f=='t' else 24;src='trailerHQ.mp4' if f=='t' else 'arsenal.mp4';c='684:506:18:3' if f=='t' else '704:520:8:28'
    a=frames(src,s,d,f'crop={c},fps={fp},scale=432:320:flags=area',432,320)
    v=(f'setpts={sl}*PTS,' if sl!=1 else '')+('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,' if sl>1 else 'fps=30,')+('hue=s=0,' if f=='a' else '')+'noise=alls=3:allf=t'
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1728x1280','-r',str(fp),'-i','-','-vf',v+',scale=1708:1280:flags=lanczos','-c:v','libx264','-crf','17','-g','15','-pix_fmt','yuv420p',O+f'b-u_{n}.mp4'],stdin=subprocess.PIPE)
    for x in a: p.stdin.write(run(m,x).tobytes())
    p.stdin.close();p.wait();print(n,len(a),round(time.time()-T),flush=True)
print('ВСЁ',flush=True)

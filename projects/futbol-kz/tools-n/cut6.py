import subprocess
R='/home/user/video/projects/futbol-kz/remotion2/public/rv/';P=[]
def go(n,src,a,d,vf): P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(d),'-i',f'yt/{src}.mp4','-vf',vf,'-an','-c:v','libx264','-crf','16','-g','15','-r','30','-pix_fmt','yuv420p',R+f'e-{n}.mp4']))
def v(n,src,a,d,x0,x1=None,h=800,y=100):
    x1=x0 if x1 is None else x1;w=int(h*9/16/2)*2;X=lambda k:max(0,min(1920-w,int(k*1920-w/2)));go(n,src,a,d,f"crop={w}:{h}:'{X(x0)}+({X(x1)-X(x0)})*min(1,t/{d})':{y},scale=720:1280:flags=lanczos,unsharp=5:5:0.5")
def b(n,src,a,d,crop,s): go(n,src,a,d,f'crop={crop},scale={s}:flags=lanczos,unsharp=5:5:0.6')
# сериал (848x480, снизу титры на испанском — срезаем)
for n,a,d in (('r-air',5.2,3.2),('r-man',9.2,2.2),('r-fans',14,1),('r-fence',15,1),('r-room',18,.9),('r-wall',20,1.9),('r-hall',21.75,.8),('r-cage',22.75,.75),('r-pap',23.5,.9),('r-face',24.6,.8),('r-title',30.6,3)): b(n,'real',a,d,'640:336:104:28' if n!='r-title' else '848:440:0:20','1080:-2')
# Комо — МЮ
v('m1','mu',45.2,2.4,.5,.55);v('m2','mu',207.2,2.6,.45,.6);v('m4','mu',331.7,1.3,.5,.48);v('mbench','mu',136.2,3.4,.35,.45);v('mdef','mu',133.6,2,.3);v('mces','mu',418,1.2,.6);v('m3','mu',257.2,1.6,.6,.5)
# гол Дастана
b('goal','wsw',31.9,3.95,'640:360:104:60','1080:-2');b('cel','wsw',36.0,5.4,'380:440:234:40','1080:-2')
[p.wait() for p in P]

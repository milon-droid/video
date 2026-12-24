import subprocess
R='/home/user/video/projects/futbol-kz/remotion2/public/rv/';P=[]
def v(n,a,d,x0,x1=None,h=960,y=100,src='boro'):
    x1=x0 if x1 is None else x1;w=int(h*9/16/2)*2;X=lambda k:max(0,min(1920-w,int(k*1920-w/2)));P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(d),'-i',f'yt/{src}.mp4','-vf',f"crop={w}:{h}:'{X(x0)}+({X(x1)-X(x0)})*min(1,t/{d})':{y},scale=720:1280:flags=lanczos,unsharp=5:5:0.4",'-an','-c:v','libx264','-crf','16','-g','15','-r','30','-pix_fmt','yuv420p',R+f'e-{n}.mp4']))
v('b12',886.3,2.8,.5);v('bface',1579.4,2.6,.36,.55);v('bbend',1582,3.2,.62,.68);v('bboard',6616.4,2.6,.58,.7);v('boff',6621.4,3.4,.52,.55);v('bclap',6634.8,2.6,.62);v('bseat',6664.6,3,.55,.72);v('bbench',6669.5,3,.45,.55);v('bcoach',2004,3,.45);v('bball',6518.6,2.4,.45)
v('bpass',1698,2,.5)
[p.wait() for p in P]

import subprocess
R='/home/user/video/projects/futbol-kz/remotion2/public/rv/';P=[]
def v(n,a,d,x0,x1=None,h=960,y=100,src='boro'):
    x1=x0 if x1 is None else x1;w=int(h*9/16/2)*2;X=lambda k:max(0,min(1920-w,int(k*1920-w/2)));P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(d),'-i',f'yt/{src}.mp4','-vf',f"crop={w}:{h}:'{X(x0)}+({X(x1)-X(x0)})*min(1,t/{d})':{y},scale=720:1280:flags=lanczos,unsharp=5:5:0.4",'-an','-c:v','libx264','-crf','16','-g','15','-r','30','-pix_fmt','yuv420p',R+f'e-{n}.mp4']))

c="if(lt(t,.45),440,if(lt(t,.95),440+(404-440)*(t-.45)/.5,if(lt(t,1.5),404-(404-353)*(t-.95)/.55,if(lt(t,2.4),353+(433-353)*(t-1.5)/.9,if(lt(t,3.2),433-(433-330)*(t-2.4)/.8,330)))))"
P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss','36','-t','5.4','-i','yt/wsw.mp4','-vf',f"crop=238:424:'({c})-119':54,scale=720:1280:flags=lanczos,unsharp=5:5:0.6",'-an','-c:v','libx264','-crf','16','-g','15','-r','30','-pix_fmt','yuv420p',R+'e-cel.mp4']))
[p.wait() for p in P]

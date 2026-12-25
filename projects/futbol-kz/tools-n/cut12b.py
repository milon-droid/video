import subprocess
R='/home/user/video/projects/futbol-kz/remotion2/public/rv/';P=[]
def v(n,s,a,d,cx,cy,w,h,W,H,r=1):
    x=max(0,min(1920-w,int(cx*1920-w/2)));y=max(0,min(1080-h,int(cy*1080-h/2)));P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(d),'-i',f'yt/{s}.mp4','-vf',f'crop={w}:{h}:{x}:{y},scale={W}:{H}:flags=lanczos,unsharp=5:5:.4','-r','30','-an','-c:v','libx264','-crf','15','-g','15',R+n+'.mp4']))
v('g-jam2','tw1',.05,1.6,.37,.36,810,720,1080,960);v('g-oli2','tw1',2.4,4,.5,.36,810,720,1080,960)
v('g-herm2','final',115.2,2.2,.55,.45,1160,688,1080,640);v('g-ron22','final',117.68,1.2,.62,.45,1160,688,1080,640);v('g-snape2','final',81.2,.95,.7,.45,1160,688,1080,640)
[p.wait() for p in P]

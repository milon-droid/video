import subprocess,sys
R='/home/user/video/projects/futbol-kz/remotion2/public/rv/'
G={'ces1':(436.2,4.4,.20,.52,1),'ces2':(657.0,2.4,.42,.40,0),'lens1':(651.2,5,.56,.5,0),'lens0':(806.2,4.4,.35,.40,1),
'g1':(652.3,1.2,.5,.55,0),'g2':(2103.2,1.2,.5,.5,0),'g3':(2614,1.2,.55,.5,0),'g4':(4226.2,6,.5,.5,0)}
G.update(eval(sys.argv[2]) if len(sys.argv)>2 else {})
P=[]
for n in (sys.argv[1].split(',') if len(sys.argv)>1 and sys.argv[1] else G):
    a,d,x0,x1,_=G[n];w=474
    x=lambda k:max(0,min(1920-w,int(k*1920-w/2)));P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(d),'-i','src/lens.mp4','-vf',f"crop={w}:842:'{x(x0)}+({x(x1)-x(x0)})*min(1,t/{d})':90,scale=720:1280:flags=lanczos,unsharp=5:5:0.5",'-an','-c:v','libx264','-crf','16','-g','15','-pix_fmt','yuv420p',R+f'd-{n}.mp4']))
[p.wait() for p in P]

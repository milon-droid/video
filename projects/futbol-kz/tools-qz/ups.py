from up import *
from PIL import Image
import sys
torch.set_num_threads(4);m=load();O='/home/user/video/projects/futbol-kz/remotion2/public/rv/q-'
for n,ss,t,x in (('e_elsie',244.7,3.9,.5),('e_dog',49.2,3.2,.5),('e_davies',42.4,2.0,.5),('e_stafford',152,2.0,.5),('e_girl',274.2,3.0,.6)):
    a=frames('seg/sb.mp4',ss,t,'crop=iw-12:ih-8,scale=428:320:flags=area,fps=15',428,320)
    p=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1712x1280','-r','15','-i','-','-vf','scale=1440:1080,format=gray,eq=contrast=1.08,noise=alls=4:allf=t,format=yuv420p,fps=30','-c:v','libx264','-crf','16','-g','15',O+n+'.mp4'],stdin=subprocess.PIPE)
    for f in a: p.stdin.write(run(m,f).tobytes())
    p.stdin.close();p.wait();print(n,len(a),flush=True)

# Вырезка героя по кадрам (isnet) → public/mt/<клип>/0000.webp; и стоп-кадры. python3 -I matte13.py ПАПКА_КЛИПОВ PUBLIC клип:с:по:x0:x1 …
import sys,subprocess,os
import numpy as np
from PIL import Image,ImageFilter
from rembg import new_session,remove
C,P,*J=sys.argv[1:];s=new_session('isnet-general-use')
for j in J:
    if j.endswith(('.jpg','.png')):
        im=Image.open(j).convert('RGB');n=os.path.splitext(os.path.basename(j))[0];remove(im,session=s).save(f'{P}/img/g-{n}.png');print(n);continue
    n,a,b,x0,x1=j.split(':');a,b=float(a),float(b);W,H=map(int,subprocess.check_output(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',f'{C}/p-{n}.mp4']).decode().strip().split(','));x0,x1=int(float(x0)*W),int(float(x1)*W)
    R=subprocess.run(['ffmpeg','-v','error','-i',f'{C}/p-{n}.mp4','-ss',str(a),'-t',str(b-a),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout;F=np.frombuffer(R,np.uint8).reshape(-1,H,W,3);os.makedirs(f'{P}/mt/{n}',exist_ok=True);pm=None
    for k,f in enumerate(F):
        m=np.asarray(remove(Image.fromarray(f[:,x0:x1]),session=s,only_mask=True)).astype(np.float32)/255;m=m if pm is None else m*.7+pm*.3;pm=m
        A=np.zeros((H,W),np.uint8);A[:,x0:x1]=(np.clip((m-.12)/.8,0,1)*255).astype(np.uint8);A=np.asarray(Image.fromarray(A).filter(ImageFilter.GaussianBlur(.8)))
        Image.fromarray(np.dstack([f,A])).save(f'{P}/mt/{n}/{round(a*30)+k:04d}.webp',quality=88)
    print(n,len(F),flush=True)

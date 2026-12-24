"""Контур героя покадрово: python3 matte.py имя[:секунд] … → public/mt/<имя>/NNNN.webp (1280×960, прозрачный фон)"""
import sys,os,subprocess,numpy as np,onnxruntime as ort,glob
from PIL import Image
P='/home/user/video/projects/futbol-kz/remotion2/public/';so=ort.SessionOptions();so.intra_op_num_threads=4
S=ort.InferenceSession(os.path.expanduser('~/.u2net/isnet-general-use.onnx'),so);I=S.get_inputs()[0].name
def matte(im):
    x=np.asarray(im.convert('RGB').resize((1024,1024),Image.BILINEAR),np.float32);x=(x/max(x.max(),1)-.5).transpose(2,0,1)[None]
    y=S.run(None,{I:x})[0][0,0];y=(y-y.min())/(y.max()-y.min()+1e-6);return np.asarray(Image.fromarray((y*255).astype(np.uint8)).resize(im.size,Image.BILINEAR),np.float32)
if __name__=='__main__':
    for a in sys.argv[1:]:
        n,_,d=a.partition(':');o=P+f'mt/{n}/';os.makedirs(o,exist_ok=True)
        r=subprocess.run(['ffmpeg','-v','error']+(['-t',d] if d else [])+['-i',P+f'rv/b-u_{n}.mp4','-vf','scale=1280:960','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
        F=np.frombuffer(r,np.uint8).reshape(-1,960,1280,3);M=[matte(Image.fromarray(f)) for f in F]
        for i,f in enumerate(F):  # сглаживание по соседним кадрам — край не дрожит
            m=(M[max(0,i-1)]+2*M[i]+M[min(len(M)-1,i+1)])/4;m=np.clip((m-40)*255/175,0,255).astype(np.uint8);Image.fromarray(np.dstack([f,m])).save(o+f'{i:04d}.webp',quality=86,method=2)
        print(n,len(F),flush=True)

# Картинки партии 6: фото Сатпаева, термопечать (дизеринг), бумага, зерно, туман. python3 prep6.py <папка с фото>
import sys,numpy as np
from PIL import Image,ImageFilter,ImageOps
S=sys.argv[1];O='remotion2/public/img/'
for i,n in((7,'s-kai'),(4,'s-che'),(3,'s-che2'),(5,'s-bur'),(2,'s-run')): Image.open(f'{S}/{i}.img').convert('RGB').save(O+n+'.jpg',quality=93)
def th(src,out,box,w):
    m=Image.open(O+src).convert('L');W,H=m.size;m=m.crop([int(a*b) for a,b in zip(box,(W,H,W,H))]);m=ImageOps.autocontrast(m.resize((w,int(w*m.height/m.width))),cutoff=2).filter(ImageFilter.UnsharpMask(2,140));m=m.point(lambda v:int(255*(v/255)**.75)).convert('1')
    a=np.array(m);r=np.zeros((*a.shape,4),np.uint8);r[...,:3]=(38,34,44);r[...,3]=np.where(a,0,235);Image.fromarray(r).resize((a.shape[1]*3,a.shape[0]*3),0).save(O+out)
th('comocity.jpg','t-como.png',(.12,0,.8,1),260);th('ces.jpg','t-ces.png',(.25,.02,.8,1),230)
g=np.random.default_rng(4)
def noise(n,b): 
    a=np.asarray(Image.fromarray((g.random((n,n))*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(b)),float);return (a-a.mean())/(a.std()+1e-6)
n=768;f=noise(n,.6)*.6+noise(n,3)*.5+noise(n,14)*.5
r=np.zeros((n,n,4),np.uint8);r[...,:3]=np.where(f[...,None]>0,255,0);r[...,3]=np.clip(np.abs(f)*11,0,46);Image.fromarray(r).save(O+'paper.png')
# туман: мягкий бесшовный шум
def fog(w,h,seed):
    q=np.random.default_rng(seed);F=np.zeros((h,w))
    fy=np.fft.fftfreq(h)[:,None]*h;fx=np.fft.fftfreq(w)[None]*w;k=np.sqrt((fx/1.0)**2+(fy*1.9)**2);k[0,0]=1
    z=np.real(np.fft.ifft2(np.fft.fft2(q.standard_normal((h,w)))*k**-1.75*(k>1.2)));z=(z-z.min())/(z.max()-z.min());a=np.clip((z-.32)*2.1,0,1);r=np.zeros((h,w,4),np.uint8);r[...,:3]=(226,232,236);r[...,3]=a*235;return Image.fromarray(r)
fog(1080,960,1).save(O+'fog1.png');fog(1080,960,2).save(O+'fog2.png')

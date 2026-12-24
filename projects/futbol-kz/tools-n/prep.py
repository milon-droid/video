import sys;F='/home/user/video/projects/futbol-kz/';sys.path.insert(0,F+'tools-b1')
import up,matte as M,numpy as np,torch,subprocess
from PIL import Image,ImageOps,ImageFilter
torch.set_num_threads(4);m=up.load();I=F+'remotion2/public/img/n-'
subprocess.run('ffmpeg -v error -y -ss 4.2 -i seg/li1.mp4 -frames:v 1 art/hould.jpg',shell=True)
def half(im,s=7):  # растровая точка газетной печати
    g=np.asarray(ImageOps.autocontrast(im.convert('L'),cutoff=1)).astype(float)/255;h,w=g.shape;y,x=np.mgrid[:h,:w];a=np.pi/4;u=(x*np.cos(a)+y*np.sin(a))*2*np.pi/s;v=(-x*np.sin(a)+y*np.cos(a))*2*np.pi/s
    d=(np.cos(u)+np.cos(v))/4+.5;q=np.clip((g-.5)*1.1+.5+(d-.5)*.42,0,1);return np.clip((q-.5)*2.1+.5,0,1)
def cut(im,o,bb=True):
    a=np.clip((M.matte(im)-40)*255/175,0,255).astype(np.uint8);h=(half(im)*235+12).astype(np.uint8);r=Image.fromarray(np.dstack([h,h,h,a]))
    if bb: r=r.crop(Image.fromarray((a>60).astype(np.uint8)*255).getbbox())
    r.save(I+o+'.png');print(o,r.size,flush=True)
for f,o,c in(('ba6-0','wall',None),('bx3-0','serv',None),('bx3-3','maid',None),('mg2-3','butler',None),('hould','hould',None)):
    im=Image.open(f'art/{f}.jpg').convert('RGB')
    if f=='ba6-0': im=im.crop((3,4,496,334))
    if im.width>640: im.thumbnail((640,640))
    b=Image.fromarray(up.run(m,np.asarray(im)));b.thumbnail((2000,1600));b.save(I+o+'.jpg',quality=90);cut(b,o,o!='wall')

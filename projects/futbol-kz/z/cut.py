"""Вырезки: python3 z/cut.py имя=клип@сек … | имя=путь.jpg → public/cut/<имя>.webp (прозрачный фон, обрезано по герою) + лист"""
import sys,os,subprocess,io,numpy as np
sys.path.insert(0,'/home/user/video/projects/futbol-kz/tools-b1')
from matte import matte,P
from PIL import Image,ImageDraw
os.makedirs(P+'cut',exist_ok=True);L=[]
for a in sys.argv[2:]:
    n,_,s=a.partition('=')
    if '@' in s:
        c,t=s.split('@');f=P+(c if '/' in c else 'z/'+c)+'.mp4'
        im=Image.open(io.BytesIO(subprocess.run(['ffmpeg','-v','error','-ss',str(float(t)),'-i',f,'-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout)).convert('RGB')
    else: im=Image.open(P+s).convert('RGB')
    if max(im.size)>1600: im.thumbnail((1600,1600))
    m=np.clip((matte(im)-40)*255/175,0,255).astype(np.uint8);b=Image.fromarray(np.where(m>90,255,0).astype(np.uint8)).getbbox() or (0,0)+im.size
    o=Image.fromarray(np.dstack([np.asarray(im),m]),'RGBA').crop(b);o.save(P+f'cut/{n}.webp',quality=90);L.append((n,o,b,im.size));print(n,b,im.size,flush=True)
W=10;H=Image.new('RGB',(W*150,(len(L)+W-1)//W*190),(19,34,87))
for i,(n,o,_,_) in enumerate(L):
    o=o.copy();o.thumbnail((146,166));H.paste(o,(i%W*150,i//W*190+16),o);ImageDraw.Draw(H).text((i%W*150+3,i//W*190+2),n,fill='yellow')
H.save(sys.argv[1])

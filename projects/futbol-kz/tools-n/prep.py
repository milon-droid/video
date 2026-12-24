import sys;F='/home/user/video/projects/futbol-kz/';sys.path.insert(0,F+'tools-b1')
import matte as M,numpy as np,glob
from PIL import Image,ImageOps
exec(open('../v4/prep2.py').read().split("def cut")[0].split("up.load()")[0].replace('import up,matte as M','import matte as M')+"0") if 0 else None
src=open(F+'tools-n/prep2.py').read();exec(src[src.index('def half'):src.index('def cut')])
I=F+'remotion2/public/img/d-'
def cut(p,o,box=None,h=False,w=1300):
    im=Image.open(p).convert('RGB')
    if box: im=im.crop(box)
    if im.width<w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    elif im.width>1800: im=im.resize((1800,round(im.height*1800/im.width)),Image.LANCZOS)
    a=np.clip((M.matte(im)-40)*255/175,0,255).astype(np.uint8)
    q=np.dstack([(half(im)*235+12).astype(np.uint8)]*3) if h else np.asarray(im)
    r=Image.fromarray(np.dstack([q,a]));r=r.crop(Image.fromarray((a>60).astype(np.uint8)*255).getbbox());r.save(I+o+'.png');print(o,r.size,flush=True)
def full(p,o,box=None,w=1800):
    im=Image.open(p).convert('RGB')
    if box: im=im.crop(box)
    if im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(I+o+'.jpg',quality=92);print(o,im.size,flush=True)
G=lambda s:glob.glob(s)[0]
cut(G('ph2/aman-35189*'),'call');full(G('ph2/aman-35189*'),'call')
cut('ph/s2.webp','chel');full('ph/t1.webp','chel');cut('ph/t3.webp','kai');full('ph/t3.webp','kai');cut('ph/t6.webp','kai2',h=True);full('ph/t6.webp','kai2')
cut('ph/s5.jpg','bye');full('ph/s5.jpg','bye');cut('ph/s4.jpg','run')
full(G('ph2/kai-903af*'),'logo');full('ph/yt-1jFwkoSiDGI-maxres2.jpg','grad',(434,0,846,720));full('ph/yt-1jFwkoSiDGI-maxres1.jpg','grad2',(434,0,846,720))
full('ph/yt-j-Cgz_ATyCE-maxres2.jpg','int');cut('ph/yt-j-Cgz_ATyCE-maxres2.jpg','int')
cut(G('ph2/giorno-3e2d1*'),'hart',(0,0,800,895),h=True);cut('ph/g5.jpg','ces',h=True);full('ph/g5.jpg','ces')
full(G('ph2/spe-867bf*'),'sta',w=2560);full('ph/i1.jpg','sta2');full(G('ph2/sea-a61f0*'),'cup');full('ph/i3.jpg','vip');full(G('ph2/kate-bdfcd*'),'kate');full('ph/i2.jpg','fans');full('ph/i4.jpg','semm');cut('ph/g1.jpg','duo')

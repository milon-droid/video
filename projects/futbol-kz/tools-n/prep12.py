import sys;F='/home/user/video/projects/futbol-kz/';sys.path.insert(0,F+'tools-b1')
import matte as M,numpy as np
from PIL import Image
I=F+'remotion2/public/img/g-'
def cut(p,o,box=None,w=1300):
    im=Image.open(p).convert('RGB')
    if box: im=im.crop(box)
    im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    a=np.clip((M.matte(im)-40)*255/175,0,255).astype(np.uint8)
    r=Image.fromarray(np.dstack([np.asarray(im),a]));r=r.crop(Image.fromarray((a>60).astype(np.uint8)*255).getbbox());r.save(I+o+'.png');print(o,r.size,flush=True)
cut('keep/kerw.jpg','kerw');cut('keep/mckc.jpg','mckc');cut('keep/wb.jpg','row');cut('keep/md1-9daa8.jpg','harry');cut('keep/md1-4fb1e.jpg','mad');cut('keep/pen.jpg','pen0');cut('keep/messi.jpg','messi')

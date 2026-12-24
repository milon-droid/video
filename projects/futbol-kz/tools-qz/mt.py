import sys;sys.path.insert(0,'/home/user/video/projects/futbol-kz/tools-b1')
import matte as M,numpy as np,subprocess
from PIL import Image
I='/home/user/video/projects/futbol-kz/remotion2/public/img/'
subprocess.run(['ffmpeg','-v','error','-y','-ss','1.5','-i',I+'../rv/q-e_dog.mp4','-frames:v','1','art/dog.jpg'])
for n,o,box in(('dog','dog',None),('ea4-0','eagle',None),('ea5-1','x',None),('ea5-0','eagle5',None),('ea2-2','eagle2',None),('hu4-0','brown',None),('vg2-0','vg',None),('ev1-4','team',None),('sh3-0','shef',None)):
    if o=='x':continue
    im=Image.open(f'art/{n}.jpg').convert('RGB');im.thumbnail((1900,1500));a=np.clip((M.matte(im)-40)*255/175,0,255).astype(np.uint8);r=Image.fromarray(np.dstack([np.asarray(im),a]));bb=Image.fromarray((a>60).astype(np.uint8)*255).getbbox();r=r.crop(bb);r.save(f'{I}z-{o}.png');im.save(f'{I}z-{o}.jpg',quality=90);print(o,r.size,im.size,flush=True)

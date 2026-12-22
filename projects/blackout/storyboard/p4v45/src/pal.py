# две палитры по яркости кадра F06 → k/pal1.jpg, k/pal2.jpg
import os,numpy as np
from PIL import Image
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/k/'
def pal(im,st,k):
    a=np.asarray(im.convert('RGB'),np.float32)/255; L=a@[.3,.59,.11]; C=np.stack([np.interp(L,[0,.13,.35,.68,1],[int(s[1+2*c:3+2*c],16)/255 for s in st]) for c in range(3)],-1)
    w=k*(1-.35*(a.max(-1)-a.min(-1))[...,None]); return Image.fromarray(((a*(1-w)+C*w).clip(0,1)*255).astype(np.uint8))
f=Image.open(D+'F06.jpg')
for n,c in {'pal1':['#04121a','#0d3a46','#3f6f6c','#f0a04a','#fff0cf'],'pal2':['#0c0716','#33194a','#8a2f56','#f2784a','#ffe6b0']}.items(): pal(f,c,.72).save(D+n+'.jpg',quality=90)

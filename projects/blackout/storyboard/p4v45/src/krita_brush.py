# кисти Krita (smoke, splat_dots, chalk_sparse) по кадру F07 → слои PNG + три палитры F06
import random,sys
import numpy as np
from PIL import Image,ImageFilter
S='/tmp/claude-0/s/539531042971/scratchpad/'; B=S+'kb/brushes/'; W,H=1440,2560; random.seed(4)
def tip(n):
    im=Image.open(B+n); 
    if 'A' in im.getbands() and np.asarray(im.getchannel('A')).min()<250: return im.getchannel('A')
    return Image.fromarray(255-np.asarray(im.convert('L')))
def layer(n,pts,col):
    t=tip(n); acc=np.zeros((H,W),np.float32)
    for x,y,r,o in pts:
        d=t.resize((int(2*r),int(2*r)),1).rotate(random.uniform(0,360)); a=Image.new('L',(W,H)); a.paste(d,(int(x-r),int(y-r))); acc=1-(1-acc)*(1-np.asarray(a,np.float32)/255*o)
    c=np.zeros((H,W,4),np.uint8); c[...,:3]=col; c[...,3]=(acc*255).clip(0,255); return Image.fromarray(c,'RGBA')
R=random.uniform
dust=layer('smoke.png',[(R(-60,W+60),1930+R(-150,130)-abs(i%26-13)*6,R(130,330),.09) for i in range(90)],(226,190,138)).filter(ImageFilter.GaussianBlur(2))
back=layer('smoke.png',[(R(100,W-100),R(900,1700),R(200,420),.1) for i in range(30)],(150,150,180)).filter(ImageFilter.GaussianBlur(4))
spr=layer('splat_dots.png',[(x+R(-190,190),2010+R(-170,120),R(35,120),.7) for x in (340,1090) for i in range(16)],(255,232,190))
base=Image.open(S+'bf/F07.jpg').convert('RGBA').resize((W,H))
dust.save('kd.png');back.save('kbk.png');spr.save('ks.png');base.save('kb.png')
def pal(im,stops,k):
    a=np.asarray(im.convert('RGB'),np.float32)/255; L=(a@[.3,.59,.11]); xs=[s[0] for s in stops]; C=np.stack([np.interp(L,xs,[int(s[1][1+2*c:3+2*c],16)/255 for s in stops]) for c in range(3)],-1)
    sat=(a.max(-1)-a.min(-1))[...,None]; w=k*(1-.35*sat); return Image.fromarray(((a*(1-w)+C*w).clip(0,1)*255).astype(np.uint8))
f=Image.open(S+'bf/F06.jpg')
P={'p1':['#04121a','#0d3a46','#3f6f6c','#f0a04a','#fff0cf'],'p2':['#0c0716','#33194a','#8a2f56','#f2784a','#ffe6b0']}
for n,c in P.items(): pal(f,list(zip([0,.13,.35,.68,1],c)),.72).save(S+n+'.jpg',quality=93)

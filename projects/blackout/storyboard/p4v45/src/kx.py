# кисти Krita (bundle, CC0) → слои PNG к кадрам F01, F03, F06, F07; порядок и режимы — в kx.json, собирает krita_layers.py
import random,json,sys,os
import numpy as np
from PIL import Image,ImageFilter
from gih import gih
S='/tmp/claude-0/s/539531042971/scratchpad/'; B=S+'kb/brushes/'; W,H=1440,2560; R=random.uniform
def tips(n):
    if n[-3:]in('gih','gbr'): return gih(n)
    im=Image.open(B+n)
    if 'A' in im.getbands() and np.asarray(im.getchannel('A')).min()<250: return [im.getchannel('A')]
    return [Image.fromarray(255-np.asarray(im.convert('L')))]
def layer(n,pts,col,mask=None,blur=0,rot=360,sx=1):
    T=tips(n); acc=np.zeros((H,W),np.float32)
    for x,y,r,o in pts:
        t=random.choice(T); d=t.resize((max(2,int(2*r*sx)),max(2,int(2*r))),1).rotate(R(-rot/2,rot/2),expand=True); w,h=d.size; x0,y0=int(x-w/2),int(y-h/2); a,b=max(0,x0),max(0,y0); c,e=min(W,x0+w),min(H,y0+h)
        if c<=a or e<=b: continue
        p=np.asarray(d,np.float32)[b-y0:e-y0,a-x0:c-x0]/255*o; acc[b:e,a:c]=1-(1-acc[b:e,a:c])*(1-p)
    if mask is not None: acc*=mask
    v=np.zeros((H,W,4),np.uint8); v[...,:3]=col; v[...,3]=(acc*255).clip(0,255); im=Image.fromarray(v,'RGBA'); return im.filter(ImageFilter.GaussianBlur(blur)) if blur else im
Y,X=np.mgrid[0:H,0:W].astype(np.float32); ramp=lambda v,a,b:np.clip((v-a)/(b-a),0,1)
J={}
def out(k,base,ls):
    Image.open(S+'bf2/'+base+'.jpg').convert('RGBA').resize((W,H)).save(S+f'kx_{k}_0.png'); J[k]=[['Наш кадр',f'kx_{k}_0.png','normal']]
    for i,(n,im,m) in enumerate(ls,1): im.save(S+f'kx_{k}_{i}.png'); J[k].append([n,f'kx_{k}_{i}.png',m])
random.seed(5)
moon=ramp(np.hypot(X-1066,Y-240),69,80); sky=(1-ramp(Y,430,640))*moon
asp=ramp(Y,1660,1900)
out('sky','F01',[('Облака, акварель',layer('watercolor.gih',[(R(-100,W+100),R(60,520),R(170,400),.13) for _ in range(20)],(118,142,205),sky,1,60,1.9),'screen'),
 ('Асфальт, зерно',layer('floor.gih',[(R(0,W),R(1700,H),R(150,320),.13) for _ in range(60)],(150,165,205),asp,0,14,1.6),'screen'),
 ('Лужи',layer('water_still.gih',[(R(830,1090),R(1680,2350),R(90,200),.3) for _ in range(16)],(200,216,255),asp,0,6,1.6),'screen')])
random.seed(8)
hl=lambda x,y:.35+.65*np.exp(-(((x-770)/520)**2+((y-1150)/520)**2))
fl=lambda n,a,b,o:[(x,y,R(a,b),o*hl(x,y)) for x,y in ((R(0,W),R(0,2300)) for _ in range(n))]
out('snow','F06',[('Снег дальний',layer('chalk_round_hard.png',fl(900,3,6,1),(255,240,214)),'normal'),('Снег ближний',layer('chalk_round_hard.png',fl(150,8,14,1),(255,244,224),None,1.5),'normal'),('Снег у камеры',layer('smoke.png',fl(16,45,85,.55),(255,240,220),None,5),'normal')])
random.seed(3)
car=(1-ramp(X,960,1040))
out('breath','F03',[('Пар изо рта',layer('smoke.png',[(925+i*19+R(-10,10),1165-i*6+R(-14,14),26+i*8,.34) for i in range(15)],(226,232,246),None,3),'normal'),
 ('Грязь на пороге',layer('paint_splats.gih',[(R(0,1040),2420-abs(R(-300,300)),R(30,90),.55) for _ in range(46)],(92,74,56),car*ramp(Y,1980,2300)*(1-ramp(Y,2345,2385)),0),'multiply'),
 ('Разводы',layer('impressionism_brush.gih',[(R(0,1000),R(1560,2300),R(110,210),.13) for _ in range(30)],(120,112,112),car*ramp(Y,1500,1640)*(1-ramp(Y,2300,2370)),0,16,.7),'multiply')])
random.seed(4)
out('dust','F07',[('Дымка сзади',layer('smoke.png',[(R(100,W-100),R(900,1700),R(200,420),.08) for _ in range(30)],(150,150,180),None,4),'normal'),('Пыль',layer('smoke.png',[(R(-60,W+60),1930+R(-150,130),R(130,330),.09) for _ in range(90)],(226,190,138),None,2),'normal'),('Брызги',layer('splat_dots.png',[(x+R(-190,190),2010+R(-170,120),R(35,120),.7) for x in(340,1090) for _ in range(16)],(255,232,190)),'screen')])
json.dump(J,open(S+'kx.json','w'))

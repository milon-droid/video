"""Карта Британии и Бретани: рельеф terrarium (AWS) → assets/karta, ui/karta.js"""
import json,math,io,urllib.request as U,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
from PIL import Image
O='/home/user/video/projects/potter/pobeg/assets/karta/';import os;os.makedirs(O,exist_ok=True)
mx=lambda lo:(lo+180)/360; my=lambda la:(1-math.log(math.tan(math.radians(la))+1/math.cos(math.radians(la)))/math.pi)/2
DEM={}
def relief(z,x0,x1,y0,y1,name,vz,k=1.):
    def g(a):
        x,y=a
        for _ in range(3):
            try:return a,np.array(Image.open(io.BytesIO(U.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=20).read())).convert('RGB')).astype('f4')
            except Exception as e:er=e
        raise er
    H=np.zeros(((y1-y0+1)*256,(x1-x0+1)*256),'f4')
    with P(12) as ex:
        for (x,y),a in ex.map(g,[(x,y) for x in range(x0,x1+1) for y in range(y0,y1+1)]):H[(y-y0)*256:(y-y0+1)*256,(x-x0)*256:(x-x0+1)*256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    px=40075000*.65/(256*2**z);gy,gx=np.gradient(H*vz/px);n=np.sqrt(gx**2+gy**2+1);sh=(gx*.55+gy*.55+.75)/n;sh=np.clip(sh/.75,.45,1.45)[...,None]
    t=np.clip(H/ 1500,0,1)[...,None]**.6;lo,mi,hi=map(np.array,((126,150,96),(196,186,132),(238,226,200)));C=np.where(t<.5,lo+(mi-lo)*t*2,mi+(hi-mi)*(t*2-1))*sh
    if 1: d=np.clip(-H/3500,0,1)[...,None]**.5;C=np.where(H[...,None]<=0,np.array((38,86,118))*(1-.55*d)*np.clip(sh,.85,1.15),C)
    C=np.clip(C,0,255).astype('u1');DEM[name]=(H,x0,y0,2**z*256);im=Image.fromarray(C)
    if name.endswith('webp'):
        h,w=H.shape;yy,xx=np.mgrid[:h,:w];e=np.minimum(np.minimum(xx,w-1-xx),np.minimum(yy,h-1-yy));im.putalpha(Image.fromarray((np.clip(e/220,0,1)*255).astype('u1')))
    im.save(O+name,quality=86);n=2**z;return [x0/n,y0/n,(x1+1)/n,(y1+1)/n]

b1=relief(7,int(mx(-12)*128),int(mx(4)*128),int(my(54.5)*128),int(my(46)*128),'brit.jpg',7)
b2=relief(9,int(mx(-6.6)*512),int(mx(-2.4)*512),int(my(51.0)*512),int(my(47.6)*512),'manche.jpg',6)
T=dict(dar=(-3.8757,50.6136),kad=(-5.180,49.987),tev=(-4.7956,48.0717),bre=(-4.62,48.33),irl=(-9.6,51.65))
open(O+'../../ui/karta.js','w').write('const KR='+json.dumps(dict(b1=b1,b2=b2,t={k:[mx(a),my(b)] for k,(a,b) in T.items()})))

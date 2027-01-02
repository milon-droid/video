import math,subprocess,os,numpy as np
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageFilter,ImageDraw
import json
Image.MAX_IMAGE_PIXELS=None
Z=7;n=2**Z;LO0,LO1,LA0,LA1=10,90,-5,60
X=lambda lo:(lo+180)/360*n; Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*n
xs=range(int(X(LO0)),int(X(LO1))+1);ys=range(int(Y(LA1)),int(Y(LA0))+1)
def g(a):
    f=f'dem/{a[0]}_{a[1]}.png'
    for k in range(3):
        if os.path.exists(f) and os.path.getsize(f)>500:return
        subprocess.run(['curl','-s','-m','20','-o',f,f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{a[0]}/{a[1]}.png'])
with T(24) as p:list(p.map(g,[(x,y) for x in xs for y in ys]))
M=Image.new('RGB',(len(xs)*256,len(ys)*256))
for i,x in enumerate(xs):
    for j,y in enumerate(ys):M.paste(Image.open(f'dem/{x}_{y}.png').convert('RGB'),(i*256,j*256))
a=np.asarray(M,np.float32);h=a[...,0]*256+a[...,1]+a[...,2]/256-32768
PD=60;w,hh=(LO1-LO0)*PD,(LA1-LA0)*PD                                            # равнопромежуточная сетка 90 точек/°
cx=(np.array([X(LO0+(i+.5)/PD) for i in range(w)])-xs[0])*256;cy=(np.array([Y(LA1-(j+.5)/PD) for j in range(hh)])-ys[0])*256
E=h[np.clip(cy.astype(int),0,h.shape[0]-1)][:,np.clip(cx.astype(int),0,h.shape[1]-1)]
L=np.clip(E,0,None);gy,gx=np.gradient(L*1.0);sl=.0026;nx,ny,nz=-gx*sl,-gy*sl,np.ones_like(L);q=np.sqrt(nx**2+ny**2+nz**2);sh=(nx*-.55+ny*-.55+nz*.63)/q;sh=np.clip(sh/.63,0,1.9)[...,None]
bm=Image.open('dl/world.jpg').crop(((LO0+180)*60,(90-LA1)*60,(LO1+180)*60,(90-LA0)*60)).resize((w,hh),Image.LANCZOS);b=np.asarray(bm,np.float32)/255
sea=(E<=0)&(b[...,2]>b[...,0]*1.15);
g_=b.mean(2,keepdims=True);land=(g_+(b-g_)*.75)*np.array([1,.97,.92])*(.30+.72*sh);dp=np.clip(-E/3500,0,1)[...,None];wat=np.array([.055,.135,.20])*(1-dp)+np.array([.02,.05,.09])*dp
s=np.asarray(Image.fromarray((sea*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.2)),np.float32)[...,None]/255
O=np.clip((land*.95)*(1-s)+wat*s,0,1);A='/home/user/video/projects/iran/assets/img/'
Image.fromarray((O**.95*255).astype('uint8')).save(A+'map_sat.jpg',quality=93)
pl=np.array([.84,.75,.58])*(.34+.66*sh);pw=np.array([.47,.56,.56])*np.ones_like(pl);Image.fromarray((np.clip(pl*(1-s)+pw*s,0,1)*255*.92).astype('uint8')).save(A+'map_paper.jpg',quality=93)
Image.fromarray((np.clip(L/5600,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.5)).resize((w//3,hh//3),Image.LANCZOS).save(A+'map_h.png')
G=json.loads(open('/home/user/video/projects/iran/src/geo.js').read()[11:]);m=Image.new('L',(w,hh),0);d=ImageDraw.Draw(m)
for r in G['Iran']:d.polygon([((x-LO0)*PD,(LA1-y)*PD) for x,y in r],fill=255)
m.filter(ImageFilter.GaussianBlur(.8)).save(A+'map_mask.png');print(w,hh,E.min(),E.max())

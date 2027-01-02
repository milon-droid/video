"""Передний план с прозрачностью: pump (силуэт качалки, по кадрам) и teh (горы и город, камера неподвижна)."""
import numpy as np,os
from PIL import Image,ImageFilter
from concurrent.futures import ThreadPoolExecutor as T
B='assets/ff/';os.makedirs(B+'pump_m',exist_ok=True)
def ss(x,a,b):x=np.clip((x-a)/(b-a),0,1);return x*x*(3-2*x)
def go(f):
    a=np.asarray(Image.open(B+'pump/'+f).convert('RGB')).astype(float);l=a@[.3,.59,.11]
    m=1-ss(l,48,82);m=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8))
    o=Image.fromarray(a.astype('uint8'));o.putalpha(m);o.save(B+'pump_m/'+f.replace('.jpg','.webp'),quality=88,method=2)
with T(4) as p:list(p.map(go,sorted(os.listdir(B+'pump'))))
# гребень гор: путь с самым сильным перепадом яркости сверху вниз
G=np.interp(np.arange(1600),np.array([0,90,280,310,370,420,500,560,650,800])*2,np.array([238,230,238,262,258,252,250,258,265,267])*2) # примерный гребень, ниже уточняется
N=range(1,260,26);a=np.mean([np.asarray(Image.open(f'{B}teh/{i:04d}.jpg').convert('RGB')).astype(float) for i in N],0)
q=Image.fromarray(a.astype('uint8')).filter(ImageFilter.GaussianBlur(3));g=np.asarray(q).astype(float);s=g[:,:,2]-g[:,:,0];h,w=s.shape
d=np.zeros_like(s);d[6:-6]=s[:-12]-s[12:];y0,y1=int(h*.42),int(h*.66);e=-d[y0:y1];e+=np.where(abs(np.arange(y0,y1)[:,None]-G[None])>14,1e3,0);c=e.copy();P=np.zeros(c.shape,int)
for x in range(1,w):
    b=np.stack([np.roll(c[:,x-1],k)+abs(k)*.6 for k in(-2,-1,0,1,2)]);j=b.argmin(0);P[:,x]=np.array([-2,-1,0,1,2])[j];c[:,x]+=b.min(0)
y=int(c[:,-1].argmin());R=np.zeros(w)
for x in range(w-1,-1,-1):R[x]=y+y0;y=int(np.clip(y-P[y,x],0,y1-y0-1))
R=np.convolve(np.pad(R,8,'edge'),np.ones(17)/17,'valid');Y=np.arange(h)[:,None];m=ss(Y-R[None],-3,3)
o=Image.open(B+'teh/0100.jpg').convert('RGB');o.putalpha(Image.fromarray((m*255).astype('uint8')));o.save('assets/img/teh_m.webp',quality=92);print('гребень',R.min()/h,R.max()/h)

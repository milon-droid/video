# Ретушь мяча: за левым стеклом шла лишняя чёрная лента → чистая белая кожа (зеркало правого стекла, свет подогнан). python3 brand/v3/retush.py
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
from scipy.ndimage import gaussian_filter as G
import sys
S='brand/oblozhka/dop.jpg';im=Image.open(sys.argv[1] if len(sys.argv)>1 else S).convert('RGB');k=im.width/2160;ox,oy=380*k,1800*k
a=np.asarray(im).astype('f4');H,W=a.shape[:2];y0,x0=int(oy),int(ox);c=a[y0:y0+1000,x0:x0+1500].copy();h,w=c.shape[:2]
AX=int(1372*k);m=c[:,::-1][:, w-1-AX if AX<w else 0:];mir=np.zeros_like(c);n=min(w,AX);mir[:,:n]=c[:,AX-np.arange(n)]
def ell(cx,cy,rx,ry,rot,f):
    i=Image.new('L',(w,h),0);ImageDraw.Draw(i).ellipse([cx-rx,cy-ry,cx+rx,cy+ry],fill=255);return np.asarray(i.rotate(rot,center=(cx,cy)).filter(ImageFilter.GaussianBlur(f))).astype('f4')/255
M=ell(354*k,358*k,211*k,180*k,-8,3);yy=np.arange(h)[:,None]/k;M=M*np.clip((505-yy)/45,0,1)
base=np.array([236,232,226],'f4');lum=mir.mean(2,keepdims=True)
gain=np.clip(1+(.10*(1-np.abs(np.arange(w)/k-354)/300)),1,1.1)[None,:,None]
o=c*(1-M[...,None])+np.clip(mir*gain,0,252)*M[...,None]
a[y0:y0+1000,x0:x0+1500]=o;Image.fromarray(a.clip(0,255).astype('u1')).save('brand/oblozhka/dop2.jpg',quality=96)
# кусочек ленты над оправой
import cv2
b=a.clip(0,255).astype('u1')[y0:y0+1000,x0:x0+1500].copy();fx,fy=zip((380,161),(400,163),(422,166),(446,173),(470,183),(490,195),(505,205),(525,220))
xx,yy=np.meshgrid(np.arange(w)/k,np.arange(h)/k);L_=np.interp(xx,fx,fy)
def poly(q): i=Image.new('L',(w,h),0);ImageDraw.Draw(i).polygon([(x*k,y*k) for x,y in q],fill=255);return np.asarray(i.filter(ImageFilter.GaussianBlur(2.2))).astype('f4')/255
up=poly(((385,166),(410,148),(449,127),(458,130),(478,146),(500,160),(516,180),(530,215),(500,230)))*np.clip((L_-6-yy)/2,0,1)
dn=np.asarray(Image.fromarray((poly(((392,160),(440,170),(500,195),(515,230),(478,222),(430,200),(400,186)))*255).astype('u1')).filter(ImageFilter.GaussianBlur(7))).astype('f4')/255*np.clip((yy-L_-6)/2,0,1)
q=b.astype('f4');q=q*(1-up[...,None])+np.array([247,243,238],'f4')*(1-.05*np.clip((xx-430)/80,0,1))[...,None]*up[...,None];q=q*(1-dn[...,None])+np.array([222,219,216],'f4')*dn[...,None]
br=((q[...,0]-q[...,2]>14)&(q.mean(2)<175)&(xx>388)&(xx<512)&(yy>L_-16)&(yy<L_-1)).astype('f4');br=np.clip(G(br,1.6)*1.7,0,1)[...,None];q=q*(1-br)+np.array([243,238,232],'f4')*br # коричневый край оправы
a[y0:y0+1000,x0:x0+1500]=q;Image.fromarray(a.clip(0,255).astype('u1')).save('brand/oblozhka/dop2.jpg',quality=96)

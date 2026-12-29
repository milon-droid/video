"""Слои заставки из лого: кисть «шака», предплечье, рука с карточкой (без карточки) → remotion2/public/zs/*.png (квадрат 1400, общие координаты)"""
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as nd
N=1400;K=N/700
im=np.asarray(Image.open('../brand/v3/src-final.png').convert('RGB').resize((N,N),Image.LANCZOS)).astype(int)
r,g,b=im[...,0],im[...,1],im[...,2];red=(r>120)&(g<70)&(b<80);lum=im.max(2)
white=(lum>60)&~red
def sil(m,c=9):
    p=np.pad(m,40);p=nd.binary_closing(p,nd.generate_binary_structure(2,2),iterations=c);p=nd.binary_fill_holes(p)[40:-40,40:-40]
    l,n=nd.label(p);s=nd.sum(p,l,range(1,n+1));return np.isin(l,1+np.where(s>4000)[0])
def poly(P):
    q=Image.new('L',(N,N));ImageDraw.Draw(q).polygon([(x*K,y*K) for x,y in P],fill=255);return np.asarray(q)>0
def save(name,m,arr):
    a=Image.fromarray((m*255).astype('u1')).filter(ImageFilter.GaussianBlur(1))
    o=Image.fromarray(arr.astype('u1')).convert('RGBA');o.putalpha(a);o.save(f'public/zs/{name}.png');print(name,o.getbbox())
L=np.zeros((N,N),bool);L[:,:int(345*K)]=1
cut=[(0,0),(345,0),(345,390),(208,388),(170,384),(135,376),(108,364),(0,355)]
up=poly(cut)
save('shaka',sil(white&L&up),im);save('arm',sil(white&L&~up),im)
R=~L;card=poly([(368,146),(572,146),(572,430),(368,430)])
# рука: всё белое справа + тёмный палец с обводкой поверх карточки; красное убираем
h=sil(white&R,7);th=nd.binary_dilation(nd.binary_opening(white&card,iterations=1),iterations=5)
h=(h&~card)|(card&(nd.binary_fill_holes(th)|(h&~red)));arr=im.copy();arr[red]=0
m=nd.binary_opening(h&~(red&~nd.binary_erosion(h,iterations=3)),iterations=4);save('hand',m,arr)
# предплечья длиннее: нижний участок вытянут вдоль руки (холст 2000×2300)
def ext(name,y0,y1,k,H=2300,M=2000):
    a=np.asarray(Image.open(f'public/zs/{name}.png')).astype('f4');a=np.pad(a,((0,0),(0,M-N),(0,0)));o=np.zeros((H,M,4),'f4');o[:y0]=a[:y0]
    for y in range(y0,H):
        s=y0+(y1-y0)*(y-y0)/(H-y0);dx=k*(y-s);xs=np.arange(M)-dx;i=int(s);row=a[i]
        o[y]=np.stack([np.interp(xs,np.arange(M),row[:,c],left=0,right=0) for c in range(4)],1)
    Image.fromarray(o.clip(0,255).astype('u1')).save(f'public/zs/{name}-l.png')
def ctr(n,y):
    r=np.where(np.asarray(Image.open(f'public/zs/{n}.png'))[y,:,3]>128)[0];return (r[0]+r[-1])/2
for n,y0,y1 in(('arm',950,1330),('hand',1190,1390)):
    k=(ctr(n,y1)-ctr(n,y0))/(y1-y0);print(n,k);ext(n,y0,y1,k)

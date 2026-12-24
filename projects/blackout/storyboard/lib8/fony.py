"""Рисованные фоны арки: небо ступенями, облака, звёзды, снег/степь в перспективе, рельеф по настоящим высотам. python3 fony.py [имя…]"""
import sys,os,io,math,urllib.request,numpy as np
from PIL import Image,ImageFilter
O='/home/user/video/projects/blackout/remotion/public/arka/'; W,H=1080,1920
def h2(c): return np.array([int(c[i:i+2],16) for i in(1,3,5)],float)
def noise(h,w,sy,sx,r): 
    g=r.random((h//sy+3,w//sx+3)); return np.asarray(Image.fromarray((g*255).astype('uint8')).resize(((w//sx+3)*sx,(h//sy+3)*sy),3),float)[:h,:w]/255
def fbm(h,w,sy,sx,r,o=5): 
    a=np.zeros((h,w));k=1;t=0
    for i in range(o): a+=k*noise(h,w,max(2,sy>>i),max(2,sx>>i),r);t+=k;k*=.52
    return a/t
def grad(st,n):
    ys=[s[0] for s in st]; c=np.array([h2(s[1]) for s in st]); y=np.linspace(0,1,n); return np.stack([np.interp(y,ys,c[:,i]) for i in range(3)],1)
def step(x,n): f=x*n; b=np.floor(f); u=f-b; return (b+1/(1+np.exp(-(u-.5)*16)))/n
def sky(hz,st,r,cl=None,stars=0,sun=None):
    a=np.repeat(grad(st,hz)[:,None],W,1)
    if stars:
        s=np.zeros((hz,W)); n=int(stars); ys=(r.random(n)**1.25*hz).astype(int); xs=(r.random(n)*W).astype(int); s[ys,xs]=r.random(n)**3
        big=np.asarray(Image.fromarray((s*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)),float)/255*5+s*.8; a+=np.clip(big,0,1)[...,None]*h2('#dfe8ff')*.9
    if sun:
        x,y,c,rad=sun; yy,xx=np.mgrid[:hz,:W]; d=np.hypot(xx-x,(yy-y)*1.25); a+=(np.exp(-d/rad)*.95)[...,None]*h2(c)
    if cl:
        c,cov,lo=cl; n=fbm(hz,W,240,620,r); y=np.linspace(0,1,hz)[:,None]; m=np.clip((n-(1-cov)*.62-.18)*4.4,0,1); m=step(m,3)*(lo+(1-lo)*y); a=a*(1-m[...,None])+h2(c)*m[...,None]
        e=np.clip(m-np.roll(m,-9,0),0,1); a+=e[...,None]*(h2(st[-1][1])*.9)
    return a
def ground(h,st,r,bump=.18,sc=90,road=None,vx=540):
    y=np.arange(h)+1.; z=h/y; a=np.repeat(grad(st,h)[:,None],W,1); u=(np.arange(W)-vx)[None]*z[:,None]; v=z[:,None]*h
    t=fbm(1024,1024,128,128,r); n=t[(v*1.1).astype(int)%1024,(u*.5+4000).astype(int)%1024]; n2=t[(v*4.1).astype(int)%1024,(u*2.1+9000).astype(int)%1024]
    f=np.clip(y/h*2.2,0,1)[:,None]; n=step(n,5)*.72+n2*.28; a*=(1+(n-.5)*2*bump*f)[...,None]
    return a
def bake(n,hz,sk,gr,gst,seed=1,bump=.2,post=None):
    r=np.random.default_rng(seed); a=np.concatenate([sky(hz,gr=None,**sk) if 0 else sky(hz,sk['st'],r,sk.get('cl'),sk.get('stars',0),sk.get('sun')),ground(H-hz,gst,r,bump)]); 
    if post: a=post(a,r)
    a+=np.random.default_rng(9).normal(0,1.6,a.shape[:2])[...,None]; Image.fromarray(np.clip(a,0,255).astype('uint8')).save(O+n+'.jpg',quality=93)
def ridge(y0,amp,c,seed,soft=0,snow=None):
    def f(a,r):
        q=np.random.default_rng(seed); x=np.arange(W); l=y0-amp*fbm(8,W,2,260,q,6)[3]; yy=np.arange(H)[:,None]; m=(yy>l[None])&(yy<y0+4); s=np.clip((yy-l[None])/amp,0,1); col=h2(c)[None,None]*(1-.0*s[...,None])
        if snow: t=fbm(H,W,60,50,q)[...]; g=(s<.42+t*.3-.15)&(t>.47); col=np.where(g[...,None],h2(snow),col)
        fog=np.clip(s*soft,0,1)[...,None]; col=col*(1-fog)+a[max(0,y0-8)][None]*fog; return np.where(m[...,None],col,a)
    return f
def seq(*f):
    def g(a,r):
        for k in f:a=k(a,r)
        return a
    return g
def tile(z,x,y):
    p=f'/tmp/claude-0/s/539531042971/scratchpad/M/t_{z}_{x}_{y}.png'
    if not os.path.exists(p): open(p,'wb').write(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read())
    q=np.asarray(Image.open(p).convert('RGB'),float); return q[...,0]*256+q[...,1]+q[...,2]/256-32768
def dem(lat,lon,z,n):
    k=2**z; x=int((lon+180)/360*k); y=int((1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*k); return np.concatenate([np.concatenate([tile(z,x+i,y+j) for i in range(-n,n+1)],1) for j in range(-n,n+1)],0)
B={
'zarya':lambda:bake('zarya',1060,dict(st=[(0,'#16254e'),(.45,'#4a4a86'),(.72,'#c0688a'),(.9,'#ff9a68'),(1,'#ffd98a')],cl=('#5a3a68',.62,.2),stars=260,sun=(540,1050,'#ffb060',210)),None,[(0,'#e8a88c'),(.12,'#9a7090'),(.5,'#4a3e66'),(1,'#1c1a38')],3,.26,ridge(1062,46,'#5a406e',4)),
'noch':lambda:bake('noch',1180,dict(st=[(0,'#050a1e'),(.6,'#0f1e48'),(1,'#2c4478')],cl=('#0a1230',.42,.1),stars=2600),None,[(0,'#26365e'),(.2,'#18223e'),(1,'#070a16')],5,.3,ridge(1182,60,'#0c1530',7)),
'zakat':lambda:bake('zakat',1240,dict(st=[(0,'#2a1840'),(.4,'#8a2e4a'),(.75,'#ee5a34'),(1,'#ffc04a')],cl=('#4a1838',.66,.35),sun=(540,1180,'#ffa030',260)),None,[(0,'#c0502e'),(.15,'#5a2030'),(1,'#120810')],11,.25),
'sneg':lambda:bake('sneg',900,dict(st=[(0,'#8e9cb0'),(.7,'#c2cad4'),(1,'#dcdfe2')],cl=('#a4afc0',.5,.4)),None,[(0,'#dcdfe2'),(.2,'#ccd4de'),(1,'#8c9cb6')],13,.12),
'burya':lambda:bake('burya',1420,dict(st=[(0,'#3a2418'),(.5,'#8a5428'),(1,'#e0a050')]),None,[(0,'#b07438'),(.3,'#6a4220'),(1,'#20140c')],17,.3),
'aral':lambda:bake('aral',1200,dict(st=[(0,'#0e1a3a'),(.5,'#2e5a80'),(.85,'#e0a080'),(1,'#ffe0a8')],cl=('#26406a',.55,.2),stars=500,sun=(230,1190,'#ffc080',170)),None,[(0,'#e0b890'),(.15,'#a88a7c'),(.6,'#54506a'),(1,'#1a1a30')],19,.3),
'gorod':lambda:bake('gorod',1100,dict(st=[(0,'#070d20'),(.7,'#1a2a50'),(1,'#36507c')],cl=('#101c3c',.6,.3),stars=500),None,[(0,'#2a3a58'),(.3,'#141c30'),(1,'#060810')],23,.2),
}
def relief():
    d=dem(43.2,76.95,10,2); np.save('/tmp/claude-0/s/539531042971/scratchpad/M/dem_alm.npy',d); print(d.shape,d.min(),d.max())
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    for k in (sys.argv[1:] or [*B]): B[k]()
    if not sys.argv[1:]: relief()

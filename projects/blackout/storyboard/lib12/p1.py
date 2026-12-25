# Terrain Tiles, NASA, rembg: python p1.py <куда> terrain|nasa|rembg
import sys,os,glob,numpy as np,cv2; from PIL import Image,ImageDraw,ImageFont
O,K=sys.argv[1:3]; H0=os.path.dirname(os.path.abspath(__file__)); S='/tmp/claude-0/s/539531042971/scratchpad/N/'; D=S+'d/'; W,H=480,600; F=H0+'/../../remotion/public/fonts/Rubik-VF.ttf'
sys.path.insert(0,H0+'/../lib9'); from kist import kist
def tx(a,s,x,y,z=22,c=(255,255,255),an='ls'):
    im=Image.fromarray(a.clip(0,255).astype('u1')); f=ImageFont.truetype(F,z); f.set_variation_by_axes([700]); ImageDraw.Draw(im).text((x,y),s,c,f,an,stroke_width=max(2,z//8),stroke_fill=(10,13,24)); return np.asarray(im).astype(float)
def sv(n,i,a): Image.fromarray(np.asarray(a).clip(0,255).astype('u1')).save(f'{O}/{n}-{i}.jpg',quality=88)
def fit(a,x=.5,y=.5,z=1.,w=W,h=H):
    k=max(w/a.shape[1],h/a.shape[0])*z; b=cv2.resize(a,(round(a.shape[1]*k),round(a.shape[0]*k)),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC); X,Y=int((b.shape[1]-w)*x),int((b.shape[0]-h)*y); return b[Y:Y+h,X:X+w]
rd=lambda f:np.asarray(Image.open(f).convert('RGB'))
SP=np.asarray(Image.open(S+'e/sp.png'))
def sprite(n): return SP[n//7*520:n//7*520+520,n%7*300:n%7*300+300].astype(float)
def put(a,s,x,y,h,b=1.,flip=0):
    k=h/490; s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); s=s[:,::-1] if flip else s; X,Y=int(x-s.shape[1]/2),int(y-500*k); y0,x0=max(0,-Y),max(0,-X); y1,x1=min(s.shape[0],H-Y),min(s.shape[1],W-X); q=s[y0:y1,x0:x1]; al=q[...,3:]/255; r=a[Y+y0:Y+y1,X+x0:X+x1]; r[:]=r*(1-al)+q[...,:3]*b*al; return a
if K=='terrain':
    def dem(n):
        q=[[rd(f'{D}t-{n}-{i}{j}.png').astype(float) for i in range(2)] for j in range(3)]; a=np.vstack([np.hstack(r) for r in q]); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
    def crop(z,x=0,y=0,w=480): return cv2.resize(z[y:y+int(w*1.25),x:x+w].astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)
    def sh(z,k=1.,az=315):
        gy,gx=np.gradient(z*k); l=np.array([np.sin(np.radians(az)),-np.cos(np.radians(az)),1.1]); l/=np.linalg.norm(l); n=np.dstack([-gx,-gy,np.ones_like(z)]); n/=np.linalg.norm(n,axis=2,keepdims=True); return (n@l).clip(0,1)
    def ramp(z,c,lo=None,hi=None):
        lo=np.percentile(z,1) if lo is None else lo; hi=np.percentile(z,99) if hi is None else hi; t=((z-lo)/(hi-lo)).clip(0,1); p=np.linspace(0,1,len(c)); c=np.array([[int(q[i:i+2],16) for i in (1,3,5)] for q in c]); return np.dstack([np.interp(t,p,c[:,i]) for i in range(3)])
    def persp(z,c,sky,hs=.12,far=560,cam=260,eye=None,fog=.8,hor=250):   # вид с высоты: столбики от дальнего к ближнему
        a=np.zeros((H,W,3)); a[:]=np.linspace(np.array(sky[0]),np.array(sky[1]),H)[:,None]; top=np.full(W,H,int); n=z.shape[0]; e=eye if eye is not None else np.percentile(z,99)*1.02
        for d in np.arange(14,far,.8):
            y=n-1-int(d); 
            if y<0: break
            xs=(np.arange(W)-W/2)*d/cam+z.shape[1]/2; ok=(xs>=0)&(xs<z.shape[1]-1); xi=xs.clip(0,z.shape[1]-1).astype(int); Y=(hor+(e-z[y,xi])*hs*cam/d).astype(int).clip(0,H); f=min(1,(d/far)**1.4*fog); col=c[y,xi]*(1-f)+np.array(sky[1])*f
            for x in np.nonzero(ok&(Y<top))[0]: a[Y[x]:top[x],x]=col[x]; top[x]=Y[x]
        return a
    m=dem('medeu'); ch=dem('charyn'); t=dem('turk'); kh=dem('khan'); mg=dem('mang'); al=dem('almaty'); ar=dem('aral')
    a=crop(m,10,80); sv('terrain',1,tx(ramp(a,['#2e4a3a','#6a8a58','#b8a878','#f4f4f8'])*(.35+.95*sh(a,.05))[...,None],'горы над Медеу',20,40))
    z=m[:, :]; c=ramp(z,['#3a5a48','#7a9068','#c8c0a8','#ffffff'])*(.35+.95*sh(z,.05))[...,None]; sv('terrain',2,tx(persp(z,c,((60,90,160),(230,200,190)),.10,640,300,z.max()*1.0,.75,210),'те же горы с высоты',20,40))
    a=crop(ch,16,60); sv('terrain',3,tx(ramp(a,['#5a2a1c','#a85a34','#d89a60','#e8d0a0'])*(.3+1.*sh(a,.09))[...,None],'Чарынский каньон',20,40))
    a=crop(m,10,80); g=np.full((H,W,3),(238,228,206),float); s=50; lv=np.floor(a/s); e=(lv!=np.roll(lv,1,0))|(lv!=np.roll(lv,1,1)); b=np.floor(a/250); e2=(b!=np.roll(b,1,0))|(b!=np.roll(b,1,1)); e2=cv2.dilate(e2.astype('u1'),np.ones((2,2)))>0; g[e]=(176,120,80); g[e2]=(110,56,30); sv('terrain',4,tx(g,'линии высот для карты Алихана',20,40,20))
    r=al[70:760,250]; r=cv2.GaussianBlur(al.astype('f4'),(0,0),2)[60:760,250]; g=np.zeros((H,W,3)); g[:]=np.linspace(np.array((70,100,170)),np.array((236,190,170)),H)[:,None]; q=np.interp(np.linspace(0,len(r)-1,W),range(len(r)),r); y=520-(q-q.min())/(q.max()-q.min())*360
    for x in range(W): g[int(y[x]):,x]=(52,44,72); g[int(y[x]):int(y[x])+5,x]=(255,214,120)
    g=tx(g,f'{int(q.min())} м',16 if q[0]<q[-1] else 460,570,20,(255,214,120),'ls' if q[0]<q[-1] else 'rs'); g=tx(g,f'{int(q.max())} м',460,int(y.min())-14,20,(255,214,120),'rs'); sv('terrain',5,tx(g,'подъём от города в горы',20,40))
    a=crop(ar,16,60); lo,hi=np.percentile(a,[2,98]); c=ramp(a,['#c8a070','#d8bc90','#e8dab8','#f4ecd8'])*(.55+.6*sh(a,.1))[...,None]; w3=W//3
    for i,l in enumerate((53,42,30)): 
        mk=a[:,i*w3:(i+1)*w3]; 
    g=np.zeros((H,W,3)); b=cv2.resize(ar.astype('f4'),(W,768*W//512)); 
    for i,l in enumerate((53,40,29)): p=cv2.resize(ar.astype('f4'),(W,720))[260:458]; q=ramp(p,['#c8a070','#d8bc90','#e8dab8','#f4ecd8'],20,140)*(.55+.6*sh(p,.1))[...,None]; q[p<l]=(44,110,170); g[i*200:i*200+198]=q; g=tx(g,f'вода на {l} м',16,i*200+34,20)
    sv('terrain',6,g)
    a=crop(m,10,80); v=np.zeros((H,W),bool); ox,oy=250,430; h0=a[oy,ox]+30
    for th in np.linspace(0,2*np.pi,2400):
        mx=-9; 
        for d in range(2,620):
            x,y=int(ox+np.cos(th)*d),int(oy+np.sin(th)*d)
            if not(0<=x<W and 0<=y<H): break
            s=(a[y,x]-h0)/d
            if s>=mx: mx=s; v[y,x]=1
    v=cv2.morphologyEx(v.astype('u1'),cv2.MORPH_CLOSE,np.ones((3,3)))>0; c=ramp(a,['#26304a','#48587c','#8a98b8'])*(.35+.95*sh(a,.05))[...,None]; c[v]=c[v]*.5+np.array((255,190,70))*.5; cv2.circle(c,(ox,oy),9,(255,80,60),-1); sv('terrain',7,tx(c,'жёлтое: откуда виден костёр',20,40,20))
    z=kh; c=ramp(z,['#28405a','#5a7090','#b8c4dc','#ffffff'])*(.3+1.*sh(z,.05))[...,None]; g=persp(z,c,((20,22,60),(250,150,110)),.075,620,320,z.max()*.98,.7,250); g=put(g,sprite(8),190,596,170,.45); g=put(g,sprite(10),250,596,132,.45); sv('terrain',8,tx(g,'Хан-Тенгри за спинами героев',20,40,20))
if K=='nasa':
    a=fit(rd(D+'g-aral1.jpg')); b=fit(rd(D+'g-aral2.jpg')); g=np.vstack([a[90:388],np.zeros((4,W,3),'u1')+10,b[90:388]]).astype(float); g=tx(g,'2003',20,40,30); sv('nasa',1,tx(g,'2023: моря почти нет',20,344,30))
    sv('nasa',2,tx(fit(rd(D+'g-aralp.jpg'),.6,.7,1.2).astype(float),'пыльная буря с дна Арала, 27.05.2018',16,36,18))
    sv('nasa',3,tx(fit(rd(D+'g-kznight.jpg'),.5,.6,1.)*1.7,'ночные огни Казахстана',20,40))
    g=fit(rd(D+'g-kznight.jpg'),.5,.6,1.).astype(float); y,x=np.mgrid[0:H,0:W]; bl=cv2.GaussianBlur(g.astype('f4'),(0,0),14); w=(((x-250)**2+(y-330)**2)**.5<200)[...,None]; sv('nasa',4,tx(np.where(w,bl*.5,g*1.7),'те же огни после удара',20,40))
    for i,(f,X,Y,Z,n) in enumerate((('n-20050409_exp11_08.jpg',.45,.5,1,'въезд в Байқоңыр'),('n-201205150004HQ.jpg',.5,.5,1,'старт «Союза» с Байқоңыра'),('n-jsc2013e017270.jpg',.35,.5,1.15,'зимняя степь, вертолёты'),('n-NHQ202104050002.jpg',.35,.6,1,'верблюды в посёлке'))):
        q=kist(cv2.cvtColor(fit(rd(D+f),X,Y,Z),4)); sv('nasa',5+i,tx(cv2.cvtColor(q,4).astype(float),n+', наша «кисть»',16,36,17))
if K=='rembg':
    import onnxruntime as ort; from rembg import remove,new_session; o=ort.SessionOptions(); o.intra_op_num_threads=2
    os.environ['U2NET_HOME']=S+'mod'; os.makedirs(S+'mod',exist_ok=True); se=new_session('isnet-general-use')
    def cut(a): return np.asarray(remove(Image.fromarray(a),session=se)).astype(float)
    def bgd(n,y=.5,b=1.): return fit(rd(H0+f'/../../remotion/public/arka/{n}'),.5,y).astype(float)*b
    def on(a,q,x,y,w,b=(1,1,1)):
        ys,xs=np.nonzero(q[...,3]>60); q=q[ys.min():ys.max()+1,xs.min():xs.max()+1]; k=w/q.shape[1]; q=cv2.resize(q,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); X,Y=int(x-q.shape[1]/2),int(y-q.shape[0]); y0,x0=max(0,-Y),max(0,-X); y1,x1=min(q.shape[0],H-Y),min(q.shape[1],W-X); q=q[y0:y1,x0:x1]; al=q[...,3:]/255; r=a[Y+y0:Y+y1,X+x0:X+x1]; r[:]=r*(1-al)+q[...,:3]*np.array(b)*al; return a
    ph=lambda n:rd(D+n); kr=lambda a:cv2.cvtColor(kist(cv2.cvtColor(a.astype('u1'),4)),4).astype(float); N=dict(b=ph('n-NHQ202607110058.jpg'),d=ph('n-NHQ201810080002.jpg'),r=ph('n-201205150004HQ.jpg'),k=ph('n-20050409_exp11_08.jpg'),s=ph('n-201305260008HQ.jpg')); C={k:cut(v) for k,v in N.items()}
    q=C['b']; a=np.full((H,W,3),0.); ch=(np.indices((H,W)).sum(0)//16%2)[...,None]*22+60; a[:]=ch; h=300; a[:h]=fit(N['b'],.5,.6,1.,W,h); a=on(a,q,240,586,300); sv('rembg',1,tx(tx(a,'фото',16,34,20),'вырезано за секунду',16,332,20))
    a=bgd('zakat.jpg',.4); a=on(a,q,300,560,380,(.55,.38,.42)); a=put(a,sprite(8),90,585,190,.45); sv('rembg',2,a)
    a=bgd('k-perehod.jpg',.4,1.25); a=on(a,C['d'],270,580,360,(.62,.56,.52)); sv('rembg',3,a)
    a=bgd('noch.jpg',.4); a=on(a,C['r'],250,470,92,(1.1,1,1)); a=put(a,sprite(7),110,596,170,.35); a=put(a,sprite(10),180,596,130,.35); sv('rembg',4,a)
    a=fit(rd(D+'n-NHQ202607110058.jpg'),.45,.5).astype(float); m=cut(fit(rd(D+'n-NHQ202607110058.jpg'),.45,.5)); bl=cv2.GaussianBlur(a.astype('f4'),(0,0),9); g=cv2.cvtColor(bl.astype('u1'),cv2.COLOR_RGB2GRAY)[...,None]*np.ones(3); al=m[...,3:]/255; sv('rembg',5,a*al+(g*.6)*(1-al))
    fr=[fit(rd(S+f's2/{n}.jpg'),.5,y,z) for n,y,z in (('g121.5',.5,1),('g168.2',.5,1),('g154.9',.5,1.1))]; mm=[cut(f) for f in fr]
    m=mm[0]; m[...,3]=((m[...,3]-90)*2.6).clip(0,255); a=np.full((H,W,3),(232,90,70),float); al=m[...,3:]/255; e=cv2.dilate(al[...,0].astype('f4'),np.ones((17,17)))[...,None]; a=a*(1-e)+255*e; sv('rembg',6,a*(1-al)+m[...,:3]*al)
    m=mm[1]; al=m[...,3:]/255; a=bgd('burya.jpg',.5); sv('rembg',7,a*(1-al)+m[...,:3]*np.array((1.1,.86,.62))*al)
    a=np.zeros((H,W,3)); a[:]=(24,34,64); 
    for i,c in enumerate(((255,90,70),(90,190,255),(255,210,90))): m=((mm[i][...,3]>150)*255.); sf=np.roll(m,(i-1)*120,1)[...,None]/255; a=255-(255-a)*(1-sf*np.array(c)/255*.85)
    sv('rembg',8,a)
print(K,'готово')

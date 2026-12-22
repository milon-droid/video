# Слои passes.py → рисованный кадр. python3 look.py <passes> <hatch> <paper.jpg> <rays.png> <куда> <ink|paint> <кадр…>
import sys,os,subprocess,tempfile,numpy as np,cv2
PS,HT,PP,RY,OUT,LOOK=sys.argv[1:7]; os.makedirs(OUT,exist_ok=True); W,H=1440,2560
hx=lambda s:np.array([int(s[i:i+2],16) for i in(4,2,0)],np.float32)/255
RAMP=[hx(c) for c in('0b1f33','15324a','2b4a66','544e68','8d697a','d08159','ffaa5e','ffd4a3','ffecd6')]   # SLSO8, Lospec
rs=np.random.RandomState(5)
def up(a,near=False): return cv2.resize(a.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST if near else cv2.INTER_CUBIC)
def tone(C,ex): x=np.maximum(C,0)*ex; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)   # ACES
def nz(s,sd=0): return cv2.resize(cv2.GaussianBlur(np.random.RandomState(sd).randn(H//s,W//s).astype(np.float32),(0,0),1.2),(W,H),interpolation=cv2.INTER_CUBIC)*2
def warp(a,k=2.2,sd=1,interp=cv2.INTER_LINEAR): yy,xx=np.mgrid[0:H,0:W].astype(np.float32); return cv2.remap(a,xx+nz(28,sd)*k,yy+nz(28,sd+1)*k,interp,borderMode=cv2.BORDER_REPLICATE)
def tile(n,sc): t=cv2.imread(f'{HT}/{n}.png',0).astype(np.float32)/255; t=cv2.resize(t,None,fx=sc,fy=sc,interpolation=cv2.INTER_AREA); return np.tile(t,(H//t.shape[0]+1,W//t.shape[1]+1))[:H,:W]
paper=cv2.resize(cv2.imread(PP,0).astype(np.float32),(W,H)); paper=(paper-cv2.GaussianBlur(paper,(0,0),60))/128
def rays(im,L,k):
    ray=cv2.imread(RY).astype(np.float32)/255; yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    L=sorted([l for l in L if l[2]>0 and l[3]!=2 and -.1<l[0]<1.1 and -.1<l[1]<1.1],key=lambda l:l[2])[:4]
    for x,y,z,t in L:
        if t==2 or z<0 or not(-.1<x<1.1 and -.1<y<1.1): continue
        r=min(.55,1.5/max(z,1)+.10)*(1 if t!=3 else .6); s=int(H*1.5); q=cv2.warpAffine(cv2.resize(ray[280:1000],(s,s)),np.float32([[1,0,x*W-s/2],[0,1,y*H-s/2]]),(W,H)); d=np.hypot(xx/W-x,(yy/H-y)*H/W); m=np.clip(1-d/r,0,1); im=1-(1-im)*(1-np.clip((q*.35+.65*np.array([.55,.85,1.],np.float32))*(m**2.2)[...,None]*k,0,1))
    return im
CFG={}
exec(open(os.path.dirname(os.path.abspath(__file__))+'/tune.py').read()) if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/tune.py') else None
def edges(Z,N,I,D):
    z=np.log(np.clip(Z,.2,400)); lz=np.abs(cv2.Laplacian(cv2.GaussianBlur(z,(0,0),1),cv2.CV_32F,ksize=3)); n=cv2.GaussianBlur(N,(0,0),1); gn=sum(np.hypot(cv2.Sobel(n[...,i],cv2.CV_32F,1,0),cv2.Sobel(n[...,i],cv2.CV_32F,0,1)) for i in range(3)); gi=(cv2.morphologyEx(I,cv2.MORPH_GRADIENT,np.ones((3,3),np.uint8))>0).astype(np.float32); return lz,gn,gi
for nm in sys.argv[7:]:
    d=np.load(f'{PS}/{nm}.npz'); C,D,N,E=(d[k].astype(np.float32)[...,::-1] if k!='N' else d[k].astype(np.float32) for k in('C','D','N','E')); I0=d['I']; Z=up(np.minimum(d['Z'],3000),1); I=cv2.resize(I0,(W,H),interpolation=cv2.INTER_NEAREST); c={**dict(ex=1.0,fog=.5,glow=.6,hex=1.0),**CFG.get(nm,{})}
    C=np.nan_to_num(np.minimum(C,40)); T=up(tone(C,1.25*c['ex'])); T=np.clip(T,0,1); A=np.clip(up(np.clip(D,0,1)**(1/2.2)),0,1); N=up(N); hero=(I>=100); hm=cv2.GaussianBlur(hero.astype(np.float32),(0,0),1.1); glow=((I==60)|(up(E).max(2)>.6)).astype(np.float32); sky=I==0
    lum=T@np.array([.114,.587,.299],np.float32); al=np.maximum(A@np.array([.114,.587,.299],np.float32),.06)
    ft=np.clip(1-np.exp(-np.maximum(Z-7,0)/75),0,1)*c['fog']; ft[sky]=c['fog']*.55
    if LOOK=='ink':
        B=T.copy()
        for _ in range(3): B=cv2.bilateralFilter(B.astype(np.float32),0,.10,7)
        B=cv2.edgePreservingFilter((B*255).astype(np.uint8),flags=1,sigma_s=26,sigma_r=.35).astype(np.float32)/255
        l=B@np.array([.114,.587,.299],np.float32); l=np.clip(l*1.35+.02,0,1); warmth=np.clip((B[...,2]-B[...,0])*3.2+.10,0,1); l=l*(1-ft)+ft*.30
        q=np.floor(np.clip(l,0,.999)*7+nz(90,9)*.10); q=np.clip(q,0,6); cold=[RAMP[0],RAMP[1],RAMP[2],hx('3f6382'),hx('6d8fa8'),hx('a9c2cf'),hx('e3ecea')]; hot=[RAMP[0],RAMP[1],RAMP[3],RAMP[4],RAMP[5],RAMP[6],RAMP[7]]
        red=[RAMP[0],hx('31051e'),hx('5a1024'),hx('8f1a2c'),hx('c92a34'),hx('f0503f'),hx('ffb28a')]; qi=q.astype(int); w=(warmth>.42)[...,None]; im=np.where(w,np.array(hot)[qi],np.array(cold)[qi]).astype(np.float32); ra=cv2.GaussianBlur(A,(0,0),3); rb=cv2.GaussianBlur(T,(0,0),3); rw=(((ra[...,2]>.34)&(ra[...,2]>ra[...,1]*2.3)&(ra[...,2]>ra[...,0]*2.0))|((rb[...,2]>.40)&(rb[...,2]>rb[...,1]*2.1)))&~hero&(c.get('red',1)>0); im=np.where(rw[...,None],np.array(red,np.float32)[np.clip(qi+1,0,6)],im).astype(np.float32); im=cv2.medianBlur((im*255).astype(np.uint8),9).astype(np.float32)/255
        # штриховка p5.brush в тенях — только на фоне
        h1,h2=tile('h1',1.35),tile('h2',1.35); s1=((l<.34)&(l>.05)&~sky).astype(np.float32); s2=((l<.17)&~sky).astype(np.float32); s1,s2=(cv2.GaussianBlur(s,(0,0),3) for s in(s1,s2)); im=im*(1-(1-h1)[...,None]*s1[...,None]*.34)*(1-(1-h2)[...,None]*s2[...,None]*.40)
        # герой: свой рисунок, свет — двумя ступенями
        sh=np.clip(lum/al,0,2.2)*c['hex']; sh=cv2.GaussianBlur(sh,(0,0),4); tw=np.clip(cv2.GaussianBlur((T[...,2]-T[...,0])-(A[...,2]-A[...,0])*lum/al,(0,0),8)*3+.5,0,1)[...,None]
        lv=np.where(sh>1.02,1.0,np.where(sh>.52,.72,.36)).astype(np.float32); ks=c.get('soft',0); lv=(cv2.medianBlur(cv2.resize((lv*100).astype(np.uint8),(W//4,H//4),interpolation=cv2.INTER_NEAREST),ks) if ks else None) if ks else lv; lv=(cv2.GaussianBlur(cv2.resize(lv.astype(np.float32),(W,H))/100,(0,0),3) if ks else lv); lv=np.where(lv>.86,1.,np.where(lv>.54,.72,.36))[...,None]; tc=np.where(lv>.9,1,np.where(lv>.5,.55,1.)); shc=np.where(lv>.9,1.06,1); cool=np.array([1.35,.98,.78],np.float32); hotc=np.array([.74,.97,1.12],np.float32); he=A*lv*(1-tw*.6*(lv>.5))+A*lv*tw*.6*(lv>.5)*hotc; he=np.where(lv<.5,he*cool*.85+np.array([.10,.05,.02],np.float32),he); im=im*(1-hm[...,None])+np.clip(he,0,1)*hm[...,None]
        lz,gn,gi=edges(Z,N,I,D); nr=np.clip(1.15-np.log1p(Z)/5,.18,1); e=np.maximum((lz>.10)*1.,np.maximum((gn>2.2)*(Z<45)*.9,gi*1.)); e[(I==40)&~(gi>0)]=0; win=(I==30)*np.clip((cv2.GaussianBlur(al,(0,0),6)-al)*7,0,1); e=cv2.GaussianBlur(e.astype(np.float32),(0,0),1.5); th=.22; e=np.clip((e-th)*3.4,0,1); fat=cv2.dilate(e,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(3,3))); bigh=cv2.GaussianBlur(cv2.morphologyEx(hero.astype(np.uint8),cv2.MORPH_GRADIENT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(7,7))).astype(np.float32),(0,0),1.1); e=np.maximum(np.maximum(np.where(Z<9,fat,e)*nr*(I<100),win*.75),bigh); e*=np.clip(1.06+nz(9,3)*.16,.35,1); im=warp(im,2.4); e=warp(e,2.4); im=im*(1-e[...,None])+RAMP[0]*.45*e[...,None]
        im=im*(1-cv2.GaussianBlur(glow,(0,0),1.4)[...,None])+np.where((I==50)[...,None],np.clip(T*1.05,0,1),np.array([.86,.96,1.],np.float32))*cv2.GaussianBlur(glow,(0,0),1.4)[...,None]*(1 if c.get('white',1) else 0)+(0 if c.get('white',1) else 1)*T*cv2.GaussianBlur(glow,(0,0),1.4)[...,None]; im=rays(im,d['L'],.55*c['glow']); im*=1+paper[...,None]*.55; im+=rs.randn(H,W,1).astype(np.float32)*.012
    else:
        fc=(np.array([.40,.27,.20],np.float32)*(1-c.get('warm',.3))+np.array([.36,.52,.66],np.float32)*c.get('warm',.3)); bg=T*(1-ft[...,None])+fc*ft[...,None]
        bg=np.where(hero[...,None],0,bg); wt=cv2.GaussianBlur((~hero).astype(np.float32),(0,0),14); fill=cv2.GaussianBlur(bg,(0,0),14)/np.maximum(wt,.02)[...,None]; bg=np.where(hero[...,None],fill,bg)      # под героем фон дописан — слой можно двигать
        with tempfile.TemporaryDirectory() as t:
            cv2.imwrite(t+'/a.png',cv2.resize((np.clip(bg,0,1)*255).astype(np.uint8),(W//2,H//2),interpolation=cv2.INTER_AREA)); subprocess.run(['gmic','-v','-1',t+'/a.png','fx_brushify','7,0.25,4,64,25,12,0,2,4,0.2,0.5,30,1,1,1,5,0,0.2,1','-o',t+'/b.png'],timeout=400,stderr=subprocess.DEVNULL); b=cv2.imread(t+'/b.png'); 
            if b is None: print(nm,'brushify не сработал'); b=(np.clip(bg,0,1)*255).astype(np.uint8)
            subprocess.run(['gmic','-v','-1',t+'/a.png','kuwahara','5','-o',t+'/k.png'],timeout=200,stderr=subprocess.DEVNULL); kw=cv2.imread(t+'/k.png'); kw=kw if kw is not None else b
        b=cv2.resize(b,(W,H)).astype(np.float32)/255; kw=cv2.resize(kw,(W,H)).astype(np.float32)/255; im=b*.38+kw*.62; far=np.clip((Z-c.get('dof',9))/40,0,1)[...,None]; im=im*(1-far)+cv2.GaussianBlur(im,(0,0),c.get('blur',5))*far
        sh=np.clip(cv2.GaussianBlur(T,(0,0),2)/np.maximum(cv2.GaussianBlur(A,(0,0),2),.10),0,1.7)*c['hex']; he=A*(.17+.74*np.minimum(sh,1.12)**.9)+np.array([.045,.03,.02],np.float32); lz,gn,gi=edges(Z,N,I,D); rim=np.clip(cv2.GaussianBlur(hero.astype(np.float32),(0,0),9)*2-1,0,1); rim=(1-rim)*hm; bgl=cv2.GaussianBlur(im,(0,0),40); he=1-(1-np.clip(he,0,1))*(1-np.clip(bgl*1.5-.12,0,1)*rim[...,None]*.75)
        sd=cv2.GaussianBlur(np.roll(hero.astype(np.float32),(10,8),(0,1)),(0,0),16)[...,None]*.38; im=im*(1-sd); im=im*(1-hm[...,None])+he*hm[...,None]; ga=cv2.GaussianBlur(glow,(0,0),1.6)[...,None]; im=im*(1-ga)+np.clip(T*1.15,0,1)*ga
        hot=np.clip(im-.70,0,1)*2; im=1-(1-im)*(1-np.clip(cv2.GaussianBlur(hot,(0,0),22)*.7+cv2.GaussianBlur(hot,(0,0),70)*.6,0,1)); im=rays(im,d['L'],.75*c['glow']); im=im+(cv2.GaussianBlur(im,(0,0),1)-cv2.GaussianBlur(im,(0,0),3))*.5; im*=1+paper[...,None]*.28; im+=rs.randn(H,W,1).astype(np.float32)*.010
        g=im@np.array([.114,.587,.299],np.float32); im=g[...,None]+(im-g[...,None])*1.08; im=im+.16*(im-.34)*im*(1-im)*4
    if c.get('moon'):
        mx,my,mr=c['moon']; yy,xx=np.mgrid[0:H,0:W].astype(np.float32); dm=np.hypot(xx-mx*W+nz(40,7)*2,yy-my*H+nz(40,8)*2); k=(sky&~hero).astype(np.float32); k=cv2.GaussianBlur(k,(0,0),1); disc=np.clip((mr*W-dm)/2,0,1)*cv2.GaussianBlur(cv2.morphologyEx((sky&~hero).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)).astype(np.float32),(0,0),1); halo=(np.clip(1-dm/(mr*W*4.5),0,1)**2.2*.5 if LOOK=='paint' else ((dm<mr*W*1.8)*.12+(dm<mr*W*2.9)*.09))*k; im=im*(1-halo[...,None])+np.array([.85,.80,.70],np.float32)*halo[...,None]; crat=(nz(70,12)>.35)*.10; im=im*(1-disc[...,None])+(np.array([.84,.93,.97],np.float32)-crat[...,None])*disc[...,None]
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); v=np.clip((np.hypot((xx/W-.5),(yy/H-.5))-.32)/.42,0,1)**1.7; im*=(1-.42*v)[...,None]
    cv2.imwrite(f'{OUT}/{nm}_{LOOK}.jpg',(np.clip(im,0,1)*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,94]); print(nm,LOOK,flush=True)

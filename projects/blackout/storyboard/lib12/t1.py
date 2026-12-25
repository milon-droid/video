# Taichi: восемь симуляций, python t1.py <куда> <номера>
import sys,os,numpy as np,cv2,taichi as ti; from PIL import Image,ImageDraw,ImageFont
O=sys.argv[1]; WH=[int(q) for q in sys.argv[2].split(',')]; ti.init(arch=ti.cpu,cpu_max_num_threads=2,log_level=ti.ERROR,random_seed=3); W,H=480,600; HR=os.path.dirname(os.path.abspath(__file__)); SP=np.asarray(Image.open('/tmp/claude-0/s/539531042971/scratchpad/N/e/sp.png'))
def bgd(n,y=.5,b=1.): im=np.asarray(Image.open(f'{HR}/../../remotion/public/arka/{n}').convert('RGB')); k=max(W/im.shape[1],H/im.shape[0]); a=cv2.resize(im,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); Y=int((a.shape[0]-H)*y); X=(a.shape[1]-W)//2; return a[Y:Y+H,X:X+W].astype(float)*b
def grd(a,b): return np.linspace(np.array(a,float),np.array(b,float),H)[:,None]*np.ones((1,W,1))
def put(a,n,x,y,h,b=1.,flip=0,rot=0):
    s=SP[n//7*520:n//7*520+520,n%7*300:n%7*300+300].astype(float); k=h/490; s=cv2.resize(s,None,fx=k,fy=k,interpolation=cv2.INTER_AREA); s=s[:,::-1] if flip else s
    X,Y=int(x-s.shape[1]/2),int(y-500*k); y0,x0=max(0,-Y),max(0,-X); y1,x1=min(s.shape[0],H-Y),min(s.shape[1],W-X); q=s[y0:y1,x0:x1]; al=q[...,3:]/255; r=a[Y+y0:Y+y1,X+x0:X+x1]; r[:]=r*(1-al)+q[...,:3]*b*al; return a
def sv(i,a): Image.fromarray(a.clip(0,255).astype('u1')).save(f'{O}/taichi-{i}.jpg',quality=88)
# MLS-MPM: 0 вода, 1 желе, 2 снег, 3 грязь
N=128; dx=1/N; dt=1.2e-4
def mpm(kind,shapes,steps,obst=None,g=-22,E0=900,vis=0.):
    x0=np.concatenate([s[0] for s in shapes]).astype('f4'); v0=np.concatenate([np.tile(s[1],(len(s[0]),1)) for s in shapes]).astype('f4'); n=len(x0)
    x=ti.Vector.field(2,float,n); v=ti.Vector.field(2,float,n); C=ti.Matrix.field(2,2,float,n); F=ti.Matrix.field(2,2,float,n); J=ti.field(float,n); gv=ti.Vector.field(2,float,(N,N)); gm=ti.field(float,(N,N)); ob=ti.field(int,(N,N)); x.from_numpy(x0); v.from_numpy(v0); J.fill(1.); o=np.zeros((N,N),'i4'); 
    if obst is not None:
        X,Y=np.meshgrid(np.arange(N)*dx,np.arange(N)*dx,indexing='ij'); o=obst(X,Y).astype('i4')
    ob.from_numpy(o)
    @ti.kernel
    def ini():
        for p in range(n): F[p]=ti.Matrix.identity(float,2)
    vol=(dx*.5)**2; mu0,la0=E0/(2*1.2),E0*.2/(1.2*.6)
    @ti.kernel
    def sub(t:float):
        for I in ti.grouped(gm): gv[I]=[0,0]; gm[I]=0
        for p in range(n):
            b=(x[p]*N-.5).cast(int); f=x[p]*N-b.cast(float); w=[.5*(1.5-f)**2,.75-(f-1)**2,.5*(f-.5)**2]; st=ti.Matrix.zero(float,2,2)
            if kind==0: st=-dt*4*N*N*vol*E0*(J[p]-1)*ti.Matrix.identity(float,2)-dt*4*N*N*vol*vis*(C[p]+C[p].transpose())
            elif kind==3: st=-dt*4*N*N*vol*(E0*(J[p]-1)*ti.Matrix.identity(float,2)+vis*(C[p]+C[p].transpose()))
            else:
                F[p]=(ti.Matrix.identity(float,2)+dt*C[p])@F[p]; h=1.
                if kind==2: h=ti.min(ti.exp(10*(1-J[p])),12.)
                U,s,V=ti.svd(F[p]); jj=1.
                for d in ti.static(range(2)):
                    q=s[d,d]
                    if kind==2: q=ti.min(ti.max(s[d,d],1-2.5e-2),1+5e-3)
                    J[p]*=s[d,d]/q; s[d,d]=q; jj*=q
                if kind==2: F[p]=U@s@V.transpose()
                st=2*mu0*h*(F[p]-U@V.transpose())@F[p].transpose()+ti.Matrix.identity(float,2)*la0*h*jj*(jj-1); st=-dt*vol*4*N*N*st
            A=st+vol*C[p]
            for i,j in ti.static(ti.ndrange(3,3)): of=ti.Vector([i,j]); dp=(of.cast(float)-f)*dx; ww=w[i][0]*w[j][1]; gv[b+of]+=ww*(vol*v[p]+A@dp); gm[b+of]+=ww*vol
        for i,j in gm:
            if gm[i,j]>0:
                gv[i,j]/=gm[i,j]; gv[i,j][1]+=dt*g
                if i<3 and gv[i,j][0]<0: gv[i,j][0]=0
                if i>N-3 and gv[i,j][0]>0: gv[i,j][0]=0
                if j<3 and gv[i,j][1]<0: gv[i,j]=[gv[i,j][0]*(.2 if kind==3 else 1.),0]
                if j>N-3 and gv[i,j][1]>0: gv[i,j][1]=0
                if ob[i,j]: gv[i,j]=[0,0]
        for p in range(n):
            b=(x[p]*N-.5).cast(int); f=x[p]*N-b.cast(float); w=[.5*(1.5-f)**2,.75-(f-1)**2,.5*(f-.5)**2]; nv=ti.Vector.zero(float,2); nc=ti.Matrix.zero(float,2,2)
            for i,j in ti.static(ti.ndrange(3,3)): dp=ti.Vector([i,j]).cast(float)-f; gg=gv[b+ti.Vector([i,j])]; ww=w[i][0]*w[j][1]; nv+=ww*gg; nc+=4*N*ww*gg.outer_product(dp)
            v[p]=nv; C[p]=nc; x[p]+=dt*nv
            if kind==0 or kind==3: J[p]*=1+dt*nc.trace(); J[p]=ti.max(ti.min(J[p],1.05),.6)
    ini(); 
    for k in range(steps): sub(k*dt)
    return x.to_numpy()
def box(a,b,c,d,n,v=(0,0)): r=np.random.default_rng(1).random((n,2)); return np.stack([a+r[:,0]*(c-a),b+r[:,1]*(d-b)],1),v
def fld(x,r=5,S=600,yo=0):  # поле 480×600 из точек: 1.0 = 600 px, ширина обрезана по центру 480
    a,_,_=np.histogram2d(H-1-(x[:,1]*S-yo),x[:,0]*S-(S-W)/2,bins=(H,W),range=((0,H),(0,W))); return cv2.GaussianBlur(a.astype('f4'),(0,0),r)
def body(a,x,c0,c1,r=5,th=.09,ink=True):
    f=fld(x,r); m=((f-th)/.05).clip(0,1)[...,None]; up=np.roll(f,9,0); l=((f-up)/f.max()*5).clip(0,1)[...,None]; col=np.array(c0)+(np.array(c1)-np.array(c0))*l
    if ink: e=((f-th*.35)/.03).clip(0,1)[...,None]; a=a*(1-e)+np.array((10,14,26))*e
    return a*(1-m)+col*m
if 1 in WH: # вода прорывает и обтекает дома
    ob=lambda X,Y:((X>.52)&(X<.62)&(Y<.34))|((X>.76)&(X<.86)&(Y<.22)); x=mpm(0,[box(.12,.03,.4,.86,14000)],3600,ob,E0=500); a=bgd('noch.jpg',.4); 
    for q,w,h in ((.52,.1,.34),(.76,.1,.22)): X=int(q*600-60); cv2.rectangle(a,(X,int(600-h*600)),(X+60,600),(74,86,126),-1); cv2.rectangle(a,(X,int(600-h*600)),(X+60,600),(8,10,20),4); [cv2.rectangle(a,(X+10+k%2*24,int(600-h*600)+16+k//2*40),(X+26+k%2*24,int(600-h*600)+36+k//2*40),(255,200,90),-1) for k in range(int(h*600/40)*2-2)]
    sv(1,body(a,x,(26,84,150),(170,220,255)))
if 2 in WH: # снежный ком о стену
    r=np.random.default_rng(2); q=r.random((9000,2))*2-1; q=q[(q**2).sum(1)<1]*.13; x=mpm(2,[(q+(.45,.5),(5.5,1.0)),box(.12,.02,.9,.09,4000)],2300,lambda X,Y:(X>.72)&(Y<.62),E0=900); a=grd((150,170,204),(210,220,236)); cv2.rectangle(a,(372,228),(480,600),(120,70,56),-1); [cv2.line(a,(372,y),(480,y),(80,44,36),2) for y in range(228,600,22)]; [cv2.line(a,(388+(k%2)*24+j*48,228+k*22),(388+(k%2)*24+j*48,250+k*22),(80,44,36),2) for k in range(17) for j in range(2)]; cv2.rectangle(a,(372,228),(480,604),(8,10,20),4); a=put(a,16,90,570,330); sv(2,body(a,x,(150,172,210),(255,255,255),3.4))
if 3 in WH: # желе
    x=[mpm(1,[box(.3,.55,.7,.85,8000,(0,-3))],k,None,E0=60) for k in (300,1330,1700)]; a=grd((70,40,90),(30,20,50)); f=np.zeros((H,W,3)); 
    for i,q in enumerate(x): q=q.copy(); q[:,0]=(q[:,0]-.5)*.62+.5; q[:,1]=q[:,1]*.33+[.68,.35,.02][i]-.02; a=body(a,q,(190,40,90),(255,170,190),4,.12); cv2.line(a,(0,int(600-[.68,.35,.02][i]*600)),(480,int(600-[.68,.35,.02][i]*600)),(12,8,20),5)
    sv(3,a)
if 4 in WH: # грязь по склону
    ob=lambda X,Y:(Y<.62-.62*X)|((X>.6)&(X<.72)&(Y<.42)); x=mpm(3,[box(.1,.62,.42,.9,7000)],5200,ob,g=-30,E0=400,vis=.035); a=bgd('burya.jpg',.3,.8); p=np.array([[0,600-int((.62-.62*.1)*600)],[480,600-int((.62-.62*.9)*600)],[480,600],[0,600]]); cv2.fillPoly(a,[p],(58,66,46)); cv2.polylines(a,[p],True,(10,12,14),4); cv2.rectangle(a,(300,348),(372,470),(150,110,80),-1); cv2.rectangle(a,(300,348),(372,470),(10,10,18),4); cv2.fillPoly(a,[np.array([[290,350],[336,304],[382,350]])],(140,50,44)); cv2.polylines(a,[np.array([[290,350],[336,304],[382,350]])],True,(10,10,18),4); sv(4,body(a,x,(70,46,30),(170,120,80)))
if 5 in WH or 8 in WH: # дым и огонь: сеточная жидкость
    nx,ny=120,150; u=ti.Vector.field(2,float,(nx,ny)); u2=ti.Vector.field(2,float,(nx,ny)); d=ti.field(float,(nx,ny)); d2=ti.field(float,(nx,ny)); pr=ti.field(float,(nx,ny)); p2=ti.field(float,(nx,ny)); dv=ti.field(float,(nx,ny)); cu=ti.field(float,(nx,ny))
    @ti.func
    def bl(f,p): p=ti.Vector([ti.min(ti.max(p[0],0.),nx-1.001),ti.min(ti.max(p[1],0.),ny-1.001)]); i=int(p[0]); j=int(p[1]); a=p[0]-i; b=p[1]-j; return (1-a)*(1-b)*f[i,j]+a*(1-b)*f[i+1,j]+(1-a)*b*f[i,j+1]+a*b*f[i+1,j+1]
    @ti.kernel
    def adv(t:int,wind:float,dis:float,cx:float,r:float,by:float,top:float):
        for i,j in d: p=ti.Vector([float(i),float(j)])-u[i,j]; d2[i,j]=bl(d,p)*dis; u2[i,j]=bl(u,p)*.996
        for i,j in d:
            d[i,j]=d2[i,j]; u[i,j]=u2[i,j]; k=ti.exp(-((i-cx)**2+(j-8)**2)/(r*r)); d[i,j]=ti.min(d[i,j]+k*(.5+.5*ti.random()),1.6); u[i,j]+=ti.Vector([wind*(j/ny)+(ti.random()-.5)*.25*k,by*d[i,j]])
        for i,j in ti.ndrange((1,nx-1),(1,ny-1)): cu[i,j]=.5*(u[i+1,j][1]-u[i-1,j][1]-u[i,j+1][0]+u[i,j-1][0])
        for i,j in ti.ndrange((2,nx-2),(2,ny-2)): gx=abs(cu[i+1,j])-abs(cu[i-1,j]); gy=abs(cu[i,j+1])-abs(cu[i,j-1]); l=ti.sqrt(gx*gx+gy*gy)+1e-5; u[i,j]+=.35*cu[i,j]*ti.Vector([gy/l,-gx/l])
        for i,j in ti.ndrange((1,nx-1),(1,ny-1)): dv[i,j]=.5*(u[i+1,j][0]-u[i-1,j][0]+u[i,j+1][1]-u[i,j-1][1])
    @ti.kernel
    def jac():
        for i,j in ti.ndrange((1,nx-1),(1,ny-1)): p2[i,j]=(pr[i+1,j]+pr[i-1,j]+pr[i,j+1]+pr[i,j-1]-dv[i,j])*.25
        for i,j in pr: pr[i,j]=p2[i,j]
    @ti.kernel
    def prj():
        for i,j in ti.ndrange((1,nx-1),(1,ny-1)): u[i,j]-=.5*ti.Vector([pr[i+1,j]-pr[i-1,j],pr[i,j+1]-pr[i,j-1]])
        for j in range(ny): u[0,j]=[0,0]; u[nx-1,j]=[0,0]
        for i in range(nx): u[i,0]=[0,0]
    def run(n,*q):
        for f in (u,u2,d,d2,pr,p2,dv,cu): f.fill(0)
        for t in range(n):
            adv(t,*q); 
            for _ in range(26): jac()
            prj()
        return cv2.resize(d.to_numpy().T[::-1].astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC)
    if 5 in WH:
        q=run(170,.012,.996,40.,13.,.05,0.); a=bgd('zakat.jpg',.4); l=(q-np.roll(q,8,1)).clip(-.3,.3)[...,None]; m=(q*1.25).clip(0,1)[...,None]; m=np.floor(m*6)/6*.6+m*.4; a=a*(1-m)+(np.array((52,46,60))+l*190)*m; cv2.rectangle(a,(100,540),(230,600),(20,18,28),-1); a=put(a,7,380,592,210,.35); sv(5,a)
    if 8 in WH:
        q=run(130,0.,.968,60.,9.,.12,0.); a=np.zeros((H,W,3)); a[:]=(20,14,24); gl=cv2.GaussianBlur(q,(0,0),60)[...,None]; a+=gl*np.array((420,150,40)); 
        for t,c in ((.10,(170,34,20)),(.25,(236,92,24)),(.45,(255,176,48)),(.75,(255,240,190))): m=((q-t)/.03).clip(0,1)[...,None]; a=a*(1-m)+np.array(c)*m
        cv2.ellipse(a,(240,592),(150,20),0,0,360,(40,26,24),-1); a=put(a,9,70,596,230,.4); a=put(a,10,420,596,180,.4); sv(8,a)
if 6 in WH: # волны от капель, вид сверху
    n=300; h=ti.field(float,(n,n)); h1=ti.field(float,(n,n)); h2=ti.field(float,(n,n))
    @ti.kernel
    def wst():
        for i,j in ti.ndrange((1,n-1),(1,n-1)): h2[i,j]=(2*h[i,j]-h1[i,j]+.22*(h[i+1,j]+h[i-1,j]+h[i,j+1]+h[i,j-1]-4*h[i,j]))*.996
        for I in ti.grouped(h): h1[I]=h[I]; h[I]=h2[I]
    @ti.kernel
    def kap(x:int,y:int,a:float):
        for I in ti.grouped(h): h[I]+=a*ti.exp(-((I[0]-x)**2+(I[1]-y)**2)/14.)
    for t in range(330):
        if t in (0,90,170): kap(*[(110,120),(190,200),(140,60)][(0,90,170).index(t)],-9.)
        wst()
    z=cv2.resize(h.to_numpy()[:240].T.astype('f4'),(W,H),interpolation=cv2.INTER_CUBIC); gy,gx=np.gradient(z); a=bgd('zarya.jpg',.0)[::-1]; Y,X=np.mgrid[0:H,0:W].astype('f4'); a=cv2.remap(a.astype('f4'),(X+gx*130).clip(0,W-1),(Y+gy*130).clip(0,H-1),cv2.INTER_LINEAR); a=a*.8+((gx+gy)*230).clip(-60,120)[...,None]; sv(6,a)
if 7 in WH: # иней: реакция-диффузия
    n=300; A=ti.field(float,(n,n)); B=ti.field(float,(n,n)); A2=ti.field(float,(n,n)); B2=ti.field(float,(n,n)); A.fill(1.); b=np.zeros((n,n),'f4'); r=np.random.default_rng(5); 
    for _ in range(26): i,j=r.integers(8,n-8,2); s=r.integers(0,4); i,j=[(i,6),(i,n-7),(6,j),(n-7,j)][s]; b[i-3:i+3,j-3:j+3]=1
    B.from_numpy(b)
    @ti.kernel
    def rd(k:int):
        for _ in range(k):
            pass
        for i,j in A:
            a=A[i,j]; b=B[i,j]; q=a*b*b; A2[i,j]=a+.21*(A[(i+1)%n,j]+A[(i-1)%n,j]+A[i,(j+1)%n]+A[i,(j-1)%n]-4*A[i,j])-q+.037*(1-a); B2[i,j]=b+.105*(B[(i+1)%n,j]+B[(i-1)%n,j]+B[i,(j+1)%n]+B[i,(j-1)%n]-4*B[i,j])+q-(.037+.06)*b
        for I in ti.grouped(A): A[I]=A2[I]; B[I]=B2[I]
    for t in range(3400): rd(0)
    z=cv2.resize(B.to_numpy()[:240].T,(W,H),interpolation=cv2.INTER_CUBIC); m=((z-.12)*7).clip(0,1)[...,None]; gy,gx=np.gradient(z); a=put(bgd('k-vitrina.jpg',.8,.8),4,240,760,640,.8); a=cv2.GaussianBlur(a.astype('f4'),(0,0),2.4); a=a*(1-m*.85)+(np.array((206,226,246))+((gx+gy)*600).clip(-60,60)[...,None])*m*.85; sv(7,a)
print('taichi',WH,'готово')

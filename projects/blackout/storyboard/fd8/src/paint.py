# слои rend.py → рисованный кадр. python3 paint.py <слои> <куда> <кадр…> ; настройки — tune.json: {кадр:{ex,sat,warm,blur,fg:[размытие слоёв],glow,ink,lift}}
import sys,os,json,subprocess,tempfile,numpy as np,cv2
cv2.setNumThreads(1)
PS,OUT=sys.argv[1:3]; os.makedirs(OUT,exist_ok=True); W,H=1188,2112; TN=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/tune.json')) if os.path.exists(os.path.dirname(os.path.abspath(__file__))+'/tune.json') else {}
up=lambda a,near=0: cv2.resize(a.astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST if near else cv2.INTER_CUBIC)
def tone(C,ex): x=np.maximum(C,0)*ex; return np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
def nz(s,sd): return cv2.resize(cv2.GaussianBlur(np.random.RandomState(sd).randn(H//s,W//s).astype(np.float32),(0,0),1.2),(W,H),interpolation=cv2.INTER_CUBIC)*2
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); WX,WY=xx+nz(26,1)*1.6,yy+nz(26,2)*1.6
warp=lambda a: cv2.remap(a.astype(np.float32),WX,WY,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
G=lambda a,s: cv2.GaussianBlur(a,(0,0),s) if s>.2 else a
Lm=np.array([.114,.587,.299],np.float32)
def kuw(im,r):
    with tempfile.TemporaryDirectory() as t:
        cv2.imwrite(t+'/a.png',(np.clip(im,0,1)*255).astype(np.uint8)); subprocess.run(['gmic','-v','-1',t+'/a.png','kuwahara',str(r),'-o',t+'/k.png'],timeout=200,stderr=subprocess.DEVNULL); return cv2.imread(t+'/k.png').astype(np.float32)/255
for nm in sys.argv[3:]:
    d=np.load(f'{PS}/{nm}.npz'); J=json.load(open(f'{PS}/{nm}.json')); c={**dict(ex=1.0,sat=1.12,warm=0,blur=0,far=8,near=0,fg=[],glow=.5,ink=.62,lift=0,gam=1.0),**TN.get(nm,{})}
    C=np.nan_to_num(np.minimum(d['C'].astype(np.float32),30))[...,::-1]; T=np.clip(up(tone(C,c['ex'])),0,1); A=up(d['D'].astype(np.float32)[...,::-1]); N=up(d['N']); Z=up(np.minimum(d['Z'],3000),1); I0=d['I']; I=cv2.resize(I0,(W,H),interpolation=cv2.INTER_NEAREST)
    # живопись: крупный мазок в тенях, мельче на свету и на мелких вещах
    K=kuw(T,4); K2=cv2.edgePreservingFilter((T*255).astype(np.uint8),flags=1,sigma_s=14,sigma_r=.28).astype(np.float32)/255; det=np.clip(G(np.abs(T@Lm-G(T@Lm,2)),3)*16,0,1)[...,None]; im=K*(1-det*.45)+(K2*.5+T*.5)*det*.45
    # цветная тень: холодная в тёмном, тёплая на свету
    l=(im@Lm)[...,None]; im=im+(np.array([.055,.012,.0],np.float32)*np.clip(1-l*2.4,0,1)+np.array([-.045,.004,.03],np.float32)*np.clip(l*1.7-.75,0,1)); 
    # тушь: контуры по нормалям, глубине, предметам — тонкие, живые, цвета тени
    z=np.log(np.clip(Z,.05,3000)); lz=np.abs(cv2.Laplacian(G(z.astype(np.float32),1),cv2.CV_32F,ksize=3)); n=G(N.astype(np.float32),1.); gn=sum(np.hypot(cv2.Sobel(n[...,i],cv2.CV_32F,1,0),cv2.Sobel(n[...,i],cv2.CV_32F,0,1)) for i in range(3)); a1=G(A.astype(np.float32),1.2); ga=np.hypot(cv2.Sobel(a1@Lm,cv2.CV_32F,1,0),cv2.Sobel(a1@Lm,cv2.CV_32F,0,1))
    e=np.maximum(np.clip((lz-.035)*14,0,1),np.maximum(np.clip((gn-1.5)*.55,0,1)*.8,np.clip((ga-.42)*2.0,0,1)*.45)); e*=np.clip(1.25-np.log1p(Z)/5.2,.25,1)*np.clip(1.05+nz(10,3)*.22,.3,1.1); e=G(e.astype(np.float32),.75)
    im=warp(im); ew=np.clip(warp(e)*c['ink'],0,.9)[...,None]; dark=np.clip(G(im,2)*.22+np.array([.045,.02,.035],np.float32),0,1); im=im*(1-ew)+dark*ew
    n1=len(range(J['n'])); L=[]
    # слои: 0 — всё, ниже — предметы ближе k-го героя
    base=im.copy()
    if c['near'] or c['blur']:
        zf=c['far']; m=np.clip((Z-zf)/zf,0,1)[...,None]; im=im*(1-m)+G(im,c['blur'])*m if c['blur'] else im
    for k in range(1,J['n']+1):
        M=(I>=k).astype(np.float32)
        if M.max()==0: L.append(None); continue
        L.append((k,G(warp(np.clip((G(up((I0>=k).astype(np.float32)),1.2)-.5)*2.2+.5,0,1)),.5)))
    has=[k for k,x in enumerate(L,1) if x is not None]; meta=[]
    def fin(x,al=None):
        l=(x@Lm)[...,None]; x=l+(x-l)*c['sat']; x=x*np.array([1-c['warm']*.12,1,1+c['warm']*.08],np.float32); x=np.clip(x,0,1)**c['gam']+c['lift']; x=x*(1+np.random.RandomState(3).randn(H,W,1).astype(np.float32)*.022); return np.clip(x,0,1)
    hot=np.clip(im-.74,0,1)*2.2; bl=np.clip(G(hot,18)*.6+G(hot,64)*.7,0,1)*c['glow']; 
    # фон под ближними слоями дописан — слои можно двигать
    if has:
        m=(L[has[0]-1][1]>.03).astype(np.uint8); m=cv2.dilate(m,np.ones((5,5),np.uint8)); s=4; sm=cv2.resize((np.clip(im,0,1)*255).astype(np.uint8),(W//s,H//s),interpolation=cv2.INTER_AREA); f=cv2.inpaint(sm,cv2.resize(m,(W//s,H//s),interpolation=cv2.INTER_NEAREST),3,cv2.INPAINT_TELEA); f=G(cv2.resize(f,(W,H)).astype(np.float32)/255,2); mm=G(m.astype(np.float32),1.5)[...,None]; bg=im*(1-mm)+f*mm
    else: bg=im
    o0=(fin(1-(1-bg)*(1-bl))*255).astype(np.uint8); NB=(d['Z']>2000).astype(np.float32)
    if c.get('nebo',os.environ.get('NEBO') and NB.mean()>.02): o0=np.dstack([o0,((1-np.clip(G(warp(up(NB)),1.1),0,1))*255).astype(np.uint8)])
    cv2.imwrite(f'{OUT}/{nm}_0.webp',o0,[cv2.IMWRITE_WEBP_QUALITY,93])
    for j,k in enumerate(has):
        a=L[k-1][1]; b=c['fg'][min(j,len(c['fg'])-1)] if c['fg'] else 0
        if j+1<len(has): a=np.clip(a-L[has[j+1]-1][1]*0,0,1)
        if b: q=G(base*a[...,None],b); a=G(a,b); x=q/np.maximum(a,.02)[...,None]
        else: x=base
        cv2.imwrite(f'{OUT}/{nm}_{k}.webp',np.dstack([(fin(1-(1-x)*(1-bl*.6))*255).astype(np.uint8),(a*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,90])
    J['L']=has; J['D']=[round(float(np.median(Z[I<max(1,has[0] if has else 1)][::50])),2)]+[round(float(np.median(Z[I==k][::20])) if (I==k).any() else 0,2) for k in has]; json.dump(J,open(f'{OUT}/{nm}.json','w')); 
    # проба: всё вместе
    print(nm,has,J['p'].keys(),flush=True)

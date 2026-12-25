# EXR + люди three.js → кадры. python3 sc3_sborka.py <план> <папка exr> <папка людей|-> <куда> W H [кадры a,b,c]  — пропущенные кадры фона достраиваются по движению
import sys,os,glob,json,numpy as np,cv2,OpenEXR,PyOpenColorIO as oc
from concurrent.futures import ProcessPoolExecutor
Q,D,PP,O,W,H=sys.argv[1:7]; W,H=int(W),int(H); ONLY=[int(q) for q in sys.argv[7].split(',')] if len(sys.argv)>7 else None; EX=json.load(open(D+'/ex.json'))['ex']; OUTD=Q[:3] in('jet','sta'); _c=None
def agx(im):
    global _c
    if _c is None: c=oc.Config.CreateFromFile((glob.glob('/opt/bl/*/datafiles/colormanagement/config.ocio')+glob.glob('/opt/bl/*/*/datafiles/colormanagement/config.ocio'))[0]); L=oc.LegacyViewingPipeline(); L.setLinearCC(oc.ExposureContrastTransform(exposure=EX)); L.setDisplayViewTransform(oc.DisplayViewTransform(src='Linear Rec.709',display='sRGB',view='AgX')); L.setLooksOverrideEnabled(True); L.setLooksOverride('AgX - Medium High Contrast'); _c=L.getProcessor(c).getDefaultCPUProcessor()
    r=np.ascontiguousarray(im,np.float32).copy(); _c.applyRGB(r); return r[...,::-1].copy()
def fon(f):
    p=f'{D}/{f:04d}.exr'; ch={k:v.pixels for q in OpenEXR.File(p).parts for k,v in q.channels.items()}; im=np.clip(np.nan_to_num(ch['ViewLayer.Combined'][...,:3].astype(np.float32)),0,None); mi=ch['ViewLayer.Mist.Z'].astype(np.float32)
    if im.shape[1]!=W: im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC); mi=cv2.resize(mi,(W,H)); im=np.clip(im,0,None)
    if OUTD: d=((1-np.exp(-np.minimum(mi,.93)*2.2))*(mi<.97)*.55)[...,None]; im=im*(1-d)+np.array([.010,.015,.030],np.float32)*d
    im=agx(im); k=W/720; hot=np.clip(im-.80,0,1)*1.6; b=sum(cv2.resize(cv2.GaussianBlur(cv2.resize(hot,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),max(s*k,.6)),(W,H))*q for s,q in((1.5,.4),(6,.4),(20,.6))); im=1-(1-np.clip(im,0,1))*(1-np.clip(b*np.array([.75,.9,1.05],np.float32)*(.5 if OUTD else .22),0,1)); l=im@np.array([.114,.587,.299],np.float32); return np.clip(l[...,None]+(im-l[...,None])*1.14,0,1).astype(np.float32)
def flow(a,b): g=lambda x:(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY)*255).astype(np.uint8); d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); return d.calc(g(a),g(b),None)
def warp(im,f,k): h,w=im.shape[:2]; y,x=np.mgrid[0:h,0:w].astype(np.float32); return cv2.remap(im,x-f[...,0]*k,y-f[...,1]*k,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); V=1-.34*np.clip((np.hypot((xx/W-.5)*1.05,yy/H-.5)-.32)/.42,0,1)**1.8
def out(f,im):
    if PP!='-':
        p=f'{PP}/L{f:04d}.png'; L=cv2.imread(p,-1)
        if L is None: raise SystemExit(f'НЕТ людей {p}')
        L=cv2.resize(L,(W,H),interpolation=cv2.INTER_AREA).astype(np.float32)/255; a=L[...,3:]; im=im*(1-a)+(L[...,:3] if os.environ.get('PREM') else L[...,:3]*a)
    if Q=='under': t=f/30; a=5*W/720; im=cv2.warpAffine(im,np.float32([[1.02,0,-.01*W+a*np.sin(t*57)],[0,1.02,-.01*H+a*.8*np.sin(t*71+1)]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    if Q in('start1','jet1') : t=f/30; p=(max(0,min(1,(t-.6)/.8)) if Q=='start1' else np.exp(-((t-1.25)/.38)**2))*(4 if Q=='start1' else 6)*W/720; im=cv2.warpAffine(im,np.float32([[1.02,0,-.01*W+p*np.sin(t*61)],[0,1.02,-.01*H+p*np.sin(t*77+1)]]),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    im=im*V[...,None]; im=im+(im-cv2.GaussianBlur(im,(0,0),1.1*W/720))*.28; im=im+cv2.GaussianBlur(np.random.RandomState(f).randn(H,W).astype(np.float32),(0,0),.7)[...,None]*.009; cv2.imwrite(f'{O}/{f:04d}.png',(np.clip(im,0,1)*255+.5).astype(np.uint8))
def par(ab):
    cv2.setNumThreads(1); a,b=ab; A=fon(a); out(a,A)
    if b is None or b==a+1: return
    B=fon(b); F,G=flow(A,B),flow(B,A)
    for f in range(a+1,b): u=(f-a)/(b-a); x,y=warp(A,F,u),warp(B,G,1-u); out(f,x*(1-u)+y*u)
if __name__=='__main__':
    os.makedirs(O,exist_ok=True); N=ONLY or sorted(int(os.path.basename(p)[:-4]) for p in glob.glob(D+'/[0-9]*.exr'))
    with ProcessPoolExecutor(4) as p: list(p.map(par,[(a,None if ONLY else b) for a,b in zip(N,N[1:]+[None])]))

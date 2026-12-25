# EXR пролёта → кадр: дымка по глубине, свечение, контраст, виньетка, зерно (как post.py у 13 кадров) + синева ночи серии. python3 post3d.py <exr> <куда> [W H]
import sys,os,glob,numpy as np,cv2,OpenEXR,PyOpenColorIO as oc
from concurrent.futures import ProcessPoolExecutor
_cpu=None
def agx(im): # та же проявка, что у 13 кадров: AgX, повышенный контраст
    global _cpu
    if _cpu is None: c=oc.Config.CreateFromFile((glob.glob('/opt/bl/*/datafiles/colormanagement/config.ocio')+glob.glob('/opt/bl/*/*/datafiles/colormanagement/config.ocio'))[0]); L=oc.LegacyViewingPipeline(); L.setLinearCC(oc.ExposureContrastTransform(exposure=.3)); L.setDisplayViewTransform(oc.DisplayViewTransform(src='Linear Rec.709',display='sRGB',view='AgX')); L.setLooksOverrideEnabled(True); L.setLooksOverride('AgX - Medium High Contrast'); _cpu=L.getProcessor(c).getDefaultCPUProcessor()
    r=np.ascontiguousarray(im[...,::-1],np.float32).copy(); _cpu.applyRGB(r); return r[...,::-1].copy()
def one(a):
    f,o,W,H=a; n=os.path.basename(f)[:-4]
    if os.path.exists(f'{o}/{n}.png') and os.path.getmtime(f'{o}/{n}.png')>os.path.getmtime(f): return
    ch={k:v.pixels for p in OpenEXR.File(f).parts for k,v in p.channels.items()}; im=np.nan_to_num(ch['ViewLayer.Combined'][...,:3].astype(np.float32)); mi=ch['ViewLayer.Mist.Z'].astype(np.float32); im=im[...,::-1]; 
    if im.shape[1]!=W: im=cv2.resize(im,(W,H),interpolation=cv2.INTER_CUBIC); mi=cv2.resize(mi,(W,H))
    h,w=im.shape[:2]; k=w/1440; im=np.clip(im,0,None); g=np.array([.31,.215,.155],np.float32) # цвет дымки, BGR
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xx/=w; yy/=h; gl=np.log1p(np.clip(im@np.array([.114,.587,.299],np.float32),0,4)*30).astype(np.float32); sw=np.clip((mi-.9)/.09,0,1).astype(np.float32); sw=np.clip(cv2.ximgproc.guidedFilter(gl,sw,max(2,round(9*w/1440)),1e-3),0,1); hz=np.median(im[mi>.985],0) if (mi>.985).mean()>.01 else np.array([.030,.015,.010],np.float32); hz=np.minimum(hz,[.05,.026,.018]).astype(np.float32)
    d=(1-np.exp(-np.minimum(mi,.9)*2.6))*(1-sw)*.55; near=cv2.GaussianBlur(np.clip(im,0,1.5),(0,0),70*k); im=im*(1-d[...,None])+(hz+near*.35)*d[...,None] # дымка до проявки
    im=agx(im)
    im=im*np.array([1.22,1.17,1.15],np.float32); im*=1.08
    hot=np.clip(im-.72,0,1.2)*2.0; b=sum(cv2.resize(cv2.GaussianBlur(cv2.resize(hot,(w//4,h//4),interpolation=cv2.INTER_AREA),(0,0),max(s*k,.6)),(w,h))*q for s,q in((3,.5),(10,.6),(34,.9))); im=1-(1-np.clip(im,0,1))*(1-np.clip(b*np.array([.66,.88,1.1],np.float32)*.34,0,1))
    l=im@np.array([.114,.587,.299],np.float32); im=l[...,None]+(im-l[...,None])*1.16; im=np.clip(im,0,1); im=im+.12*1.6*(im-.33)*im*(1-im)*2.2
    dd=np.hypot((xx-.5)*1.05,(yy-.5)); im*=(1-.38*np.clip((dd-.30)/.42,0,1)**1.8)[...,None]; im=im+(im-cv2.GaussianBlur(im,(0,0),1.3*k))*.35
    r=np.random.RandomState(int(n)); im+=cv2.GaussianBlur(r.randn(h,w).astype(np.float32),(0,0),.7)[...,None]*.012*(1-l[...,None]*.6); cv2.imwrite(f'{o}/{n}.png',(np.clip(im,0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
    cv2.setNumThreads(1); D,O=sys.argv[1:3]; W,H=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (720,1280); os.makedirs(O,exist_ok=True)
    with ProcessPoolExecutor(4) as p: list(p.map(one,[(f,O,W,H) for f in sorted(glob.glob(D+'/[0-9]*.exr'))],chunksize=4))

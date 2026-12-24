# Основы кадров из снимков NASA (общественное достояние) и декораций Blender: кадрирование, достройка, цвет, кисть
import cv2,numpy as np,sys; sys.path[:0]=['py']; from kist import kist; from depth import depth
P=sys.argv[1]; W,H=1080,1920
def crop(p,x0,x1,y=0,k=1):
    a=cv2.imread(p); h,w=a.shape[:2]; a=a[:,int(x0*w):int(x1*w)]; return cv2.resize(a,(W,round(a.shape[0]*W/a.shape[1])),interpolation=cv2.INTER_AREA if a.shape[1]>W else cv2.INTER_CUBIC)
def grade(im,g,sat=1.,gam=1.): a=im.astype('f4')/255; l=a.mean(2,keepdims=True); return ((l+(a-l)*sat).clip(0,1)**gam*np.array(g)*255).clip(0,255).astype('u1')
def ext(im,y,top,bot):   # достроить небо и землю по краям снимка
    o=np.zeros((H,W,3),'f4'); h=im.shape[0]; o[y:y+h]=im[:H-y]; tc=cv2.GaussianBlur(im[:12].mean(0,keepdims=True).astype('f4'),(0,0),90)[0]; bc=cv2.GaussianBlur(im[-10:].mean(0,keepdims=True).astype('f4'),(0,0),90)[0]
    for i in range(y): t=1-i/y; o[i]=tc*(1-t)+tc*np.array(top)*t
    n=H-y-h
    for i in range(max(0,n)): t=i/n; o[y+h+i]=bc*(1-t)+bc*np.array(bot)*t
    if y: b=60; q=o[y-b:y+b].copy(); o[y-b:y+b]=cv2.GaussianBlur(o[y-b-60:y+b+60],(0,0),16)[60:-60]*np.hanning(2*b)[:,None,None]+q*(1-np.hanning(2*b)[:,None,None])
    if n>0: b=40; Y=y+h; q=o[Y-b:Y+b].copy(); o[Y-b:Y+b]=cv2.GaussianBlur(o[Y-b-60:Y+b+60],(0,0),14)[60:-60]*np.hanning(2*b)[:,None,None]+q*(1-np.hanning(2*b)[:,None,None])
    return o.clip(0,255).astype('u1')
def zern(a,s=5): r=np.random.default_rng(3); return (a.astype('f4')+cv2.GaussianBlur(r.normal(0,1,a.shape[:2]).astype('f4'),(0,0),1.1)[...,None]*s*1.6).clip(0,255).astype('u1')
sv=lambda n,a: cv2.imwrite(f'{P}/{n}.jpg',zern(a),[1,92])
def myag(a,g=.72):   # помещения: свет поднять, пятна мелкие, тушь по кромкам
    b=((a/255.)**g*255).astype('u1'); c=cv2.edgePreservingFilter(cv2.bilateralFilter(b,7,24,7),flags=1,sigma_s=10,sigma_r=.12); L=cv2.cvtColor(c,cv2.COLOR_BGR2LAB).astype('f4'); q=np.round(L[...,0]/255*20)/20*255; L[...,0]=L[...,0]*.7+q*.3; L[...,1:]=(L[...,1:]-128)*1.15+128; c=cv2.cvtColor(L.clip(0,255).astype('u1'),cv2.COLOR_LAB2BGR)
    gr=cv2.cvtColor(((a/255.)**.5*255).astype('u1'),6); e=cv2.dilate(cv2.Canny(cv2.GaussianBlur(gr,(0,0),1.3),26,60),np.ones((2,2),'u1')); e=cv2.GaussianBlur(e.astype('f4')/255,(0,0),.8)[...,None]*.72; return (c*(1-e)+np.array([18,11,7])*e).clip(0,255).astype('u1')
if len(sys.argv)>2:
  for n in sys.argv[2:]:
    a=cv2.imread(f'out/b-{n}.png'); print(n,a.shape); sv('k-'+n,myag(cv2.resize(a,(W,H),interpolation=cv2.INTER_CUBIC)))
  sys.exit()
a=kist(crop('src/o-NHQ201812190010.jpg',.17,.80)); sv('k-zhez',grade(a,(1.12,.92,.80),1.15,1.15)); print('zhez',a.shape)
a=cv2.imread('src/o-NHQ202512060002.jpg'); h,w=a.shape[:2]; a=cv2.resize(a[:,int(.29*w):int(.29*w)+int(h*.5625)],(W,H),interpolation=3); a=kist(a); d=depth(a); f=(1-np.clip(d*2.0,0,1))[...,None]**2; g=grade(a,(.92,.60,.56),1.25,1.35); sv('k-fonari',(g*(1-f*.12)+np.array([120,96,200])*f*.12).astype('u1'))
a=grade(kist(crop('src/o-NHQ201704170001.jpg',.03,.86)),(1.05,1.0,1.05),1.2,.92); print('tep',a.shape); sv('k-teplovoz',ext(a,560,(.55,.42,.40),(.5,.5,.5)))
a=crop('src/o-NHQ202607110058.jpg',.245,.715); a=kist(a); print('cam',a.shape); sv('k-verblud',ext(grade(a,(.78,.86,1.02),1.25,1.12),330,(.72,.62,.55),(.55,.5,.5)))

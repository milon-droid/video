# рендер → фон кадра: тушь по краям, свечение ярких мест, цвет, зерно. python3 post.py <папка рендеров> <имя> [z] — z (м): отдельным PNG всё, что ближе (кладётся поверх героя)
import sys,cv2,numpy as np,os
D,n=sys.argv[1:3]; O=os.path.dirname(os.path.abspath(__file__))+'/../../../public/svet/v2/'; os.makedirs(O,exist_ok=True)
G={'orbit2':(.98,1.2),'step2':(1.12,1.15),'orbit':(.98,1.2),'step':(1.12,1.15),'lager':(1.22,1.2),'aero':(1.1,1.12),'kuhnya':(1.32,1.1),'lift':(1.35,1.12),'mimo':(1.2,1.15),'krysha':(1.45,1.1)}
im=cv2.imread(f'{D}/{n}.png'); im=cv2.resize(im,(1080,1920),interpolation=cv2.INTER_CUBIC); g,sat=G.get(n,(1.2,1.1))
a=cv2.bilateralFilter(im,7,22,7); a=cv2.edgePreservingFilter(a,flags=1,sigma_s=8,sigma_r=.08).astype('f4')/255; a=a*.4+im.astype('f4')/255*.6; a=a**(1/g); l=a.mean(2,keepdims=True); a=(l+(a-l)*sat).clip(0,1); w=a*a*(3-2*a); a=a*.45+w*.55; Y,X=np.mgrid[0:1920,0:1080]; a*=(1-.34*(((X-540)/760)**2+((Y-930)/1250)**2).clip(0,1.3))[...,None]
z=cv2.imread(f'{D}/{n}_z.png',-1); z=cv2.resize((z[...,0] if z.ndim==3 else z).astype('f4')/65535,(1080,1920),interpolation=cv2.INTER_LINEAR)
q=np.log(z+.004); e=np.abs(q-cv2.GaussianBlur(q,(0,0),1.6)); e=((e-.035)/.12).clip(0,1); c=cv2.cvtColor((a*255).astype('u1'),6).astype('f4')/255; e2=(cv2.GaussianBlur(c,(0,0),2.6)-c-.03).clip(0,.12)/.12; ink=cv2.GaussianBlur(np.maximum(e*.62,e2*.42).astype('f4'),(0,0),.7)[...,None]; ink*=(1-((cv2.dilate(l[...,0].astype('f4'),np.ones((9,9)))[...,None]-.5)*4).clip(0,1)*(cv2.dilate(l[...,0].astype('f4'),np.ones((9,9)))-cv2.GaussianBlur(l[...,0].astype('f4'),(0,0),18)>.16)[...,None]); a=a*(1-ink)+np.array([.085,.05,.035])*ink
b=(a-.72).clip(0,1); a=1-(1-a)*(1-(cv2.GaussianBlur(b,(0,0),14)*1.0+cv2.GaussianBlur(b,(0,0),60)*1.1).clip(0,.9)); a+=np.random.default_rng(1).normal(0,.010,a.shape[:2])[...,None]; a=(a.clip(0,1)*255).astype('u1'); cv2.imwrite(O+n+'.jpg',a,[1,92]); cv2.imwrite(O+n+'_z.png',(z*255).clip(0,255).astype('u1'))
if len(sys.argv)>3:
    m=((z-1/float(sys.argv[3]))*400+.5).clip(0,1); m=cv2.GaussianBlur(m.astype('f4'),(0,0),.9); cv2.imwrite(O+n+'_f.png',np.dstack([a,(m*255).astype('u1')]))
print(n,'ok')

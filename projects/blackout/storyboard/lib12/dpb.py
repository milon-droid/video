# Depth Anything на плоских кадрах 480×600: python dpb.py <папка>
import sys,os,cv2,numpy as np; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/../lib9'); O=os.path.abspath(sys.argv[1]); from depth import depth; from PIL import Image,ImageDraw,ImageFont
R=lambda i:cv2.imread(f'{O}/dps-{i}.jpg'); sv=lambda i,a:cv2.imwrite(f'{O}/dpb-{i}.jpg',np.clip(a,0,255).astype('u1'),[1,90]); H,W=600,480
def fog(o,d,c,k,p,g=2.3): f=(1-np.clip(d*g,0,1))[...,None]**p*k; b=cv2.GaussianBlur(o,(0,0),2.4); o=o*(1-f)+b*f; return o*(1-f)+np.array(c)*f
def snow(o,d):
    a=o.copy(); r=np.random.default_rng(4)
    for z,n,s,b in ((.05,520,1.1,.7),(.35,240,1.9,1.),(.62,70,3.2,1.6),(1.1,20,7,4.)):
        l=np.zeros((H,W),'f4'); [cv2.circle(l,(int(x),int(y)),max(1,int(s*(.6+q*.6))),float(.6+.4*q),-1,16) for x,y,q in r.random((n,3))*np.array([W,H,1])]; l=cv2.GaussianBlur(l,(0,0),b); m=(l*np.clip((z-d)*9,0,1)*.95)[...,None]; a=a*(1-m)+np.array([255,246,238])*m
    return a
o=R(1); d=depth(o); sv(1,fog(o.astype('f4'),d,(150,122,106),.75,1.2))
o=R(2); d=depth(o); sv(2,snow(o.astype('f4'),d))
o=R(3); d=depth(o); sv(3,fog(o.astype('f4'),d,(205,205,208),.96,1.1,1.5))
o=R(4); d=depth(o); m=np.clip((d-.42)*6,0,1)[...,None]; b=o.astype('f4')
for q in (3,6,9): f=np.clip((.45-d)*q,0,1)[...,None]; b=b*(1-f)+cv2.GaussianBlur(o,(0,0),q).astype('f4')*f
sv(4,b)
o=R(5); d=depth(o); Y,X=np.mgrid[0:H,0:W]; cone=np.exp(-(((X-240)/(60+140*np.clip((H-Y)/300,0,1)))**2))*np.clip((Y-250)/90,0,1); a=np.clip(d*1.5,0,1)**.8*cone; sv(5,o*np.array([.34,.2,.15])+o*a[...,None]*np.array([1.1,1.7,2.1])+a[...,None]*np.array([10,34,46]))
o=R(6); d=depth(o); t=Image.new('L',(W,H)); g=ImageDraw.Draw(t); f=ImageFont.truetype(sys.argv[2],96); f.set_variation_by_axes([900]); g.text((W/2,258),'ТЬМА',font=f,fill=255,anchor='mm'); print('порог',np.percentile(d,[10,50,75,90])); m=(np.asarray(t)/255.*np.clip((float(sys.argv[3])-d)*14,0,1))[...,None]; sv(6,o*(1-m)+np.array([138,217,255])*m)
for i in range(1,7): cv2.imwrite(f'{O}/dpm-{i}.jpg',cv2.applyColorMap((depth(R(i))*255).astype('u1'),cv2.COLORMAP_INFERNO))

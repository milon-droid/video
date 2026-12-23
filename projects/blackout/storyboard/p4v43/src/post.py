# Обработка кадра: свечение, лучи и дымка (Paper Shaders), контраст, виньетка, зерно. python3 post.py <рендеры> <слои> <куда> [кадры…]
import sys,os,glob,numpy as np,cv2
R,S,O=sys.argv[1:4]; F=sys.argv[4:] or [os.path.basename(x)[:-4] for x in sorted(glob.glob(R+'/s*.png'))]; os.makedirs(O,exist_ok=True)
G=dict(gain=1.12,con=1.12,sat=1.10,bloom=.30,haze=.05,vig=.42); P={ # центр лучей (доли кадра), радиус, сила
 's10_truck':dict(rays=[(.445,.545,.42,.13),(.755,.545,.42,.13)],haze=.04,gain=1.1,con=1.2),'s09_promise':dict(rays=[(.55,.56,.35,.20)],haze=.08,gain=1.05,con=1.2),'s01_city':dict(bloom=.2,gain=1.3,haze=.03),'s06_wide':dict(gain=1.3,haze=.07),
 's01':dict(gain=1.35,haze=.06),'s02':dict(gain=1.35),'s03':dict(gain=1.15),'s04':dict(gain=1.35,haze=.06),'s05':dict(gain=1.02,con=1.2),'s06':dict(gain=1.02,con=1.2),'s07':dict(gain=1.35,haze=.06),'s08':dict(gain=1.4,haze=.05), # пролёт 3D (polet3d)
 's11_cab':dict(gain=1.35),'s04_dias':dict(gain=1.25,haze=0),'s05_jam':dict(gain=1.15,haze=.07,bloom=.4),'s02_brake':dict(gain=1.3),'s03_driver':dict(gain=1.15),'s13_pov':dict(gain=1.15),'s12_knows':dict(con=1.18,haze=.04),'s08_faces':dict(con=1.18),'s07_girl':dict(con=1.15,haze=.03)}
ray=cv2.imread(S+'/rays.png').astype(np.float32)/255; hz=cv2.imread(S+'/haze.png',0).astype(np.float32)/255
for n in F:
    c={**G,**P.get(n,{})}; im=cv2.imread(f'{R}/{n}.png',cv2.IMREAD_UNCHANGED)[...,:3].astype(np.float32); im/=65535 if im.max()>300 else 255; h,w=im.shape[:2]; k=w/1440; im*=c['gain']
    yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xx/=w; yy/=h
    hot=np.clip(im-.72,0,1)*2.2; b=sum(cv2.resize(cv2.GaussianBlur(cv2.resize(hot,(w//4,h//4),interpolation=cv2.INTER_AREA),(0,0),max(s*k,.6)),(w,h))*q for s,q in((3,.5),(10,.6),(34,.8))); b*=np.array([.62,.85,1.12],np.float32); im=1-(1-np.clip(im,0,1))*(1-np.clip(b*c['bloom'],0,1))
    if c['haze']: z=cv2.GaussianBlur(cv2.resize(hz[300:700,100:500],(w,h),interpolation=cv2.INTER_CUBIC),(0,0),22*k); band=np.exp(-((yy-.52)/.2)**2); im=1-(1-im)*(1-(z-.2).clip(0)[...,None]*band[...,None]*c['haze']*2.2*np.array([1.05,.95,.88],np.float32))
    for (cx,cy,r,a) in c.get('rays',()):
        s=int(max(w,h)*1.5); q=cv2.resize(ray[280:1000],(s,s),interpolation=cv2.INTER_LINEAR); M=np.float32([[1,0,cx*w-s/2],[0,1,cy*h-s/2]]); q=cv2.warpAffine(q,M,(w,h)); d=np.hypot(xx-cx,(yy-cy)*h/w); m=np.clip(1-d/r,0,1)**1.6*np.clip(d/.05,0,1); im=1-(1-im)*(1-cv2.GaussianBlur(q,(0,0),5*k)*m[...,None]*a)
    l=im@np.array([.114,.587,.299],np.float32); im=l[...,None]+(im-l[...,None])*c['sat']; im=np.clip(im,0,1); im=im+(c['con']-1)*1.6*(im-.33)*im*(1-im)*2.2
    d=np.hypot((xx-.5)*1.05,(yy-.5)*1.0); im*=(1-c['vig']*np.clip((d-.30)/.42,0,1)**1.8)[...,None]
    im=im+(im-cv2.GaussianBlur(im,(0,0),1.3*k))*.35; rs=np.random.RandomState(4); g=cv2.GaussianBlur(rs.randn(h,w).astype(np.float32),(0,0),.7); im+=g[...,None]*.016*(1-l[...,None]*.6)
    cv2.imwrite(f'{O}/{n}.jpg',(np.clip(im,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,95])

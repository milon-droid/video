# «Сейчас / если заменить» на кадрах серии 2: python zam.py <куда> [глубина|огонь|цвет|звук]
import sys,os,subprocess,numpy as np,cv2; O=sys.argv[1]; P='/home/user/video/projects/blackout/'; S='/tmp/claude-0/s/539531042971/scratchpad/N/'; os.chdir(S); sys.path.insert(0,P+'storyboard/lib9')
W=sys.argv[2:]
def fr(t,x=''): f=f'{O}/fr{t}{x}.png'; subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',P+'render/s2-full-v58-720.mp4','-frames:v','1',f]); return cv2.imread(f)
def sv(n,a): cv2.imwrite(f'{O}/{n}.jpg',np.clip(a,0,255).astype('u1'),[1,90])
def hud(a,o,h=130,k=None): a=a.astype('f4').copy(); a[:h]=o[:h]; 
def keep(a,o,boxes):
    m=np.zeros(o.shape[:2],'f4'); [cv2.rectangle(m,b[:2],b[2:],1,-1) if b!='k' else (cv2.circle(m,(104,212),71,1,-1),cv2.rectangle(m,(40,286),(170,324),1,-1)) for b in boxes]; m=cv2.GaussianBlur(m,(0,0),2)[...,None]; return a*(1-m)+o*m
H=[(24,72,330,120)]; HC=H+['k']
if 'глубина' in W:
    from depth import depth
    o=fr(129.8); d=depth(o); o=o.astype('f4'); f=(1-np.clip(d*2.3,0,1))[...,None]**1.2; r=np.random.default_rng(3); a=o*(1-f*.72)+np.array([150,120,104])*f*.72; bl=cv2.GaussianBlur(a,(0,0),3.2); a=a*(1-f)+bl*f; sv('gl-1a',o); sv('gl-1b',keep(a,o,HC)); sv('gl-1d',cv2.applyColorMap((d*255).astype('u1'),cv2.COLORMAP_INFERNO))
    o=fr(168.2); d=depth(o); o=o.astype('f4'); a=o.copy(); h,w=d.shape
    for z,n,s,b in ((.05,900,1.6,.8),(.35,420,2.6,1.2),(.62,120,4.6,2.),(1.1,34,9,5.)):
        l=np.zeros((h,w),'f4'); [cv2.circle(l,(int(r.random()*w) if 0 else int(x),int(y)),max(1,int(s*(.6+q*.6))),float(.6+.4*q),-1,cv2.LINE_AA) for x,y,q in np.random.default_rng(int(z*99)).random((n,3))*np.array([w,h,1])]
        l=cv2.GaussianBlur(l,(0,0),b); m=(l*np.clip((z-d)*9+.0,0,1)*.95)[...,None]; a=a*(1-m)+np.array([255,246,238])*m
    sv('gl-2a',o); sv('gl-2b',keep(a,o,HC))
if 'огонь' in W:
    o=fr(3.4); m=np.zeros(o.shape[:2],'u1'); hs=cv2.cvtColor(o,cv2.COLOR_BGR2HSV); warm=((hs[...,0]<26)|(hs[...,0]>168))&(hs[...,1]>40)&(hs[...,2]>60); m[330:460,200:600]=warm[330:460,200:600]*255; m=cv2.dilate(m,np.ones((25,25))); m[:,592:]=0; b=cv2.inpaint(o,m,9,cv2.INPAINT_TELEA).astype('f4'); b=np.where(cv2.GaussianBlur(m,(0,0),5)[...,None]>4,cv2.GaussianBlur(b,(0,0),4),b)
    from glob import glob; F=sorted(glob(P+'remotion/public/arka/og/*')); g=cv2.imread(F[22],-1).astype('f4'); print(g.shape,F[22][-12:]); al=(g[...,3] if g.shape[2]==4 else g[...,:3].max(2))/255; lum=g[...,:3].max(2)*al; ys,xs=np.nonzero(lum>25); g=g[ys.min():ys.max(),xs.min():xs.max()]; al=al[ys.min():ys.max(),xs.min():xs.max()]
    v=(g[...,:3].max(2)*al); v=v/v.max(); rot=cv2.rotate(v,cv2.ROTATE_90_COUNTERCLOCKWISE); rot=cv2.resize(rot,(340,74),interpolation=cv2.INTER_CUBIC); X0,Y0=594-340,358; a=b.copy(); L=np.zeros(o.shape[:2],'f4'); L[Y0:Y0+74,X0:X0+340]=rot; gl=cv2.GaussianBlur(L,(0,0),30)[...,None]; a=a+gl*np.array([50,120,260.])
    for t,c in ((.16,(20,44,170)),(.34,(30,110,240)),(.54,(60,190,255)),(.78,(205,245,255))): q=np.clip((L-t)/.05,0,1)[...,None]; a=a*(1-q)+np.array(c)*q
    a[330:480,575:]=np.where(cv2.GaussianBlur(((o[330:480,575:].max(2)<95)*255).astype('u1'),(0,0),1.2)[...,None]>120,o[330:480,575:],a[330:480,575:]); sv('og-a',o); sv('og-b',a)
if 'цвет' in W:
    o=fr(142.0); sv('cv-a',o); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{O}/fr142.0.png','-vf',"curves=r='0/0.02 .35/.33 .7/.78 1/1':g='0/0.02 .5/.5 1/.97':b='0/.09 .4/.42 1/.86',eq=contrast=1.12:saturation=1.12,noise=alls=9:allf=t,vignette=PI/7",'-frames:v','1','-q:v','2',f'{O}/cv-b.jpg'])
if 'звук' in W:
    from pedalboard import Pedalboard,HighpassFilter,LowpassFilter,Compressor,Distortion,Bitcrush,Gain,Reverb,Delay,PeakFilter,PitchShift,Limiter; from pedalboard.io import AudioFile; R=48000
    def ld(f): 
        with AudioFile(f).resampled_to(R) as g: x=g.read(g.frames)
        return x[:1]
    A=P+'assets/vo/s2/'; ch=lambda x,*p: Pedalboard(list(p))(np.pad(x,((0,0),(0,int(R*1.1)))).astype('f4'),R); nz=lambda n: np.random.default_rng(1).normal(0,1,(1,n)).astype('f4')
    def wr(n,x):
        import pedalboard; x=x/np.abs(x).max()*.8
        with AudioFile(f'{O}/{n}.wav','w',R,1) as g: g.write(x.astype('f4'))
    import glob; ex=lambda k:[f for f in (A+k+'-fit.wav',A+k+'.wav') if os.path.exists(f)][0]
    x=ld(ex('al3')); wr('pb-1a',x); wr('pb-1b',ch(x,HighpassFilter(130),Delay(.13,.25,.2),Reverb(room_size=.93,damping=.3,wet_level=.38,dry_level=.55)))
    x=ld(ex('bk2')); y=ch(x,HighpassFilter(480),LowpassFilter(2800),Compressor(-28,6),Distortion(15),Bitcrush(9),Gain(-9)); wr('pb-2a',x); wr('pb-2b',y/np.abs(y).max()+Pedalboard([HighpassFilter(900),LowpassFilter(3000)])(nz(y.shape[1]),R)*.02)
    x=ld(ex('m1')); wr('pb-3a',x); wr('pb-3b',ch(x,LowpassFilter(1500),PeakFilter(260,5,1),Reverb(room_size=.18,wet_level=.22,dry_level=.8)))
    x=ld(ex('cd')); wr('pb-4a',x); wr('pb-4b',ch(x,HighpassFilter(180),Reverb(room_size=.28,damping=.2,wet_level=.26,dry_level=.75),PeakFilter(900,4,.9)))
print(W,'готово')

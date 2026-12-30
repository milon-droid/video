import cv2,sys,subprocess,json,numpy as np
from concurrent.futures import ProcessPoolExecutor as PP
cv2.setNumThreads(1)
R='/home/user/video/projects/futbol-kz/remotion2/public/';C='''ka_sad seg/kaA.mkv 1.35
ka_brd seg/kaF.mkv 12
c2_joy seg/cm_goal.mkv 9.4
y_goal seg/dw_run.mkv 15.1
y_scr seg/dw_run.mkv 25.9
ps_b2b seg/ps_b.mkv 12
ky_pan seg/by_kane.mkv 16.7
ky_lift seg/by_kane.mkv 14.5
ky_hold seg/by_kane.mkv 10.6
y_bench seg/dw_run.mkv 19
kz_fan seg/kz_f.mkv 4
y_hug seg/dw_face.mkv 14.5
y_solo seg/dw_run.mkv 11.2
ka_run seg/kaE.mkv 0
kz_17 seg/kz_e.mkv 16.2
y_56 seg/dw_joy.mkv 2.4
y_palm seg/dw_joy.mkv 5.5
ka_ref seg/kaD.mkv 6.5
ps_wide seg/ps_a.mkv 15
y_look seg/dw_face.mkv 4
c2_car seg/cm_car.mkv 4.5
lz_hug seg/lzG.mkv 13.3
kz_21 seg/kz_g.mkv 16
c2_goal seg/cm_goal.mkv 3.1
lz_arm seg/lzH.mkv 0
c2_crowd seg/cm_goal.mkv 21
ps_lift seg/ps_a.mkv 20.2
c2_hug seg/cm_goal.mkv 12.7
t-ful1f t17/m/ful1.mp4 6
t-hul2c t17/m/hul2.mp4 165.6
t-mun1p t17/m/mun1.mp4 108
t-mun2p t17/m/mun2.mp4 82
rn_face rn/p/hil.webm 7.4
rn_smile rn/p/hil.webm 113.2
rn_back rn/p/hil.webm 160.6
cv_face cvu/w.mp4 39.9
cv_sv cva/w.mp4 24.7
cv_smile cva/w.mp4 26.75'''
O={'ka_run':(.75,.1,0,.885),'ka_ref':(.76,.08,0,.885),'ka_sad':(.84,0,.265,1),'ka_brd':(.8,.03),'c2_joy':(.74,.105),'c2_hug':(.72,.125),'c2_crowd':(.72,.125),'c2_goal':(.74,.105),'c2_car':(.8,.045),'t-hul2c':(.72,.125),'t-ful1f':(.74,.105),'t-mun1p':(.72,.125),'t-mun2p':(.72,.125),'kz_17':(.77,.07),'kz_21':(.75,.09,0,.885),'cv_face':(.82,.14),'cv_sv':(.82,.13),'cv_smile':(.84,.1),'lz_arm':(.88,.08),'y_bench':(.84,.1)}
def rd(f,a,d,fps,w,h):
    p=subprocess.run(['ffmpeg','-v','quiet','-ss',str(max(0,a)),'-t',str(d),'-i',f,'-an','-vf',f'fps={fps},scale={w}:{h}:flags=area','-pix_fmt','gray','-f','rawvideo','-'],capture_output=True).stdout
    return np.frombuffer(p,'u1')[:len(p)//(w*h)*w*h].reshape(-1,h,w)
def go(l):
    n,f,t0=l.split();t0=float(t0);v=R+'z/'+n+'.mp4'
    c=cv2.VideoCapture(v);D=c.get(7)/c.get(5);vw,vh=c.get(3),c.get(4);W,H=320,180
    V=rd(v,0,D,10,round(H*vw/vh),H);X=rd(f,t0-1.6,3.2+D,10,W,H);a0=max(0,t0-1.6)
    # время и масштаб по двум кадрам
    best=(0,)
    js=[min(3,len(V)-1),len(V)//2]
    for k in(1,.95,.9,.85,.8,.75,.7,.65,.6,.55,.5):
        hh=round(H*k)-(k==1)*2;ww=round(hh*vw/vh)
        if ww>W-2:continue
        T=[cv2.resize(V[j],(ww,hh),interpolation=3) for j in js]
        for i in range(0,len(X)-js[1]+js[0]):
            r=[cv2.matchTemplate(X[min(len(X)-1,i+j-js[0])],q,5).max() for q,j in zip(T,js)];m=float(np.mean(r))
            if m>best[0]:best=(m,i-js[0],k,ww,hh)
    m,i0,k,ww,hh=best
    if m<.68:return n,round(m,3),'НЕТ'
    P=[]
    for j in range(len(V)):
        if 0<=i0+j<len(X):
            r=cv2.minMaxLoc(cv2.matchTemplate(X[i0+j],cv2.resize(V[j],(ww,hh),interpolation=3),5))
            if r[1]>.7:P.append((j/10,(r[3][0]+ww/2)/W,(r[3][1]+hh/2)/H))
    P=np.array(P);oo=O.get(n);z=oo[0] if oo else min(1,k*1.2);q=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,color_transfer','-of','json',f],capture_output=True,text=True).stdout)['streams'][0];sw,sh=q['width'],q['height']
    # плавный путь: опорные точки раз в 0.5 с
    kt=np.arange(0,D+.5,.5);sm=lambda c:[float(np.median(P[np.abs(P[:,0]-t)<.45,c])) if (np.abs(P[:,0]-t)<.45).any() else float(np.interp(t,P[:,0],P[:,c])) for t in kt]
    ch=int(sh*z)//2*2;cw=min(sw,int(ch*1.2)//2*2);xs=np.clip(np.array(sm(1))*sw-cw/2,0,sw-cw);y=float(np.clip(np.median(P[:,2])*sh-ch/2,0,sh-ch))
    if oo:y=min(oo[1]*sh,sh-ch)
    if oo and len(oo)>2:xs=np.clip(xs,oo[2]*sw,max(oo[2]*sw,oo[3]*sw-cw))
    ex=f'{xs[-1]:.0f}'
    for u in range(len(kt)-2,-1,-1):ex=f'if(lt(t,{kt[u+1]:.1f}),{xs[u]:.0f}+({xs[u+1]-xs[u]:.0f})*(t-{kt[u]:.1f})/0.5,{ex})'
    hdr='zscale=pin=bt2020:tin=smpte2084:min=bt2020nc:t=linear:npl=250,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,' if q.get('color_transfer')=='smpte2084' else ''
    a=a0+i0/10;pre=max(0,-a);vf=f"crop={cw}:{ch}:x='{ex}':y={y:.0f},{'scale=1080:900:flags=lanczos,setsar=1,'}{hdr}unsharp=5:5:.3:3:3:0,fps=30"
    if pre:vf+=f',tpad=start_duration={pre:.2f}:start_mode=clone'
    r=subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',f'{max(0,a):.2f}','-t',f'{D:.2f}','-i',f,'-an','-vf',vf,'-c:v','libx264','-crf','17','-preset','veryfast','-g','15','-pix_fmt','yuv420p',R+'w/'+n+'.mp4'],capture_output=True,text=True)
    return n,round(m,3),k,round(a,2),round(D,1),r.stderr[-150:]
if __name__=='__main__':
    import os;os.makedirs(R+'w',exist_ok=True);L=[l for l in C.split('\n') if len(sys.argv)<2 or l.split()[0] in sys.argv[1:]]
    with PP(4) as p:
        for r in p.map(go,L):print(*r,flush=True)

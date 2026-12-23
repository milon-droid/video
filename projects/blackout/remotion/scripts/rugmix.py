# сборка превью ругани: светофор 2,45 с → вариант → наши на зебре 3,8 с; голос + гудки + закрытый мат
import json,subprocess,numpy as np,sys,re
X='/tmp/claude-0/s/539531042971/scratchpad/'; P='/home/user/video/projects/blackout/'; SR=48000
def dec(f,ss=0,d=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.run(c,capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def fade(x,a=.02,b=.05):
    n=len(x);i=min(n,int(a*SR));o=min(n,int(b*SR)); x[:i]*=np.linspace(0,1,i)[:,None]; x[n-o:]*=np.linspace(1,0,o)[:,None]; return x
def add(m,x,t,g=1):
    i=int(t*SR); n=min(len(x),len(m)-i); 
    if n>0: m[i:i+n]+=x[:n]*g
js=json.loads(subprocess.run(['node','-e',"import('"+P+"remotion/src/cut/rugan-t.mjs').then(m=>console.log(JSON.stringify([m.SAY,m.DUR])))"],capture_output=True,text=True,check=True).stdout); SAY,DUR=js
S=P+'assets/sfx/s2/'; W=json.load(open(X+'rug-w.json')); LEAD,TAIL=2.45,3.8; T0=129.1
rms=lambda x: np.sqrt((x**2).mean())
HORN={'A':[(.5,'l',.6),(1.7,'b',.6),(3.75,'l',.6),(6.1,'b',.7),(8.1,'l',.5)],'B':[(0,'b',.9),(1.35,'l',.5),(2.9,'b',.5),(5.1,'l',.9),(7.0,'b',.5)],'C':[(1.3,'b',.5),(3.35,'l',.5),(4.75,'b',.6)],'D':[(1.2,'l',.6),(3.3,'b',.7),(4.7,'l',.5)]}
WH={'A':[.1,1.75,3.75,6.05,7.9],'B':[1.35,2.95,5.15],'C':[1.27,3.32,4.72],'D':[]}
import glob
wh=glob.glob('/home/user/video/assets/**/whoosh-fast-soft*',recursive=True)
for f in sys.argv[1:] or 'ABCD':
    d=DUR[f]; n=int((LEAD+d+TAIL)*SR); m=np.zeros((n,2),np.float32); mix=P+'out/s2-mix-m.wav'
    add(m,fade(dec(mix,126.167,LEAD+.1),.01,.12),0); add(m,fade(dec(mix,T0,TAIL),.1,.25),LEAD+d)
    amb=fade(dec(S+'traffic-and-waiting-crowd-street-corner-on-boulevard-nice-ac-740922.mp3',30,d+.3),.15,.25); add(m,amb,LEAD-.1,.035/rms(amb))
    # интершум: перебранка соседних водителей — слои реплик вразнобой, приглушены, с эхом улицы; живёт от светофора до перехода
    wf=[q for q in sorted(glob.glob(P+'assets/vo/s2-walla/*.wav'))+[P+f'assets/vo/s2-rugan/r{i}.wav' for i in (3,6)]]
    if f=='A' and wf:
        rng=np.random.default_rng(7); w=np.zeros((n,2),np.float32)
        for lane in range(4):
            t=.7+lane*.45; j=lane*3
            while t<LEAD+d+1.6:
                v=dec(wf[j%len(wf)]); v*=.17/rms(v[abs(v).max(1)>.02]); pan=[.9,-.8,.35,-.4][lane]; far=[1,.9,.65,.6][lane]
                add(w,v*np.array([min(1,1-pan),min(1,1+pan)],np.float32)*far,t); t+=len(v)/SR+rng.uniform(.05,.5); j+=1+lane%2
        F=np.fft.rfft(w,axis=0); fr=np.fft.rfftfreq(n,1/SR); F*=(1/np.sqrt(1+(fr/2600)**4)*(1-np.exp(-(fr/260)**2)))[:,None]; w=np.fft.irfft(F,n,axis=0).astype(np.float32)
        e=w.copy()
        for dl,ge in((.055,.35),(.11,.28),(.19,.2),(.31,.12)): q=int(dl*SR); e[q:]+=w[:-q,::-1]*ge
        env=np.interp(np.arange(n)/SR,[0,.8,2.6,LEAD+d,LEAD+d+1.4],[0,.35,1,1,0]); lv=np.ones(n)
        for s in SAY[f]: # под главной репликой чуть тише
            a=LEAD+s['t']; lv*=1-.38*np.interp(np.arange(n)/SR,[a-.15,a,a+s['d'],a+s['d']+.25],[0,1,1,0])
        w=e*(env*lv)[:,None].astype(np.float32); w*=.062/rms(e); m+=w; print('интершум слоёв',len(wf))
        cr=fade(dec(S+'crowd-screaming-a222b1.mp3',2,d),.6,.6); add(m,cr,LEAD,.012/max(rms(cr),1e-4))
    for t,k,g in HORN[f]:
        h=fade(dec(S+('car-horn-ad0fe4.mp3' if k=='l' else 'car-horn-beeps-eab7cb.mp3'),4 if k=='l' else 0,.75),.02,.2); add(m,h,LEAD+t,.07*g/max(rms(h),1e-4))
    if wh:
        w=dec(wh[0]); 
        for t in WH[f]: add(m,w,LEAD+t,.25/max(abs(w).max(),1e-4))
    for s in SAY[f]:
        v=dec(P+f'assets/vo/s2-rugan/{s["id"]}.wav'); v*=.17/rms(v[abs(v).max(1)>.02]); v=np.tanh(v*1.2)/1.2
        if s['id'] in('r1','r4'):
            a=int(W[s['id']][-1]*SR)+int(.09*SR); L=max(0,len(v)-a); L=min(L,int(.42*SR)); tt=np.arange(L)/SR; b=(np.sin(2*np.pi*1000*tt)*.16)[:,None].repeat(2,1).astype(np.float32); v[a:]=0; v[a:a+L]=fade(b,.005,.01)
        add(m,v,LEAD+s['t'])
    pk=abs(m).max(); m=np.tanh(m*.95) if pk>.95 else m
    raw=X+f'rug{f}.f32'; m.astype(np.float32).tofile(raw)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i',raw,'-i',X+'naz.mp4','-i',X+f'rug{f}.mp4','-filter_complex',
     f"[1:v]split[a][b];[a]trim=0:1.9,setpts=(PTS-STARTPTS)*{LEAD/1.9},fps=30,scale=720:1280[l];[b]trim={T0-126.167}:{T0-126.167+TAIL},setpts=PTS-STARTPTS,fps=30,scale=720:1280[c];[2:v]setpts=PTS-STARTPTS,fps=30,scale=720:1280[r];[l][r][c]concat=n=3:v=1,eq=gamma=1.34:contrast=1.07:saturation=1.05,format=yuv420p[v];[0:a]loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[au]",
     '-map','[v]','-map','[au]','-c:v','libx264','-crf','19','-preset','medium','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',X+f'web56/r{f}.mp4'],check=True)
    print(f,d,'пик',round(float(pk),2))

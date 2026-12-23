# единый слой «улица + перебранка соседних водителей» от светофора до конца перехода → assets/sfx/s2/walla-naz.wav. Перезапускать, если сдвинулись планы stars…taxi
import subprocess,json,glob,os,numpy as np
P=os.path.abspath(os.path.dirname(__file__)+'/../..')+'/'; SR=48000
q=json.loads(subprocess.run(['node','-e',"import('"+P+"remotion/src/s2/timeline.mjs').then(m=>console.log(JSON.stringify([m.WALLA,m.SHOT.rug,m.SHOT.cross,m.SHOT.taxi,m.VO])))"],capture_output=True,text=True,check=True).stdout); w0,rug,cross,taxi,vo=q; A=w0['a']; D=w0['b']-A; n=int(D*SR); T=np.arange(n)/SR; rms=lambda x: np.sqrt((x**2).mean())
def dec(f,ss=0,d=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).copy()
def add(m,x,t): i=int(t*SR); k=min(len(x),n-i); m[i:i+k]+=x[:k]
wf=sorted(glob.glob(P+'assets/vo/s2-walla/*.wav'))+[P+f'assets/vo/s2-rugan/r{i}.wav' for i in (3,6)]; V=[dec(f) for f in wf]; V=[v*.17/rms(v[abs(v).max(1)>.02]) for v in V]
rng=np.random.default_rng(7); w=np.zeros((n,2),np.float32)
for lane in range(4):
    t=.7+lane*.45; j=lane*3
    while t<D-.3: v=V[j%len(V)]; pan=[.9,-.8,.35,-.4][lane]; add(w,v*np.array([min(1,1-pan),min(1,1+pan)],np.float32)*[1,.9,.65,.6][lane],t); t+=len(v)/SR+rng.uniform(.05,.5); j+=1+lane%2
F=np.fft.rfft(w,axis=0); fr=np.fft.rfftfreq(n,1/SR); F*=(1/np.sqrt(1+(fr/2600)**4)*(1-np.exp(-(fr/260)**2)))[:,None]; w=np.fft.irfft(F,n,axis=0); e=w.copy()
for dl,g in ((.055,.35),(.11,.28),(.19,.2),(.31,.12)): k=int(dl*SR); e[k:]+=w[:-k,::-1]*g
R=lambda s: s-A
env=np.interp(T,[0,R(rug['a']),R(rug['a'])+1,R(rug['a'])+8.2,R(rug['b']),R(cross['b']),R(taxi['b'])-1,D],[0,.9,1,1,.8,.68,.6,0]) # камера отлетела — ругань дальше, но не пропадает
lv=np.zeros(n)
for v in vo:
    a=R(v['t']); lv=np.maximum(lv,np.interp(T,[a-.25,a,a+v['d']-.1,a+v['d']+.45],[0,1,1,0]))
m=e*(.052/rms(e)*env*(1-.38*lv))[:,None]
am=dec(P+'assets/sfx/s2/traffic-and-waiting-crowd-street-corner-on-boulevard-nice-ac-740922.mp3',30,D+.1)[:n]; am=np.pad(am,((0,n-len(am)),(0,0))); m+=am*(.034/rms(am)*np.interp(T,[0,1.2,D-.8,D],[0,1,1,0])*(1-.25*lv))[:,None]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',P+'assets/sfx/s2/walla-naz.wav'],input=m.astype(np.float32).tobytes(),check=True); print('walla-naz',round(D,2),'с, пик',round(float(abs(m).max()),2))

# Звук старта: рокот и треск двигателей (синтез) + гул и удар из библиотеки + «Поехали!» из серии. python3 raketa_zvuk.py <куда.wav>
import sys,os,subprocess,json,glob,numpy as np; from scipy.signal import butter,sosfilt; from scipy.io import wavfile
HD=os.path.dirname(os.path.abspath(__file__)); R=48000; T=183/30; n=int(T*R); t=np.arange(n)/R; r=np.random.default_rng(3); bp=lambda x,a,b:sosfilt(butter(2,[a,b],'band',fs=R,output='sos'),x)
def rd(f,*q): return np.frombuffer(subprocess.run(['ffmpeg','-v','error',*q,'-i',f,'-ac','1','-ar',str(R),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
def lib(i): f=[p for p in glob.glob(HD+'/../../../../tools/**/'+i+'.*',recursive=True)+glob.glob('/home/user/video/**/'+i+'.*',recursive=True) if p.rsplit('.',1)[1] in('wav','ogg','mp3','flac')]; assert f,i; return rd(f[0])
def put(o,x,at,g): a=int(at*R); m=min(len(x),n-a); o[a:a+m]+=x[:m]*g
ss=lambda a,b:(lambda u:u*u*(3-2*u))(np.clip((t-a)/(b-a),0,1)); w=r.standard_normal(n); env=ss(.15,.95)*(1-.35*ss(3.3,3.75))
low=bp(w,28,140); mid=bp(r.standard_normal(n),140,900); hi=bp(r.standard_normal(n),900,5000); tr=np.zeros(n); k=r.integers(0,n-900,int(T*70)); [tr.__setitem__(slice(i,i+900),tr[i:i+900]+r.standard_normal(900)*np.exp(-np.arange(900)/110)*r.uniform(.2,1)) for i in k]; tr=bp(tr,250,6000)
nm=lambda x:x/(np.sqrt(np.mean(x**2))+1e-9); o=(nm(low)*.16+nm(mid)*.055+nm(hi)*.016+nm(tr)*.05)*env*(1+.25*bp(r.standard_normal(n),.6,7)*6)
[put(o,lib('bass-rumble-long'),a,.5) for a in(.2,3.4)]; put(o,lib('boom-drop-strong'),.2,.5); wind=nm(bp(r.standard_normal(n),300,1100))*.010*(1+.5*np.sin(t*2)); o+=wind
g=rd(HD+'/../../out/s2-mix-m.wav','-ss','90.74','-t','0.95'); g=sosfilt(butter(2,170,'high',fs=R,output='sos'),g); fd=np.minimum(1,np.minimum(np.arange(len(g)),np.arange(len(g))[::-1])/900); dk=np.ones(n); a=int(1.0*R); dk[a:a+len(g)]=.42; dk=np.convolve(dk,np.ones(4800)/4800,'same'); o*=dk; put(o,g*fd,1.02,1.5); o=np.tanh(o*1.1)*.9; wavfile.write(sys.argv[1],R,(o*32000).astype(np.int16)); print('пик',abs(o).max())

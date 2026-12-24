# Demucs и Pedalboard: звуковые примеры. python zv.py <куда>
import sys,numpy as np,torch,soundfile as sf; from demucs.pretrained import get_model; from demucs.apply import apply_model; torch.set_num_threads(2)
O=sys.argv[1]; A='/home/user/video/projects/blackout/'; import subprocess
def ld(f,a,d): r=subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(d),'-i',f,'-ac','2','-ar','44100','-f','f32le','-'],capture_output=True).stdout; return np.frombuffer(r,'f4').reshape(-1,2).T.copy()
m=get_model('htdemucs'); m.eval()
def sp(x):
    t=torch.tensor(x); q=t.mean(0); s=(t-q.mean())/q.std()
    with torch.no_grad(): y=apply_model(m,s[None],shifts=0,overlap=.1,progress=False)[0]*q.std()+q.mean()
    return dict(zip(m.sources,y.numpy()))
def sv(n,a): a=a/max(1e-6,np.abs(a).max())*.8 if np.abs(a).max()>.8 else a; f=np.minimum(1,np.minimum(np.arange(a.shape[1]),np.arange(a.shape[1])[::-1])/2000); sf.write(f'{O}/{n}.wav',(a*f).T,44100)
x=ld(A+'assets/music/m-km-Hitman.wav',60,11); y=sp(x); print({k:round(float(np.sqrt((v**2).mean())),4) for k,v in y.items()})
sv('demucs-1',x); sv('demucs-2',y['drums']); sv('demucs-3',y['bass']); sv('demucs-4',y['other']); sv('demucs-5',x-y['drums'])
x=ld(A+'render/s2-full-v58-720.mp4',158.8,9); y=sp(x); sv('demucs-6',x); sv('demucs-7',y['vocals']); sv('demucs-8',x-y['vocals'])

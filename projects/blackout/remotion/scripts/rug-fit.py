# голоса перебранки → assets/vo/s2/rgN-fit.wav: ровная громкость, мат закрыт гудком; длительности → vo-dur.mjs
import subprocess,json,re,os,numpy as np
P=os.path.abspath(os.path.dirname(__file__)+'/../..')+'/'; SR=48000; W=json.load(open(P+'assets/vo/s2-rugan/words.json')); VD=P+'remotion/src/s2/vo-dur.mjs'; txt=open(VD).read(); m=re.search(r'VO_DUR = (\{.*?\})',txt,re.S); dur=json.loads(m.group(1))
for n in (1,2,5):
    v=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',P+f'assets/vo/s2-rugan/r{n}.wav','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).copy(); v*=.2/np.sqrt((v[abs(v)>.02]**2).mean()); v=np.tanh(v*1.2)/1.2
    if n==1: a=int((W['r1'][-1]+.09)*SR); L=min(len(v)-a,int(.42*SR)); b=np.sin(2*np.pi*1000*np.arange(L)/SR)*.15; e=int(.008*SR); b[:e]*=np.linspace(0,1,e); b[-e:]*=np.linspace(1,0,e); v[a:]=0; v[a:a+L]=b
    o=P+f'assets/vo/s2/rg{n}-fit.wav'; subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-',o],input=v.astype(np.float32).tobytes(),check=True); dur[f'rg{n}']=round(len(v)/SR,2)
open(VD,'w').write(txt[:m.start(1)]+json.dumps(dur,ensure_ascii=False)+txt[m.end(1):]); print({k:dur[k] for k in ('rg1','rg2','rg5')})

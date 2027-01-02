"""Звук: голос + настоящий звук съёмки + sfx + музыка → render/mix.wav"""
import json,os,subprocess,sys,numpy as np
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));RT=P+'/../..';D=json.load(open(P+'/src/timeline.json'));SR=48000;N=int(D['dur']*SR);DL=sys.argv[1]
I={i['id']:i for i in json.load(open(RT+'/assets/sfx-library/index.json'))};fx=np.zeros((N,2),'f4');mu=fx.copy();vo=fx.copy()
def load(f,ss=0,d=None,af='anull'):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True);return np.frombuffer(r.stdout,'f4').reshape(-1,2).copy()
def put(b,x,t):
    i=int(max(t,0)*SR);x=x[:N-i];b[i:i+len(x)]+=x
def fade(x,a,b):
    a,b=int(a*SR),int(b*SR);x[:a]*=np.linspace(0,1,a)[:,None] if a else 1
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
rms=lambda x:np.sqrt((x**2).mean())+1e-9
def sfx(id,t,pk,d=None,sp=1.,f=.08):
    x=load(RT+'/assets/sfx-library/'+I[id]['file'],0,d*sp if d else None,f'asetrate={int(SR*sp)},aresample={SR}' if 0 else 'anull');x=fade(x,0,min(f,len(x)/SR/2));put(fx,x*(pk/np.abs(x).max()),t)
def real(f,ss,a,b,pk):x=fade(load(f'{DL}/{f}.mp4',ss,b-a),.01,.12);put(fx,x*(pk/np.abs(x).max()),a)
A=D['at'];sh={s[0]:s for s in D['shots']};B=lambda k:sh[k][2]
W=lambda l,p:next(w['t0'] for w in D['W'] if w['l']==l and p in w['w'])
# хук: настоящий звук пуска + удары
real('1034787',22.37,0,B('blast'),.42);sfx('impact-deep-firm',A['hit']+.33,.5,1.4);sfx('bass-sub-drop-medium',A['hit']+.33,.34,1.4);real('1034787',10.2,A['sea1'],B('sea1'),.3);real('1034785',9,A['launch'],B('launch')+.1,.34);sfx('impact-deep-soft',A['hit2']+.1,.42)
for i in range(5):sfx('digital-blip-subtle',A['map1']+.3+.13*i,.09)
sfx('bass-rumble-medium',A['map1'],.16,1.2,f=.4);sfx('cinematic-thunder-big',D['answer']+.5,.15,1.6,f=.6)
sfx('impact-deep-firm',D['why']+.28,.36,1.4);sfx('bsb-cassette-rewind',A['back']+.05,.16,1.15,f=.2)
sfx('mechanical-shutter-heavy',A['old'],.16);sfx('mechanical-shutter-light',A['street'],.13);sfx('foley-paper-slide',A['coup']+.2,.2);sfx('writing-marker-draw',A['coup']+.7,.1,.6)
sfx('mechanical-shutter-heavy',A['mos'],.14);sfx('mechanical-shutter-heavy',A['rev'],.16);sfx('mechanical-shutter-light',A['shah'],.13);sfx('foley-paper-slide',A['gate']+.15,.2);sfx('writing-marker-draw',A['gate']+.65,.1,.6)
sfx('impact-deep-soft',A['host']+.05,.26);sfx('impact-deep-firm',D['d444']+.85,.22,1.2);[sfx('digital-blip-subtle',D['d444']+.09*i,.05) for i in range(8)]
sfx('foley-paper-touch',D['pA'],.13);sfx('foley-paper-touch',D['pB'],.13);sfx('bass-sub-drop-short',D['dur']-1.0,.2)
def mus(f,a,b,lev,ss,fa,fb):x=fade(load(f'{DL}/../mus/{f}.mp3',ss,b-a),fa,fb);put(mu,x*(lev/rms(x)),a)
mus('Impact_Prelude',0,A['teh']+.35,.055,100,.05,.35);mus('Echoes_of_Time_v2',A['teh']+1.2,D['dur'],.05,30,.8,1.1)
v=load(P+'/assets/vo/track.wav')[:N];vo[:len(v)]=v*(.12/rms(v[np.abs(v).max(1)>.01]))
e=np.abs(vo).max(1);w=SR//50;m=e[:N//w*w].reshape(-1,w).max(1)>.012;g=np.zeros(len(m));k=0.
for i,on in enumerate(m):k+=((1. if on else 0.)-k)*(.35 if on else .055);g[i]=k
G=np.interp(np.arange(N),np.arange(len(m))*w+w/2,g)[:,None].astype('f4');bg=mu*(1.3-.65*G)+fx*(1-.45*G)
from scipy.ndimage import uniform_filter1d as uf
q=100;ln=N//q;en=lambda x,s_:np.sqrt(uf((x[:ln*q]**2).mean(1).reshape(-1,q).mean(1),int(s_*SR/q))+1e-12);act=np.interp(np.arange(ln),np.arange(len(m))*w/q,g)>.25
nd=uf(np.where(act,np.clip(en(vo,.5)*10**(-10/20)/en(bg,.25),.18,1),1),int(.12*SR/q));bg=bg*np.interp(np.arange(N),np.arange(ln)*q,nd)[:,None].astype('f4');os.makedirs(P+'/render',exist_ok=True)
for n,x in(('mix',vo+bg),('vo',vo),('bg',bg)):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s16le',f'{P}/render/{n}.wav'],input=np.clip(x,-1,1).astype('f4').tobytes())
db=lambda x:20*np.log10(rms(x[G[:,0]>.9]));print('голос − фон под речью, дБ',round(db(vo)-db(bg),1),'пик',np.abs(vo+bg).max())

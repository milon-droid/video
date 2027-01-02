"""Звук фильма: голос + записи съёмки + sfx + музыка по главам -> render/film_mix.wav
~/.venvs/qwentts/bin/python src/film/audio.py <папка dl>"""
import json,os,re,subprocess,sys,numpy as np
from functools import lru_cache
from scipy.ndimage import uniform_filter1d as uf
H=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(os.path.dirname(H));RT=P+'/../..';CT=os.environ.get('CUT');Q=f'{H}/cuts/{CT}' if CT else H+'/tl';TL=json.load(open(Q+'.json'));CU=json.load(open(Q+'_cues.json' if CT else H+'/cues.json'));SR=48000;N=int(TL['dur']*SR);DL=sys.argv[1]
I={i['id']:i for i in json.load(open(RT+'/assets/sfx-library/index.json'))};LB=RT+'/assets/sfx-library/';BS=json.load(open(LB+'bigsoundbank/sounds.json'));b=lambda n:'bigsoundbank/'+BS[n]['file']
k=lambda i:I[i]['file'];LP='lowpass=f=1500,lowpass=f=2600';C={}
# имя: (файл, начало с, длит с, фильтр, вид)  вид: a — атмосфера на весь план, h — удар (выровнять по атаке)
A={'siren':(b('3259'),2,0,'highpass=f=250','a'),'crowd':(b('3515'),3,0,LP,'a'),'ship-horn':(b('0261'),0,2.6,'anull','h'),'waves':(b('0698'),5,0,'anull','a'),'hum':(b('0064'),1,0,'lowpass=f=900','a'),'wind':(k('bsb-wind-strong-outside'),4,0,'anull','a'),
 'fire':(b('0987'),2,0,'anull','a'),'plane':(b('3005'),4,0,'anull','a'),'jet-pass':(b('3008'),0,4,'volume=1','p'),'helicopter':(b('0861'),8,0,'anull','a'),'rocket':('whoosh-slow-hard',0,0,'asetrate=33600,aresample=48000','h'),'bomb-whistle':('reverse-whoosh-medium-strong',0,0,'anull','h'),
 'stone':(b('0580'),0,2.2,'anull','h'),'shredder':(b('0169'),3,0,'asetrate=62000,aresample=48000','a'),'loom':(b('0616'),0,1.2,'anull','h'),'book':('props-book-close',0,0,'anull','h'),'coins':('money-coin-stack',0,1.1,'anull','h'),'stamp':('mechanical-latch-heavy',0,0,'anull','h'),
 'typewriter':(b('1065'),1,1.3,'anull','h'),'door-slam':('oc-DOORMetl_HatchClose_OS_01',0,1.5,'anull','h'),'film-projector':(b('2823'),4,0,'anull','a'),'camera-flash':(b('2394'),0,.6,'anull','h'),'pen-click':(b('0613'),0,.6,'anull','h'),'underwater':(b('3430'),2,0,'anull','a'),
 'metal-hit':(b('1776'),0,1.0,'anull','h'),'metal-crash':('cinematic-metal-big',0,2.2,'anull','h'),'spin':(b('0721'),4,0,'asetrate=38000,aresample=48000,lowpass=f=2400','a'),'spin-up':('riser-2s-strong',0,0,'anull','h0'),'spin-down':('reverse-whoosh-long-strong',0,0,'areverse','h0'),'street':(b('0608'),4,0,'anull','a'),
 'dark-room':('bass-rumble-long',0,0,'anull','a'),'light-clunk':(b('3061'),0,.9,'anull','h'),'lock':('mechanical-lock-heavy',0,0,'anull','h'),'riser':('riser-2s-soft',0,0,'anull','h0'),'whoosh-fast':('whoosh-fast-medium',0,0,'anull','h'),'whoosh-slow':('whoosh-slow-medium',0,0,'anull','h0'),
 'rumble-truck':(b('2848'),3,0,'anull','a'),'digital-glitch':('digital-glitch-clear',0,0,'anull','h')}
@lru_cache(None)
def load(f,ss=0,d=0,af='anull'):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(d)] if d else [])+['-i',f,'-af',af,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True)
    if not len(r.stdout):raise SystemExit(f'пусто: {f} {r.stderr[-200:]}')
    return np.frombuffer(r.stdout,'f4').reshape(-1,2)
def fade(x,a,b_):
    x=x.copy();a,b_=min(int(a*SR),len(x)//2),min(int(b_*SR),len(x)//2)
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b_:x[-b_:]*=np.linspace(1,0,b_)[:,None]
    return x
rms=lambda x:float(np.sqrt((x**2).mean()))+1e-9
fx=np.zeros((N,2),'f4');am=fx.copy();mu=fx.copy();vo=fx.copy()
def put(B,x,t):
    i=int(t*SR)
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];B[i:i+len(x)]+=x
def cue(id,t,g,a,e):
    if id.startswith('real:'):
        _,f,ss=id.split(':');f=next(p for p in [f'{DL}/{f}.mp4',f'{DL}/{f}.webm',f'{DL}/{f}.mkv'] if os.path.exists(p));x=fade(load(f,float(ss),round(e-t+.15,2)),.01,.15);put(fx,x*(g*.95/np.abs(x).max()),t);return
    f,ss,d,af,kd=A.get(id,(id,0,0,'anull','h'));p=LB+(f if '/' in f else I[f]['file'])
    if kd=='a':
        L=e-t+.25;x=load(p,ss,0 if d==0 else d,af);n=int(L*SR);x=np.tile(x,(n//len(x)+1,1))[:n];x=fade(x,.12,.25)*(g*.30/rms(x));pk=np.abs(x).max();x=np.tanh(x/.35)*.35 if pk>.35 else x;put(am,x,t);return
    x=load(p,ss,d,af);m=np.abs(x).max(1)
    if kd=='p':c=int(uf(m,SR//4).argmax());x=x[max(0,c-int(.5*SR)):c+int(2*SR)];x=fade(x,.1,.9);put(fx,x*(g/np.abs(x).max()),t);return
    o=int(np.argmax(m>.12*m.max())) if kd=='h' else 0;x=fade(x[o:],.002,.12);put(fx,x*(g*.95/np.abs(x).max()),t)
cnt=0
for s in CU:
    for id,t,g in s['c']:cue(id,t,g,s['a'],s['b']);cnt+=1
# музыка: глава -> (дорожка, с какой секунды, уровень)
L=TL['L'];hs=lambda l:next(s['a'] for s in CU if s['l']==l);M=json.load(open(Q+'_music.json' if CT else H+'/music.json'));ks=[m[0] for m in M]
for i,(l,f,ss,lev) in enumerate(M):
    a=0 if i==0 else hs(l)+.05;e=TL['dur'] if i+1==len(M) else hs(M[i+1][0])+.35
    x=load(f'{DL}/../mus/{f}.mp3',ss,round(e-a,2));x=fade(x,.4 if i else .05,1.6 if i+1==len(M) else .7);put(mu,x*(lev/rms(x)),a)
v=load(P+'/assets/vo/'+(f'cut_{CT}.wav' if CT else 'film.wav'))[:N]
# ровная громкость каждой реплики
vo[:len(v)]=v
for l,q in L.items():
    i,j=int(q['a']*SR),int(q['b']*SR);z=vo[i:j];r=rms(z[np.abs(z).max(1)>.01]) if (np.abs(z)>.01).any() else 1;vo[i:j]=z*np.clip(.12/r,.3,4)
e=np.abs(vo).max(1);w=SR//50;m=e[:N//w*w].reshape(-1,w).max(1)>.012;g=np.zeros(len(m));kk=0.
for i,on in enumerate(m):kk+=((1. if on else 0.)-kk)*(.35 if on else .055);g[i]=kk
G=np.interp(np.arange(N),np.arange(len(m))*w+w/2,g)[:,None].astype('f4');bg=mu*(1.3-.6*G)+am*(.34-.19*G)+fx*(1-.4*G)
q=100;ln=N//q;en=lambda x,s_:np.sqrt(uf((x[:ln*q]**2).mean(1).reshape(-1,q).mean(1),int(s_*SR/q))+1e-12);act=np.interp(np.arange(ln),np.arange(len(m))*w/q,g)>.25
nd=uf(np.where(act,np.clip(en(vo,.5)*10**(-10/20)/en(bg,.25),.2,1),1),int(.12*SR/q));bg=bg*np.interp(np.arange(N),np.arange(ln)*q,nd)[:,None].astype('f4');os.makedirs(P+'/render',exist_ok=True)
mix=vo+bg;mm=np.abs(mix[:N//SR*SR]).max(1).reshape(-1,SR).max(1);print('громче 0.95 на секундах:',[(i,round(float(y),2)) for i,y in enumerate(mm) if y>.95][:30]);lim=lambda x:np.where(np.abs(x)>.7,np.sign(x)*(.7+.28*np.tanh((np.abs(x)-.7)/.28)),x)
for n,x in((f'cut_{CT}' if CT else 'film_mix',lim(mix)),)+(() if CT else (('film_vo',vo),('film_bg',bg))):subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','pcm_s16le',f'{P}/render/{n}.wav'],input=np.clip(x,-1,1).astype('f4').tobytes())
db=lambda x:20*np.log10(rms(x[G[:,0]>.9]));print(cnt,'звуков; голос − фон под речью, дБ',round(db(vo)-db(bg),1),'пик',round(float(np.abs(vo+bg).max()),2))

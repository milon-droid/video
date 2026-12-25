"""Звук Z: python3 z/zaudio.py RN … → public/mix/<id>.wav + -nomusic. Музыка Mixkit (public/mus/mk/<n>.mp3, не в git: assets.mixkit.co/music/<n>/<n>.mp3), мягкие акценты на рывках и цифрах, голос если есть, врезки snd."""
import sys,os,json,subprocess
import numpy as np
from concurrent.futures import ThreadPoolExecutor as TP
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PUB=f'{P}/remotion2/public/';SR=48000;LIB=os.environ.get('SFX','/home/user/video/assets/sfx-lib')
import glob
def dec(f,af=None): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,*(['-af',af] if af else []),'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).copy()
_I={}
def lib(i):
    if not _I:
        for r in(LIB,'/home/user/video/assets','/home/user/video/tools'):
            for e in('wav','mp3','ogg'):
                for f in glob.glob(f'{r}/**/*.{e}',recursive=True): _I.setdefault(os.path.basename(f).rsplit('.',1)[0],f)
    return _I[i]
db=lambda x:10**(x/20)
rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
def put(M,x,t,g):
    a=int(t*SR);
    if a<0:x=x[-a:];a=0
    n=min(len(x),len(M)-a)
    if n>0:M[a:a+n]+=x[:n]*g
def fx(i,g=-26):
    x=dec(lib(i));pk=np.abs(x).max()+1e-9;return x/pk*db(g)
def mk(ID):
    D=json.load(open(f'{P}/remotion2/src/z/{ID}.json'));N=int((D['dur']+.05)*SR);V=np.zeros((N,2),'f4');E=V.copy();Mu=V.copy()
    for q in D['vo']:
        i,sp,a,b=q['v'];x=dec(PUB+f'vo/{i}.mp3',f'atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={sp}');x*=db(-18-rms(x[np.abs(x).max(1)>.01] if (np.abs(x).max(1)>.01).any() else x));k=int(.012*SR);x[:k]*=np.linspace(0,1,k)[:,None];x[-k:]*=np.linspace(1,0,k)[:,None];put(V,x,q['t'],1)
    for q in D['snd']: x=dec(q['f'] if q['f'].startswith('/') else PUB+'z/'+q['f']);x*=db(-18-rms(x)+q['db']);put(V,x,q['t'],1)
    last=-9
    for i,s in enumerate(D['shots']):
        tr=s.get('tr')
        if tr and s['a']-last>1.2: put(E,fx('swipe-medium-soft' if tr!='z' else 'whoosh-medium-soft',-20),s['a']-.1,1);last=s['a']
    for q in D['items']:
        if q['k']=='n' and q.get('f') is not None: put(E,fx('impact-deep-soft',-15),q['a'],1)
        elif q['k'] in('n','T','t') and q.get('s',0)>=300: put(E,fx('impact-deep-soft',-18),q['a'],1)
        if q['k']=='dots':
            for j in range(q['v']): put(E,fx('click-hover-firm',-30),q['a']+q.get('o',.9)+j*q.get('st',.035),1)
    for q in D['sfx']: put(E,fx(q[1],q[2]),q[0],1)
    b=str(D['bed']);b=PUB+f'mus/mk/{b}.mp3' if '/' not in b else b;m=dec(b)[int(D['bs']*SR):]
    while len(m)<N: m=np.concatenate([m,m])
    m=m[:N];voc=len(D['vo'])>len(D['lines'])*.4;m*=db((-37 if voc else -21)+D['bdb']-rms(m))
    if D['snd'] and not voc:
        g=np.ones(N)
        for q in D['snd']: a=int(q['t']*SR);b2=a+len(dec(q['f'] if q['f'].startswith('/') else PUB+'z/'+q['f']));g[max(0,a-SR//5):b2]=.22
        k=SR//5;g=np.convolve(g,np.ones(k)/k,'same');m*=g[:,None]
    f=int(.7*SR);m[-f:]*=np.linspace(1,0,f)[:,None]**1.5;Mu+=m
    os.makedirs(PUB+'mix',exist_ok=True)
    for sfx,X in(('',V+E+Mu),('-nomusic',V+E)):
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',('loudnorm=I=-15:TP=-1.5:LRA=11,' if not sfx or voc else '')+'alimiter=limit=.74:level=0',"-ar",str(SR),PUB+f'mix/{ID}{sfx}.wav'],input=X.astype('f4').tobytes())
    return ID
if __name__=='__main__':
    with TP(3) as p: print('звук:',*p.map(mk,sys.argv[1:]))

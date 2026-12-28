"""Звук обзора тура: музыка частями (mus), живой звук голов (live: клип, старт, дБ), музыка под ним стихает. python3 z/mixt17.py cue.json АУДИО_КЛИПОВ"""
import sys,json,subprocess;sys.path.insert(0,__file__.rsplit('/',1)[0]);import numpy as np
from zaudio import dec,fx,put,db,rms,PUB,SR
q=json.load(open(sys.argv[1]));C,D=q['cue'],q['D'];A=sys.argv[2];N=int(D*SR);M=np.zeros((N,2),'f4');L=np.zeros((N,2),'f4');E=np.zeros((N,2),'f4');G=np.ones(N,'f4')
P=[(c['t'],c['mus']) for c in C if c.get('mus')]+[(D,None)];F=int(.35*SR)
for (a,m),(b,_) in zip(P,P[1:]):
    n=int((b-a)*SR)+F;x=dec(PUB+f'mus/mk/{m}.mp3');x=np.tile(x,(n//len(x)+1,1))[:n];x=x*db(-21-rms(x[:n]));r=np.linspace(0,1,F)[:,None];x[-F:]*=r[::-1]
    if a>0:x[:F]*=r
    put(M,x,a,1)
prev=None
for c in C:
    v=c.get('live')
    if not v: prev=None;continue
    clip,s,g=v;n=int(c['d']*SR);x=dec(f'{A}/{clip}.wav')[int(s*SR):];x=x[:n+int(.5*SR)]
    if len(x)<n*.5: print('КОРОТКИЙ ЗВУК',clip,len(x)/SR,c['d'])
    x=x*db(g-rms(x[:n]));f=int(.06*SR);t=min(int(.5*SR),len(x)//3);x[:f]*=np.linspace(0,1,f)[:,None];x[-t:]*=np.linspace(1,0,t)[:,None];put(L,x,c['t'],1)
    i=int(c['t']*SR);G[i:i+n]=np.minimum(G[i:i+n],db(-13) if g>-17 else db(-6) if g>-20 else db(-2))
k=int(.25*SR);G=np.convolve(np.pad(G,(k//2,k-k//2-1),'edge'),np.ones(k)/k,'valid')[:N]
for c in C:
    if c.get('mt'): put(E,fx('impact-deep-soft',-21),c['t']+.05,1)
put(E,fx('impact-deep-soft',-17),.05,1)
z=C[-1]['t'];put(E,fx('pop-medium-bubble',-24),z,1);f=int(.8*SR);M[-f:]*=np.linspace(1,0,f)[:,None]
for s,X in(('',M*G[:,None]+L+E),('-nomusic',L+E)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=.76:level=0','-ar',str(SR),PUB+f'mix/T17{s}.wav'],input=X.astype('f4').tobytes())
print('звук T17',D)

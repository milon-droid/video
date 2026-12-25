"""Звук ролика без голоса: python3 z/mixcl.py ID музыка старт дБ_музыки < cues (JSON [[t,'id',дБ],…]) → public/mix/ID.wav"""
import sys,json,subprocess
sys.path.insert(0,__file__.rsplit('/',1)[0]);import numpy as np
from zaudio import dec,fx,put,db,rms,PUB,SR
ID,mus,ss,g,dur=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6]);C=json.load(sys.stdin);N=int(dur*SR);E=np.zeros((N,2),'f4')
for t,i,q in C: put(E,fx(i,q),t,1)
m=dec(PUB+f'mus/mk/{mus}.mp3')[int(ss*SR):][:N];m=np.pad(m,((0,N-len(m)),(0,0)));m=m*db(g-rms(m));f=int(.7*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
for s,X in(('',E+m),('-nomusic',E)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',('loudnorm=I=-15:TP=-1.5:LRA=11,' if not s else '')+'alimiter=limit=.74:level=0','-ar',str(SR),PUB+f'mix/{ID}{s}.wav'],input=X.astype('f4').tobytes())

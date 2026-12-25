"""LF: лифтовая босса → в падении «Пещера горного короля» → снова босса. python3 z/mixlf.py"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);import numpy as np,subprocess
from zaudio import dec,fx,put,db,rms,PUB,SR
D=58;N=D*SR;E=np.zeros((N,2),'f4');M=E.copy()
def seg(n,ss,a,b,g,fi=.02,fo=.05): x=dec(PUB+f'mus/mk/{n}.mp3')[int(ss*SR):int((ss+b-a)*SR)].copy();x*=db(g-rms(x));k=int(fi*SR);x[:k]*=np.linspace(0,1,k)[:,None];k=int(fo*SR);x[-k:]*=np.linspace(1,0,k)[:,None];put(M,x,a,1)
seg('Bossa_Antigua',4,0,32.9,-20);seg('Hall_of_the_Mountain_King',100,33.5,42.4,-20);seg('Bossa_Antigua',4,44.4,58,-20,.4,.8)
C=[(.75,'impact-deep-soft',-20),(1.05,'impact-deep-soft',-17),(2.75,'whoosh-medium-soft',-22),(6.6,'swipe-medium-soft',-24),(11.6,'swipe-medium-soft',-24),(24.2,'whoosh-medium-soft',-22),(32.9,'click-hover-firm',-14),(34.4,'impact-deep-soft',-15),(36.6,'swipe-medium-soft',-24),(39.6,'impact-deep-soft',-15),(42.4,'impact-deep-soft',-12),(51.2,'swipe-medium-soft',-24)]
for t,i,g in C: put(E,fx(i,g),t,1)
def ding(t,f=1320):
    q=np.arange(int(1.1*SR))/SR;x=(np.sin(6.283*f*q)+.4*np.sin(6.283*f*2.76*q))*np.exp(-q*5)*.07;put(E,np.stack([x,x],1).astype('f4'),t,1)
for t in (7.7,12.7,25.7,37.5): ding(t)
ding(52,1050)
for s,X in(('',E+M),('-nomusic',E)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',('loudnorm=I=-15:TP=-1.5:LRA=11,' if not s else '')+'alimiter=limit=.74:level=0','-ar',str(SR),PUB+f'mix/LF{s}.wav'],input=X.astype('f4').tobytes())

"""Звук Y5: голос + тихая музыка (приседает под речь) + события. Запуск из remotion2: python3 ../z/y5-mix.py"""
import json,subprocess,sys
sys.path.insert(0,'../z');import numpy as np
from zaudio import dec,fx,put,db,rms,PUB,SR
T=json.load(open('src/y6time.json'));at=lambda s:next(x['a'] for x in T if x['id']==s or s in x.get('cap',''));N=int(99.5*SR)
ST=[(0,'whoosh-slow-hard',-19),(.1,'foley-paper-slide',-20),(.62,'impact-deep-hard',-15)]
def sting(a):return [(a+t,i,q) for t,i,q in ST]
if 1:
    V=dec(PUB+'mix/Y6-vo.wav')[:N];V=np.pad(V,((0,N-len(V)),(0,0)));V*=db(-17.5-rms(V[np.abs(V).max(1)>.01]))
    m=dec(PUB+'mus/mk/everyone.mp3')[36*SR:][:N];m=np.pad(m,((0,N-len(m)),(0,0)))
    e=np.abs(V).max(1);w=int(.25*SR);e=np.convolve(e,np.ones(w)/w,'same');sp=np.clip(e/.03,0,1);sp=np.convolve(sp,np.ones(w)/w,'same')
    m*=(db(-30-rms(m))*(1-sp)+db(-35-rms(m))*sp)[:,None];f=int(1.2*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
    a=at('sting');i0,i1=int(a*SR),int((a+T[1]['d'])*SR);m[i0:i1]*=.35
    E=np.zeros((N,2),'f4');C=sting(a)+[(0.02,'impact-deep-soft',-25),(1.05,'impact-medium-soft',-28)]+[(at('бес қағаз')+.05+j*.12,'foley-paper-slide',-28) for j in range(5)]
    for k in('t1','t2','t3','t4'):C+=[(at(k),'foley-paper-slide',-24),(at(k)+.22,'impact-deep-soft',-23)]
    for k,d in(('ГОООЛ',.35),('әлем чемпионы',.7),('быт-шытын',.4),('жүйке',.1)):C+=[(at(k)+d,'whoosh-fast-medium',-23),(at(k)+d+.2,'impact-deep-firm',-22)]
    for j in range(3):C+=[(at('теледидардан')+.24+j*.42,'impact-medium-soft',-28),(at('күліп')+.1+j*.35,'impact-medium-soft',-28)]
    C+=[(at('flag'),'whoosh-medium-soft',-25),(at('flag')+.3,'impact-deep-soft',-24),(at('add'),'impact-deep-soft',-23),(at('2027')+1.55,'whoosh-medium-soft',-24),(at('2027')+2.2,'impact-deep-soft',-22),(at('ренжідің'),'impact-deep-soft',-25)]
    for t,i,q in C:put(E,fx(i,q),t,1)
    X=V+m+E;o='Y6';af='volume=5.5dB,alimiter=limit=.8:level=0'
    act=sp>.8;print('голос − музыка, дБ:',round(rms(V[act])-rms(m[act]),1))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',af,'-ar',str(SR),PUB+f'mix/{o}.wav'],input=X.astype('f4').tobytes())

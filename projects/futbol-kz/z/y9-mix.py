"""Звук Y5: голос + тихая музыка (приседает под речь) + события. Запуск из remotion2: python3 ../z/y5-mix.py"""
import json,subprocess,sys
sys.path.insert(0,'../z');import numpy as np
from zaudio import dec,fx,put,db,rms,PUB,SR
T=json.load(open('src/y9time.json'));at=lambda s:next(x['a'] for x in T if x['id']==s or s in x.get('cap',''));N=int((T[-1]['a']+T[-1]['d'])*SR)
ST=[(0,'whoosh-slow-hard',-19),(.1,'foley-paper-slide',-20),(.62,'impact-deep-hard',-15)]
def sting(a):return [(a+t,i,q) for t,i,q in ST]
if 1:
    V=dec(PUB+'mix/Y9-vo.wav')[:N];V=np.pad(V,((0,N-len(V)),(0,0)));V*=db(-17.5-rms(V[np.abs(V).max(1)>.01]))
    m=dec(PUB+'mus/mk/everyone.mp3')[36*SR:][:N];m=np.pad(m,((0,N-len(m)),(0,0)))
    e=np.abs(V).max(1);w=int(.25*SR);e=np.convolve(e,np.ones(w)/w,'same');sp=np.clip(e/.03,0,1);sp=np.convolve(sp,np.ones(w)/w,'same')
    m*=(db(-30-rms(m))*(1-sp)+db(-35-rms(m))*sp)[:,None];f=int(1.2*SR);m[-f:]*=np.linspace(1,0,f)[:,None]
    a=at('sting');i0,i1=int(a*SR),int((a+1.5)*SR);m[i0:i1]*=.35
    E=np.zeros((N,2),'f4');C=sting(a)+[(0.02,'impact-deep-soft',-25),(.9,'whoosh-fast-soft',-26)]+[(.95+j*.1,'foley-paper-slide',-27) for j in range(5)]
    for k in('t1','t2','t3','t4','t5'):C+=[(at(k)-.14,'whoosh-medium-soft',-22),(at(k)+.14,'impact-deep-firm',-20)]+([] if k=='t1' else [(at(k)+.3,'foley-paper-slide',-23)]);x=next(q for q in T if q['id']==k);C+=[(x['a']+x['d']-.1,'whoosh-fast-soft',-24)]
    for k,d in(('Гол соғып',.3),('Торрестің',.95),('быт-шытын',.9)):C+=[(at(k)+d,'whoosh-fast-medium',-23),(at(k)+d+.18,'impact-deep-firm',-22)]
    for k in('Наурызда','Мамырда','Кейнді','Ал Испания','Лацио','Возинья','МЮ үш','Ал Италия','Месси құ','Роналду да','Неймар','Ал Қайрат','Құрама','үшінші кубогын','мыңыншы','Челси үшін','қандай жаза'):C+=[(at(k),'foley-paper-slide',-27)]
    for k,st,n in(('Үшінші мунд',.42,3),('Комо тоғыз',.32,4),('екінші жыл',.5,3)):C+=[(at(k)+.1+j*st,'impact-medium-soft',-28) for j in range(n)]
    for k in('үшінші кубогын','мыңыншы','Челси үшін','қандай жаза'):C+=[(at(k)+.7,'impact-medium-soft',-27)]
    C+=[(at('flag'),'whoosh-medium-soft',-25),(at('flag')+.3,'impact-deep-soft',-24),(at('не күтеміз')+.95,'whoosh-medium-soft',-24),(at('Пікірге'),'whoosh-medium-soft',-24),(at('Қызыл қағазға'),'whoosh-slow-hard',-22),(at('Қызыл қағазға')+.5,'impact-deep-hard',-18),(at('Қызыл қағазға')+1.1,'impact-medium-soft',-24)]
    for t,i,q in C:put(E,fx(i,q),t,1)
    X=V+m+E;o='Y9';af='volume=5.5dB,alimiter=limit=.8:level=0'
    act=sp>.8;print('голос − музыка, дБ:',round(rms(V[act])-rms(m[act]),1))
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af',af,'-ar',str(SR),PUB+f'mix/{o}.wav'],input=X.astype('f4').tobytes())

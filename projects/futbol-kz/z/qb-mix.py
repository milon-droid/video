"""Звук показа «Қабат» (запуск из remotion2)"""
import sys,subprocess;sys.path.insert(0,'../z');import numpy as np
from zaudio import fx,put,SR
D=18.45;E=np.zeros((int(D*SR),2),'f4')
def c(t,i,q):put(E,fx(i,q+8),t,1)
for v in range(3):
    o=v*5.65
    c(o,'whoosh-medium-soft',-20);c(o+.15,'foley-paper-slide',-17);c(o+1.05,'whoosh-fast-medium',-17);c(o+1.2,'impact-deep-firm',-13);c(o+1.85,'foley-paper-slide',-19)
    c(o+2.35,'whoosh-medium-medium',-19);c(o+2.5,'foley-paper-slide',-16);c(o+2.62,'impact-deep-soft',-18)
    c(o+3.95,'whoosh-medium-soft',-19);c(o+4.3,'impact-deep-soft',-15)
i=16.95;c(i,'whoosh-fast-medium',-15);c(i+.06,'foley-paper-slide',-13);c(i+.16,'impact-medium-soft',-15);c(i+.4,'impact-deep-hard',-12)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=.75:level=0','public/mix/QB.wav'],input=E.tobytes())

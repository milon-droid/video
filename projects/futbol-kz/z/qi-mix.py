"""Звук показа интро QI (из remotion2)"""
import sys,subprocess;sys.path.insert(0,'../z');import numpy as np
from zaudio import fx,put,SR
E=np.zeros((int(7.5*SR),2),'f4')
def c(t,i,q):put(E,fx(i,q+8),t,1)
W,P,D='whoosh-fast-medium','foley-paper-slide','impact-deep-hard'
c(0,W,-15);c(.06,P,-13);c(.16,'impact-medium-soft',-15);c(.4,D,-12)
c(1.5,W,-15);c(1.62,P,-13);c(1.7,'impact-deep-firm',-14);c(1.88,D,-12)
for i in range(6):c(3+i*.125,'impact-medium-soft',-17);c(3+i*.125,P,-20)
c(3.62,W,-15);c(3.8,D,-12)
c(4.5,'whoosh-slow-hard',-16);c(5.12,D,-13)
c(6.25,W,-14);c(6.32,'impact-deep-firm',-13);c(6.48,D,-13)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=.75:level=0','public/mix/QI.wav'],input=E.tobytes())

"""Звук показа пяти интерфейсов QV (из remotion2)"""
import sys,subprocess;sys.path.insert(0,'../z');import numpy as np
from zaudio import fx,put,SR
E=np.zeros((int(29.2*SR),2),'f4')
def c(t,i,q):put(E,fx(i,q+8),t,1)
H=['swipe-medium-soft','whoosh-medium-hard','foley-paper-slide','whoosh-medium-soft','swipe-fast-soft']
for v,h in enumerate(H):
    o=v*5.8
    c(o+.02,h,-16);c(o+1.05,'whoosh-fast-medium',-18);c(o+1.2,'impact-deep-firm',-13);c(o+2.5,h,-16);c(o+2.75,'impact-deep-soft',-18);c(o+4.1,h,-16);c(o+4.4,'impact-deep-soft',-16)
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=.75:level=0','public/mix/QV.wav'],input=E.tobytes())

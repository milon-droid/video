import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from avto import *; import render as R
w.reset(); S=os.environ['S']; R.world((.6,.65,.75),.9); R.area((-6,-6,8),(0,0,0),700,4); R.area((8,-2,5),(0,0,0),400,4)
C=list(CV)
for i,k in enumerate(sys.argv[sys.argv.index('--')+1].split(',')):
    d,W,L,H=kuzov(k,CV[['belyi','vishnya','siniy','zelen','serebro','chern','bezh','grafit','krasn'][list(K).index(k)]]); o=w.put(d,0,0); print('==',k,round(W,2),L,round(H,2),[m.name for m in d.materials if m][:26])
    R.cam((4.4,-6.2,2.4),(0,0,.6),40); R.shot(f'{S}/c-{k}.png',330,230,6,b=3); R.cam((3.2,-1.0,1.45),(0,-.25,.95),30); R.shot(f'{S}/c-{k}2.png',330,230,6,b=3); o.location.x=500

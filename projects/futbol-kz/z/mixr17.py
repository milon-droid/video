"""Звук образцов рубрик R01…R16: ровный бит + очищенные трибуны. python3 z/mixr17.py длины.txt папка_бита папка_очищенных_wav"""
import sys;sys.path.insert(0,__file__.rsplit('/',1)[0]);import numpy as np,subprocess
from zaudio import dec,fx,put,db,rms,PUB,SR
D={l.split()[0]:float(l.split()[1]) for l in open(sys.argv[1])};BG,CL=sys.argv[2:4]
# (секунда, клип, старт в клипе, длина, дБ)
E={'R01':[(0,'cry2g',0,.9,-19),(4.4,'cry2g',.9,2.2,-15)],'R04':[(5,'hul2g',1,3.1,-16)],'R09':[(1.6,'hul2g',.9,2.4,-16)],'R13':[(0,'ips1g',1.6,1.4,-18),(3.2,'ips1g',3,1.3,-16)],'R14':[(0,'new2g',0,1.5,-20),(1.5,'new2g',3.2,2,-17)]}
B=['18','05','06','24','31','12'];X={}
for i,(k,d) in enumerate(D.items()):
    N=int(d*SR);b=B[i%2 if i<10 else 4]
    if b not in X:X[b]=dec(f'{BG}/{b}.mp3')
    m=X[b][int(18*SR):][:N].copy();m*=db(-20-rms(m));f=int(.35*SR);r=np.linspace(0,1,f)[:,None];m[:f]*=r;m[-f:]*=r[::-1]
    for t,c,s,n,g in E.get(k,[]):
        x=dec(f'{CL}/{c}.wav')[int(s*SR):][:int((n+.3)*SR)];x=x*db(g-rms(x));q=int(.12*SR);u=np.linspace(0,1,q)[:,None];x[:q]*=u;x[-q:]*=u[::-1];put(m,x,t,1)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','loudnorm=I=-16:TP=-1.5:LRA=11','-ar','48000',PUB+f'mix/{k}.wav'],input=m[:N].astype('f4').tobytes(),check=True)

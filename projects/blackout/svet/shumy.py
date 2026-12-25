# свои шумы выпуска: костёр, яичница, радар, самолёт, степной ветер, разряд → assets/svet-sfx/*.wav
import os,numpy as np,soundfile as sf; from scipy.signal import butter,sosfilt
H=os.path.dirname(os.path.abspath(__file__))+'/../assets/svet-sfx/'; os.makedirs(H,exist_ok=True); S=48000; R=np.random.default_rng(4); n=lambda d:R.standard_normal(int(d*S)); t=lambda d:np.arange(int(d*S))/S
bp=lambda x,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=S,output='sos'),x); lp=lambda x,b,o=2:sosfilt(butter(o,b,'low',fs=S,output='sos'),x)
def w(k,x,p=.7,fi=.02,fo=.15): x=x/np.abs(x).max()*p; a,b=int(fi*S),int(fo*S); x[:a]*=np.linspace(0,1,a); x[-b:]*=np.linspace(1,0,b); sf.write(H+k+'.wav',x.astype(np.float32),S)
def tresk(d,r,lo,hi):
    x=np.zeros(int(d*S))
    for _ in range(int(d*r)):
        i=R.integers(0,len(x)-3000); L=R.integers(200,2600); x[i:i+L]+=R.standard_normal(L)*np.exp(-np.arange(L)/(L/6))*R.random()**3
    return bp(x,lo,hi)
w('koster',tresk(9,16,300,3800)/.3+lp(n(9),190)*2.2*(1+.4*np.sin(t(9)*5)),.7,.3,.6)
w('yaichnica',tresk(4,150,1200,6500)*3+bp(n(4),1500,5200)*.10*(1+.3*np.sin(t(4)*17)),.6,.08,.6)
d=1.3; w('radar',np.sin(2*np.pi*980*t(d))*np.exp(-t(d)*4.2)+.35*np.sin(2*np.pi*980*np.maximum(0,t(d)-.22))*np.exp(-np.maximum(0,t(d)-.22)*4)*(t(d)>.22),.6,.004,.3)
d=5; q=t(d)/d; w('samolet',lp(n(d),420)*(.25+q)*2+bp(n(d),500,1300)*.5*q+.25*np.sin(2*np.pi*np.cumsum(170+260*q)/S)*q,.8,.5,.5)
d=8; w('veter',lp(bp(n(d),90,620),520)*(1+.55*np.sin(t(d)*1.3)+.3*np.sin(t(d)*2.9)),.7,.6,.8)
d=.9; m=np.repeat(R.random(int(d*90))>.45,S//90+1)[:int(d*S)]; w('razryad',(np.sign(np.sin(2*np.pi*100*t(d)))*.5+bp(n(d),700,4200)*1.6)*m*np.exp(-t(d)*3.2),.7,.002,.2)
print(os.listdir(H))

# недостающие звуки: тревога пультовой, копыта, гудки пробки, гул толпы нет — берём городскую атмосферу
import numpy as np, soundfile as sf; R=48000; O='/home/user/video/projects/blackout/assets/svet-sfx/'; g=np.random.default_rng(5)
def lp(x,f): 
    X=np.fft.rfft(x); q=np.fft.rfftfreq(len(x),1/R); return np.fft.irfft(X/(1+(q/f)**4),len(x))
def bp(x,a,b): return lp(x,b)-lp(x,a)
def rev(x,s=.35,m=.25):
    n=int(R*s*3); h=g.standard_normal(n)*np.exp(-np.arange(n)/R/s*3); h/=np.sqrt((h**2).sum()); L=len(x)+n; return np.concatenate([x,np.zeros(n)])+m*np.fft.irfft(np.fft.rfft(x,L)*np.fft.rfft(lp(h,3500),L),L)
def w(n,x): sf.write(O+n+'.wav',(x/np.abs(x).max()*.8).astype('f4'),R); print(n,round(len(x)/R,2))
t=np.arange(int(R*3.2))/R
# зуммер: импульсы .22/.12 с, квадрат 620/480 Гц через «жестяной» динамик
e=((t%.34)<.22).astype(float); e=np.convolve(e,np.ones(300)/300,'same'); f=np.where((t//.34)%2<1,620,490); p=2*np.pi*np.cumsum(f)/R; w('trevoga',rev(bp(np.tanh(3*np.sin(p)+.6*np.sin(2.01*p)),380,2600)*e,.3,.3))
# копыта: глухие удары тройками, несколько коней
x=np.zeros(int(R*3.2))
for h in range(5):
    q=h*.07
    while q<3:
        for d in (0,.1,.19):
            i=int((q+d+g.normal(0,.008))*R); n=int(R*.09); k=np.arange(n)/R; b=np.sin(2*np.pi*(95+g.uniform(-15,25))*k*(1-k*2.5))*np.exp(-k*48)+.35*lp(g.standard_normal(n),1400)*np.exp(-k*80)
            if i+n<len(x): x[i:i+n]+=b*g.uniform(.4,1)
        q+=.42+g.normal(0,.012)
w('kopyta',rev(x,.15,.1))
def horn(f,d): k=np.arange(int(R*d))/R; s=sum(np.tanh(2.2*np.sin(2*np.pi*q*k+a)) for q,a in((f,0),(f*1.26,1))); v=np.minimum(1,k/.02)*np.minimum(1,(d-k)/.05); return s*v
x=np.zeros(int(R*2.6))
for a,f,d,v in((.05,392,.35,1),(.55,330,.22,.6),(.85,330,.5,.6),(1.3,440,.18,.45),(1.55,440,.6,.45),(1.9,370,.4,.8)): h=horn(f,d); i=int(a*R); x[i:i+len(h)]+=h*v
w('gudki',rev(bp(x,250,2400),.4,.3))

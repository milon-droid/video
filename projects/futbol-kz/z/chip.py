"""Своя 8-битная музыка и звуки для KG: python3 z/chip.py → public/mix/KG(.wav|-nomusic.wav)"""
import numpy as np,subprocess,os
SR=48000;D=61;N=SR*D;P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/remotion2/public/mix/KG';M=np.zeros(N);E=np.zeros(N);rs=np.random.default_rng(4)
f=lambda n:440*2**((n-69)/12)
def sq(fr,d,du=.5,a=1,dec=6): t=np.arange(int(d*SR))/SR;ph=np.cumsum(np.broadcast_to(fr,t.shape))/SR;return a*np.where(ph%1<du,1,-1)*np.exp(-t*dec)*np.minimum(1,(d-t)/.01)
def tri(fr,d,a=1): t=np.arange(int(d*SR))/SR;return a*(4*abs((t*fr)%1-.5)-1)*np.minimum(1,(d-t)/.01)
def nz(d,a,dec): t=np.arange(int(d*SR))/SR;return a*np.repeat(rs.uniform(-1,1,len(t)//6+1),6)[:len(t)]*np.exp(-t*dec)
def put(B,x,t): i=int(t*SR);k=min(len(x),N-i);k>0 and B.__setitem__(slice(i,i+k),B[i:i+k]+x[:k])
A=([[60,64,67],[69,72,76],[65,69,72],[67,71,74]],[[72,None,76,79,None,76,74,72],[69,None,72,76,None,74,72,69],[77,None,76,74,None,72,69,72],[74,71,None,74,79,None,77,74]])
B=([[65,69,72],[67,71,74],[64,67,71],[69,72,76]],[[81,79,None,77,None,76,77,None],[79,None,77,74,None,71,74,None],[76,None,79,None,83,79,76,None],[81,None,76,None,72,None,69,71]])
C=([[57,60,64],[53,57,60],[52,56,59],[57,60,64]],[[69,69,None,72,69,None,75,76],[65,65,None,69,65,None,71,72],[64,64,None,68,64,None,70,71],[76,75,76,72,None,69,None,None]])
def sec(a,b,S,bpm):
    s=60/bpm/2;t=a;i=0
    while t<b-.01:
        ch,ml=S[0][i//8%4],S[1][i//8%4];n=ml[i%8]
        if n: put(M,sq(f(n),s*.95,.25 if (i//32)%2 else .5,.17,5),t)
        for k in (0,1): put(M,sq(f(ch[(i*2+k)%3]+12),s/2,.125,.05,9),t+k*s/2)
        put(M,tri(f(ch[0]-24+(12 if i%2 else 0)),s*.9,.3),t)
        put(M,nz(.05,.05,60),t);i%4==2 and put(M,nz(.12,.16,26),t)
        t+=s;i+=1
sec(.0,3.6,A,150);sec(3.6,14.6,A,132);sec(14.6,23,B,140);sec(23,32,A,146);sec(32,42.6,C,164);sec(43.6,51,C,126);sec(51,61,B,150)
coin=lambda:np.concatenate([sq(988,.07,.5,.3,2),sq(1319,.28,.5,.3,9)])
def sweep(a,b,d,am=.3): n=int(d*SR);return sq(np.linspace(a,b,n),d,.5,am,3)
for t in (12.6,20.4,27.6,51): put(E,coin(),t)
for t in (8,14.6,23,32): put(E,sweep(300,900,.18),t)
put(E,sweep(900,120,.4,.34),18.05);put(E,sweep(200,1200,.3),28.2)
for t in (36,37,38): put(E,sq(660,.06,.5,.25,5),t)
for t in np.arange(39.6,42.4,.29): put(E,nz(.14,.4,22),t)
put(E,sweep(500,80,.7,.36),42.6);put(E,sq(1200,.08,.5,.25,3),1.6);put(E,sq(660,.1,.5,.25,5),55.2)
for s,X in(('',M*.55+E*.55),('-nomusic',E*.55)): subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af','lowpass=f=9000,'+('loudnorm=I=-16:TP=-2:LRA=11,' if not s else '')+'aformat=channel_layouts=stereo','-ar',str(SR),P+s+'.wav'],input=X.astype('f4').tobytes())

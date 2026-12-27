"""Нож: python3 rez/rez.py BD — режет готовый render/<ID>.mp4 по списку rez/<ID>.txt (строки «с по  # что»), паузы между словами > .34 с ужимает сам, музыку кладёт заново цельной. → site/v/<ID>r.mp4"""
import sys,json,subprocess as sp,re,os
import numpy as np
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));R=P+'/remotion2/';SR=48000;ID=sys.argv[1]
D=next(d[ID] for d in(json.load(open(f'{R}src/timeline{n}.json')) for n in(10,9,8,7)) if ID in d and os.path.exists(f'{R}render/{ID}.mp4'));dur=D['dur']
dec=lambda f:np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).copy()
keep_=[];cut=[]
for l in open(f'{P}/rez/{ID}.txt'):
    l=l.split('#')[0].split()
    if len(l)==2: cut.append((float(l[0]),float(l[1])))
    if len(l)==3 and l[0]=='=': keep_.append((float(l[1]),float(l[2])))   # «= с по» — не ужимать (живой звук, сценка)
W=[w for l in D['lines'] for w in l['words']]
for p,q in zip(W,W[1:]):
    g=q['s']-p['e']
    if g>.27 and not any(a<q['s'] and b>p['e'] for a,b in keep_+cut): cut.append((p['e']+.1,q['s']-.1))
cut=sorted((round(a*30)/30,round(b*30)/30) for a,b in cut);t=0;K=[]
for a,b in cut:
    if a>t: K.append((t,a))
    t=max(t,b)
if t<dur: K.append((t,dur))
K=[(a,b) for a,b in K if b-a>.05];n=sum(b-a for a,b in K);print(ID,f'{dur:.1f} → {n:.1f} с, кусков {len(K)}')
if len(sys.argv)>2: sys.exit()
x=dec(f'{R}public/mix/{ID}-nomusic.wav');k=int(.012*SR);o=[]
for a,b in K:
    y=x[int(a*SR):int(b*SR)].copy();y=np.pad(y,((0,int(b*SR)-int(a*SR)-len(y)),(0,0)));y[:k]*=np.linspace(0,1,k)[:,None];y[-k:]*=np.linspace(1,0,k)[:,None];o.append(y)
v=np.concatenate(o);rms=lambda a:np.sqrt((a**2).mean())+1e-9
m=dec(f'{P}/music/{ID}-bed.m4a')[:len(v)];on=np.abs(v).max(1)>.03;m=m*(rms(v[on])*10**(-20/20)/rms(m));f=int(.8*SR);m[-f:]*=np.linspace(1,0,f)[:,None];v[:len(m)]+=m
wav=f'/tmp/claude-0/{ID}r.wav';sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','volume=-0.6dB,alimiter=limit=.76:level=0',wav],input=v.astype('f4').tobytes())
sel='+'.join(f'between(n,{round(a*30)},{round(b*30)-1})' for a,b in K);kb=min(3600,int(30*8192/n)-190)
sp.run(['ffmpeg','-v','error','-y','-i',f'{R}render/{ID}.mp4','-i',wav,'-vf',f"select='{sel}',setpts=N/30/TB",'-map','0:v','-map','1:a','-r','30','-c:v','libx264','-preset','medium','-b:v',f'{kb}k','-maxrate',f'{kb*2}k','-bufsize',f'{kb*2}k','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',f'{P}/site/v/{ID}r.mp4'])

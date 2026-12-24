"""Звук 12 роликов: голос + скачанная музыка (дроп на ключевом слове, приглушается под голос) + эффекты + живые трибуны.
Из корня репо: python3 projects/futbol-kz/build-audio.py [f1 …]. Выход: remotion2/public/mix/<id>.wav и <id>-nomusic.wav"""
import json,subprocess,sys,os,re,wave
import numpy as np
from concurrent.futures import ThreadPoolExecutor
P='projects/futbol-kz';R=f'{P}/remotion2/public';T=json.load(open(f'{P}/remotion2/src/timeline.json'));SR=48000
SRC=os.environ.get('MUS','/tmp/claude-0/s/593694171505/scratchpad');os.makedirs(f'{P}/music',exist_ok=True);os.makedirs(f'{P}/sfx',exist_ok=True)
a=lambda v,l,w=0:T[v]['lines'][l]['words'][w]['s']
e=lambda v,l:T[v]['lines'][l]['words'][-1]['e']
L=lambda t,i,g=.6,r=1.0,al='sync',**k:dict(t=round(max(0,t),2),type='lib',id=i,gain=g,rate=r,align=al,**k)
BOOM=lambda t,g=.6:L(t,'impact-deep-hard',g);WH=lambda t,g=.45:L(t,'whoosh-fast-hard',g);DR=lambda t,g=.7:L(t,'cinematic-drum-big',g);SL=lambda t,g=.5:L(t,'impact-heavy-firm',g);POP=lambda t,g=.5,r=1:L(t,'pop-large-in',g,r)
KICK=lambda t,g=.9:[L(t,'impact-heavy-firm',g,.85),L(t,'impact-deep-firm',g*.6,1.2)];NET=lambda t:[L(t,'swipe-medium-soft',.7,.8),L(t,'whoosh-medium-soft',.5)]
# музыка: файл, время дропа в треке, ключевой момент в ролике
f3o=a('f3',0,4)-.45;f3d=T['f3']['dur'];k1=e('f1',3)+.12;k5=e('f5',3)+.1;w6=a('f6',1);w62=a('f6',3)
M=dict(f1=('hitman',168.3,k1+.62),f2=('right',96.2,a('f2',1)),f3=('monopoly',14.2,a('f3',2)),f4=('bilder',117.5,a('f4',1)+.05),f5=('power',17.3,a('f5',1)),f6=('loops',21.4,w6),
 g1=('drumming',6.3,a('g1',1)-.2),g2=('harmony',5.3,a('g2',1)),g3=('exhilarate',89.2,a('g3',1)),g4=('full_on',119.8,a('g4',1)),g5=('urban_gauntlet',37,a('g5',1)),g6=('ascend',20,a('g6',1)))
# трибуны: (файл, позиция, громкость, начало, конец)
AMB=dict(f1=[('foot',10,.16,a('f1',1,4),a('f1',1,6)),('foot',30,.2,a('f1',2),k1+.62),('cheer',2,.7,k1+.62,T['f1']['dur'])],f3=[('foot',50,.16,0,f3d)],f5=[('foot',70,.18,0,a('f5',2)),('foot',75,.18,a('f5',2,8),k5+.6),('cheer',20,.6,k5+.6,T['f5']['dur'])],f6=[('cheer',40,.4,a('f6',4,6),T['f6']['dur'])],g1=[('cheer',2,.4,a('g1',2,2),a('g1',2,2)+3),('cheer',60,.5,a('g1',4,6),T['g1']['dur'])],g6=[('cheer',30,.35,a('g6',4),T['g6']['dur'])])
f=lambda v,l,w=0:a(v,l,w)
C=dict(
 f1=[BOOM(0,.5),L(.5,'faller-2s-strong',.45,1,'start'),L(2.3,'cinematic-metal-big',.7),DR(f('f1',1)),SL(f('f1',1,1)),*KICK(f('f1',1,4)+.22,.6),SL(f('f1',1,4)+.35,.5),BOOM(f('f1',1,6),.7),L(f('f1',2),'whoosh-slow-medium',.6,1,'start'),DR(f('f1',2,3),.6),SL(f('f1',2,6)),SL(f('f1',3)+.1),L(f('f1',3,4),'bass-808-medium',.5),*KICK(k1),*NET(k1+.62),DR(f('f1',4),.8),SL(f('f1',4,1)),L(f('f1',4,5)+.3,'notification-success-chime',.5),WH(f('f1',4,7))],
 f2=[L(.05,'impact-deep-soft',.6)]+[L(.3+i*.17,'move-bounce',.28,.8+(i*7%5)*.12) for i in range(24)]+[SL(f('f2',1)+.5),DR(f('f2',1,3)),WH(f('f2',2)-.1),SL(f('f2',2,3)),DR(f('f2',2,5)),L(f('f2',3),'whoosh-slow-medium',.55,1,'start'),BOOM(f('f2',3,4),.8)]+[POP(f('f2',3,4)+i*.09,.4,.9+i*.06) for i in range(8)],
 f3=[q for s in(.02,f3o,f3d-.62) for q in [*KICK(s,.8),*NET(s+.5)]]+[L(f('f3',1)+.52+i*.15,'move-bounce',.35,.9+i*.03) for i in range(15)]+[L(f('f3',2)+.8+i*.176,'pop-medium-bubble',.3,.8+i*.03) for i in range(20)]+[L(f('f3',2)+1.1,'whoosh-slow-medium',.5,1,'start'),L(f('f3',3)+.8,'faller-1s-strong',.5,1,'start'),DR(f('f3',3,5)),WH(f('f3',4)-.3),SL(f('f3',4))],
 f4=[BOOM(.05,.6),L(.2,'whoosh-slow-medium',.5,1,'start'),L(f('f4',0,6),'digital-corrupt',.5,1,'start'),L(f('f4',1)+.05,'cinematic-metal-massive',.7),L(f('f4',1)+.1,'impact-heavy-hard',.7,.8),L(f('f4',1,4),'cinematic-metal-big',.6),L(f('f4',1,4)+.05,'impact-heavy-hard',.7,.9),WH(f('f4',2)),L(f('f4',2,2),'digital-scan-clear',.45,1,'start'),WH(f('f4',3)),SL(f('f4',3)+.3),DR(f('f4',3,4)),WH(f('f4',4)),SL(f('f4',4,1)),BOOM(f('f4',4,5),.8)],
 f5=[L(max(.02,-.3+i*.16),'move-bounce',.6,.9+i*.05) for i in range(2,8)]+[DR(.95,.7),WH(f('f5',1)-.1),SL(f('f5',1,4)),L(f('f5',2),'mechanical-shutter-heavy',.8),SL(f('f5',2,4)),WH(f('f5',2,8)),DR(f('f5',2,10),.6),SL(f('f5',3,2)),L(f('f5',3,5)-.3,'whoosh-medium-medium',.5),*KICK(k5),*NET(k5+.6)],
 f6=[L(i*.28,'mechanical-shutter-heavy',.8) for i in range(3)]+[L(e('f6',0)+i*.5-.35,'click-latch-firm',.7,1+i*.08) for i in range(5)]+[L(w6,'notification-success-ding-ding',.7),SL(f('f6',1,7)),L(f('f6',2),'mechanical-shutter-heavy',.8)]+[L(e('f6',2)+i*.45,'click-latch-firm',.7,1+i*.08) for i in range(4)]+[L(w62,'notification-success-ding-ding',.7),SL(f('f6',3,4)),WH(f('f6',4)),WH(f('f6',4,4)),DR(f('f6',4,6),.8)],
 g1=[BOOM(.05,.7)]+[q for t in(f('g1',1),f('g1',1,4),f('g1',2),f('g1',3),f('g1',4)) for q in(L(t-.2,'whoosh-medium-hard',.5),L(t+.05,'oc-PAPRRip_PaperTear_OS_01',.4,1.4),SL(t+.4,.4))]+[DR(f('g1',2,2),.8),L(f('g1',3,5),'notification-success-chime',.5),L(f('g1',4,6)-.1,'oc-PAPRRip_PaperTear_OS_01',.9),DR(f('g1',4,6)+.15,.8)],
 g2=[BOOM(.05,.5),L(f('g2',1)-.3,'whoosh-slow-medium',.5,1,'start')]+[L(f('g2',1,5+i),'pop-large-in',.55,.8+i*.1) for i in range(5)]+[L(f('g2',1,5)+i*.11,'click-hover-firm',.35,.8+i*.02) for i in range(26)]+[WH(f('g2',2)-.2),DR(f('g2',2)+.4,.6),WH(f('g2',2,6)-.1)]+[L(f('g2',2,6)+i*.1,'click-hover-firm',.4,.8+i*.03) for i in range(22)]+[WH(f('g2',3)-.3),BOOM(f('g2',3,2),.8)],
 g3=[L(0,'writing-chalk-write',.7,1,'start')]+[L(f('g3',0,6)-.1+i*.45,'click-latch-firm',.8,1+i*.12) for i in range(3)]+[L(f('g3',1)+.1+i*.12,'writing-chalk-tick',.6,.9+(i%4)*.1) for i in range(12)]+[WH(f('g3',1,6)),L(f('g3',1,6)+.1,'writing-chalk-draw',.6,1.2,'start'),SL(f('g3',2)),SL(f('g3',2,2)),WH(f('g3',3)-.2),DR(f('g3',3,4),.8),L(f('g3',3,4),'writing-chalk-draw',.8,1.3,'start'),SL(f('g3',3,5)),SL(f('g3',3,8))],
 g4=[BOOM(.05,.8),L(.1,'digital-corrupt',.5,1,'start')]+[q for t in(f('g4',1),f('g4',2),f('g4',3)) for q in(WH(t),L(t+.2,'digital-scan-clear',.35,1,'start'))]+[L(f('g4',1,6)+.16,'impact-heavy-hard',.9,.8),L(f('g4',2,3)+.16,'impact-heavy-hard',.9,.8),L(f('g4',3,5)+.16,'impact-heavy-hard',.9,.9),DR(f('g4',4),.8),L(f('g4',4,1),'digital-decrypt',.4,1,'start'),SL(f('g4',4,5))],
 g5=[BOOM(.02,.8),L(f('g5',0,5),'digital-corrupt',.4,1,'start'),SL(f('g5',1))]+[L(f('g5',1)+.7+i*.1,'click-toggle-off-medium',.5,1+i*.02) for i in range(28)]+[DR(f('g5',1,7)+.45,.7),SL(f('g5',2))]+[POP(f('g5',2,4)+.05+i*.09,.5,.9+i*.06) for i in range(8)]+[SL(f('g5',2,6)),DR(f('g5',3),.8),WH(f('g5',3,2))]+[POP(f('g5',3,2)+i*.15,.5,.9+i*.12) for i in range(3)],
 g6=[POP(0,.7),POP(.1,.6,1.1),POP(.22,.5,1.2),WH(f('g6',1))]+[POP(f('g6',1,8+i*2),.6,.9+i*.1) for i in range(3)]+[L(e('g6',1)+i*.4,'click-latch-firm',.8,1+i*.08) for i in range(4)]+[L(f('g6',2),'notification-success-ding-ding',.8),WH(f('g6',3)-.1)]+[POP(f('g6',3,6+i),.6,.9+i*.1) for i in range(3)]+[L(e('g6',3)+i*.4,'click-latch-firm',.8,1+i*.08) for i in range(4)]+[L(f('g6',4),'notification-success-ding-ding',.8),DR(f('g6',4,2),.7)])
def run(*c): return subprocess.run(c,check=True,capture_output=True).stdout
def dec(p,ss=0,d=None,af=None):
    c=['ffmpeg','-v','error','-ss',str(ss),'-i',p]+(['-t',str(d)] if d else [])+(['-af',af] if af else [])+['-f','f32le','-ac','2','-ar',str(SR),'-']
    return np.frombuffer(run(*c),np.float32).reshape(-1,2).copy()
rms=lambda x:float(np.sqrt((x**2).mean()+1e-12))
def put(b,x,t):
    i=int(t*SR);x=x[max(0,-i):];i=max(0,i);x=x[:len(b)-i];b[i:i+len(x)]+=x
def wav(p,x):
    with wave.open(p,'wb') as w: w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
def go(v):
    D=T[v]['dur'];N=int((round(D*30)/30)*SR);vo=np.zeros((N,2),np.float32)
    for l in T[v]['lines']:
        x=dec(f'{R}/vo/{l["id"]}.mp3',0,None,f'atempo={T[v]["speed"]},highpass=f=70');n=int((l['dur']+.05)*SR);x=x[:n];k=min(len(x),900);x[-k:]*=np.linspace(1,0,k)[:,None];put(vo,x,l['at'])
    act=np.abs(vo).max(1)>.02;vo*=.13/rms(vo[act]);env=np.convolve(np.abs(vo).max(1)>.03,np.ones(int(.18*SR))/int(.18*SR),'same') if 0 else None
    b=480;h=np.array([np.abs(vo[i:i+b]).max()>.03 for i in range(0,N,b)],float);d=np.zeros_like(h);g=0
    for i,q in enumerate(h): g+=(q-g)*(.35 if q>g else .035);d[i]=g
    d=np.interp(np.arange(N),np.arange(len(d))*b,d)[:,None]
    f0,m,k=M[v];cut=f'{P}/music/{v}-{f0}.m4a'
    if not os.path.exists(cut): run('ffmpeg','-v','error','-y','-ss',str(max(0,m-k)),'-i',f'{SRC}/mus/{f0}.mp3','-vn','-t','20.2','-c:a','aac','-b:a','160k',cut)
    mu=np.zeros((N,2),np.float32);x=dec(cut);put(mu,x,max(0,k-m));mu*=.1/rms(mu);mu*=(1-.8*d);mu[-int(.5*SR):]*=np.linspace(1,.0,int(.5*SR))[:,None]
    am=np.zeros((N,2),np.float32)
    for s,ss,g,t0,t1 in AMB.get(v,[]):
        c=f'{P}/music/amb-{s}-{ss}.m4a'
        if not os.path.exists(c): run('ffmpeg','-v','error','-y','-ss',str(ss),'-i',f'{SRC}/amb/{s}.mp3','-vn','-t','20.2','-c:a','aac','-b:a','128k',c)
        x=dec(c,0,t1-t0);x*=.16*g/rms(x);q=min(len(x)//3,4800);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];put(am,x,t0)
    am*=(1-.65*d);json.dump(C[v],open(f'{P}/sfx/{v}.json','w'),ensure_ascii=False);run('python3','tools/sfx.py',f'{P}/sfx/{v}.json','-o',f'{P}/sfx/{v}.wav','--duration',str(N/SR));fx=dec(f'{P}/sfx/{v}.wav');z=np.zeros_like(vo);put(z,fx,0);z*=(.36 if v=='f1' else 1)*min(1,.5/(np.abs(z).max()+1e-6))*(1-.55*d)
    os.remove(f'{P}/sfx/{v}.wav');r=[]
    for name,mm in((v,1),(v+'-nomusic',0)):
        x=vo+mu*mm+am+z;o=f'{R}/mix/{name}.wav';wav(o+'.t.wav',x*.7);s=subprocess.run(['ffmpeg','-i',o+'.t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1])
        run('ffmpeg','-v','error','-y','-i',o+'.t.wav','-af',f'volume={-13.6-I}dB,alimiter=limit=0.84:level=0:attack=3:release=60','-ar',str(SR),o);os.remove(o+'.t.wav');s=subprocess.run(['ffmpeg','-i',o,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r.append(re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1])
    on=d[:,0]>.8;return v,r,'голос−фон дБ',round(20*np.log10(rms(vo[on])/rms((mu+am+z)[on])),1)
if __name__=='__main__':
    with ThreadPoolExecutor(4) as ex:
        for q in [ex.submit(go,v) for v in (sys.argv[1:] or M)]:
            try: print(*q.result())
            except subprocess.CalledProcessError as x: print('ОШИБКА',x.cmd[:4],x.stderr[-300:])

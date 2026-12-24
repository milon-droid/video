# Звук шести хуков: музыка своя у каждого формата, эффекты по словам озвучки (words.json)
import json,subprocess,os
from concurrent.futures import ThreadPoolExecutor
P='projects/futbol-kz';W=json.load(open(f'{P}/remotion/public/vo/words.json'));a=lambda i,n:W[i]['words'][n]['s']
L=lambda t,i,g=.6,r=1.0,al='sync',**k:dict(t=round(t,2),type='lib',id=i,gain=g,rate=r,align=al,**k)
D=dict(f1=8.8,f2=7.8,f3=7.2,f4=7.4,f5=7.4,f6=13)
M=dict(f1=('epic',92,2),f2=('synthwave',104,3),f3=('comedy',108,1),f4=('dark',90,1),f5=('trap',140,2),f6=('comedy',126,4))
t1=a('f1',12);w6=a('f6',17)+3
C=dict(
 f1=[L(0,'boom-hit-soft',.5),L(a('f1',8),'oc-PAPRRip_PaperTear_OS_01',.5,1.3),L(a('f1',11),'pop-medium-bubble',.5),L(t1,'oc-PAPRRip_PaperTear_OS_01',.9),L(t1+.55,'cinematic-drum-big',.7),L(t1+.6,'celebration-applause-big',.45,1,'start',dur=2.6),L(a('f1',15),'impact-deep-firm',.7)],
 f2=[L(0,'digital-scan-subtle',.5,1,'start'),L(a('f2',4),'whoosh-medium-soft',.5),L(a('f2',5),'pop-large-in',.6)]+[L(a('f2',8)+i*.085,'click-hover-firm',.5,.8+i*.03) for i in range(24)]+[L(a('f2',13)+.3,'whoosh-medium-medium',.5),L(a('f2',13)+.8,'impact-deep-hard',.7)],
 f3=[L(0,'writing-chalk-write',.6,1,'start'),L(a('f3',2),'writing-chalk-draw',.6,1.2,'start'),L(a('f3',5)-.1,'whoosh-medium-soft',.5)]+[L(a('f3',5)+.35+i*.19,'writing-chalk-tick',.6,.9+(i%4)*.1) for i in range(10)]+[L(a('f3',5)+2.55,'notification-success-ding-ding',.5)],
 f4=[L(0,'impact-heavy-firm',.6),L(a('f4',4),'impact-heavy-firm',.6,1.15),L(a('f4',8),'whoosh-fast-hard',.6),L(a('f4',8)+.2,'digital-scan-clear',.45,1,'start'),L(a('f4',11)-.1,'digital-corrupt',.5,1,'start'),L(a('f4',11),'cinematic-drum-big',.7)],
 f5=[L(0,'impact-deep-hard',.8)]+[L(.95+i*.1,'click-toggle-off-medium',.6,1+i*.02) for i in range(18)]+[L(a('f5',5),'impact-deep-firm',.6),L(a('f5',8),'digital-decrypt',.4,1,'start'),L(a('f5',10),'notification-success-chime',.5)],
 f6=[L(0,'pop-large-in',.6)]+[L(a('f6',n),'pop-large-bubble',.6,r) for n,r in((8,.9),(10,1),(13,1.12))]+[L(w6-3+i*.5,'click-latch-firm',.8,1+i*.05) for i in range(6)]+[L(w6,'notification-success-ding-ding',.8),L(w6+.1,'celebration-applause-big',.45,1,'start',dur=2)])
def go(i):
    s,b,sd=M[i];m=f'{P}/render/m-{i}.wav';r=lambda *c:subprocess.run(c,check=True,capture_output=True,text=True)
    r('python3','tools/music.py','-o',m,'--duration',str(D[i]),'--style',s,'--bpm',str(b),'--seed',str(sd))
    q=[dict(t=0,type='file',path=f'{P}/remotion/public/vo/{i}.mp3',gain=1),dict(t=0,type='file',path=m,gain=.28 if i in('f1','f4','f5') else .4)]+C[i]
    json.dump(q,open(f'{P}/sfx/{i}.json','w'),ensure_ascii=False,indent=0)
    r('python3','tools/sfx.py',f'{P}/sfx/{i}.json','-o',f'{P}/remotion/public/mix/{i}.wav','--duration',str(D[i]));return i
with ThreadPoolExecutor(3) as ex:
    for f in [ex.submit(go,i) for i in D]:
        try: print(f.result())
        except subprocess.CalledProcessError as e: print(e.cmd[1:4],e.stderr[-400:])

"""Звук M1–M7: движок build-audio3, эффекты — по словам. Из корня репо: python3 projects/futbol-kz/build-audio4.py [M1 …]. Нужны bash tools/get-sfx.sh и музыка в $MUS/mus"""
import sys,json,importlib.util
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'projects/futbol-kz')
def load(n,f): sp=importlib.util.spec_from_file_location(n,f);m=importlib.util.module_from_spec(sp);sys.modules[n]=m;sp.loader.exec_module(m);return m
A=load('ba3','projects/futbol-kz/build-audio3.py');from scripts4 import M
P=A.P;T=json.load(open(f'{P}/remotion2/src/timeline4.json'));L,BOOM,WH,DR,SL,POP,KICK,NET=A.L,A.BOOM,A.WH,A.DR,A.SL,A.POP,A.KICK,A.NET
def wf(v):
    I={l['id']:l for l in T[v]['lines']}
    def w(i,s='',k=0):
        l=I[f'{v}-{i}'];q=[x for x in l['words'] if x['w'].lower().strip('«»„“—-').startswith(s)] if s else l['words']
        if len(q)<=k: raise SystemExit(f'{v}-{i}: нет слова {s}')
        return q[k]['s']
    return w
CL=lambda t,n,d,g=.35,r=.8,st=.03:[L(t+j*d,'click-hover-firm',g,r+j*st) for j in range(n)]
CH=lambda t,g=.5:L(t,'notification-success-chime',g)
SW=lambda t,g=.6:L(t,'whoosh-slow-medium',g,1,'start')
SY=lambda t,ty,g=.5,**k:dict(t=round(max(0,t),2),type=ty,gain=g,**k)
def m1(w,D): return [BOOM(.03,.7),SW(w(0,'бірақ')-.1),SL(w(1)),*[POP(w(1,'он')+i*.14,.4,.8+i*.05) for i in range(16)],SL(w(1,'нөл'),.8),WH(w(2)),*CL(w(2)+.1,18,.05),SL(w(2,'ал')),BOOM(w(4),.7),DR(w(4),.6),L(w(4,'клубты'),'impact-heavy-hard',.7),*CL(w(5,'бес'),24,.055,.3,.7),SL(w(5,'бес')+1.4,.8),WH(w(6)),SL(w(6,'ювентусты')),SL(w(6,'фрозинонеге')),DR(w(7),.8),SW(w(7)+.5),*[q for g in(w(8,'бір'),w(8,'екі')) for q in(*KICK(g-.35),*NET(g+.05))],CH(w(8,'екі-'),.7),DR(w(8,'екі-'),.8),*CL(w(9,'содан'),22,.07,.3,.7),SW(w(10,'бір')),L(w(10,'бойкот'),'impact-heavy-hard',.9,.8),BOOM(w(11),.5)],[('stad','fly',0,w(0,'бірақ')),('stad','x',w(1),w(2)),('photo','cup',w(8,'бір')-.1,w(9)),('stad','x',w(10,'бір'),w(10,'бойкот')),('hush','',w(0,'бірақ'),w(1)-.2),('hush',.3,w(4)-.1,w(4,'клубты'))]
def m2(w,D):
    f0,f1=w(8,'бара')+.3,w(10,'лацио');cut=w(0,'қазір')
    b=[SY(t*.92+.39,'beep',.28,freq=900,dur=.09) for t in range(int(D/.92)) if not(cut<t*.92+.39<w(1) or w(8,'италия')<t*.92+.39<f1)]
    hb=[L(t*.92+.36,'impact-deep-soft',.5) for t in range(int(D/.92)) if not(cut<t*.92+.39<w(1) or w(8,'италия')<t*.92+.39<f1)]
    return b+hb+[SY(cut,'tone',.12,freq=900,dur=round(max(.5,w(1)-cut-.2),2)),SY(f0,'tone',.12,freq=900,dur=round(f1-f0,2)),DR(w(1,'әлем'),.9),CH(w(1,'әлем')+.5),SL(w(2)),*[L(x,'impact-heavy-hard',.8,.85) for x in(w(3,'сьон'),w(3,'палермо'),w(5,'кетіп'),w(6,'валенсия'),w(6,'марсель'))],SW(w(4,'италия')),CH(w(4,'италия')+.45,.6),*CL(w(5,'жиырма'),11,.09),CH(w(7,'италия')),*KICK(w(8,'пенальти')),L(w(8,'бір'),'impact-heavy-hard',.9,.8),BOOM(f0,.8),BOOM(f1,.9),SW(f1),*[POP(w(11)+.1+i*.06,.3,.8+i*.04) for i in range(16)],DR(w(11,'суперкубокта'),.8),CH(w(11,'суперкубокта')+.6,.6),SW(w(12)),SL(w(12,'желтоқсанда')),DR(w(13),.6)],[('photo','cup',w(1,'әлем'),w(1,'әлем')+2),('photo','cup',w(11,'суперкубокта'),w(12)),('hush','',cut,w(1)-.1),('hush','',f0,f1)]
def m3(w,D):
    s=[w(2,'он'),w(4,'сегіз'),w(5,'алты'),w(5,'ливерпуль'),w(6,'төрт'),w(6,'челси')]
    return [BOOM(.03,.7),*[L(.15+i*.075,'move-bounce',.32,.75+(i*7%6)*.1) for i in range(30)],SL(w(0,'алпыс')),L(w(1)-.3,'props-page-turn',.9),SL(w(1,'жиырма')),*[q for t in s for q in(L(t-.12,'props-page-turn',.6),L(t,'impact-heavy-hard',.7,1.1),*[L(t+.15+i*.08,'move-bounce',.3,.8+(i%5)*.1) for i in range(10)])],*[L(w(2,'леггат')+i*.4,'impact-heavy-firm',.6,1+i*.1) for i in range(3)],SL(w(3)),CH(w(3,'чемпионы'),.4),*[L(w(7)+i*.06,'move-bounce',.3,.7+(i*5%7)*.09) for i in range(34)],DR(w(7,'алпыс'),.8),L(w(8)-.1,'props-page-turn',.8),*[POP(w(8,'рождествоға')+i*.12,.5,.8+i*.1) for i in range(4)],BOOM(w(9),.8),L(w(9,'екі'),'props-page-turn',.9),*[q for t in(w(10,'төрт'),w(11,'үш')) for q in(L(t,'impact-heavy-hard',.9),L(t+.1,'notification-success-ding-ding',.5))],DR(w(13),.7)],[('photo','cup',w(2,'он'),w(3)),('photo','cup',w(7),w(8)),('stad','x',w(5),w(6)),('photo','cup',w(10,'төрт'),w(11)),('hush','',w(9)-.1,w(9,'екі'))]
def m4(w,D): return [BOOM(.03,.5),dict(t=0,type='wind',gain=.22,dur=round(w(10)-.3,2)),SL(w(1)),L(w(2)-.1,'props-page-turn',.5),*KICK(w(2)+.4,.6),*KICK(w(2)+1.6,.5),SL(w(2,'сэм')),SW(w(3)),SW(w(3,'сосын')),SY(w(4,'төреші'),'refwhistle',.4),*[L(w(5)+i*.33,'impact-deep-soft',.28,1.3+.1*(i%2)) for i in range(8)],BOOM(w(5,'ал'),.7),POP(w(6),.6),*KICK(w(6,'біздің'),.5),*[L(w(7)+i*.5,'click-latch-firm',.55,1+.12*(i%2)) for i in range(int((w(8)-w(7)-.4)/.5))],*[SL(w(7,x),.7) for x in('бес','он')],BOOM(w(8),.8),*[L(w(8)+.4+i*.55,'impact-deep-firm',.5,.9) for i in range(int((w(9)-w(8)-.3)/.55))],DR(w(9,'полицей'),.9),SY(w(9,'ойын'),'refwhistle',.25),*[POP(w(10)+i*.17,.4,.8+(i*3%5)*.12) for i in range(int((w(11)-w(10)-.4)/.17))],L(w(11),'mechanical-shutter-heavy',.8),L(w(11,'сэм'),'impact-heavy-hard',.8),SL(w(11,'джек')),SW(w(12)),DR(w(12,'алты'),.8),CH(w(12,'алты')+.4),BOOM(w(13),.4)],[('stad','x',w(2),w(4)),('photo','cup',w(12),w(13)-.1),('hush',.3,w(7),w(8)),('hush','',w(8),w(9,'полицей'))]
def box(t): return [*[L(t-.6+i*.12,'click-hover-firm',.4,.7+i*.08) for i in range(5)],POP(t,.9,.7),L(t+.03,'whoosh-fast-hard',.5),L(t+.25,'notification-success-ding-ding',.35)]
def m5(w,D):
    o=[.55,w(1,'атауы'),w(2,'мың'),w(3,'эвертон'),w(4,'мың'),w(5,'рекорд'),w(6,'жиырма'),w(7),w(8,'бос')]
    return [*sum([box(t) for t in o],[]),*[SW(w(i)-.15,.45) for i in range(1,9)],*[L(w(0,'бірақ')+.3+i*.12,'impact-heavy-hard',.8,.9+i*.1) for i in range(2)],CH(w(1,'сыйлық')),*KICK(w(2,'шеффилд'),.6),SL(w(2,'екі')),*[SL(w(3,x),.7) for x in('бір','екі','тағы')],SW(w(4,'екі')),SL(w(4,'томми')),DR(w(5,'гарри'),.6),*[POP(w(5,'он')-.5+i*.07,.4,.8+i*.06) for i in range(10)],*[POP(w(6,'жеті')+i*.08,.4,.8+i*.07) for i in range(7)],SL(w(6,'ньюкасл')),DR(w(7,'ал'),.7),*KICK(w(7,'ал')+.3,.6),SL(w(8,'ньюкасл')),SL(w(8,'сити'))],[('photo','cup',w(5,'он'),w(6)-.2),('photo','cup',w(7,'ал'),w(8)-.2)]
nt=lambda t,f,g=.3:SY(t,'beep',g,freq=f,dur=.08)
UPN=lambda t,g=.3:[nt(t+i*.08,f,g) for i,f in enumerate((523,659,784,1047))]
def m6(w,D):
    g=[w(4,'гол')+.05,w(6,'гол')-.05,w(9,'үш')-.4];z=[w(i) for i in range(1,12)]
    return [BOOM(.03,.8),*[L(i*.533+.2,'impact-deep-firm',.4,.8) for i in range(8)],SL(w(0,'челси')),L(w(0,'ал'),'digital-corrupt',.5,1,'start'),*[nt(t,220,.25) for t in z],*[nt(t+.09,440,.25) for t in z],*[L(w(1)+x,'click-latch-firm',.6,1+x*.2) for x in(.02,.5,.95,1.4)],*UPN(w(1,'бастадық'),.4),SL(w(2,'сегіз')),SL(w(3)),*UPN(w(3,'рекорд'),.4),DR(w(3,'рекорд'),.6),*sum([[*KICK(t),*NET(t+.45),*UPN(t+.55,.35)] for t in g],[]),*UPN(w(4,'осы'),.4),SL(w(5,'жеті')),CH(w(5,'жеті')+.3),L(w(7,'челси'),'impact-heavy-hard',.7),L(w(8),'digital-corrupt',.7,.8,'start'),*[nt(w(8)+i*.6,400-i*90,.35) for i in range(3)],L(w(8,'екі'),'impact-heavy-hard',.8,.8),*UPN(w(9,'соңғы'),.35),BOOM(w(10),.9),DR(w(10,'басты'),.7),*[L(w(10)+.5+i*.533,'impact-deep-firm',.45,.8) for i in range(7)],SL(w(11)),*[nt(w(11)+.5*i,700,.22) for i in range(1,int((D-w(11))/.5))]],[('stad','x',w(3),w(3,'рекорд')),('photo','cup',w(3,'рекорд'),w(4)),('photo','cup',w(4,'гол')+.4,w(5)),('photo','cup',w(6,'гол')+.3,w(7)),('photo','cup',w(9,'үш'),w(10))]
def m7(w,D):
    st=[w(3)+1.1,w(4)+.9,w(4,'екінші')+.4,w(6,'жиырма',1)+1.3,w(7,'чемпиондар')+.4,w(0,'чемпиондар')+.5];up=[(.5,w(0,'чемпиондар')+.5),(w(3),w(3)+1.1),(w(4),w(4)+.9),(w(4,'көтерілді')+.1,w(4,'екінші')+.4),(w(6,'жиырма',1),w(6,'жиырма',1)+1.3),(w(7,'төртінші')-.2,w(7,'чемпиондар')+.4)];no=w(8,'жоқ')
    return [*[L(t,'notification-success-ding-ding',.6) for t in st],*[SL(t,.4) for t in st],*[SY(a,'hum',.3,dur=round(b-a,2)) for a,b in up],*[q for a,b in up for q in CL(a,int((b-a)/.13),.13,.25,.8,.03)],SL(w(0,'тоғыз')),SW(w(1)-.1),SL(w(1,'стадионы')),BOOM(w(2),.6),SL(w(2,'екі')),L(w(3,'бар'),'money-coin-drop',.9),*[POP(w(4)+.9+i*.5,.35) for i in range(3)],SW(w(5,'сеск')),*[L(w(5,'сеск')+i*.2,'impact-deep-soft',.3,1.4) for i in range(6)],WH(w(5,'сосын')),CH(w(6,'жиырма',1)+1.3,.6),DR(w(7,'чемпиондар')+.4,.8),L(w(8),'mechanical-shutter-heavy',.5,.6),BOOM(no,.7),L(no+.32,'impact-heavy-hard',1,.7),dict(t=round(no+.33,2),type='debris',gain=.5,dur=1.4),dict(t=round(no,2),type='roar',gain=.3,dur=round(w(12)-no+.4,2),dist=.6),*[q for t in(w(9,'төрт'),w(10,'тоғыз')) for q in(DR(t,.9),CH(t+.2,.5))],*[POP(w(10,'дувикас')+i*.25,.6,.9+i*.15) for i in range(3)],SW(w(12)),POP(w(12,'чемпиондық'),.7),POP(w(12,'әлде'),.7,.8),*[L(w(12,'батырманы')+i*.5,'click-latch-firm',.6,1+.1*i) for i in range(3)]],[('photo','cup',w(7,'чемпиондар')+.4,w(8)),('photo','cup',w(9,'төрт'),w(12)),('hush','',w(8),no)]
LV=json.load(open(f'{P}/remotion2/src/live4.json'));SH={};CU={}
for v,f in zip(M,(m1,m2,m3,m4,m5,m6,m7)):
    cu,sh=f(wf(v),T[v]['dur']);CU[v]=cu+[q for x in LV[v] for q in(L(x['a']-.05,'whoosh-fast-hard',.35),L(x['a'],'mechanical-shutter-heavy',.35,1.3))]
    V=T[v];V['clips']=[];V['shots']=[dict(k='all',s=0,e=V['dur'],p=dict(v=v))]+[dict(k=k,s=s,e=e,p=dict(cam='x') if k=='stad' else dict(cup=1) if k=='photo' else dict(g=q) if isinstance(q,float) else {}) for k,q,s,e in sh]
A.T3=T;A.SC=M;A.cues=lambda x,i:CU[x['p']['v']] if x['k']=='all' else []
def go(v): return A.go(v)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for q in ex.map(go,sys.argv[1:] or M): print(*q,flush=True)

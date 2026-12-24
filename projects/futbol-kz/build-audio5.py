"""Звук коротких N1a–N7c: движок build-audio3, эффекты по словам. Из корня репо: python3 projects/futbol-kz/build-audio5.py [N1a …]"""
import sys,json,importlib.util
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'projects/futbol-kz')
sp=importlib.util.spec_from_file_location('ba4','projects/futbol-kz/build-audio4.py');Q=importlib.util.module_from_spec(sp);sys.modules['ba4']=Q;sp.loader.exec_module(Q)
from scripts5 import N
A=Q.A;P=A.P;T=json.load(open(f'{P}/remotion2/src/timeline5.json'));Q.T=T
L,BOOM,WH,DR,SL,POP,KICK,NET,CL,CH,SW,SY=Q.L,Q.BOOM,Q.WH,Q.DR,Q.SL,Q.POP,Q.KICK,Q.NET,Q.CL,Q.CH,Q.SW,Q.SY
MSG=lambda t:[POP(t,.6,1.3),L(t+.02,'notification-success-ding-ding',.25)]
ST=lambda t:[L(t,'impact-heavy-hard',.85,.9)]
def cue(v,w,D):
    n=v[2:];k=v[1]
    if v=='N1a': return [*[q for t in(w(1),w(1,'он'),w(1,'жеңіліс'),w(2),w(2,'жоқ'),w(2,'алдымен')) for q in MSG(t)],*CL(w(2)+1,6,.14),SW(w(3)-.1),SL(w(3)+.7),SL(w(3)+1.1)]
    if v=='N1b': return [*CL(.1,24,.06,.3,.7,.02),SL(w(1)),BOOM(w(2,'бес'),.9),*[POP(w(2,'бес')+i*.06,.3,1.4-i*.03) for i in range(20)],SL(w(3)),*CL(w(3,'бос'),24,.055,.3,.8,.02)]
    if v=='N1c': return [SL(.5),*[SW(w(i)-.2) for i in(1,2,3)],*ST(w(1,'тоғ')),*ST(w(2,'әлі')),*ST(w(3,'стад')),*CL(w(4)-.9,6,.14,.4,.8,.08),DR(w(4),.9),CH(w(4)+.3),*[POP(w(4,'нешінші')+i*.1,.5,.9+i*.2) for i in range(3)]]
    if v=='N2a': 
        t=[w(1,'сьон'),w(1,'палермо'),w(1,'валенсия'),w(1,'марсель'),w(2)+.2,w(3)+.2];return [SL(w(0,'қалай')),*[q for x in t for q in(L(x,'move-bounce',.7,.8),L(x+.02,'impact-heavy-hard',.6,.9))],SW(w(3,'қайта')),DR(w(4),.9),CH(w(4)+.3),SL(w(4,'жеңіліс'))]
    if v=='N2b': return [L(.05,'props-page-turn',.8),*[q for x in(w(1,'қуылды'),w(1,'матч',1),w(2,'шықпады')) for q in ST(x)],*[L(x-.1,'props-page-turn',.5) for x in(w(1),w(1,'фиорентина'),w(2))],DR(w(3),.8),CH(w(3)+.4),SL(w(3,'италияда')),POP(w(4)+.6),POP(w(4)+.9,.8,1.2)]
    if v=='N2c': return [*CL(.4,22,max(.05,(w(0,'екі')-.3)/22),.5,.9,.01),*ST(w(0,'екі')+.1),SW(w(1)-.25),*ST(w(1,'нөл')-.1),DR(w(2)-.1,.7),*[POP(w(2,'он',1)+.1+i*.05,.4,.8+i*.05) for i in range(13)],CH(w(2,'он',1)+.7),SW(w(3)-.1),SL(w(3,'келісесің'))]
    if v=='N3a': 
        s=[w(1),w(2),w(3),w(3,'бернли'),w(4)];z=[w(1,'он'),w(1,'бір'),w(2,'екі'),w(2,'сегіз'),w(3,'алты'),w(3,'бір'),w(3,'алты',1),w(3,'бір',1)];return [L(0,'digital-corrupt',.6,.8,'start'),*[q for x in s for q in(L(x-.14,'click-latch-firm',.8),L(x-.1,'digital-corrupt',.4,1.1,'start'))],*[L(x,'impact-heavy-firm',.6,1+.05*i) for i,x in enumerate(z)],DR(w(4,'алпыс'),.9),BOOM(w(4,'алпыс'),.7)]
    if v=='N3b': return [*[L(.08+i*.065,'move-bounce',.4,.7+i*.05) for i in range(10)],*ST(.75),SW(w(0,'екі')),*ST(w(0,'қайта')),SW(w(1)-.15),SW(w(1,'фулхэм')),*KICK(w(1,'он')-.3),*NET(w(1,'он')),L(w(2)-.1,'props-page-turn',.8),SW(w(2,'ипсвич')),DR(w(2,'төрт'),.9),CH(w(2,'төрт')+.2),*KICK(w(3)+.3,.6),SL(w(3,'келесі'))]
    if v=='N3c': return [SL(.05),CH(.15,.4),SL(w(0,'тарихына')),SW(w(1)-.15),*ST(w(1,'он-бір')),*ST(w(1,'неге')),L(w(2)-.1,'props-page-turn',.8),DR(w(2,'күркетауық'),.7),CH(w(2,'күркетауық')+.2),SW(w(3)-.15),*[POP(w(3,'не')+.2+i*.2,.7,.9+i*.12) for i in range(4)]]
    if v=='N4a': return [SY(0,'wind',.25,dur=round(w(4)-.1,2)),BOOM(.03,.5),SL(w(1),.5),SL(w(1,'ойыншылар'),.5),*CL(w(2),15,.075,.4,.9,.01),*[L(w(2,'біреу')+i*.4,'impact-deep-firm',.4+.1*i,.9) for i in range(int((w(3)-w(2,'біреу')-.1)/.4))],DR(w(3),.95),SY(w(3)+.4,'refwhistle',.35),SW(w(4)-.15),CH(w(4),.5)]
    if v=='N4b': 
        a,b=w(2),w(2,'біреуі');return [*[POP(.03+i*.03,.3,.9+i*.02) for i in range(22)],SY(w(1),'wind',.25,dur=round(b-w(1),2)),SY(w(1,'төреші'),'refwhistle',.4),*[POP(a+.1+i*(b-a-.2)/21,.45,1.5-i*.035) for i in range(21)],BOOM(b,.8),DR(w(3),.8),*ST(w(3,'он')),SW(w(4)-.05)]
    if v=='N4c': return [SW(0),L(w(0,'өтірік')-.05,'whoosh-fast-hard',.5),*ST(w(0,'өтірік')),*ST(w(2)),BOOM(w(2),.6),SL(w(2,'джек')),SW(w(3)-.1),CH(w(3,'рас')),*MSG(w(4)),L(w(4)+.6,'whoosh-fast-hard',.6)]
    if v=='N5a': return [SL(.05),SL(w(0,'рас')),SL(w(0,'өтірік')),*[SW(w(i)-.2) for i in(1,2,3,4)],*[q for i,x in((1,'өтірік'),(3,'өтірік')) for q in(*ST(w(i,x)),SY(w(i,x)+.05,'beep',.35,freq=160,dur=.35))],*ST(w(2,'рас')),CH(w(2,'рас')+.05),*[POP(w(4)+.13+i*.12,.6,.8+i*.15) for i in range(4)]]
    if v=='N5b': return [SL(.05),SL(w(0,'бір',1)),SL(w(0,'екі')),L(w(1)-.1,'props-page-turn',.7),SL(w(1,'томми')),*ST(w(1,'эвертонда')),SW(w(2)-.2),*ST(w(2,'транмерге')),CH(w(2,'транмерге')+.3,.4),SW(w(3)-.1),*[POP(w(3,'ойыншы')+i*.04,.3,.9+i*.04) for i in range(11)],SW(w(4)-.15),CH(w(4)+.2,.4)]
    if v=='N5c': return [*[POP(.12+i*.16,.6,.8+i*.08) for i in range(10)],SW(w(1)-.2),DR(w(1,'он'),.8),*ST(w(1,'рекорд')),CH(w(1,'рекорд')+.1),L(w(2)-.1,'props-page-turn',.7),SW(w(3)-.1),*[POP(w(3,'жеті')+i*.08,.45,.9+i*.08) for i in range(7)],*ST(w(3,'он'))]
    if v=='N6a': return [SW(0),L(.7,'impact-heavy-hard',.7),SL(w(1)),*ST(w(1,'он')),L(w(2)-.05,'whoosh-fast-hard',.7),L(w(2)+.5,'props-page-turn',.8),SL(w(2)+.6),SL(w(2,'құрама')),SL(w(2,'челсимен')),*ST(w(3)),*[SY(w(3)+.4+i*.7,'beep',.2,freq=700,dur=.08) for i in range(int((D-w(3)-.6)/.7))]]
    if v=='N6b': return [WH(.02),*[q for i in(1,2,3,4) for q in(L(w(i)-.95,'whoosh-slow-medium',.7,1,'start') if i>1 else SL(w(1)),SL(w(i)+.1),CH(w(i)+.15,.3))],*KICK(w(3,'бірден'),.6),*NET(w(3,'гол')),SL(w(4,'келесі'),.6)]
    if v=='N6c': return [*[q for i in(0,1,2,3) for q in(BOOM(max(.03,w(i)-.1),.8),L(max(0,w(i)+.9 if i==3 else w(i)+1.7),'whoosh-slow-medium',.6,1.2,'start'))],SL(w(0,'ол')),SL(w(1,'қазақстан')),*KICK(w(2,'гол')-.35),*NET(w(2,'гол')),DR(w(3,'челси'),.7),*ST(w(4)),SL(w(4,'болжап'))]
    if v=='N7a': 
        r=[w(1)+.1,w(2)+.2,w(2,'төртінші'),w(2,'чемпиондар'),w(3)+.1,w(3,'тегін')];return [L(.05,'money-coin-drop',.9),SL(w(0,'не')),*[POP(.7+i*.35,.6,.9+i*.15) for i in range(3)],SW(w(1)-.15),*[q for x in r for q in(*CL(x,7,.05,.45,1.3,.0),L(x+.36,'click-latch-firm',.6))],L(w(1)+.6,'money-coin-drop',.7),CH(w(3,'тегін')+.3),SL(w(3,'осындай'))]
    if v=='N7b': 
        g=[w(1,x) for x in('бір','екі','үш','төрт','бес','алты','жеті','сегіз','тоғыз')];return [SL(.05),SL(w(0,'сана')),*[q for i,x in enumerate(g) for q in(L(x-.05,'impact-heavy-hard',.7,.8+i*.06),*NET(x))],DR(g[8],.9),*ST(w(2)),SL(w(2,'дувикас')),SW(w(3)-.15),*ST(w(3,'төртінші'))]
    if v=='N7c': 
        h=[w(1),w(1,'үшінші'),w(1,'екінші')];return [*[q for x in(.05,h[0]-.5,h[1]-.5,h[2]-.5) for q in(*[L(x+i*.1,'move-bounce',.4,1.2+i*.1) for i in range(5)],L(x+.55,'click-latch-firm',.7))],*[POP(x+.5,.7,.9+i*.15) for i,x in enumerate(h)],*[POP(w(2)+.2+i*.12,.5,.7+i*.07) for i in range(13)],SL(w(2)+.4),DR(w(3)+.4,.8),CH(w(3)+.6),SW(w(4)-.2),POP(w(4,'кубок')),L(w(4,'жылан'),'impact-heavy-hard',.6,.8)]
FANS={'N1a':(0,2.8),'N1b':(3,8),'N1c':(0,2.5),'N5a':(0,3.3),'N7b':(0,3.5),'N6a':(0,2.4)}
CU={}
for v in N:
    V=T[v];CU[v]=cue(v,Q.wf(v),V['dur']);V['clips']=[];V['shots']=[dict(k='all',s=0,e=V['dur'],p=dict(v=v))]+([dict(k='stad',s=FANS[v][0],e=FANS[v][1],p=dict(cam='x'))] if v in FANS else [])
A.T3=T;A.SC=N;A.cues=lambda x,i:CU[x['p']['v']] if x['k']=='all' else []
def go(v): return A.go(v)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for q in ex.map(go,sys.argv[1:] or N): print(*q,flush=True)

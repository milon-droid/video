# звук живого отрывка v2 → sfx-svet1v2.json
import json,os; H=os.path.dirname(os.path.abspath(__file__))+'/..'; V=json.load(open(H+'/remotion/src/svet/v2/vo.json')); a=.25; b=a+V['h1']['dur']+.35; w=lambda i,n:(a if i=='h1' else b)+V[i]['words'][n]; D=b+V['h2']['dur']+1.1
C=[]; L=lambda t,i,g,**k:C.append(dict(t=round(max(0,t),3),type='lib',id=i,gain=g,**k)); P='projects/blackout/assets/'
for i,t in(('h1',a),('h2',b)): C.append(dict(t=round(t,3),type='file',path=f'{P}vo/svet1v2/{i}.wav',gain=1,voice=True))
C.append(dict(t=0,type='file',path=P+'music/m-km-Cipher.wav',gain=.22,**{'from':22},dur=round(D-1.6,2),fin=.05,fout=.05,voice=False))
p=w('h1',2); cut=dict(b=w('h1',4)-.08,c=w('h1',8)-.06,d=w('h1',10)-.08,e=b-.1,g=w('h2',9)-.1,h=w('h2',14)-.1); cu=w('h2',5); off=w('h2',17)
L(p-.1,'click-toggle-on-soft',.6); L(p,'mechanical-switch-heavy',.75); L(p+.03,'impact-deep-soft',.55); L(p+.12,'faller-2s-soft',.35)
for i in range(9): L(p+.1+i*.07,'mechanical-switch-light',.3-.02*i)
L(cut['b'],'impact-deep-soft',.5); L(cut['b']+.05,'shimmer-long-soft',.25); L(cut['d']+.25,'impact-deep-soft',.6); L(cut['d']+.3,'oc-AMBSea_BeachWavesStonesBirds_LOOP_01',.06,dur=1.5) if 0 else None
L(cut['e']+.15,'reverse-whoosh-long-soft',.35,dur=1.4); L(cu,'impact-light-hard',.45); L(cu,'digital-interference',.28,dur=.8)
for i in range(6): L(cu+.12+i*.11,'click-latch-firm',.42-.05*i)
L(cut['g'],'bass-rumble-medium',.4,dur=2.2); L(cut['g']+.1,'whoosh-medium-soft',.35); L(cut['h'],'digital-interference',.2,dur=max(.2,off-cut['h'])); L(off,'impact-heavy-firm',.6); L(off,'oc-GLASBrk_GlassBottleBreak_OS_01',.4); L(off+.02,'mechanical-switch-heavy',.8); L(off+.1,'faller-1s-soft',.3)
C.sort(key=lambda q:q['t']); json.dump(C,open(H+'/sfx-svet1v2.json','w'),ensure_ascii=False); print(round(D,3))

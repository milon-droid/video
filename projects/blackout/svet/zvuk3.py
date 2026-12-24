# звук выпуска 1 v3 → sfx-svet1v3.json. Время — из t3.ts (scripts/plany3.mjs all)
import json,os,subprocess; H=os.path.dirname(os.path.abspath(__file__))+'/..'; J=json.loads(subprocess.run(['node','scripts/plany3.mjs','all'],cwd=H+'/remotion',capture_output=True,text=True).stdout); A,W,E,D=J['AT'],J['W'],J['E'],J['DUR']; SH={s['id']:s['a'] for s in J['SH']}; SE={s['id']:s['b'] for s in J['SH']}; w=lambda i,n:W[i][n]
C=[]; L=lambda t,i,g,**k:C.append(dict(t=round(max(0,t),3),type='lib',id=i,gain=g,**k)); P='projects/blackout/assets/'
def F(t,p,g,fr=0,d=None,fi=.02,fo=.1,v=False): C.append(dict(t=round(max(0,t),3),type='file',path=P+p,gain=g,**({'from':fr} if fr else {}),**(dict(dur=round(d,2)) if d else {}),fin=fi,fout=fo,voice=v))
N=lambda t,k,g,d=None,fr=0,fi=.05,fo=.25:F(t,f'svet-sfx/{k}.wav',g,fr,d,fi,fo)
for i in A: F(A[i],f'vo/svet1v3/{i}.wav',1,v=True)
# музыка: тема тоннеля из серии 2 на весь ролик; на истории (1962–2012) под неё входит вторая, пульсирующая
GD,VR='music/m-km-Gathering_Darkness.wav','music/m-km-Volatile_Reaction.wav'; off=E['d4']+.55
F(0,GD,.36,50,off,.05,.12); a,b=SH['blast'],SH['kak']; F(a,VR,.13,0,b-a+.6,.4,.9); a,b=SH['strana'],SH['emi']; F(a,VR,.15,30,b-a+.4,.6,.8); a,b=SH['lager'],SH['dom']; F(a,VR,.12,115,b-a+.5,1.2,1.2); a,b=SH['mimo'],SH['krysha']; F(a,VR,.13,130,b-a+.2,.8,.5)
# подводка
p=w('p1',3); L(.0,'bsb-tv-zapping',.22,dur=round(p-.05,2)); L(p-.02,'mechanical-switch-heavy',.8); L(p,'impact-deep-soft',.5); L(p+.08,'faller-2s-soft',.32)
for k in('zapad','astana','karta'): L(SH[k]+.02,'mechanical-switch-heavy',.65); L(SH[k]+.05,'impact-heavy-soft',.45)
N(SH['zapad'],'veter',.10,SE['astana']-SH['zapad']); L(SH['mama']+.15,'click-soft' if 0 else 'notification-error-soft',.42); L(SH['mama']+.75,'notification-error-soft',.34); L(SH['temno']+.05,'keyboard-typing-steady-medium',.38)
# версия, орбита
L(SH['vers']+.05,'click-latch-firm',.45); p=w('p3',7); L(p-.12,'click-toggle-on-soft',.6); L(p,'mechanical-switch-heavy',.85); L(p+.03,'impact-deep-soft',.6)
for i in range(7): L(p+.12+i*.08,'mechanical-switch-light',.3-.03*i)
L(SH['udar']+.03,'boom-drop-soft',.42); N(SH['step'],'veter',.16,SE['step']-SH['step']+w('b2',3)-A['b2'])
# 1962
p=w('b2',3); L(p-.5,'reverse-whoosh-long-soft',.24,dur=.5); L(p,'cinematic-metal-big',.34); L(p+.02,'boom-drop-medium',.42); N(p,'razryad',.3); L(SH['doma']+.3,'notification-success-sparkle',.3); N(SH['doma'],'veter',.12,2)
p=w('b2',15); L(SH['liniya']+.05,'digital-hacker',.16,dur=max(.3,round(p-SH['liniya'],2))); N(p,'razryad',.5); L(p+.02,'impact-light-hard',.4); L(p+.4,'notification-error-clear',.3)
# зарядка
L(SH['kak']+.1,'click-latch-firm',.35); p=w('b3',5); L(p+.08,'impact-light-soft',.5); L(w('b3',6),'foley-fabric-slide',.45); L(w('b3',9),'notification-alert-clear',.4)
p=w('b4',5); L(p,'bass-rumble-medium',.4,dur=2.2); [L(p+.2+i*.16,'mechanical-switch-light',.24+.03*i) for i in range(9)]; N(p+1.1,'razryad',.28); N(SH['provod'],'razryad',.36); N(SH['provod']+.6,'razryad',.26)
p=w('b4',17)-.05
for i in range(4): N(p+i*.27,'razryad',.4-.05*i); L(p+i*.27+.02,'impact-light-hard',.42); L(p+i*.27+.1,'faller-1s-soft',.16)
L(SH['emi']+.05,'click-latch-firm',.4)
for i in range(3): L(w('b5',2)-.1+i*.13,'keyboard-letter-firm',.5)
L(w('b5',3)+.12,'swipe-slow-firm',.4); N(E['b5']-.15,'razryad',.3)
# Солнце, 1859
L(SH['okno2']+.1,'oc-AMBForst_ForestBirds_OS_01',.2,dur=round(SE['okno2']-SH['okno2'],2)); L(SH['okno2']+.72,'notification-alert-clear',.34)
N(SH['lager'],'koster',.26,SE['lager']-SH['lager']); L(SH['burya']+.02,'bass-rumble-medium',.42,dur=2); N(SH['nebo'],'koster',.3,SE['yaich']-SH['nebo'],2); L(SH['nebo']+.1,'shimmer-long-soft',.2); N(SH['yaich'],'yaichnica',.34,min(3.8,SE['yaich']-SH['yaich'])); L(w('c2',16)-.1,'time-clock',.4,dur=1.2)
# 1967
for t in(.05,.95): N(SH['radar']+t,'radar',.36)
L(w('c3',3),'digital-interference',.32); L(w('c3',3)+.7,'digital-corrupt',.28); L(SH['rus']+.1,'time-alarm',.24,dur=1.5); N(SH['aero'],'samolet',.36,min(4.9,SE['aero']-SH['aero']))
# 1989
L(SH['lift'],'bsb-metal-gate-creak',.22,dur=1.3); L(SH['lift']+1.36,'cinematic-metal-big',.42); L(SH['lift']+1.4,'mechanical-switch-heavy',.7); q=SH['six']; [L(q+.15+i*.1,'keyboard-letter-soft',.4) for i in range(11)]; L(w('c4',8)+.1,'impact-heavy-soft',.45); L(SH['lift2']+.05,'bsb-metal-gate-creak',.16,dur=1.2)
# у нас
L(SH['dom'],'time-clock',.26,dur=min(3,round(SE['dom']-SH['dom'],2)))
for n,ic in((5,7),(9,11),(15,17)): L(w('d1',n)-.12,'mechanical-slider-light',.45); L(w('d1',ic),'notification-error-soft',.36)
L(w('d1',13),'props-drip',.4); L(w('d1',20),'notification-error-soft',.36); L(SH['sosed']+.2,'foley-fabric-slide',.35); L(w('d2',1),'impact-light-soft',.4); L(w('d2',3),'impact-light-soft',.4); L(w('d2',5)-.1,'pop-small-bubble',.4); L(w('d2',5)+.12,'pop-small-bubble',.4)
# 2012, финал
L(SH['mimo']+.05,'whoosh-slow-hard',.24); L(w('d3',8)-.1,'faller-1s-soft',.24); L(w('d3',11)-.1,'mechanical-slider-heavy',.45); p=w('d3',14); L(p,'boom-drop-medium',.42); L(p+.02,'cinematic-metal-big',.28)
N(SH['krysha'],'veter',.13,min(7.5,off-SH['krysha'])); L(w('d4',9)-.05,'click-latch-firm',.55); L(w('d4',10),'click-latch-firm',.55); e=E['d4']; L(e+.55,'mechanical-switch-light',.6); L(e+.62,'mechanical-switch-light',.5); L(e+.72,'mechanical-switch-heavy',.85); L(e+.8,'faller-1s-soft',.3)
C.sort(key=lambda q:q['t']); json.dump(C,open(H+'/sfx-svet1v3.json','w'),ensure_ascii=False); print(round(D,3))

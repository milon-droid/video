# звук роликов Алихана: python3 svet/zvuk5.py AB|AE|AT → sfx-<ролик>.json. Время — scripts/plany9.mjs
import json,os,subprocess,sys; H=os.path.dirname(os.path.abspath(__file__))+'/..'; K=sys.argv[1]; J=json.loads(subprocess.run(['node','scripts/plany9.mjs',K,'all'],cwd=H+'/remotion',capture_output=True,text=True).stdout); A,W,E,D=J['AT'],J['W'],J['E'],J['DUR']; SH={s['id']:s['a'] for s in J['SH']}; SE={s['id']:s['b'] for s in J['SH']}; w=lambda i,n:W[i][n]; dl=lambda s:SE[s]-SH[s]
C=[]; P='projects/blackout/assets/'
def L(t,i,g,**k): C.append(dict(t=round(max(0,t),3),type='lib',id=i,gain=round(g*{'AB':1.25,'AE':1.6,'AT':1.3,'A2':1.45,'AS':1.4}[K],3),**{a:(round(b,2) if a=='dur' else b) for a,b in k.items()}))
def F(t,p,g,fr=0,d=None,fi=.02,fo=.1,v=False): C.append(dict(t=round(max(0,t),3),type='file',path=P+p,gain=g if v else round(g*1.2,3),**({'from':fr} if fr else {}),**(dict(dur=round(d,2)) if d else {}),fin=fi,fout=fo,voice=v))
N=lambda t,k,g,d=None,fr=0,fi=.05,fo=.2:F(t,f'svet-sfx/{k}.wav',g,fr,d,fi,fo)
for i in A: F(A[i],f"vo/svet{10 if i[0] in 'vl' else 6 if i[0] in 'th' else 7 if i[0] in 'gn' else 8 if i[0]=='e' and K=='A2' else 9 if i[0]=='s' and K=='AS' else 5}/{i}.wav",1,v=True)
# живая музыка CC0 (HoliznaCC0) на весь ролик; g — громкость, места без голоса чуть громче
def MZ(f,g,fr=0,l=150):
    t=0
    while t<D: d=min(l-fr,D-t); F(t,f'music/hz/{f}.mp3',g,fr,d+(.8 if t+d<D else 0),.05 if t==0 else .8,1.6 if t+d>=D else .8); t+=d
S='oc-FEETHmn_ShoeWoodWalk_OS_0'
# v3: один звук не повторяется рядом — карусель похожих; музыка вступает на интро рубрики
import itertools
def KR(*n): c=itertools.cycle(n); return lambda t,g=.4,**k: L(t,next(c),g,**k)
vys=KR('whoosh-medium-soft','swipe-slow-soft','whoosh-slow-soft','swipe-medium-soft','whoosh-fast-soft'); list_=KR('foley-paper-slide','props-page-turn','foley-paper-touch','oc-PAPRHndl_PaperCrumple_OS_01'); vyk=KR('mechanical-switch-heavy','click-rocker-medium','click-toggle-off-medium','mechanical-switch-light','click-latch-soft'); ud=KR('impact-medium-soft','boom-hit-soft','impact-light-soft','impact-deep-soft')
def KM(f,g,fr=0,a=0): F(a,f'music/km/{f}.mp3',g,fr,D-a,.02 if a else .3,1.6)
def INT(on): L(SH['intr']+.05,'oc-CLOTHFlp_FlagFlapping_LOOP_01' if 0 else 'whoosh-slow-soft',.3); L(on-.02,'click-toggle-firm',.6); L(on,'cinematic-drum-big',.42); L(on+.08,'shimmer-long-soft',.26)
def LH(k): t=SH[k]; q=int(k[2])-1; L(t,('swipe-medium-soft','swipe-slow-firm','swipe-fast-firm')[q],.3); L(t+.1,('click-rocker-firm','click-latch-firm','mechanical-switch-light')[q],.5); L(t+.18,('notification-success-pluck','notification-success-chime','notification-success-soft')[q],.34); L(t+.24,('impact-medium-hard','impact-light-hard','boom-hit-soft')[q],.42); L(SE[k]+.02,('pop-large-in','pop-small-out','pop-medium-bubble')[q],.28)
if K in('AE','A2'): [LH(f'lh{i}') for i in(1,2,3)]
if K=='A2': L(w('l24',0),'pop-small-in',.34); L(w('l24',2),'pop-large-bubble',.34); L(w('l24',4)+.02,'writing-marker-draw',.42,dur=.3); L(w('l24',5)+.02,'writing-marker-write',.42,dur=.3); L(w('l24',5)+.4,'impact-medium-soft',.4)
if K=='AT':
    on=A['n00']+.28; F(0,'music/km/deadly-roulette.mp3',.16,40,on-.05,.05,.12); KM('deadly-roulette',.32,0,on); INT(on)
    L(0,'bass-rumble-medium',.24); L(.14,'boom-hit-soft',.45); [vyk(.75+i*.4,.34-.03*i) for i in range(5)]; L(w('n01',6)+.1,'faller-2s-soft',.3)
    L(SH['tt'],'swipe-medium-soft',.36); [L(SH['tt']+i*dl('tt')/3-.1,'swipe-fast-soft' if i==1 else 'swipe-slow-soft',.32) for i in (1,2)]
    L(SH['kal']+.08,'oc-PAPRRip_PaperTear_OS_01',.5); L(SH['kal']+.55,'writing-marker-draw',.35,dur=.4); L(SH['nich'],'time-clock',.45,dur=dl('nich')); L(w('t04',3)+.15,'impact-light-soft',.3)
    L(SH['tv']+.02,'digital-static',.26); N(w('n03',5)-.1,'trevoga',.1,.7,0,.03,.1); L(w('n03',7),'time-clock-fast',.35,dur=.8)
    list_(SH['madr'],.42); list_(SH['madr']+.45,.36); [vyk(SH['gor']+.16*i,.5-.06*i) for i in range(1,6)]; L(SH['gor']+.2,'faller-2s-soft',.28); L(SH['vin'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.18,dur=dl('vin')); L(SH['vin']+.55,'mechanical-shutter-heavy',.45); L(SH['vin']+1.15,'mechanical-shutter-light',.45); ud(w('n04',13),.4)
    L(SH['alm'],'oc-AMBUrbn_CityAmerican_LOOP_01',.24,dur=dl('alm')); L(SH['alm']+.95,'click-toggle-off-firm',.5); L(SH['metr'],'oc-TRNSbwy_SubwayPassbyEnter_OS_01',.36,dur=.7); L(SH['metr']+.35,'faller-1s-soft',.26); L(SH['svtf']+.36,'click-rocker-firm',.5); N(SH['svtf']+.4,'gudki',.06,.9); [ud(w('n07',11)-.55+i*.22,.42) for i in range(4)]
    N(SH['svyaz'],'veter',.12,dl('svyaz')); q=w('t08',3)+.1; L(q,'oc-CLOTHFlp_FlagFlapping_LOOP_01',.2,dur=.7); L(q+.1,'impact-medium-soft',.42); L(q+.3,'foley-fabric-slide',.36)
    L(w('n09',3),'bass-rumble-medium',.3); L(SH['kek']+.4,'faller-1s-strong',.24); list_(SH['obez'],.42); L(w('n09',5)+.06,'impact-light-firm',.45)
    a=w('n09',6); h=w('n09',10)+.25; L(a+.1,'faller-1s-soft',.45); N(h,'razryad',.55); L(h,'impact-heavy-soft',.5); L(SH['vyzh']+.1,'oc-AMBForst_ForestBirds_OS_02',.2,dur=dl('vyzh')); L(SH['vyzh']+.38,'notification-success-pluck',.34)
    list_(SH['ts73'],.4); L(SH['ts73']+.25,'boom-hit-soft',.42); N(SH['mol'],'veter',.1,dl('mol')); L(SH['mol']+.26,'cinematic-thunder-big',.55); L(SH['vitr']+.29,'foley-glass-slide',.55); [L(SH['vitr']+.34+i*.13,'foley-glass-touch',.45-.12*i) for i in range(3)]
    L(SH['vitr']+.9,'oc-OBJBag_CanvasCaseDrop_OS_01',.3); L(SH['salon'],'oc-VEHCar_CarEngineHigh_LOOP_01',.3,dur=dl('salon')); L(SH['salon']+.2,'bsb-tires-screech',.15,dur=.6)
    N(SH['okl'],'veter',.12,dl('okl')); L(SH['okl']+.05,'cinematic-drum-big',.3)
    for i in range(4): q=SH['kab']+.3+i*(dl('kab')-.75)/4; N(q,'razryad',.3,.32,i*.3); (ud(q,.3) if i%2 else None)
    list_(SH['gen'],.4); L(SH['gen']+.2,'oc-VEHCar_CarEngineSlow_LOOP_01',.2,dur=dl('gen')-.2); L(SH['ned']+.05,'props-page-turn',.45); L(SH['ned']+.4,'foley-paper-touch',.35)
    list_(SH['am'],.4); L(SH['am']+.5,'boom-hit-soft',.4); L(SH['zav'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.24,dur=dl('zav')); L(w('t12',4)+.02,'digital-denied',.32); L(w('t12',7),'foley-glass-touch',.26)
    [vyk(SH['mil']+.2+i*.25,.45-.08*i) for i in range(3)]; L(SH['mil']+.5,'faller-2s-soft',.25); L(SH['mlech'],'oc-AMBForst_Night_LOOP_01',.26,dur=dl('mlech')); L(SH['mlech']+.1,'shimmer-long-soft',.3)
    L(SH['ind'],'oc-TRNSbwy_SubwayPassbyEnter_OS_01',.2,dur=1.6); L(w('t13',6)+.1,'cinematic-drum-big',.32); list_(SH['poe'],.4); L(SH['sht']+.05,'bass-rumble-medium',.35); L(SH['dost'],'mechanical-slider-heavy',.36); L(SH['dost']+.45,'notification-success-soft',.32)
    [(L(w('n14',i)-.08,'click-toggle-firm' if i%2 else 'click-rocker-firm',.45),ud(w('n14',i)-.04,.36)) for i in range(4)]; L(w('n14',8)+.05,'impact-heavy-soft',.6); L(SH['fin'],'oc-AMBUrbn_CityAmerican_LOOP_01',.2,dur=SE['lis']-SH['fin']); L(w('t15',9),'swipe-slow-firm',.45)
    for i,n in enumerate(('click-toggle-firm','click-rocker-firm','mechanical-switch-heavy','click-toggle-medium')): L(w('n16',1)+i*.32,n,.5); 
    L(w('n16',1)+1.0,'riser-1s-soft',.2); L(w('n16',5)-.05,'pop-medium-bubble',.4); L(w('n16',5)+.15,'keyboard-typing-steady-medium',.26,dur=.8)
elif K=='AB':
    GD='music/m-km-Gathering_Darkness.wav'; F(0,GD,.17,50,SH['pole']-.05,.05,.5); F(SH['zavis'],GD,.13,75,SE['molch']-SH['zavis'],.4,.6); F(SH['kask'],GD,.17,95,SE['ton']-SH['kask'],.3,1.2); F(SH['kry'],GD,.15,150,SE['mlech']-SH['kry']+.4,1,1)
    L(0,'oc-AMBUrbn_CityAmerican_LOOP_01',.3,dur=1.1)
    for i in range(4): L(.42+i*.24,'mechanical-switch-heavy',.6-.08*i)
    L(.95,'impact-deep-soft',.4); L(SH['disp'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.22,dur=SE['ok']-SH['disp']); L(SH['disp']+.3,'keyboard-typing-steady-medium',.22,dur=1.2); L(SH['ok']+.12,'notification-success-sparkle',.4)
    L(SH['pole'],'oc-AMBFarm_FarmGeneric_LOOP_01',.32,dur=dl('pole')); N(SH['pole'],'veter',.08,dl('pole')); L(SH['pole']+2.4,'mechanical-slider-light',.35)
    for i in range(6): L(SH['zhara']+.05+i*.17,'mechanical-switch-light',.32)
    L(SH['zhara']+.1,'oc-MACHFan_FanStart_OS_01',.34,dur=min(2.4,dl('zhara'))); L(SH['zhara']+.5,'oc-MACHFan_Fan_LOOP_01',.26,dur=max(.4,dl('zhara')-.5))
    L(SH['zal'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.26,dur=SE['signal']-SH['zal']); L(SH['zal']+.8,'keyboard-typing-steady-medium',.2,dur=1.2); L(SH['signal']+.5,'mechanical-switch-heavy',.5); N(SH['signal']+.88,'trevoga',.42,max(.4,SE['signal']-SH['signal']-.9),0,.02,.06)
    L(SH['chasy'],'time-clock',.55,dur=dl('chasy')); z=w('a05',6)-.05; N(SH['zavis'],'trevoga',.2,max(.2,z-SH['zavis']),0,.02,.12); L(z+.02,'digital-denied',.4); L(z+.1,'notification-error-soft',.3); L(w('a05',7),'click-latch-firm',.4); L(SH['molch'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.2,dur=dl('molch')); L(SH['molch']+.5,'impact-light-soft',.35); L(SH['molch']+1.0,'impact-light-soft',.3)
    L(SH['prov'],'oc-AMBForst_ForestBirds_OS_01',.2,dur=min(3,dl('prov'))); N(SH['prov']+.2,'razryad',.1,1.2)
    def hit(t,g=1): N(t,'razryad',.62*g); L(t,'impact-heavy-hard',.5*g); L(t+.02,'bsb-wind-strong-tree',.14*g,dur=1); L(t+.25,'oc-METLImpt_MetalHitSurface_OS_02',.2*g)
    N(SH['kron'],'veter',.12,dl('kron')); hit(w('a06',9)+.15-.05); hit(w('a08',3)+.0,.85); hit(w('a08',6)+.0,.85); L(SH['vt'],'bsb-wind-foley',.18,dur=1.2); [L(q+.05+i*.075,'foley-fabric-touch',.34-.03*i) for q in(w('a06',9)+.1,w('a08',3)) for i in range(7)]
    L(SH['set1'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.2,dur=dl('set1')); L(SH['set1']+.1,'notification-error-soft',.3); L(w('a07',5),'mechanical-slider-heavy',.32)
    p=w('a07',14); L(SH['pak']+.1,'oc-PAPRHndl_PaperCrumple_OS_01',.35); L(p,'oc-PAPRRip_PaperTear_OS_01',.7); [L(p+.36+i*.09,'impact-light-soft',.42-.04*i) for i in range(6)]; L(p+.45,'oc-OBJBag_CanvasCaseDrop_OS_01',.4); L(w('a07',16),'pop-small-bubble',.4)
    L(SH['zvon']-.02,'phone-ring-classic',.42,dur=.85); L(w('a09',2)-.1,'oc-PLASImpt_PlasticObjDrop_OS_01',.3); L(SH['otv'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.2,dur=dl('otv')); L(w('a09',13),'notification-success-sparkle',.25)
    k=w('a10',3)-.15; [L(k+i*.11,'mechanical-switch-heavy',.6) for i in range(8)]; N(k+.1,'trevoga',.2,max(.4,SE['kask']-k-.1)); 
    for i in(5,6,7): L(w('a10',i)+.08,'mechanical-switch-heavy',.75); L(w('a10',i)+.08,'faller-1s-soft',.18)
    [L(SH['ny']+.25+i*.2,'mechanical-switch-heavy',.7-.1*i) for i in range(3)]; L(SH['ny'],'oc-AMBUrbn_CityAmerican_LOOP_01',.25,dur=dl('ny')); L(SH['min10'],'time-stopwatch',.4,dur=1.2); L(SH['min10']+1.15,'impact-light-hard',.4)
    L(SH['met'],'oc-TRNSbwy_SubwayPassbyEnter_OS_01',.4,dur=1.05); L(SH['met']+.75,'bsb-tires-screech',.16,dur=.5); L(SH['met']+.95,'mechanical-switch-heavy',.8); L(SH['met']+.97,'faller-2s-soft',.25); [L(SH['ton']+.1+i*.42,S+f'{i%5+1}',.3) for i in range(int(dl('ton')/.42))]; L(SH['ton']+.05,'click-toggle-on-soft',.5); L(SH['ton']+.5,'props-drip',.3)
    L(SH['most'],'oc-AMBUrbn_CityAmerican_LOOP_01',.22,dur=dl('most')); N(SH['most']+.5,'gudki',.07,2); [L(SH['most']+i*.17,S+f'{i%5+1}',.2+.08*(i%3)) for i in range(int(dl('most')/.17))]
    L(SH['kry'],'oc-AMBForst_Night_LOOP_01',.24,dur=SE['mlech']-SH['kry']); L(SH['mlech']+.05,'shimmer-long-soft',.3)
    p=w('a13',1); [L(p-.1+i*.2,'mechanical-switch-heavy',.55) for i in range(4)]; L(SH['svet']+.3,'oc-AMBUrbn_CityAmerican_LOOP_01',.2,dur=dl('svet')-.3); L(w('a13',3)+.25,'notification-success-sparkle',.35)
    N(SH['oret'],'trevoga',.36,dl('oret'),0,.02,.03); L(SH['molchit'],'click-toggle-on-soft',.5)
    L(SH['utro'],'oc-AMBForst_ForestBirds_OS_02',.24,dur=min(3,D-SH['utro'])); L(SH['utro']+.7,'foley-fabric-slide',.4); L(w('a14',5)+.1,'notification-error-soft',.4); L(E['a14']+.25,'impact-medium-soft',.5); L(E['a14']+.3,'foley-fabric-slide',.5)
elif K=='A2':
    sch=KR('impact-heavy-soft','impact-medium-firm','impact-medium-hard'); VO='oc-AMBSea_BeachWavesStonesBirds_LOOP_01'; UT='oc-BIRDFowl_Duck_OS_01'
    def hl(t,g=1): L(t-.05,'whoosh-fast-soft',.25*g); sch(t,.62*g); L(t+.01,'foley-wood-touch',.5*g)
    on=A['n00']+.28; F(0,'music/km/funky-chunk.mp3',.1,20,on-.05,.05,.1); KM('funky-chunk',.215,0,on); INT(on)
    for s0 in ('ld1','ves','kin','x200','med','min8','fin'): L(SH[s0],VO,.26 if s0=='ld1' else .16,dur=(SE['ld4'] if s0=='ld1' else SE[s0])-SH[s0])
    L(.5,UT,.3); L(w('e01',2),'faller-1s-soft',.24); L(SH['ld2'],'whoosh-fast-soft',.3); L(w('e01',5)-.05,'impact-medium-soft',.5); L(SH['ld3']+.1,'mechanical-slider-heavy',.32); L(w('e01',9)-.1,'boom-hit-soft',.4); L(SH['ld4'],'whoosh-medium-medium',.3); L(SH['ld4']+.12,'sting-bold-short',.24)
    L(SH['obz']+.05,'foley-paper-slide',.45); L(w('e02',4),'writing-marker-draw',.4,dur=.6); L(w('e02',6),'impact-medium-soft',.45)
    [L(SH['tri']+.05+i*.15,n,.42) for i,n in enumerate(('props-page-turn','foley-paper-touch','foley-paper-slide'))]
    for c,n in(('z1','impact-deep-soft'),('z2','cinematic-drum-big'),('z3','boom-hit-soft')): L(SH[c],'whoosh-slow-soft',.3); L(SH[c]+.34,'click-toggle-firm',.42); L(SH[c]+.35,n,.42)
    L(w('e11',3)-.05,'foley-wood-slide',.4); L(w('e11',5)-.1,'impact-deep-soft',.36); L(w('e11',6),'impact-light-firm',.5)
    q=w('e11',9)+.1; L(q-.5,'swipe-slow-firm',.3); L(q,'whoosh-fast-hard',.42); L(q+.75,'props-splash',.55); L(w('e11',12),'pop-medium-soft-in' if 0 else 'pop-small-bubble',.34)
    for v,q in(('vop1','e11'),('vop2','e21'),('vop3','e31')): L(SH[v],'foley-paper-slide' if v!='vop2' else 'props-page-turn',.36); L(E[q]+.08,'time-clock',.42,dur=2.5); L(E[q]+1.5,'riser-1s-soft',.16)
    hl(w('e12',2)+.08); hl(w('e22',8)+.08); hl(w('e32',4)+.08)
    L(SH['tyaj']+.3,'swipe-fast-firm',.4); L(SH['tyaj']+1.05,'bsb-drops-water',.35,dur=.9); L(w('e12',6),'foley-wood-slide',.4)
    [L(SH['x200']+.05+i*.13,('impact-light-soft','impact-light-firm','impact-light-hard','foley-glass-touch')[i%4],.3) for i in range(9)]; L(w('e13',3)-.08,'cinematic-drum-big',.42)
    L(SH['med']+.4,UT,.34); L(w('e13',8),'pop-large-in',.3); L(w('e13',11)-.05,'boom-hit-soft',.42); L(SH['med']+2.2,'props-drip',.3,dur=1)
    L(w('e13',15)-.05,'mechanical-slider-heavy',.3); L(w('e13',17)-.1,'click-rocker-medium',.4); L(w('e13',18)-.08,'impact-medium-firm',.42); L(w('e13',18)+.05,'notification-success-pluck',.36); L(SH['min8']+.05,'time-clock-fast',.36,dur=1.1); L(SE['min8']-.35,UT,.4)
    L(w('e21',2),'foley-paper-touch',.4); L(SH['mam']+.05,'props-drip',.34,dur=.7); L(SH['pap']+.05,'bsb-drops-water',.36,dur=.7); L(w('e21',7),'pop-large-in',.32)
    [L(w('e23',1)+i*.14,n,.32) for i,n in enumerate(('pop-small-in','pop-medium-in'))]; L(w('e23',5)-.05,'swipe-medium-soft',.36); L(w('e23',5)+.3,'money-coin-drop',.34); L(w('e23',9)-.1,'swipe-fast-soft',.36); L(w('e23',9)+.22,'money-card-tap',.36); L(w('e23',11)-.1,'swipe-slow-soft',.34); L(w('e23',11)+.22,'money-coin-drop',.3)
    for i in(12,17): L(w('e23',i)-.08,'pop-small-in',.3); L(w('e23',i+2)-.08,'pop-large-bubble',.3); L(w('e23',i+3),'notification-success-soft' if i==12 else 'notification-success-chime',.28)
    L(SH['sem']+.05,'whoosh-medium-soft',.3); L(w('e23',22),'sting-bold-short',.2); L(w('e23',25)-.03,'impact-medium-soft',.42); L(w('e23',25)+.1,'notification-success-pluck',.34)
    L(SH['ogr'],'oc-AMBForst_ForestBirds_OS_02',.26,dur=min(3,SE['per3']-SH['ogr'])); [L(w('e31',1)+i*.26-.05,n,.42) for i,n in enumerate(('foley-wood-touch','impact-medium-firm'))]; [L(w('e31',5)+i*.3,n,.34) for i,n in enumerate(('pop-small-in','pop-medium-in','pop-large-in'))]
    L(w('e33',2),'swipe-medium-soft',.34); L(w('e33',5),'swipe-slow-soft',.34); [L(SH['stor']+.08+i*.13,n,.4) for i,n in enumerate(('foley-wood-slide','impact-light-firm','foley-wood-touch','impact-light-soft'))]; L(w('e33',11),'click-toggle-firm',.42)
    [L(w('e33',i),n,.34) for i,n in((13,'pop-small-in'),(16,'pop-medium-in'),(17,'boom-hit-soft'),(19,'whoosh-fast-soft'))]; L(w('e33',22)-.08,'cinematic-drum-big',.4); L(w('e33',22)+.05,'notification-success-fanfare',.26)
    [L(w('e40',1)+i*.2-.08,n,.3) for i,n in enumerate(('pop-small-in','pop-medium-in','pop-large-in'))]; L(w('e40',4)-.05,'pop-medium-bubble',.38); L(w('e40',4)+.15,'keyboard-typing-steady-medium',.28,dur=1.2)
    L(SH['plv'],'oc-AMBForst_Night_LOOP_01',.24,dur=D-SH['plv']); L(SH['plv']+.1,VO,.2,dur=D-SH['plv']-.1); L(E['e41']+.35,UT,.5)
elif K=='AS':
    on=A['n00']+.28; M='music/km/loopster.mp3'; k0=SH['alm']-.1; k1=SH['pre']+.1
    F(0,M,.105,3,on-.05,.05,.1); F(on,M,.215,14,k0-on,.02,.9); INT(on); F(k0,'svet-sfx/veter.wav',.17,0,SH['pre']-k0,.6,.8); F(k1,M,.2,52,D-k1,.5,1.6)
    L(w('s01',1)-.05,'digital-static',.4); L(w('s01',1)+.1,'notification-error-soft',.4); L(SH['st2'],'whoosh-slow-soft',.3); [L(SH['st2']+.25+i*.24,n,.34) for i,n in enumerate(('click-rocker-medium','click-toggle-firm','click-clip-firm','click-rocker-medium'))]; L(SH['st3']+.05,'sting-bold-short',.26)
    L(SH['tt1']+.05,'impact-deep-soft',.42); L(SH['tt2'],'swipe-slow-firm',.32); L(w('s02',4),'swipe-medium-soft',.36); L(w('s02',8),'swipe-medium-firm',.36); L(w('s02',11),'oc-CLOTHFlp_FlagFlapping_LOOP_01' if 0 else 'swipe-fast-firm',.3); L(w('s02',11)+.22,'swipe-fast-soft',.3); L(w('s02',11)+.44,'swipe-slow-soft',.3); L(w('s02',12)+.1,'pop-large-in',.34)
    L(SH['uz1']+.05,'foley-glass-touch',.42); L(w('s03',3),'time-clock',.36,dur=1.2); L(SH['uz2'],'whoosh-fast-soft',.34); L(w('s03',7),'cinematic-drum-big',.32); L(SH['pov']+.1,'boom-hit-soft',.36); L(w('s04',5),'riser-1s-soft',.18)
    for c,n in(('z1','impact-medium-firm'),('z2','impact-heavy-soft'),('z3','cinematic-drum-big')): L(SH[c],'whoosh-medium-medium',.28); L(SH[c]+.34,'click-toggle-firm',.42); L(SH[c]+.35,n,.42)
    L(SH['kr1'],'oc-AMBForst_Night_LOOP_01',.16,dur=SE['kr4']-SH['kr1']); L(w('v11',3)-.05,'faller-1s-soft',.32); L(w('v11',5)-.1,'impact-deep-soft',.42); L(w('v11',5)+.1,'digital-corrupt',.26); L(SH['kr2'],'mechanical-slider-light',.36); L(w('v11',9),'digital-static',.2,dur=.4)
    L(SH['kr3']+.05,'mechanical-slider-heavy',.42); L(w('v11',12)-.05,'impact-medium-hard',.42); L(SH['kr4']+.1,'oc-MACHFan_FanStart_OS_01',.24,dur=1.6); L(w('v11',17)-.05,'props-drip',.4); L(w('v11',17)+.2,'notification-error-soft',.26)
    L(SH['bab1'],'oc-AMBForst_ForestBirds_OS_02',.28,dur=SE['bab2']-SH['bab1']); L(SH['bab1']+.6,'foley-wood-slide',.34); L(w('v21',2),'pop-medium-in',.32); L(SH['bab2']+.1,'foley-wood-touch',.42)
    q=w('v21',10)-.08; L(SH['kab'],'faller-1s-soft',.28); L(q,'impact-medium-hard',.5); F(q+.02,'svet-sfx/razryad.wav',.26,0,.8); [L(w('v21',13)+i*.2,n,.32) for i,n in enumerate(('pop-small-out','pop-medium-out','pop-large-out','digital-static'))]
    if 'okn' in SH: L(SH['okn']+.05,'oc-AMBSea_BeachWavesStonesBirds_LOOP_01',.2,dur=dl('okn')); L(SH['okn']+.3,'oc-METLImpt_MetalHitSurface_OS_02',.36); L(SH['okn']+.8,'boom-hit-soft',.36)
    L(SH['kan'],'keyboard-typing-steady-long',.3,dur=1.5); L(SH['osh']+.05,'digital-decrypt',.3); L(SH['osh']+.85,'notification-error-clear',.38); [L(SH['mln']+.05+i*.2,n,.3) for i,n in enumerate(('pop-small-in','pop-medium-bubble','pop-small-bubble','pop-medium-in'))]
    L(SH['kon1'],'oc-AMBUrbn_CityAmerican_LOOP_01',.22,dur=dl('kon1')); L(w('v31',11)-.05,'mechanical-switch-heavy',.5); L(w('v31',11)+.1,'impact-heavy-soft',.4); L(SH['usch'],'money-coins-pour',.3,dur=1.1); L(SH['usch']+1.1,'boom-hit-soft',.42)
    L(SH['alm']+.05,'whoosh-slow-soft',.26); L(SH['yan']+.05,'foley-paper-slide',.36); [L(SH['pya']+.1+i*.22,n,.32) for i,n in enumerate(('foley-paper-touch','props-page-turn','appear-flip-slow','foley-paper-touch','foley-paper-slide','props-page-turn'))]
    L(SH['btc1']+.1,'money-coin-drop',.4); L(w('v42',2),'foley-glass-touch',.3); L(w('v42',7)-.1,'faller-1s-soft',.34); L(w('v42',9),'impact-medium-soft',.42); L(SH['btc3']+.05,'props-page-turn',.36); L(w('v42',12),'mechanical-slider-light',.36)
    L(SH['ter']+.1,'digital-corrupt',.24); L(w('v43',2),'mechanical-slider-heavy',.3); L(SH['rod']+.3,'phone-vibrate-table',.26); L(w('v43',10)-.05,'boom-hit-soft',.3)
    L(SH['pre']+.05,'props-page-turn',.42); F(SH['pre']+.3,'svet-sfx/kopyta.wav',.3,0,dl('pre')-.3); L(SH['uho']+.05,'oc-ANMLHors_HorseNeighAmbient_OS_01',.26,dur=1.3); L(w('v51',9)-.1,'transform-fill',.34,dur=.7); L(w('v51',9)+.4,'pop-large-bubble',.32)
    L(SH['kon']+.05,'foley-paper-slide',.4); L(SH['cha']+.05,'foley-glass-touch',.4); F(SH['fei'],'svet-sfx/kopyta.wav',.3,2,dl('fei')); [L(SH['fei']+.1+i*.32,n,.32) for i,n in enumerate(('pop-small-in','pop-medium-in','pop-large-in'))]
    L(SH['msk']+.03,'swipe-medium-firm',.32); L(w('v51',23),'writing-marker-draw',.34,dur=.6); L(E['v51']-.02,'impact-heavy-soft',.5)
    L(SH['uch1'],'oc-AMBForst_ForestBirds_OS_01',.2,dur=SE['uch3']-SH['uch1']); L(SH['uch2']+.05,'foley-glass-slide',.4); [L(SH['uch2']+.3+i*.2,n,.34) for i,n in enumerate(('impact-light-soft','foley-glass-touch','impact-light-firm'))]; L(SH['uch3'],'time-clock',.34,dur=w('v61',19)-SH['uch3']); L(w('v61',19)-.1,'riser-1s-soft',.2); L(w('v61',20),'notification-success-pluck',.38)
    [L(SH['sto']+.1+i*.3,n,.28) for i,n in enumerate(('pop-small-in','pop-medium-in','pop-small-bubble','pop-medium-bubble'))]; L(w('v71',6),'boom-hit-soft',.36); L(w('v71',13)-.1,'money-coin-drop',.36)
    L(SH['nom'],'props-page-turn',.34); L(SH['nom']+.32,'writing-marker-draw',.34,dur=.7)
    if 'mes' in SH: L(SH['mes'],'appear-flip-slow',.34); L(SH['mes']+.35,'impact-light-firm',.5)
    L(w('s60',1),'time-clock',.34,dur=1.5); L(w('s60',7)-.05,'pop-large-bubble',.34); L(w('s60',7)+.1,'keyboard-typing-steady-medium',.28,dur=1.1)
    L(SH['son']+.05,'foley-cloth-slide' if 0 else 'whoosh-slow-soft',.26); L(w('s61',2),'pop-medium-in',.3); L(E['s61']+.25,'notification-success-chime',.42); [L(E['s61']+.55+i*.24,'phone-vibrate-hand',.34) for i in range(3)]
else:
    sch=KR('impact-heavy-soft','impact-medium-firm','impact-medium-hard')
    def hl(t,g=1): L(t-.05,'whoosh-fast-soft',.25*g); sch(t,.62*g); L(t+.01,'foley-wood-touch',.5*g)
    on=A['n00']+.28; F(0,'music/km/funky-chunk.mp3',.1,60,on-.05,.05,.1); KM('funky-chunk',.215,0,on); INT(on)
    L(0,'bass-rumble-medium',.34); L(.1,'faller-1s-strong',.24); L(SH['svt']+.02,'click-toggle-firm',.5); L(SH['svt']+.2,'foley-paper-slide',.4); L(SH['ger'],'whoosh-medium-medium',.3); L(SH['ger']+.12,'sting-bold-short',.3)
    [L(w('g01',0)+.16+i*.22,n,.42) for i,n in enumerate(('foley-wood-touch','foley-wood-slide','impact-light-firm'))]; hl(w('g01',4)+.02,.9)
    for c,n in(('kart1','impact-deep-soft'),('kart2','cinematic-drum-big'),('kart3','boom-hit-soft')): L(SH[c],'whoosh-slow-soft',.3); L(SH[c]+.34,'click-toggle-firm',.42); L(SH[c]+.35,n,.42)
    L(SH['rul'],'oc-VEHCar_CarEngineSlow_LOOP_01',.26,dur=dl('rul')); L(SH['tuda'],'oc-VEHCar_CarEngineHigh_LOOP_01',.24,dur=dl('tuda')); L(SH['obr'],'oc-VEHCar_CarEngineSlow_LOOP_01',.2,dur=dl('obr')); N(SH['obr']+.05,'gudki',.17,min(1.6,dl('obr')))
    # бланк: карандаш шуршит, время — негромкий маятник, без звонка
    for v,q in(('vop1','g11'),('vop2','q21'),('vop3','q31')): L(SH[v],'foley-paper-slide' if v!='vop2' else 'props-page-turn',.36); L(E[q]+.08,'time-clock',.42,dur=2.5); L(E[q]+1.5,'riser-1s-soft',.16)
    hl(w('g12',2)+.08); hl(w('q22',3)+.08); hl(w('q32',1)+.05,.85); hl(w('q32',4)+.05,.85)
    N(SH['dol'],'gudki',.12,1.2,1); L(SH['dol']+.1,'time-clock-fast',.3,dur=dl('dol')-.2); L(w('g13',3)-.05,'whoosh-medium-soft',.28); L(w('g13',6)-.1,'writing-marker-write',.5,dur=.7)
    L(w('g13',8),'bsb-car-engine-accel',.2,dur=.6); L(w('g13',9),'pop-medium-in',.3); L(w('g13',10),'oc-VEHCar_CarEngineSlow_LOOP_01',.24,dur=.9); L(w('g13',11)+.1,'pop-large-in',.3); L(SH['rez']+.05,'boom-hit-soft',.42); [L(w('g13',16)+i*.1,n,.3) for i,n in enumerate(('pop-small-in','pop-medium-in','pop-large-in'))]; L(w('g13',18),'impact-medium-firm',.45); L(w('g13',18)+.12,'notification-success-pluck',.36)
    L(SH['kros'],'foley-fabric-slide',.36); L(w('q21',2)-.05,'money-card-tap',.4); L(w('q21',7)-.1,'riser-1s-soft',.24); L(w('q21',7)+.02,'impact-medium-soft',.42); L(w('q21',13)-.15,'faller-1s-soft',.3); L(w('q21',13)+.02,'boom-hit-soft',.42)
    L(w('q23',2),'money-notes',.5,dur=.8); L(w('q23',5),'money-register',.3); L(w('q23',10),'impact-light-soft',.4); L(w('q23',13)-.05,'money-notes',.45,dur=.6); L(w('q23',15)-.08,'props-page-turn',.42); L(w('q23',15)+.1,'notification-success-soft',.32)
    L(SH['um'],'whoosh-slow-soft',.32); L(SH['um2'],'shimmer-long-soft',.26); L(w('g21',7),'boom-hit-soft',.34); L(w('g21',8),'cinematic-drum-big',.28); L(w('g21',9)+.05,'swipe-fast-firm',.42); L(w('g21',15),'impact-medium-soft',.42); L(SH['prv']+.2,'money-coins-pour',.22,dur=.7)
    L(SH['ar1']+.05,'foley-paper-slide',.42); L(SH['ar1']+.3,'props-page-turn',.36); L(SH['ar1']+.62,'foley-paper-touch',.4); N(SH['atl'],'veter',.18,dl('atl')); L(SH['atl']+.62,'cinematic-drum-big',.45); L(SH['prot'],'oc-CLOTHFlp_FlagFlapping_LOOP_01',.2,dur=dl('prot')); L(SH['prot']+.1,'oc-WEAPSwrd_SwordScrape_OS_01',.36)
    N(SH['pyat'],'kopyta',.32,dl('pyat')); L(SH['pyat']+.35,'oc-WEAPSwrd_SwordClash_OS_01',.24); N(SH['karl'],'veter',.14,dl('karl')); L(SH['karl']+.5,'oc-ANMLHors_HorseNeighAmbient_OS_01',.24); L(SH['ar2'],'foley-paper-slide',.42); L(SH['ar2']+.25,'shimmer-long-soft',.2)
    N(w('q33',18)-.15,'kopyta',.34,max(.6,w('q33',20)-w('q33',18)+.2)); L(w('q33',20)+.1,'impact-heavy-hard',.5); L(w('q33',20)+.12,'oc-WEAPSwrd_SwordClash_OS_01',.3); N(SH['kon'],'kopyta',.16,dl('kon')); L(SH['kon']+.1,'celebration-applause-small',.14,dur=1)
    N(SH['rif'],'veter',.1,dl('rif')); [L(w('h31',i),n,.45) for i,n in((4,'impact-light-firm'),(5,'impact-medium-soft'),(6,'cinematic-drum-big'))]
    L(SH['pol'],'whoosh-slow-medium',.28); [L(w('g40',1)+i*.28,n,.3) for i,n in enumerate(('pop-small-in','pop-medium-in','pop-large-in','pop-medium-bubble'))]; L(w('g40',9),'writing-scribble',.55,dur=max(.5,w('g40',11)-w('g40',9)+.1)); L(w('g40',13)-.05,'pop-large-bubble',.36); L(w('g40',13)+.1,'keyboard-typing-steady-medium',.28,dur=.8)
C.sort(key=lambda q:q['t']); json.dump(C,open(H+f'/sfx-{K}.json','w'),ensure_ascii=False); print(round(D,3))

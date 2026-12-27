# звук роликов Алихана: python3 svet/zvuk5.py AB|AE|AT → sfx-<ролик>.json. Время — scripts/plany9.mjs
import json,os,subprocess,sys; H=os.path.dirname(os.path.abspath(__file__))+'/..'; K=sys.argv[1]; J=json.loads(subprocess.run(['node','scripts/plany9.mjs',K,'all'],cwd=H+'/remotion',capture_output=True,text=True).stdout); A,W,E,D=J['AT'],J['W'],J['E'],J['DUR']; SH={s['id']:s['a'] for s in J['SH']}; SE={s['id']:s['b'] for s in J['SH']}; w=lambda i,n:W[i][n]; dl=lambda s:SE[s]-SH[s]
C=[]; P='projects/blackout/assets/'
def L(t,i,g,**k): C.append(dict(t=round(max(0,t),3),type='lib',id=i,gain=round(g*{'AB':1.25,'AE':1.6,'AT':1.3}[K],3),**{a:(round(b,2) if a=='dur' else b) for a,b in k.items()}))
def F(t,p,g,fr=0,d=None,fi=.02,fo=.1,v=False): C.append(dict(t=round(max(0,t),3),type='file',path=P+p,gain=g if v else round(g*1.2,3),**({'from':fr} if fr else {}),**(dict(dur=round(d,2)) if d else {}),fin=fi,fout=fo,voice=v))
N=lambda t,k,g,d=None,fr=0,fi=.05,fo=.2:F(t,f'svet-sfx/{k}.wav',g,fr,d,fi,fo)
for i in A: F(A[i],f"vo/svet{6 if i[0] in 'th' else 5}/{i}.wav",1,v=True)
# живая музыка CC0 (HoliznaCC0) на весь ролик; g — громкость, места без голоса чуть громче
def MZ(f,g,fr=0,l=150):
    t=0
    while t<D: d=min(l-fr,D-t); F(t,f'music/hz/{f}.mp3',g,fr,d+(.8 if t+d<D else 0),.05 if t==0 else .8,1.6 if t+d>=D else .8); t+=d
S='oc-FEETHmn_ShoeWoodWalk_OS_0'
if K=='AT':
    MZ('never-sleeping',.46,0,182); F(E['t02'],'music/hz/never-sleeping.mp3',.3,E['t02'],A['t03']-E['t02'],.3,.4)
    ph=lambda t,g=1:(L(t+.02,'foley-paper-slide',.42*g),L(t+.2,'mechanical-shutter-heavy',.5*g))
    L(0,'bass-rumble-medium',.22); [L(.75+i*.27,'mechanical-switch-heavy',.5) for i in range(7)]; L(.14,'impact-medium-soft',.5)
    [L(SH['dev']+.05+i*.1,'foley-paper-touch',.42) for i in range(8)]; L(SH['dev']+.9,'impact-medium-soft',.45); L(SH['govor']+.1,'notification-message-in-soft',.3)
    for i in range(3): q=SH['tt']+i*dl('tt')/3; L(q-(.18 if i else -.02),'swipe-medium-soft',.42); L(q+.12,'pop-small-bubble',.22)
    L(SH['klad']+.05,'oc-OBJBag_CanvasCaseDrop_OS_01',.35); L(SH['klad']+.5,'foley-glass-touch',.4); L(SH['klad']+1,'foley-glass-touch',.32); L(SH['kal']+.08,'oc-PAPRRip_PaperTear_OS_01',.55); L(SH['kal']+.55,'writing-chalk-draw',.4,dur=.4)
    L(SH['nich'],'time-clock',.5,dur=dl('nich')); L(w('t04',3)+.15,'foley-metal-touch' if 0 else 'impact-light-soft',.3); L(SH['tv'],'mechanical-switch-heavy',.5); L(SH['tv']+.05,'digital-static',.3); N(w('t05',11)-.1,'trevoga',.13,.8,0,.03,.1); L(w('t05',13),'time-stopwatch',.45,dur=.9); L(w('t05',14)+.45,'notification-success-sparkle',.3)
    ph(SH['madr']); ph(SH['madr']+.45,.8); L(SH['kvar']+.36,'mechanical-switch-light',.6); L(SH['kvar'],'oc-AMBUrbn_CityAmerican_LOOP_01',.2,dur=dl('kvar')); [L(SH['gor']+.16*i,'mechanical-switch-heavy',.65-.06*i) for i in range(1,6)]; L(SH['gor']+.2,'faller-2s-soft',.28)
    L(SH['alm'],'oc-AMBUrbn_CityAmerican_LOOP_01',.26,dur=dl('alm')); L(SH['alm']+.95,'mechanical-switch-heavy',.8); L(SH['alm']+1,'faller-1s-soft',.2); N(SH['alm']+1.3,'gudki',.06,1.2)
    L(SH['metr'],'oc-TRNSbwy_SubwayPassbyEnter_OS_01',.4,dur=.75); L(SH['metr']+.35,'mechanical-switch-heavy',.8); L(SH['svtf']+.36,'mechanical-switch-heavy',.7); N(SH['svtf']+.5,'gudki',.07,1); [L(w('t07',16)-.55+i*.22,'impact-light-firm',.5) for i in range(4)]
    N(SH['svyaz'],'veter',.12,dl('svyaz')); q=w('t08',3)+.1; L(q,'oc-CLOTHFlp_FlagFlapping_LOOP_01',.2,dur=.7); L(q+.1,'impact-medium-soft',.5); [L(q+.2+i*.16,'foley-fabric-slide',.4) for i in range(3)]
    L(SH['ken'],'oc-AMBForst_ForestBirds_OS_01',.24,dur=dl('ken')); L(w('t09',4),'impact-medium-soft',.45); [L(SH['kek']+.35+i*.1,'click-rocker-firm',.5) for i in range(7)]; L(SH['kek']+1,'faller-1s-soft',.2); ph(SH['obez'])
    a=w('t09',12); h=w('t09',16)+.25; L(a+.1,'faller-1s-soft',.45); N(h,'razryad',.62); L(h,'impact-heavy-hard',.55); L(h+.05,'oc-METLImpt_MetalHitSurface_OS_02',.3); L(SH['vyzh']+.1,'oc-AMBForst_ForestBirds_OS_02',.2,dur=dl('vyzh')); L(SH['vyzh']+.38,'notification-success-sparkle',.4)
    ph(SH['ts73']); L(SH['ts73']+.25,'impact-medium-soft',.45); N(SH['mol'],'veter',.1,dl('mol')); L(SH['mol']+.26,'cinematic-thunder-big',.55); N(SH['mol']+.28,'razryad',.4,.7); L(SH['vitr']+.29,'foley-glass-slide',.6); [L(SH['vitr']+.3+i*.06,'foley-glass-touch',.55-.05*i) for i in range(7)]
    [L(SH['vitr']+.7+i*.24,'foley-wood-slide',.26) for i in range(int((dl('vitr')-.9)/.24))]; L(SH['salon'],'oc-VEHCar_CarEngineHigh_LOOP_01',.32,dur=dl('salon')); L(SH['salon']+.2,'bsb-tires-screech',.16,dur=.6); L(w('t10',15)+.3,'impact-light-hard',.4)
    N(SH['okl'],'veter',.12,dl('okl')); L(SH['okl']+.05,'mechanical-switch-heavy',.6); L(SH['okl']+.12,'impact-medium-soft',.4)
    for i in range(4): q=SH['kab']+.3+i*(dl('kab')-.75)/4; N(q,'razryad',.36,.5); L(q,'impact-medium-hard' if 0 else 'impact-heavy-hard',.36)
    ph(SH['gen']); L(SH['gen']+.2,'oc-VEHCar_CarEngineSlow_LOOP_01',.2,dur=dl('gen')-.2); [L(SH['ned']+.05+i*.1,'foley-paper-touch',.5) for i in range(5)]
    ph(SH['am']); L(SH['am']+.5,'impact-medium-soft',.45); L(SH['zav'],'oc-AMBInd_RoomToneMachineRoom_LOOP_01',.24,dur=dl('zav')); L(w('t12',4)-.3,'click-latch-firm',.4); L(w('t12',4)+.02,'digital-denied',.4); L(w('t12',7),'foley-glass-touch',.3)
    [L(SH['mil']+.2+i*.2,'mechanical-switch-heavy',.65-.08*i) for i in range(4)]; L(SH['mil']+.9,'impact-medium-soft',.4); L(SH['mlech'],'oc-AMBForst_Night_LOOP_01',.26,dur=dl('mlech')); L(SH['mlech']+.1,'shimmer-long-soft',.32)
    L(SH['ind'],'oc-TRNSbwy_SubwayPassbyEnter_OS_01',.2,dur=1.6); L(w('t13',6)+.1,'impact-medium-soft',.45); ph(SH['poe']); L(SH['sht']+.05,'bass-rumble-medium',.35); L(SH['sht']+.1,'mechanical-switch-heavy',.6); [L(SH['dost']+.1*i,'mechanical-slider-heavy' if i==0 else 'oc-METLImpt_MetalHitSurface_OS_03',.4 if i==0 else .22) for i in (0,8)]; L(SH['dost']+.45,'notification-success-sparkle',.38)
    N(w('t14',0),'razryad',.35,.5); [ph(w('t14',i)-.1,.8) for i in range(4)]; L(w('t14',2),'digital-denied',.25); L(SH['prich'],'foley-paper-slide',.35); L(w('t14',12)+.1,'impact-heavy-hard',.75); L(SH['fin'],'oc-AMBUrbn_CityAmerican_LOOP_01',.2,dur=D-SH['fin']); L(w('t15',9),'swipe-slow-firm',.5); L(E['t15']-.05,'mechanical-switch-heavy',.5); L(E['t15']+.05,'notification-success-sparkle',.4)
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
else:
    def hl(t,g=1): L(t-.06,'move-spring',.35*g); L(t,'impact-heavy-hard',.75*g); L(t+.01,'oc-METLImpt_MetalHitSurface_OS_03',.42*g); L(t+.12,'oc-PLASImpt_PlasticObjDrop_OS_01',.2*g)
    tk=lambda t,g=.35:L(t,'writing-chalk-tick',g)
    def tm(e): 
        for i in range(3): L(e+.08+i,'time-stopwatch',.5,dur=.9); L(e+.08+i,'click-latch-firm',.4)
        L(e+3.06,'notification-alert-clear',.35)
    L(.05,'writing-chalk-draw',.7); L(.55,'writing-chalk-write',.6,dur=.6); L(1.05,'writing-chalk-draw',.6,dur=.5)
    [L(w('q00',5)+.16+i*.34,'foley-wood-touch',.7) for i in range(3)]; [L(w('q00',5)+.18+i*.34,'impact-light-firm',.4) for i in range(3)]
    [L(SH['tri']+.15+i*.15,'pop-small-bubble',.3) for i in range(3)]; [L(w('q00',15)+i*.6,'click-latch-firm',.35) for i in range(3)]; hl(w('q00',23)+.05)
    for c in('kart1','kart2','kart3'): L(SH[c],'writing-wipe',.35); L(SH[c]+.1,'writing-chalk-draw',.75); L(SH[c]+.5,'writing-chalk-write',.55,dur=.7); L(SH[c]+.4,'foley-wood-slide',.4)
    L(SH['edem'],'oc-AMBForst_ForestBirds_OS_01',.2,dur=2.5); L(SH['edem'],'oc-VEHCar_CarEngineSlow_LOOP_01',.28,dur=dl('edem')); L(SH['tuda'],'oc-VEHCar_CarEngineHigh_LOOP_01',.26,dur=dl('tuda')); L(SH['obr'],'oc-VEHCar_CarEngineSlow_LOOP_01',.2,dur=dl('obr')); N(SH['obr']+.05,'gudki',.2,min(2.2,dl('obr'))); L(w('q11',3),'pop-small-bubble',.35)
    for v,q in(('vop1','q11'),('vop2','q21'),('vop3','q31')): [tk(SH[v]+.3+i*.1,.45) for i in range(4)]; tm(E[q])
    hl(w('q12',3)+.08); hl(w('q22',3)+.08); hl(w('q32',1)+.05,.85); hl(w('q32',4)+.05,.85)
    for i in(2,4,6,7,16): L(w('q13',i)-.08,'writing-chalk-write' if i in(2,4) else 'writing-chalk-tick',.45,**(dict(dur=.6) if i in(2,4) else {}))
    for i in(3,5): L(w('q13',i),'time-clock-fast',.25,dur=.4)
    L(w('q13',14),'writing-chalk-draw',.4,dur=.4); L(w('q13',17),'notification-success-sparkle',.45); L(w('q13',17)+.32,'writing-chalk-tick',.4)
    L(SH['r1m'],'oc-VEHCar_CarEngineHigh_LOOP_01',.3,dur=dl('r1m')); L(SH['r1m']+.15,'pop-small-bubble',.35); L(SH['r1m']+.85,'pop-small-bubble',.35); L(w('q13',11),'impact-medium-soft',.5); L(w('q23',15)-.08,'foley-fabric-touch',.5); L(w('q23',15)+.37,'pop-small-bubble',.3)
    L(SH['kros'],'notification-message-in-soft',.3); L(w('q21',2)-.05,'foley-fabric-touch',.5); L(w('q21',2)+.1,'pop-small-bubble',.35); L(w('q21',7)-.1,'whoosh-medium-soft',.3); L(w('q21',7)+.02,'impact-medium-soft',.5); L(w('q21',13)-.1,'whoosh-medium-soft',.3); L(w('q21',13)+.02,'impact-medium-soft',.5)
    [L(w('q23',2)+i*.22,'oc-PAPRImpt_PaperBallDrop_OS_01',.7) for i in range(2)]; tk(w('q23',5)); tk(w('q23',7)); tk(w('q23',9)); tk(w('q23',11)); L(w('q23',13),'oc-PAPRHndl_PaperCrumple_OS_01',.5); L(w('q23',15),'notification-success-sparkle',.45)
    N(SH['atl'],'veter',.18,dl('atl')); L(SH['atl']+.7,'impact-medium-soft',.55); L(SH['atl']+1.1,'oc-ANMLHors_HorseNeigh_OS_01',.3); L(SH['prot'],'oc-CLOTHFlp_FlagFlapping_LOOP_01',.2,dur=dl('prot')); L(SH['prot']+.1,'oc-WEAPSwrd_SwordScrape_OS_01',.4)
    N(SH['pyat'],'kopyta',.34,min(3.2,dl('pyat'))); [L((n+.5)/1.6,'oc-WEAPSwrd_SwordClash_OS_01',.26) for n in range(400) if SH['pyat']+.05<(n+.5)/1.6<SH['pyat']+dl('pyat')-.1]; N(SH['karl'],'veter',.14,min(4,dl('karl'))); L(w('q33',10),'pop-small-bubble',.35); L(SH['karl']+1.6,'oc-ANMLHors_HorseNeighAmbient_OS_01',.24)
    N(w('q33',18)-.15,'kopyta',.34,max(.6,w('q33',20)-w('q33',18)+.2)); L(w('q33',20)+.1,'impact-heavy-hard',.55); L(w('q33',20)+.12,'oc-WEAPSwrd_SwordClash_OS_01',.4); N(SH['kon'],'kopyta',.18,min(2,dl('kon'))); L(SH['kon']+.1,'notification-success-sparkle',.35)
    MZ('walking-away',.44,0,154); hl(SH['hd']+.14,.7); [tk(w('h11',i)) for i in(6,8,10)]; L(w('h11',15)+.05,'notification-success-sparkle',.42); L(w('h11',15)+.2,'writing-chalk-draw',.4,dur=.35)
    [L(w('h31',i),'impact-medium-soft',.55) for i in(4,5,6)]; L(w('h31',7),'notification-success-sparkle',.35); N(SH['rif'],'veter',.1,dl('rif'))
    L(w('h11',2),'pop-small-bubble',.35); L(w('h11',4),'pop-small-bubble',.35); L(SH['cen']+.05,'impact-medium-soft',.45); L(w('h21',9),'impact-medium-soft',.45); L(SH['prv']+.2,'foley-paper-slide',.35); L(SH['str'],'pop-small-bubble',.4); L(SH['pol']+.12,'oc-METLImpt_MetalHitSurface_OS_03',.22); L(SH['pol']+.3,'mechanical-slider-light',.35)
    hl(SH['bon']+.24,.7); L(SH['bon']+.3,'mechanical-slider-heavy',.5); L(SH['bon']+.45,'shimmer-long-soft',.4); [tk(w('h21',i)) for i in(7,9,11,15)]; L(w('h21',16)+.05,'swipe-medium-soft',.4); L(w('h21',19)+.02,'impact-medium-soft',.5); L(w('h21',23),'notification-success-sparkle',.4)
    [tk(w('h22',i)) for i in(0,2,3)]; L(w('h22',4)+.05,'swipe-medium-soft',.4); L(w('h22',7),'notification-success-sparkle',.38); hl(SH['odn']+.12,.7); [L(w('h23',i),'pop-small-bubble',.4) for i in(3,6)]; L(w('h23',8)+.1,'swipe-slow-firm',.5); L(w('h23',8)+.5,'impact-light-firm',.45); L(w('h23',13),'notification-success-sparkle',.42)
    [L(SH['itog']+.35+i*.25,'writing-chalk-tick',.6) for i in range(3)]; hl(E['q40']+.3)
C.sort(key=lambda q:q['t']); json.dump(C,open(H+f'/sfx-{K}.json','w'),ensure_ascii=False); print(round(D,3))

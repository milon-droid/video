# Кто есть кто: спецификации людей для lyudi.chelovek
from lyudi import *
J,JC,SN,TS='punkduck_male_classic_jeans','elvs_jeans_straight_leg','punkduck_running_shoes_01','toigo_basic_tucked_t-shirt'
SHIRT,HOOD,FJ,SWT='elvs_male_shirt_untucked_bd1','elvs_hooded_sweat_jacket1','punkduck_female_tight_jeans','toigo_fisherman_sweater'
KROS={'vyn':.002}; NB=dict(gender=0.,muscle=.45,height=.42,proportions=.65)
GLADKO=0
def T(n): # материалы создаются при вызове, а не при импорте
    t=lambda c,k='хлопок',c2=None,sc=1.: tkan('t'+n+c[1:],c,c2,'хлопок' if GLADKO and k=='вязка' else k,sc) # в стиле сериала вязка не рябит
    return {
 # ── наши трое
 'alik':dict(mac=dict(height=.56,muscle=.5,weight=.42,race=dict(asian=.45,caucasian=.55,african=0.)),kozha='toigo_light_skin_male_bronze',glaza='green',vol=('#3a2316','kudri',{'n':17000,'klokov':120,'L':.085,'chel':.085,'klok':.93,'lin':.05}),brovi='eyebrow008',vc='#2c1a10',tar={'nose/nose-hump-incr':.2,'head/head-oval':.5,'chin/chin-triangle':.4},
   odezhda=[(TS,t('#33506b')),(SHIRT,t('#a84a24','клетка'),{'vyn':.008,'raskr':.075,'tol':.0025}),(J,t('#3d5674','деним')),(SN,None)]),
 'beka':dict(mac=dict(height=.40,muscle=.42,weight=.50,race=dict(asian=.95,caucasian=.05,african=0.)),kozha='young_asian_male',vol=('#120d0b','korotkie',{'n':15000,'L':.05,'chel':.062}),brovi='eyebrow010',tar={'head/head-round':.4,'cheek/l-cheek-volume-incr':.3},
   odezhda=[(TS,t('#26262b')),(HOOD,t('#6d1f30','флис'),{'vyn':.012,'tol':.003,'nizh':.05}),(J,t('#23262c','деним')),(SN,None),('spamrakuen_tbm_glasses_frames_01',ochki())]),
 'dias':dict(mac=dict(height=.62,muscle=.62,weight=.44,race=dict(asian=.75,caucasian=.25,african=0.)),kozha='young_asian_male',vol=('#0b0908','chelka',{'n':16000,'chel':.074,'razbros':.42,'lift':.6}),brovi='eyebrow001',tar={'cheek/l-cheek-bones-incr':.4,'chin/chin-jaw-drop-decr':.2,'head/head-diamond':.3},
   odezhda=[(TS,t('#d9d6cf')),(SHIRT,t('#1c2630','кожа'),{'vyn':.010,'raskr':.10,'tol':.004}),(J,t('#1a1c21','деним')),(SN,None)]),
 'alish':dict(mac=dict(height=.60,muscle=.45,weight=.42),kozha='young_asian_male',vol=('#1a1210','korotkie',{'n':15000,'L':.045,'chel':.06}),brovi='eyebrow011',tar={'head/head-oval':.6},
   odezhda=[(TS,t('#c08a1e'),{'vyn':.004}),(SHIRT,t('#4a4d52','флис'),{'vyn':.013,'raskr':.09,'tol':.004}),(J,t('#2a2c31','деним')),(SN,None)]),
 # ── водители пролёта
 'vodA':dict(mac=dict(age=.68,muscle=.6,weight=.72,height=.5),kozha='middleage_asian_male',vol=('#17120f','ezhik',{'n':17000}),brovi='eyebrow009',usy='#17120f',mim='krik',odezhda=[(SWT,t('#24584c','вязка'),{'vyn':.014}),(J,None),(SN,None)]),
 'vodB':dict(mac=dict(age=.86,weight=.6,**{k:v for k,v in NB.items() if k!='muscle'}),kozha='old_asian_female',vol=('#b9b4ab','korotkie',{'n':15000,'L':.07,'chel':.08,'visok':.8}),brovi='eyebrow006',vc='#8d8780',mim='krik',odezhda=[('mindfront_knitted_sweater_01',t('#2e5a38','вязка'),{'vyn':.004}),(FJ,None),('shoes04',None)]),
 'vodW':dict(mac=dict(age=.5,weight=.5,**NB),kozha='young_asian_female',vol=('#2a1510','dlinnye',{'n':17000}),brovi='eyebrow003',mim='krik',odezhda=[('mindfront_knitted_sweater_02',t('#b04a18','вязка'),{'vyn':.004}),(FJ,None),('shoes04',None)]),
 # ── прохожие, ноябрь
 'puhovik':dict(mac=dict(age=.55,weight=.6,muscle=.6),kozha='middleage_asian_male',vol=('#14100e','korotkie',{}),brovi='eyebrow012',odezhda=[(SWT,t('#6b6a66','вязка'),{'vyn':.004}),(HOOD,t('#1f2a3a','болонь'),{'vyn':.028,'tol':.008,'nizh':.07}),(J,t('#2c3442','деним')),('toigo_ankle_boots_male',None,)]),
 'palto':dict(mac=dict(age=.5,**NB),kozha='onlytheghosts_young_eurasian_female',vol=('#1a100c','dlinnye',{}),brovi='eyebrow011',odezhda=[('mindfront_knitted_sweater_01',t('#cfc6b6','вязка')),('mindfront_cardigan_long_open_front',t('#8a6a48','флис'),{'vyn':.014,'tol':.006}),(FJ,t('#1c1e24','деним')),('toigo_ankle_boots_female','#2a1c14')]),
 'babushka':dict(mac=dict(age=.93,weight=.72,muscle=.35,**{k:v for k,v in NB.items() if k!='muscle'}),kozha='old_asian_female',vol=('#a8a39b','korotkie',{'L':.06}),brovi='eyebrow006',odezhda=[('mindfront_lusekofta',None,{'vyn':.004}),('mindfront_cardigan_long_open_front',t('#5a2e3c','флис'),{'vyn':.016,'tol':.007}),('toigo_wool_pants',None),('shoes04',None)]),
 'ded':dict(mac=dict(age=.93,weight=.55,muscle=.4,height=.45),kozha='old_asian_male',vol=('#c9c5bd','ezhik',{'n':9000,'shapka':1}),brovi='eyebrow009',vc='#9a958c',odezhda=[(SHIRT,t('#8c9296')),('male_casualsuit05',None,{'vyn':.012}),('shoes01',None),('jujube_newsboy_cap',t('#3a3632','флис'))]),
 'student':dict(mac=dict(age=.44,weight=.4),kozha='young_asian_male',vol=('#0e0b0a','chelka',{'chel':.10}),brovi='eyebrow010',odezhda=[(HOOD,t('#4a5a3a','флис'),{'vyn':.014,'tol':.004,'nizh':.05}),('mindfront_male_trousers_1',None),('punkduck_tennis_shoes',None)]),
 'devushka':dict(mac=dict(age=.42,weight=.42,**NB),kozha='young_asian_female',vol=('#0f0a09','dlinnye',{'chel':.10}),brovi='eyebrow011',odezhda=[(HOOD,t('#c8b9a6','болонь'),{'vyn':.026,'tol':.007}),(FJ,None),('culturalibre_sneakers',None)]),
 'kostyum':dict(mac=dict(age=.6,weight=.6),kozha='middleage_asian_male',vol=('#15110f','korotkie',{'chel':.07}),brovi='eyebrow007',odezhda=[('toigo_male_suit_tie_and_jacket',None),('mindfront_shoes_oxford_male',None)]),
 'tetya':dict(mac=dict(age=.68,weight=.72,**NB),kozha='middleage_asian_female',vol=('#3a1c12','dlinnye',{'L':.16,'chel':.12}),brovi='eyebrow004',odezhda=[('mindfront_knitted_sweater_02',None),('mindfront_cardigan_long_open_front',t('#2c3a52','флис'),{'vyn':.018,'tol':.008}),('toigo_wool_pants',None),('toigo_ankle_boots_female','#1d1a1a')]),
 'rabochiy':dict(mac=dict(age=.62,muscle=.7,weight=.55),kozha='middleage_asian_male',vol=('#1a1411','ezhik',{}),brovi='eyebrow012',odezhda=[(SHIRT,t('#59636b','клетка','#22282e')),(HOOD,t('#c25a12','болонь'),{'vyn':.024,'tol':.008,'raskr':.05}),(J,t('#30353c','деним')),('toigo_ankle_boots_male',None)]),
 'kid':dict(mac=dict(age=.21,weight=.5,gender=.2,height=.55),kozha='young_asian_female',vol=('#17100d','dlinnye',{'L':.18,'chel':.07}),brovi='eyebrow006',mim='strah',odezhda=[(HOOD,t('#e0a81c','болонь'),{'vyn':.016,'tol':.006}),(FJ,None),('culturalibre_sneakers',None)]),
}[n]
def ochki():
    m,t,b=nt('oprava'); b.inputs['Base Color'].default_value=(.02,.02,.022,1); b.inputs['Roughness'].default_value=.25; return m
TOLPA=['puhovik','palto','babushka','ded','student','devushka','kostyum','tetya','rabochiy','kid']
KOJA=dict(alish='#e3b28d',alik='#e2ad8c',beka='#c98d63',dias='#edc4a6',vodA='#c98a5c',vodB='#dba880',vodW='#dba27c',kid='#f0c3a2')
def nash(n,poza=STOIT,**k): # тот же человек в стиле сериала
    global GLADKO; GLADKO=1; d=T(n); GLADKO=0; d.update(k); d['tar']={**d.get('tar',{}),**STAR}; d['mac']={**d['mac'],'muscle':.4,'weight':min(d['mac'].get('weight',.5),.5)}; v=d['vol']; kud=v[1]=='kudri'; q=v[2] if len(v)>2 else {}
    d['vol']=(v[0],v[1],{**q,'n':9000,'kloch':170 if kud else 150,'rk':.0195 if kud else .0095,'klokov':150,'klok':.25,'lin':.10 if kud else .02,**({'chel':.115,'L':.09} if v[1]=='chelka' else {}),**({'L':.17,'chel':.15,'rs':.35} if v[1]=='dlinnye' else {}),**({'chel':.06,'L':.055} if v[1]=='korotkie' else {'chel':.062,'L':.060} if kud else {})}) if v[1]!='ezhik' else v
    d['resn']='eyelashes01'; r=chelovek(n+'N',poza=poza,**d); return stilizuy(r,KOJA.get(n,'#e0aa86'),d.get('vc') or v[0])
def sozdat(n,poza=STOIT,**k): d=T(n); d.update(k); return chelovek(n,poza=poza,**d)

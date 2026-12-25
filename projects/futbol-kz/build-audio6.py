"""Звук партии 6: голос + тихая подложка (≈ −19 дБ к голосу, без «голосовых» частот, ровная) + мягкие эффекты. Из корня: python3 projects/futbol-kz/build-audio6.py [Q1 …]
Музыка — Kevin MacLeod (CC BY 4.0), вырезки в music/<ролик>-bed.m4a"""
import sys,os,json,re,subprocess,importlib.util
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'projects/futbol-kz');sp=importlib.util.spec_from_file_location('ba','projects/futbol-kz/build-audio.py');B=importlib.util.module_from_spec(sp);sp.loader.exec_module(B)
P,R,SR=B.P,B.R,B.SR;L,rms,put,dec,run=B.L,B.rms,B.put,B.dec,B.run
T=json.load(open(f'{P}/remotion2/src/timeline6.json'));T.update(json.load(open(f'{P}/remotion2/src/timeline9.json')));T.update(json.load(open(f'{P}/remotion2/src/timeline10.json')));SRC=os.environ.get('BED','/tmp/claude-0/s/593694171505/scratchpad/bed')
BED=dict(GP=('Dewdrop_Fantasy',0),EN=('Dream_Culture',2),KM=('Lobby_Time',8),QZ=('Hidden_Agenda',0),BD=('Mining_by_Moonlight',10),Q1=('Comfortable_Mystery_4',0),Q2=('Dreamy_Flashback',2),Q3=('Thinking_Music',4),C1=('Clean_Soul',20),K1=('Lobby_Time',8),S1=('Bittersweet',10),B1=(os.environ.get('B1M','Sneaky_Snitch'),0),D1=('Mining_by_Moonlight',10))
def W(v):
    def w(i,x=None,k=0):
        ws=T[v]['lines'][i]['words']
        return ws[0]['s'] if not x else [q['s'] for q in ws if re.sub(r'[«»"—\s]','',q['w'].lower()).startswith(x)][k]
    return w
PAP=lambda t,g=.5:L(t,'foley-paper-slide',g);PG=lambda t,g=.5:L(t,'props-page-turn',g);TH=lambda t,g=.4:L(t,'impact-deep-soft',g);PO=lambda t,g=.35,r=1:L(t,'pop-large-in',g,r);TK=lambda t,g=.3,r=1:L(t,'click-latch-firm',g,r);SW=lambda t,g=.35:L(t,'swipe-medium-soft',g);CH=lambda t,g=.28:L(t,'notification-success-chime',g);BA=lambda t,g=.5:L(t,'impact-heavy-firm',g,.85);BO=lambda t,g=.3,r=1:L(t,'move-bounce',g,r);WR=lambda t,g=.5,r=1:L(t,'writing-pencil-write',g,r,'start');CO=lambda t,g=.35:L(t,'money-coin-drop',g)
def cues(v,D):
    w=W(v);n=len(T[v]['lines'])
    if v in('QZ','BD','EN','KM','GP'):
        en=lambda i:T[v]['lines'][i]['words'][-1]['e'];DR=lambda t,g=.5:L(t,'cinematic-drum-big',g);MT=lambda t,g=.4:L(t,'cinematic-metal-big',g);RP=lambda t,g=.6:L(t,'oc-PAPRRip_PaperTear_OS_01',g)
    if v=='EN':  # удар на крупное слово, щелчки передач и дней, свисток, табло
        d0,d1=w(12,'екі')-.12,w(13)-.27;a,b=w(8,'он')-.02,w(8,'дәл')-.05
        g0=en(2)+.1;pa=w(3,'ойнауға')-.12;hm=w(10)-.12;o=[DR(.03,.6)]+[PO(.12+j*(w(0,'үш')+.05)/16,.3,.7+.05*j) for j in range(16)]+[DR(w(0,'үш')+.15,.8),CH(w(0,'үш')+.18,.4),TH(w(0,'пікір')-.08,.6),PAP(w(1)-.12,.6),BA(w(1,'аң-таң')-.08,.7),TH(w(1,'артында')-.12,.6),DR(w(1,'бүкіл')-.08,.7),DR(w(1,'ел')-.06,.8),PAP(w(2)-.12,.5),TH(w(2,'мына')-.1,.5),TH(g0,.6),DR(g0+1.35,.8),DR(w(3)-.08,.7)]
        o+=[PAP(w(3,'он')-.12,.5),DR(w(3,'он')-.1,.7),PAP(w(3,'ол')-.12,.5),BA(w(3,'ойыншысы')-.06,.8),MT(w(3,'ойыншысы')-.04,.4),PAP(pa,.8),L(pa+.35,'writing-pencil-write',.6),L(w(3,'ата-анасы')+.15,'writing-pencil-write',.7),L(w(3,'рұқсат')+.1,'writing-pencil-write',.7)]
        o+=[PAP(w(4)-.12,.5),TK(w(4)-.05,.7),DR(w(4,'он')-.1,.8),PAP(w(4,'челси')-.1,.5),L(w(4,'қол'),'writing-pencil-write',.6),DR(w(4,'екі',1)-.06,.7),PAP(w(5)-.12,.5),TH(w(5,'жалға')-.08,.6),TH(w(5,'бернлиге')-.14,.5),DR(w(5,'бернлиге')-.1,.7),PAP(w(6)-.12,.5),DR(w(6,'тұңғыш')-.08,.7),TH(w(7)-.12,.6),BA(w(7,'тыйым')-.06,.9),MT(w(7,'тыйым')-.04,.5),TH(w(7,'неге')-.1,.6),DR(w(7,'неге')-.08,.7),PAP(hm,.5),TH(hm+.1,.5),L(w(10,'жүз')-.2,'money-register',.6),DR(w(10,'жүз')-.08,.9),CH(w(10,'жүз'),.4),PAP(w(8)-.12,.5)]+[TK(a+(b-a)*q/18,.5,.8+.03*q) for q in range(17)]+[BA(b+.05,.5),PAP(w(8,'матчтың')-.12,.5),DR(w(8,'үздігі')-.08,.8),CH(w(8,'үздігі'),.5),TH(en(8)+.22,.5)]
        o+=[PO(w(9)-.1,.6),PO(w(9,'сен')-.08,.6),PAP(w(11)-.12,.5),BA(w(11,'жарақат')-.06,.8),PAP(w(11,'чарлтонға')-.12,.5),TH(w(11,'шығарғысы')-.06,.6),DR(w(11,'челси')-.12,.7),BA(w(11,'рұқсат')-.06,.9),MT(w(11,'рұқсат')-.04,.5),L(w(11,'рұқсат'),'notification-failure-fall',.45),PAP(w(12)-.12,.5),BA(w(12,'тағы')-.06,.7),TH(w(12,'екі')-.12,.6)]+[TK(d0+(d1-d0)*q/28,.4,.7+.01*q) for q in range(28)]
        o+=[DR(w(13,'оралды')-.08,.7),PAP(w(13,'команда')-.1,.6),dict(t=round(w(13,'дастан')-.1,2),type='refwhistle',gain=.3),TH(w(13,'дастан')-.1,.5),TK(w(13,'сегіз')-.05,.7),DR(w(13,'үш-үш')-.08,.9),L(w(13,'үш-үш'),'celebration-applause-small',.4),PAP(w(14)-.12,.5),DR(w(14)-.1,.6),TH(w(14,'қорытындысы')-.08,.5),DR(w(14,'сегіз')-.06,.7),TH(w(14,'матч')-.06,.5),DR(w(14,'гол')-.1,.8),TH(w(14,'әзірге')-.06,.5)]+[PAP(w(14,'ал')-.1+q*.08,.5) for q in range(3)]
        return o+[DR(w(15,'асықпа')-.1,.7),PAP(w(15,'челси')-.12,.5),TH(w(15,'брюйнені')-.25,.6),BA(w(15,'жалға')-.06,.6),DR(w(15,'кейін')-.1,.7),CH(w(15,'кейін'),.4),PAP(w(16)-.12,.5),DR(w(16,'англиядағы')-.08,.7),DR(w(16,'қай')-.08,.7),PO(w(16,'қай')+.02,.5),PO(w(16,'комментке')-.05,.5)]
    if v=='GP':  # книга → актёры → автор → поттероманы → квиддич: звон снитча на переходах, печать под герб, маркер по странице, искры заклинаний
        FL=lambda t:[L(t-.22,'whoosh-fast-soft',.45),L(t-.1,'notification-success-chime',.3)]+[TK(t-.2+q*.05,.22,1.5) for q in range(9)];SP=lambda t,g=.5:[L(t,'whoosh-fast-hard',g),L(t+.08,'notification-success-chime',.35)]
        pg=w(3,'ойыншылар')-.12
        o=[DR(.03,.6),PAP(w(0,'селтиктің')-.12,.6),TH(w(0,'селтиктің')-.03,.7),PAP(w(0,'ал')-.1,.5),TH(w(0,'селтикті',1)-.06,.5),DR(w(0,'кім')-.06,.7),DR(w(0,'қайрат')-.1,.9),L(w(0,'қайрат'),'celebration-applause-small',.5),L(w(1)-.05,'notification-failure-fall',.5),DR(w(1,'гарри')-.06,.7),TH(w(2)-.12,.6),DR(w(2,'бүгін')-.06,.8)]+FL(w(2,'ал')-.12)
        o+=[DR(w(2,'футбол')-.06,.6),BA(w(2,'бар',1)-.08,.8),TH(w(2,'жалғыз')-.1,.6),DR(w(2,'вест')-.06,.7),PAP(w(3)-.12,.6),PAP(w(3,'рон')-.1,.6),TK(w(3,'түртіп')-.05,.8,.7),TK(w(3,'түртіп')+.3,.8,.75),TK(w(3,'тұр')+.05,.8,.8),PG(pg,.8)]+[L(pg+.25+q*.34,'writing-marker-write',.5,1,'start') for q in range(1,5)]+FL(w(4)-.12)
        o+=[DR(w(4)-.05,.6),PAP(w(4,'фильмдегі')-.12,.5),TH(w(4,'фулхэм')-.05,.8),PAP(w(4,'рон')-.12,.5),TH(w(4,'тоттенхэм')-.05,.8),PAP(w(5)-.12,.5),TH(w(5,'астон')-.05,.8),TH(w(5,'бирмингем')-.05,.8),BA(w(5,'қас')+.02,.8),MT(w(5,'қас')+.04,.5)]+[PAP(w(6,x)-.1,.6) for x in('гермиона','рон','тіпті')]+[TH(w(6,'манчестер')-.07+q*.16,.8) for q in range(3)]
        o+=[DR(w(6,'қара')-.1,.9),DR(w(6,'магия')-.05,.8),PAP(w(7)-.12,.5),DR(w(7,'хагрид')-.05,.6),TH(w(7,'вест')-.05,.8),PAP(w(7,'иә')-.12,.5),DR(w(7,'сол')-.06,.7)]+FL(w(8)-.12)+[DR(w(8)-.05,.6),TH(w(8,'тоттенхэм')-.07,.9),TH(w(8,'әкесінің')-.05,.5)]+FL(w(9)-.12)
        o+=[DR(w(9)-.05,.6),PAP(w(9,'мэддисонның')-.12,.6),PO(w(9,'найзағай')-.05,.7),PO(w(9,'тоғыз')-.05,.7,1.1),PO(w(9,'сиқырлы')-.05,.7,1.2),PAP(w(10)-.12,.5)]+SP(w(10,'сиқыр')-.05,.6)+[PAP(w(10,'актүркоғлу')-.14,.5),BA(w(10,'актүркоғлу')+.35,.7)]+SP(w(10,'актүркоғлу')+.18,.6)
        o+=[PAP(w(11)-.12,.5),DR(w(11)-.05,.6),PAP(w(11,'құрамамен')-.12,.6),L(w(11,'қоштасу')-.05,'writing-pencil-write',.7),TH(w(11,'гарри')-.1,.6),DR(w(11,'қаламын')-.05,.8),CH(w(11,'қаламын'),.4)]+FL(w(12)-.12)+[DR(w(12)-.05,.6),TH(w(12,'снитчті')-.12,.5),BA(w(12,'ойын')-.08,.9),dict(t=round(w(12,'ойын')-.05,2),type='refwhistle',gain=.28),PAP(w(12,'футболда')-.12,.5),DR(w(12,'солай')-.06,.6),DR(w(12,'алтын')-.08,.9),DR(w(12,'гол')-.06,.9),CH(w(12,'гол'),.45)]
        o+=[TH(w(13)-.12,.6),DR(w(13,'еуропа')-.1,.6),BA(w(13,'соқты')-.02,.8),BA(w(13,'бітті')-.08,.9),PAP(w(14)-.12,.5),TH(w(14)-.02,.5),PAP(w(14,'снитчті')-.12,.5),DR(w(14,'ұстап')-.06,.6),L(w(14,'жеңілуге')-.06,'notification-failure-fall',.45),TH(w(14,'виктор')-.1,.6),DR(w(14,'крам')-.05,.6),BA(w(14,'жеңілген')-.08,.8)]
        return o+[PAP(w(15)-.12,.6),DR(w(15,'қазақ')-.06,.7),DR(w(15,'қай')-.08,.9),PO(w(15,'комментке')-.05,.6)]
    if v=='KM':  # касса, чек, штампы, кадры сериала, рост клуба
        RL=lambda t,n=4:[TK(t+j*.055,.3,1.3) for j in range(n)];MR=lambda t,g=.6:L(t,'money-register',g)
        o=[TK(max(.02,(w(0,'не')-.17)/7*j),.6,.8+.07*j) for j in range(7)]+[MR(w(0,'не')-.12,.8),DR(w(0,'не')-.06,.6),DR(w(1)-.1,.8),TH(w(1,'клубын')-.06,.6),PAP(w(1,'тіпті')-.1,.6)]+RL(w(1,'тіпті')+.02)+RL(w(1,'қайтарымы')-.08)+RL(w(1,'қалады')-.1)+[MR(w(1,'қалады')-.05,.6)]
        o+=[TH(w(2)-.12,.6),PAP(w(2,'екі')-.1,.5),DR(w(2,'үш')-.06,.7),DR(w(2,'бір')-.12,.5)]+[PO(w(2,'он',1)-.06+j*.075,.4,.7+.05*j) for j in range(12)]+[TH(w(3)-.12,.5),DR(w(3,'арзан')-.06,.6),PAP(w(3,'клуб')-.12,.5),BA(w(3,'екі')-.06,.8),MT(w(3,'екі')-.04,.4),BA(w(3,'банкрот')-.02,.8),MT(w(3,'банкрот'),.4)]+[TH(w(3,'төртінші')+j*.22,.6) for j in range(3)]
        o+=[DR(w(4)-.12,.6),TH(w(4,'миллиардерлері')-.1,.6),PAP(w(4,'бірақ')-.1,.5),PAP(w(4,'емес')-.06,.6),TK(w(4,'реалити')-.15,.8,.6),DR(w(4,'реалити')-.04,.7),TH(w(5)-.12,.5),DR(w(5,'шықты')-.08,.7),PAP(w(5,'қирап')-.1,.6),MT(w(5,'қирап')-.05,.4),PAP(w(5,'жоғалып')-.1,.6),TK(w(5,'жоғалып')-.05,.7,.6),PAP(w(5,'тіпті')-.1,.6),BA(w(5,'алаяқтар')-.06,.6),TK(w(6)-.12,.8,.6),PAP(w(6,'жүз')-.12,.5)]+RL(w(6,'жүз')-.05)+[MR(w(6,'жүз')+.1,.5),BA(w(6,'жартысы')-.06,.8)]
        o+=[PAP(w(7)-.12,.6)]+RL(w(7,'бапкер')-.08)+[TH(w(7,'сеск')-.12,.5),TH(w(7,'лицензиясы')-.08,.5),DR(w(7,'жоқ')-.06,.8),PAP(w(7,'сондықтан')-.12,.5)]+RL(w(7,'сондықтан')+.05)+[BA(w(7,'көмекші')-.06,.8)]+RL(w(7,'болып')-.08)+[DR(w(7,'сериясына')-.12,.7),CH(w(7,'сериясына')-.08,.4)]
        o+=[PAP(w(8)-.12,.6)]+RL(w(8)-.02)+RL(w(8,'қалада')-.1)+[DR(w(8,'жеңсе')-.08,.6),PAP(w(8,'он')-.12,.5)]+RL(w(8,'он')-.07)+RL(w(8,'тегін',1)-.08)+[MR(w(8,'тегін',1)-.05,.5),TH(w(9)-.12,.5),TH(w(9,'ақталды')-.06,.5),DR(w(9,'ма')-.06,.7)]
        o+=[PAP(w(10)-.12,.6)]+RL(w(10)-.05)+[BA(w(10,'ешкім')-.05,.8),MT(w(10,'ешкім')-.03,.4),PAP(w(10,'ал')-.12,.5),TH(w(10,'ал')-.05,.5)]+[TK(w(10,'он')+.55+q*.055,.4,.7+.05*q) for q in range(12)]+[MR(w(10,'тоқсан')+.1,.7),DR(w(10,'тоқсан')+.1,.6),PAP(w(11)-.12,.5),DR(w(11,'тоғыз')-.1,.9),CH(w(11,'тоғыз'),.4),PAP(w(11,'турнир')-.1,.5),DR(w(11,'рекорды')-.08,.7),TH(en(11)+.12,.4)]
        o+=[PAP(w(12)-.12,.5),DR(w(12,'төртеу')-.08,.9),BA(w(12,'төртеу')+.35,.5),PAP(w(12,'төрт-нөл')-.12,.5),TH(w(12,'төрт-нөл')-.1,.6),PO(w(12,'жүгірмеңдер')-.1,.7,.7),L(en(12)+.12,'notification-failure-fall',.55),TH(w(13)-.12,.5),DR(w(13,'куньяға')-.08,.7),DR(w(13,'екі')-.12,.7)]+[PO(w(13,'екі')+q*.09,.3,.7+.03*q) for q in range(16)]
        o+=[PAP(w(14)-.12,.5)]+[PO(w(14,'миллионнан')+q*.1,.35,.8+.05*q) for q in range(12)]+[CH(w(14,'миллионнан')+1.2,.4),PAP(w(15)-.12,.5),TH(w(15)+.02,.5),MR(w(15,'алты')-.12,.8),DR(w(15,'алты')-.1,.9),TH(w(15,'миллионға')-.08,.5)]
        return o+[PAP(w(16)-.12,.6)]+RL(w(16)-.05)+RL(w(16,'қай')-.1)+[MR(en(16)-.05,.6)]
    if v=='QZ':  # v3: удар на строку плаката, мозаика щёлкает, на ответе удар + звон
        o=[DR(.03,.6),BA(w(0)+.02,.5)]+[PAP(w(0,'үш',1)-.1+k*.22,.6) for k in range(3)]+[DR(w(0,'нешеуін')-.12,.5)]
        for k,i in enumerate((1,6,10)):
            a,z=en(i)+.12,w(i+1)-.1;d=(z-a)/3;o+=[DR(w(i)-.12,.6)]+[q for j in range(3) for q in[TK(a+j*d,.8,.8+.12*j)]+[L(a+j*d+.02+m*.03,'click-hover-firm',.3,.7+.1*(m%3)) for m in range(5)]]+[DR(z,.75),BA(z+.02,.5),CH(z+.08,.5),TH(z+.3,.4)]
        o+=[TH(w(1,'жоғалған')-.06,.6),TH(w(1,'құтқарған')-.06,.6),TH(w(6,'жанкүйерлерін')-.06,.6),BA(w(6,'бөкселер')-.04,.5),TH(w(10,'стадион')-.06,.6),TH(w(10,'қалған')-.06,.5),TH(w(10,'құрған')-.1,.6),PAP(w(6)+.1,.6),PAP(w(10)+.1,.6)]
        bh=w(3,'банкротқа')-.05;rn=w(3,'ит')-.1;o+=[TK(bh+.05,.5,.6),MT(bh+.72,.6),DR(bh+.74,.6),PAP(w(3,'капитан')-.1,.5),BO(w(3,'итімен')-.05,.4),TH(rn,.5)]+[BO(rn+.1+j*.17,.35,.8+.1*(j%2)) for j in range(6)]+[TH(w(3,'қашып')-.05,.5),TH(w(3,'оны')-.1,.5),TH(w(4)-.1,.4),TK(en(4)+.2,.6,.6),TH(w(5)-.12,.5),TH(w(5,'итін')-.05,.4),PAP(w(5,'бай')-.1,.6),DR(w(5,'сатып')-.08,.6),CO(w(5,'сатып'),.6)]
        b=w(8,'бөкселері')-.05;o+=[PAP(w(8)-.12,.5),TH(w(8,'ал')-.1,.4),TH(w(8,'тек')-.08,.5),PO(b,.5,.7),PO(b+.38,.5,.85),PO(b+.58,.4,1),PAP(w(9)-.12,.5),DR(w(9,'бөксе')-.06,.6),BA(w(9,'кулес')-.05,.5),CH(w(9,'кулес')+.05,.3)]
        g=w(12,'кетіп')-.1;o+=[PAP(w(12)-.12,.7),PO(w(12,'эвертон')-.05,.4)]+[TK(w(12,'ұрысып')+j*.08,.25,.7) for j in range(6)]+[PAP(g,.8),TH(g+.6,.5),DR(w(13)-.1,.5),PAP(w(13,'сосын')-.1,.8),MT(w(13,'клуб')-.08,.4),DR(w(13,'клуб')-.06,.7)]
        return o+[DR(w(14)-.1,.7),TH(w(14,'бұл')-.06,.5),TH(w(14,'тұңғыш')-.06,.5),TH(w(14,'президенті')-.06,.5),DR(w(14,'барселонада')-.08,.6),TH(w(14,'туған')-.06,.6),TH(w(14,'бірақ')-.1,.4),DR(w(14,'жек')-.06,.8),DR(w(15)-.1,.7),PO(w(15,'комментке')-.1,.5)]+[L(w(15,'комментке')+.2+j*.07,'click-hover-firm',.28,.9+.1*(j%3)) for j in range(10)]
    if v=='BD':  # v3
        s9=w(9,'сол')+.05;s1=w(9,'матчтың')+.1;tv=w(8,'жоғалды')-.05;pl=w(7,'апельсин')+.05;q=w(4,'қорапқа')
        o=[DR(.03,.5),TH(w(0,'стадионның')-.1,.5),DR(w(0,'ұрысып')-.08,.7),TH(w(0,'жатыр')-.06,.5),DR(w(1)-.1,.5),BA(w(1,'кек')-.06,.6),MT(w(1,'кек')-.04,.5),TH(w(1,'соңында')-.05,.5),DR(w(2)-.12,.7),TH(w(2,'желтоқсан')-.06,.5)]+[TK(w(2,'еуропа')-.1+j*.09,.28,.7-.02*j) for j in range(12)]+[DR(w(2,'ал')-.05,.7)]
        o+=[PAP(w(3)-.12,.6),PAP(w(3,'рождество')-.1,.6),BA(w(3,'демалмаған')-.12,.5),BA(w(3,'демалмаған')+.1,.5),PAP(w(4)-.12,.5),DR(q+.1,.7),BO(q+.45,.4),DR(w(4,'бокс')-.1,.7),PO(w(4,'қорап',1)-.05,.5),DR(w(5)+.0,.6),MT(w(5,'зауыт')-.1,.4),TH(w(5,'ал')-.1,.4),DR(w(5,'стадион')-.08,.8)]
        o+=[PAP(w(6)-.1,.6),DR(w(6,'бір')-.05,.6),PAP(w(6,'бір')-.03,.6),DR(w(6,'екі')-.05,.6),PAP(w(6,'екі')-.03,.6),DR(w(6,'үшіншісіне')-.06,.7),PAP(w(6,'үшіншісіне')+.75,.8),MT(w(6,'үшіншісіне')+1.25,.4),PAP(w(7)-.12,.6)]+[PO(pl+.3+j*.085,.3,.6+.12*(j%4)) for j in range(26)]
        o+=[TH(w(8)-.12,.4),TK(w(8)+1.1,.5,.7),TK(tv,.8,.6),L(tv+.05,'bass-808-medium',.5,.7),TH(w(8,'бірақ')-.1,.5),DR(w(8,'жиырма')-.08,.7),TH(w(9)-.12,.4)]+[TK(s9+(s1-s9)*(.5-__import__('math').sin(__import__('math').asin(1-2*(j+.5)/19)/3)),.32,.75+.02*j) for j in range(19)]+[CH(w(9,'біреуін')-.05,.5),DR(w(9,'біреуін')-.06,.5)]
        o+=[DR(w(10)-.05,.6),TH(w(10,'халл')-.1,.5),BA(w(10,'халл')+.25,.4),TH(w(10,'енді')-.08,.6),DR(en(10)+2.0,.6),TH(w(11)-.12,.5)]
        return o+[DR(w(12)-.1,.7),MT(w(12)+.05,.4),DR(w(12,'түнде')-.1,.7),MT(w(12,'түнде')+.05,.4),TH(w(12,'ал')-.1,.5),PAP(w(12,'болтонға')-.3,.6),DR(w(13)-.12,.6)]+[PAP(w(13)+.0+j*.09,.4) for j in range(4)]
    if v[0]=='Q':
        o=[SW(.05),TH(.5)]+[q for i in range(1,n) for q in(PAP(w(i)-.45,.6),TK(w(i)-.2,.4),TH(w(i)-.05,.35))]+[PO(w(n-1,'коммент'),.4)]
        if v=='Q1': o+=[BA(w(1,'екінші')-.6),SW(w(1,'екінші')-.1),BA(w(1,'ұтылды')-.6),SW(w(1,'ұтылды')-.1),TK(w(1,'екінші')),TK(w(1,'ұтылды'))]+[PAP(w(2,'он')+(w(2,'бірде')-w(2,'он'))/17*(k+1),.22) for k in range(16)]+[TH(w(2,'бірде'),.5)]+[BO(w(3,'қазір')-.35+(w(3,'бірінші')+.5-w(3,'қазір'))/8*k,.35,.8+k*.07) for k in range(8)]+[CH(w(3,'бірінші')+.15),L(w(4,'ал')-.1,'whoosh-slow-medium',.35,.8,'start')]
        if v=='Q2': o+=[CO(w(1,'жанкүйерлер')+(w(1,'берді')+.2-w(1,'жанкүйерлер'))*k/8+.15,.22) for k in range(8)]+[TH(w(2,'екі')-.1+(w(2,'шықты')-w(2,'екі'))*k/16,.3) for k in range(16)]+[L(w(3,'он'),'whoosh-slow-medium',.35,.7,'start'),CH(w(3,'жиырма')+.5)]
        if v=='Q3': o+=[BO(w(1)+k*.92,.25) for k in range(3)]+[L(w(2,'жуа')+k*.35,'swipe-medium-soft',.25,.7+.1*(k%2)) for k in range(6)]+[TH(w(3,'ал'),.3),PAP(w(3,'жіберді')-.35,.7),CH(w(3,'жіберді')+.05)]+[TK(w(4,'жүз')+k*(w(4,'уақыт')-w(4,'жүз'))/14,.2,1+.1*(k%2)) for k in range(14)]
        return o
    if v=='K1':
        r=[w(0,'міне'),w(1),w(1)+.25,w(1,'банкрот'),w(1,'екі',2),w(2,'шамамен'),w(2,'алған'),w(2,'индонез'),w(3,'әр'),w(3,'клубтың'),w(3,'тегін'),w(4,'он'),w(4,'қонақ'),w(4,'ол'),w(5),w(5,'фаб'),w(5,'акц'),w(6),w(6,'төртінші'),w(6,'алғаш'),w(7,'тоғыз'),w(7,'бұл'),w(8,'қай'),w(8,'сатып')]
        return [TK(.05,.5),PAP(.1,.5)]+[q for t in r for q in[L(t+j*.055,'click-hover-firm',.22,.7+.08*(j%3)) for j in range(6)]+[PAP(t,.35)]]+[TK(t,.45,.8) for t in(w(1,'екі',2),w(2,'шамамен'),w(7,'тоғыз'))]+[CO(w(3,'тегін'),.4),CO(w(4,'ол'),.4),L(w(8,'сатып')+.7,'oc-PAPRRip_PaperTear_OS_01',.55)]
    if v=='S1': return [TH(.05,.4)]+[q for i in range(1,n) for q in(PG(w(i)-.2,.5),TH(w(i)-.05,.35))]+[L(w(7,'он')+j*.05,'click-hover-firm',.2,.9+j*.02) for j in range(18)]+[TK(w(4)+.15+j*.16,.25) for j in range(6)]+[PG(w(6,'бірден')-.1,.5)]
    if v=='C1':
        d=[(0,1.9),(w(1)-.2,w(1,'чемпионы')),(w(2)-.2,w(2,'үзілді')+.9),(w(3)-.2,w(3,'төртеу')+1.1),(w(4)-.1,w(4,'өз')+.6),(w(5)-.15,w(5,'екі')+.5),(w(6)-.2,w(6,'үзілді')),(w(7)-.2,w(7,'жеңіліс')+.5),(w(8)-.1,w(8,'суперкубок')+.7),(w(9)-.1,w(9,'чемпион')+.9)]
        return [WR(a+k*1.15,.42,.9+.08*(k%3)) for a,b in d for k in range(max(1,int((b-a)/1.15)))]+[L(.55,'bass-808-medium',.4),TK(w(2,'үзілді')-.02,.8,.7),BA(w(2,'үзілді'),.5),TH(w(2,'тоқсан'))]+[PO(w(3,'төртеу')+k*.16,.35,.9+k*.1) for k in range(4)]+[CO(w(4,'отыз'),.5),PAP(w(4,'отыз')+.1),TH(w(5,'жиырма')),L(w(6,'үзілді'),'bass-808-medium',.7,.7),TK(w(6,'үзілді'),.7,.6),TH(w(7,'жеңіліс'),.5)]+[L(w(8)+k*(w(8,'италияда')-w(8))/14,'click-hover-firm',.28,.8+k*.04) for k in range(16)]+[CH(w(8,'бірінші')+.1),CH(w(8,'суперкубок')+.6,.35),PO(w(9,'чемпион')+.3)]
    if v=='B1':  # v4: сдержанно — низкий удар под крупное слово, бумага на листах, щелчки на счётчиках; реплики фильма — в FILM
        SL=lambda *a:None;MK=lambda t,g=.45:L(t,'writing-marker-write',g,1,'start');DR=lambda t,g=.5:L(t,'cinematic-drum-big',g);MS=lambda t,r=1:L(t,'pop-medium-bubble',.42,r);SH=lambda t,g=.25:L(t,'mechanical-shutter-heavy',g)
        d7=w(7,'ал',1);bk=w(3,'бәрі')-.1;ch=w(3,'сэмге')-.12;ba=w(2,'балаларды')-.08;al=w(6,'алаңда')-.12;zh=w(8,'жиырма')-.1;a8=w(8,'алты')-.05;s6=w(6)-.12;nf=w(2,'тұман')-.02;both=w(1,'екеуінде')-.1;s1=w(1)-.12;sa=w(1,'сэм')-.1;s3=w(3)-.14
        return [DR(.04),SL(w(0,'ұмытып')-.15,.35,1.3),DR(w(0,'алаңда')-.2,.4),PAP(s1,.6),SL(sa-.35,.45,1.4),PAP(sa+.1,.4),PAP(both,.6),TH(both+.1,.6),SL(w(2)-.12,.25)]+[TK(ba+k*.07,.3,.85+k*.03) for k in range(11)]+[MK(ba+.85),SL(w(2,'сэмнің'),.4,.7),PG(nf,.7),MK(nf+.1),SL(s3,.35,1.2)]+[TK(s3+.15+k*.06,.22,1-.02*k) for k in range(13)]+[TH(s3+1.05,.6),dict(t=round(w(3,'төреші')+.05,2),type='refwhistle',gain=.24),SL(bk+.05,.5,1.2),TH(bk+.6,.4),MS(ch+.02),MS(ch+.55,1.1),MS(ch+1.05,.9),MS(ch+1.55,1.2),BA(w(4)+.9,.35),PAP(w(4,'сэм')-.1,.5),MK(w(4,'ешкімнен')+.23),SL(w(5,'біздікілер')-.12,.4)]+[TK(s6+k*.085,.35,.9+.1*(k%2)) for k in range(12)]+[TH(w(6,'тұманнан')-.05,.5),SL(w(6,'тұманнан'),.3,.7),PG(al,.7),MK(al+.2),DR(49.98,.4),DR(50.34,.5),L(50.66,'cinematic-drum-massive',.55),PAP(d7-.2,.6),SH(w(7,'киініп')-.05),SH(w(7,'күліп')-.08),SL(w(8)-.14,.25)]+[TK(zh+k*.04,.25,.9+k*.02) for k in range(14)]+[TH(zh+.5,.6)]+[TK(a8+k*.045,.22,.8+k*.02) for k in range(24)]+[DR(a8+1.05,.45),PAP(w(9)-.14,.6)]
    if v=='D1': return [TH(.1),SW(w(0,'англия')-.4),PO(w(0,'англия'))]+[q for i in range(1,n) for q in(L(w(i)-.55,'whoosh-slow-medium',.3,1.2,'start'),BO(w(i)-.1,.4),BO(w(i)+.12,.22,1.2))]+[PAP(w(1,'байлар')),PO(w(1,'бокс',1)),TK(w(2,'теледидар')+.25,.5),PG(w(3,'екі')-.1),PG(w(3,'екі')+.35),PG(w(3,'тағы')-.1),TH(w(3,'ойнады'),.5),PO(w(4,'елу')-.1),L(w(4,'жауып')+.1,'cinematic-metal-big',.4),TK(w(4,'жауып')+.25,.7,.7),TH(w(5,'он'))]+[BA(w(5,'тоғыз',1)-.2+k*.1,.3) for k in range(9)]+[BA(w(5,'мүлт')-.35,.6),L(w(5,'мүлт')-.2,'whoosh-fast-hard',.35),PO(w(6,'алпыс',1),.4)]+[BO(w(6,'алпыс',1)+.35+k*.055,.2,.7+(k*7%5)*.1) for k in range(30)]+[TH(w(6,'бернли')-.1),SW(w(6,'екі')+.1),TH(w(6,'екі')+.5),TH(w(7,'жүз')),PAP(w(8)-.2,.6),PO(w(8,'қай')-.3),CH(w(8,'қай')-.1)]
E9=lambda v,i:T[v]['lines'][i]['words'][-1]['e']
FILM=dict(GP=[('bier',E9('GP',13)+.06,.13)],EN=[('dgoal',E9('EN',2)+.1,.12),('dclap',E9('EN',8)+.1,.1)],KM=[('comomu',E9('KM',11)+.1,.12)],QZ=[('elsie',E9('QZ',4)+.22,.14)],BD=[('sky',E9('BD',0)+.25,.14),('bullard',E9('BD',10)+.18,.14),('brown',E9('BD',11)+.14,.15)],B1=[('kevin',0,.17),('count',14.4,.13),('house',29.27,.13),('forget',48.35,.13),('kevin',49.95,.18),('outro',64.67,.13)])  # реплики фильма со звуком
WD=json.load(open(f'{R}/vo/words.json'))
def pieces(l,sp):  # пауза внутри фразы (вставка фильма) → голос режется между словами, а не говорит поверх вставки
    q=WD[l['id']]['words'];o=[];s=0;sh=0
    for a,b in zip(q,l['words']):
        d=b['s']-l['at']-a['s']/sp
        if d-sh>.3: c=a['s']/sp-.05;o.append((s,c,l['at']+s+sh));s,sh=c,d
    return o+[(s,None,l['at']+s+sh)]
def go(v):
    V=T[v];D=V['dur'];N=int(D*SR);vo=np.zeros((N,2),np.float32)
    for l in V['lines']:
        x=dec(f"{R}/vo/{l['id']}.mp3",0,None,f"atempo={V['speed']},highpass=f=70")[:int((WD[l['id']]['words'][-1]['e']+.2)/V['speed']*SR)];g=.13/rms(x[np.abs(x).max(1)>.02])
        for s,e,a in pieces(l,V['speed']):
            y=x[int(s*SR):int(e*SR) if e else None].copy();k=min(len(y),900);y[-k:]*=np.linspace(1,0,k)[:,None];j=min(len(y),200);y[:j]*=np.linspace(0,1,j)[:,None];put(vo,y*g,a)
    ws=[w for l in V['lines'] for w in l['words']]  # автопроверка: голос стоит на своих словах и молчит во вставках
    bad=[w['w'] for w in ws if np.abs(vo[int(w['s']*SR):int(w['e']*SR)+1]).max()<.03]+[f"голос в паузе {p['e']}–{q['s']}" for p,q in zip(ws,ws[1:]) if q['s']-p['e']>.8 and rms(vo[int((p['e']+.35)*SR):int((q['s']-.15)*SR)])>.012]
    assert not bad,(v,'голос разъехался с таймингом',bad)
    for n,a,g in FILM.get(v,[]): x=dec(f'{P}/sfx/film-{n}.wav');put(vo,x*(g/rms(x)),a)
    h=np.array([np.abs(vo[i:i+480]).max()>.03 for i in range(0,N,480)],float);d=np.zeros_like(h);g=0
    for i,q in enumerate(h): g+=(q-g)*(.3 if q>g else .012);d[i]=g
    d=np.interp(np.arange(N),np.arange(len(d))*480,d)[:,None];on=d[:,0]>.8
    f,ss=BED[v];cut=f'{P}/music/{v}-bed.m4a'
    if not os.path.exists(cut): run('ffmpeg','-v','error','-y','-ss',str(ss),'-i',f'{SRC}/{f}.mp3','-vn','-t','90','-c:a','aac','-b:a','160k',cut)
    x=dec(cut,0,None,'highpass=f=55,equalizer=f=1800:t=q:w=0.7:g=-8,lowpass=f=6500')[:N];assert len(x)>=N,(v,len(x)/SR)
    w=SR*2;e=np.array([rms(x[max(0,i-w):i+w]) for i in range(0,N,SR//2)]);x=x*np.clip(.1/np.maximum(np.interp(np.arange(N),np.arange(len(e))*(SR//2),e),1e-3),.3,3)[:,None]
    F=int(1.2*SR);x[:F//2]*=np.linspace(0,1,F//2)[:,None];x[-F:]*=np.linspace(1,0,F)[:,None];mu=x*(rms(vo[on])*10**(-19/20)/rms(x[on]))*(1+.45*(1-d))
    cu=[dict(q,t=max(0,round(q['t'],2))) for q in cues(v,D) if q and q['t']<D-.05];json.dump(cu,open(f'{P}/sfx/{v}.json','w'),ensure_ascii=False);run('python3','tools/sfx.py',f'{P}/sfx/{v}.json','-o',f'{P}/sfx/{v}.wav','--duration',str(D));fx=dec(f'{P}/sfx/{v}.wav');os.remove(f'{P}/sfx/{v}.wav');z=np.zeros_like(vo);put(z,fx,0);z*=min(1,.3/(np.abs(z).max()+1e-6))*(1-.45*d)
    G=min(1,rms(vo[on])/rms(z[on])/10**(14/20));z*=1-(1-G)*d;r=[]
    for name,mm in((v,1),(v+'-nomusic',0)):
        o=f'{R}/mix/{name}.wav';B.wav(o+'.t.wav',(vo+mu*mm+z)*.7);I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-i',o+'.t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
        run('ffmpeg','-v','error','-y','-i',o+'.t.wav','-af',f'volume={-13.8-I}dB,alimiter=limit={0.74 if v=='BD' else 0.84}:level=0:attack=3:release=60','-ar',str(SR),o);os.remove(o+'.t.wav')
        s=subprocess.run(['ffmpeg','-i',o,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r+=[re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1],re.findall(r'Peak:\s+(-?[\d.]+)',s)[-1]]
    db=lambda a:round(20*np.log10(rms(vo[on])/rms(a[on])),1);return v,r,'голос−музыка',db(mu),'голос−эффекты',db(z),'голос−весь фон',db(mu+z),'эффектов',len(cu)
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:
        for q in ex.map(go,sys.argv[1:] or T): print(*q,flush=True)

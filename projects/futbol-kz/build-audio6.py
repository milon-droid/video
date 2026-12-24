"""Звук партии 6: голос + тихая подложка (≈ −19 дБ к голосу, без «голосовых» частот, ровная) + мягкие эффекты. Из корня: python3 projects/futbol-kz/build-audio6.py [Q1 …]
Музыка — Kevin MacLeod (CC BY 4.0), вырезки в music/<ролик>-bed.m4a"""
import sys,os,json,re,subprocess,importlib.util
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'projects/futbol-kz');sp=importlib.util.spec_from_file_location('ba','projects/futbol-kz/build-audio.py');B=importlib.util.module_from_spec(sp);sp.loader.exec_module(B)
P,R,SR=B.P,B.R,B.SR;L,rms,put,dec,run=B.L,B.rms,B.put,B.dec,B.run
T=json.load(open(f'{P}/remotion2/src/timeline6.json'));T.update(json.load(open(f'{P}/remotion2/src/timeline8.json')));SRC=os.environ.get('BED','/tmp/claude-0/s/593694171505/scratchpad/bed')
BED=dict(QZ=('Hidden_Agenda',0),BD=('Mining_by_Moonlight',10),Q1=('Comfortable_Mystery_4',0),Q2=('Dreamy_Flashback',2),Q3=('Thinking_Music',4),C1=('Clean_Soul',20),K1=('Lobby_Time',8),S1=('Bittersweet',10),B1=(os.environ.get('B1M','Sneaky_Snitch'),0),D1=('Mining_by_Moonlight',10))
def W(v):
    def w(i,x=None,k=0):
        ws=T[v]['lines'][i]['words']
        return ws[0]['s'] if not x else [q['s'] for q in ws if re.sub(r'[«»"—\s]','',q['w'].lower()).startswith(x)][k]
    return w
PAP=lambda t,g=.5:L(t,'foley-paper-slide',g);PG=lambda t,g=.5:L(t,'props-page-turn',g);TH=lambda t,g=.4:L(t,'impact-deep-soft',g);PO=lambda t,g=.35,r=1:L(t,'pop-large-in',g,r);TK=lambda t,g=.3,r=1:L(t,'click-latch-firm',g,r);SW=lambda t,g=.35:L(t,'swipe-medium-soft',g);CH=lambda t,g=.28:L(t,'notification-success-chime',g);BA=lambda t,g=.5:L(t,'impact-heavy-firm',g,.85);BO=lambda t,g=.3,r=1:L(t,'move-bounce',g,r);WR=lambda t,g=.5,r=1:L(t,'writing-pencil-write',g,r,'start');CO=lambda t,g=.35:L(t,'money-coin-drop',g)
def cues(v,D):
    w=W(v);n=len(T[v]['lines'])
    if v=='QZ':  # v2: жетон — тик на каждый полуоборот, удар + звон на логотипе; у каждой вставки свой звук; без «ветра»
        en=lambda i:T[v]['lines'][i]['words'][-1]['e'];DR=lambda t,g=.5:L(t,'cinematic-drum-big',g);o=[TH(.03,.6)]+[BO(.02+i*.1,.4,.85+i*.12) for i in range(3)]+[PO(w(0,'бірақ')-.05+i*.12,.4,.8+.15*i) for i in range(3)]+[TH(w(i)-.12,.4) for i in(1,2,7,8,9,12,13,14)]+[TK(w(i)-.1,.4) for i in(2,3,8,9,13,14)]
        for q in(3,9,14):
            a,z=en(q)+.12,w(q+1)-.1;d=(z-a)/3.05;o+=[SW(a+j*d,.4) for j in range(3)]+[TK(a+j*d+.12,.8,.85+.12*j) for j in range(3)]+[DR(z,.7),CH(z+.06,.5)]
        tz=w(2,'ал')-.08;pz=w(2,'соңғы')-.02;tk=w(1,'теміржолшылар')-.1;fd=w(8,'жуа')-.1;s13=w(13)-.1;bk=w(3,'банкроттан')-.1
        o+=[L(tk+j*.055,'click-hover-firm',.3,.7+.08*(j%3)) for j in range(16)]+[TK(tk+.25+j*.144,.5,.8) for j in range(4)]+[PO(w(2)-.05+j*.05,.17,.8+j*.03) for j in range(20)]+[TK(tz+(pz-tz)*(j/14)**.8,.25,1.1) for j in range(14)]+[BA(pz,.45),BA(bk,.5),PAP(w(3,'ит')-.2,.6)]
        o+=[PAP(w(5)-.14,.6),PAP(w(5,'иті')-.1,.6),PAP(w(5,'бір')-.1,.6),TK(en(5)+.35,.6,.6),SW(w(6,'итін')-.05,.6),PO(w(6,'итін')+.45,.4),SW(w(6,'клубты')-.05,.6),CO(w(6,'клубты')+.3,.6),CH(w(6,'клубты')+.5,.35)]
        o+=[TH(w(7,'мектеп')-.1,.5)]+[TK(fd+j*.1,.22,.8+j*.03) for j in range(15)]+[PAP(w(9)+.15,.5),SW(w(9,'ал')-.1,.5),PAP(w(9,'формасы')-.1,.7),PO(w(9,'формасы')+.2,.5),TH(w(11,'жастық')-.15,.5),SW(w(11,'ал')-.1,.5),DR(w(11,'кемпір')-.2,.5)]
        o+=[BA(w(12,'стадионға')-.1,.5)]+[PO(s13+.2+j*.075,.2,.8+j*.03) for j in range(16)]+[DR(w(13,'бірде-бір')-.08,.5),TH(w(14,'тірі')-.12,.6),SW(w(16)-.1,.4),PAP(w(16,'бүкіл')-.12,.8),TK(w(16,'бүкіл')+.05,.6)]
        return o+[SW(w(17)-.05,.5),SW(w(17)+.5,.4),TK(w(17)+.75,.7,.7),TH(w(17,'еуропаның')-.1,.5),CH(w(17,'екі')-.05,.3),CH(w(17,'екі')+.12,.3),SW(w(17,'ал')-.1,.4),BA(w(17,'бір-ақ')-.1,.4),DR(w(18)-.12,.5),PO(w(18,'комментке')-.1,.45)]+[L(w(18,'комментке')+.2+j*.08,'click-hover-firm',.25,.9+.1*(j%3)) for j in range(11)]
    if v=='BD':
        en=lambda i:T[v]['lines'][i]['words'][-1]['e'];DR=lambda t,g=.5:L(t,'cinematic-drum-big',g);MT=lambda t,g=.4:L(t,'cinematic-metal-big',g);s3=w(3)-.12;yr=w(3,'мың')-.12;cr=w(5,'қалғанын')-.1;sc=w(5,'он')-.12
        o=[DR(.03,.6),PO(.12,.4),TH(w(0,'жерге')-.1,.5),TH(w(0,'бүкіл')-.1,.5),DR(w(0,'ұрысып')-.12,.7),TK(en(0)+.28,.5,.7),PAP(w(1)-.14,.7),TH(w(1,'боксинг')-.1,.5),L(w(1,'жиырма')-.1,'oc-PAPRRip_PaperTear_OS_01',.7),PO(w(1,'еуропаның')-.1,.4),SW(w(1,'англия')-.15,.5),DR(w(1,'англия')+.05,.45)]
        o+=[BA(w(2)-.05,.5),BA(w(2)+.3,.4),BA(w(2,'қатысы')-.05,.5),BA(w(2,'қатысы')+.07,.5),TH(w(2,'бокс',1)-.12,.6),PAP(w(2,'қорап')-.2,.7),PO(w(2,'қорап')-.1,.5),CH(w(2,'қорап'),.35),TH(w(2,'бұрын')-.1,.4),PO(w(2,'қызметшілерге')-.1,.4)]
        o+=[TK(s3+.2+(yr-s3-.2)*(j/26)**.8,.26,.8+.02*j) for j in range(26)]+[DR(yr+.35,.6),PAP(w(3,'клубтар')-.1,.7)]+[TH(w(4)-.14,.5),PAP(w(4,'бір')-.05,.7),PAP(w(4,'екі')-.05,.7),PAP(w(4,'тағы')-.15,.7)]+[L(w(4,'тағы')+.15+j*.28,'click-hover-firm',.5,.5) for j in range(4)]
        o+=[TH(w(5)-.14,.4),PO(w(5,'брайтон')-.1,.4)]+[PO(w(5,'бес-ақ')-.05+j*.07,.4,.8+.08*j) for j in range(5)]+[SW(cr+.45+j*.1,.3) for j in range(6)]+[PO(cr+.65+j*.1,.3,.6+.05*j) for j in range(6)]+[BA(sc+j*1.1/18,.2,) for j in range(18)]+[DR(sc+1.12,.5)]
        o+=[TH(w(6)-.1,.4),DR(w(6,'зұлымдық')-.12,.7),TH(w(7)-.14,.5),DR(w(7,'халл')-.1,.5)]+[q for a in(w(7,'ливерпульді')-.35,w(8,'ньюкасл')-.4) for q in[SW(a,.5),MT(a+.24,.5),DR(a+.26,.6)]+[L(a+.32+j*.055,'click-hover-firm',.25,.8) for j in range(9)]]+[TH(w(8,'ал')-.12,.5),PAP(w(8,'болтонға')-.5,.5),TH(w(9)-.14,.5)]
        return o+[PO(w(9)-.06+j*.07,.28,.8+.05*j) for j in range(8)]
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
FILM=dict(QZ=[('elsie',T['QZ']['lines'][5]['words'][-1]['e']+.35,.14)],BD=[('sky',T['BD']['lines'][0]['words'][-1]['e']+.4,.14)],B1=[('kevin',0,.17),('count',14.4,.13),('house',29.27,.13),('forget',48.35,.13),('kevin',49.95,.18),('outro',64.67,.13)])  # реплики фильма со звуком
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
    if not os.path.exists(cut): run('ffmpeg','-v','error','-y','-ss',str(ss),'-i',f'{SRC}/{f}.mp3','-vn','-t','82','-c:a','aac','-b:a','160k',cut)
    x=dec(cut,0,None,'highpass=f=55,equalizer=f=1800:t=q:w=0.7:g=-8,lowpass=f=6500')[:N];assert len(x)>=N,(v,len(x)/SR)
    w=SR*2;e=np.array([rms(x[max(0,i-w):i+w]) for i in range(0,N,SR//2)]);x=x*np.clip(.1/np.maximum(np.interp(np.arange(N),np.arange(len(e))*(SR//2),e),1e-3),.3,3)[:,None]
    F=int(1.2*SR);x[:F//2]*=np.linspace(0,1,F//2)[:,None];x[-F:]*=np.linspace(1,0,F)[:,None];mu=x*(rms(vo[on])*10**(-19/20)/rms(x[on]))*(1+.45*(1-d))
    cu=[dict(q,t=max(0,round(q['t'],2))) for q in cues(v,D) if q and q['t']<D-.05];json.dump(cu,open(f'{P}/sfx/{v}.json','w'),ensure_ascii=False);run('python3','tools/sfx.py',f'{P}/sfx/{v}.json','-o',f'{P}/sfx/{v}.wav','--duration',str(D));fx=dec(f'{P}/sfx/{v}.wav');os.remove(f'{P}/sfx/{v}.wav');z=np.zeros_like(vo);put(z,fx,0);z*=min(1,.3/(np.abs(z).max()+1e-6))*(1-.45*d)
    G=min(1,rms(vo[on])/rms(z[on])/10**(14/20));z*=1-(1-G)*d;r=[]
    for name,mm in((v,1),(v+'-nomusic',0)):
        o=f'{R}/mix/{name}.wav';B.wav(o+'.t.wav',(vo+mu*mm+z)*.7);I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-i',o+'.t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
        run('ffmpeg','-v','error','-y','-i',o+'.t.wav','-af',f'volume={-13.8-I}dB,alimiter=limit=0.84:level=0:attack=3:release=60','-ar',str(SR),o);os.remove(o+'.t.wav')
        s=subprocess.run(['ffmpeg','-i',o,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r+=[re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1],re.findall(r'Peak:\s+(-?[\d.]+)',s)[-1]]
    db=lambda a:round(20*np.log10(rms(vo[on])/rms(a[on])),1);return v,r,'голос−музыка',db(mu),'голос−эффекты',db(z),'голос−весь фон',db(mu+z),'эффектов',len(cu)
if __name__=='__main__':
    with ProcessPoolExecutor(3) as ex:
        for q in ex.map(go,sys.argv[1:] or T): print(*q,flush=True)

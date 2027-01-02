"""Голос фильма -> дорожка, слова, субтитры (src/film/tl.js). Реплик ещё нет -> оценка длины по тексту.
~/.venvs/qwentts/bin/python src/film/film_tl.py   (распознанные слова кэшируются в assets/vo/words/)"""
import json,os,re,subprocess,glob
import numpy as np, soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))));V=R+'/assets/vo/';SP=1.12;SR=24000;LEAD=2.3
T=json.load(open(R+'/vo/film.json'))['lines'];C=V+'words/';os.makedirs(C,exist_ok=True)
FIX=set(re.sub(r'\W','',x).lower() for x in [])
# какие файлы брать: f3 (новые/переозвученные) важнее
src=lambda k:next((p for d in('f4','f3','f2','f1') for p in [f'{V}{d}/{k}.wav'] if os.path.exists(p) and os.path.getsize(p)>9000),None)
m=None;out=[np.zeros(int(LEAD*SR))];t=LEAD;L={};W=[];caps=[];miss=[];rep=[]
CH={'h6':1.15,'o7':1.0,'n8':1.0,'r5':1.0,'s7':1.0,'m8':1.0,'u7':1.0,'p7':1.0,'f6':.9,'z6':.95,'h1':.34,'e4':.5,'e5':.7,'e6':2.4}
norm=lambda q:re.sub(r'\W','',q).lower()
for i,l in enumerate(T):
    k=l['id'];p=src(k)
    if p:
        q=C+k+'.wav';j=C+k+'.json'
        if not os.path.exists(j) or os.path.getmtime(j)<os.path.getmtime(p):
            subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-af',f'atempo={SP},silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse','-ar',str(SR),'-ac','1',q],check=True)
            if m is None:
                from faster_whisper import WhisperModel
                m=WhisperModel('small.en',compute_type='int8',cpu_threads=2)
            x,_=sf.read(q);z16=np.interp(np.arange(int(len(x)*16000/SR))*SR/16000,np.arange(len(x)),x).astype('float32')
            s,_=m.transcribe(z16,word_timestamps=True);json.dump([[y.word.strip(),round(float(y.start),3),round(float(y.end),3)] for z in s for y in z.words],open(j,'w'))
        x,_=sf.read(q);w=json.load(open(j));d=len(x)/SR
    else:
        miss.append(k);ws=l['text'].split();n=np.array([len(z)+2.2 for z in ws]);d=float(n.sum()/15.5);x=np.zeros(int(d*SR));e=np.cumsum(n)/n.sum()*d;w=[[z,round(float(b-c/n.sum()*d),3),round(float(b),3)] for z,b,c in zip(ws,e,n)]
    L[k]={'a':round(t,3),'b':round(t+d,3)}
    tx=l['text'].split();n=[norm(y[0]) for y in w];tot=sum(len(norm(z)) for z in tx)
    # слова сценария на распознанные времена
    # опоры: точные совпадения по порядку (SequenceMatcher); между ними — по доле букв
    from difflib import SequenceMatcher
    nt=[norm(z) for z in tx];an={}
    for o in SequenceMatcher(None,nt,n,autojunk=False).get_matching_blocks():
        for h in range(o.size):an[o.a+h]=w[o.b+h][1]
    ti=np.zeros(len(tx));cl=np.cumsum([0]+[len(z)+1 for z in nt]);ks=sorted(an);X=[-1e-3]+[cl[h] for h in ks]+[cl[-1]];Y=[w[0][1]]+[an[h] for h in ks]+[w[-1][2]]
    # неузнанный кусок (число) начинается там, где кончилось последнее узнанное слово
    ends={h:next((y[2] for y in w if y[1]==an[h]),an[h]) for h in ks}
    for h in range(len(tx)):
        if h in an:ti[h]=an[h];continue
        pv=max((q for q in ks if q<h),default=None);nx=min((q for q in ks if q>h),default=None)
        a0=ends[pv] if pv is not None else w[0][1];b0=an[nx] if nx is not None else w[-1][2];c0=cl[pv+1] if pv is not None else 0;c1=cl[nx] if nx is not None else cl[-1]
        st=[y[1] for y in w if a0-.02<=y[1]<b0-.02];a0=st[0] if st else a0;ti[h]=a0+(b0-a0)*(cl[h]-c0)/max(1,c1-c0)
    ti=np.maximum.accumulate(ti)
    W+=[{'w':z,'t0':round(t+float(c),3),'t1':round(t+float(c)+.3,3),'l':k} for z,c in zip(tx,ti)]
    if p:
        sa=[norm(z) for z in l['say'].replace('-',' ').split()];sb=[norm(z) for y in w for z in y[0].replace('-',' ').split()]
        bad=[z for z in sa if z and z not in sb]
        if bad:rep.append(f"{k}: нет [{' '.join(bad)}] | слышно: {' '.join(y[0] for y in w)}")
    g=[];cs=[]
    for h,q in enumerate(tx):
        g.append({'w':q,'t0':round(t+float(ti[h]),3)});last=h+2==len(tx) or (h+1<len(tx) and re.search(r'[.,:;?!]$',tx[h+1]))
        if re.search(r'[.:;?!]$',q) or (re.search(r',$',q) and len(g)>1) or ((len(g)>=6 or sum(len(z['w'])+1 for z in g)>32) and not last):cs.append(g);g=[]
    if g:cs.append(g)
    for h,g in enumerate(cs):caps.append({'w':g,'a':round(g[0]['t0']-.05,3),'b':round(cs[h+1][0]['t0']-.05 if h+1<len(cs) else t+d+.2,3)})
    gp=CH.get(k,.3);out+=[x,np.zeros(int(gp*SR))];t+=d+gp
W.sort(key=lambda y:y['t0']);sf.write(V+'film.wav',np.concatenate(out),SR);dur=round(round(t*30)/30,3)
open(R+'/src/film/tl.js','w').write('const TL='+json.dumps({'dur':dur,'L':L,'W':W,'caps':caps},ensure_ascii=False));json.dump({'dur':dur,'L':L,'W':W},open(R+'/src/film/tl.json','w'),ensure_ascii=False)
ff=R+'/assets/ff/';J=lambda f:open(R+'/assets/img/'+f).read()
open(R+'/src/film/data.js','w').write('const CLIPS='+open(ff+'clips.json').read()+',HZ='+J('hormuz_h.json')+',FD='+J('fordow_h.json')+',JS={};')
print(f'длина {dur} с = {dur/60:.1f} мин; не озвучено {len(miss)}:',' '.join(miss));print('\n'.join(rep))

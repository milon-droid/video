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
    a=np.cumsum([0]+[len(z) for z in n[:-1]])/max(1,sum(map(len,n)));b=np.cumsum([0]+[len(norm(z)) for z in tx[:-1]])/tot
    ti=np.interp(b,a,[y[1] for y in w]);j=0
    for h,z in enumerate(tx):
        for g in range(j,min(j+6,len(n))):
            if n[g]==norm(z):ti[h]=w[g][1];j=g+1;break
    ti=np.maximum.accumulate(ti);
    W+=[{'w':y[0],'t0':round(t+y[1],3),'t1':round(t+y[2],3),'l':k} for y in w];nw={norm(y[0]) for y in w}
    W+=[{'w':z,'t0':round(t+float(c),3),'t1':round(t+float(c)+.3,3),'l':k} for z,c in zip(tx,ti) if norm(z) not in nw]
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

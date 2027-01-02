"""Голос → дорожка, слова, монтажный лист. ~/.venvs/qwentts/bin/python src/timeline.py"""
import json,os,re,subprocess,glob
import numpy as np, soundfile as sf
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));V=R+'/assets/vo/';SP=1.12;GAP={'a1':.34,'a2':.3,'a3':.34,'a4':.34};LEAD=.55
T={l['id']:l for l in json.load(open(R+'/vo/p2.json'))['lines']};ORD=['a1','a2','a3','a4','a6']
from faster_whisper import WhisperModel
m=WhisperModel('small.en',compute_type='int8');SR=24000;out=[np.zeros(int(LEAD*SR))];t=LEAD;L={};W=[]
for k in ORD:
    p=V+('p2/' if k in('a2','a6') else 'p1/')+k+'.wav';q=f'/tmp/{k}_f.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-af',f'atempo={SP},silenceremove=start_periods=1:start_threshold=-46dB,areverse,silenceremove=start_periods=1:start_threshold=-46dB,areverse','-ar',str(SR),'-ac','1',q],check=True)
    x,_=sf.read(q);d=len(x)/SR;z16=np.interp(np.arange(int(len(x)*16000/SR))*SR/16000,np.arange(len(x)),x).astype('float32');s,_=m.transcribe(z16,word_timestamps=True,initial_prompt=T[k]['text']);w=[y for z in s for y in z.words]
    print(k,round(d,2),' '.join(y.word.strip() for y in w));L[k]={'a':t,'b':t+d}
    W+=[{'w':y.word.strip(),'t0':round(t+y.start,3),'t1':round(t+y.end,3),'l':k} for y in w];out+=[x,np.zeros(int(GAP.get(k,.9)*SR))];t+=d+GAP.get(k,.9)
sf.write(R+'/assets/vo/track.wav',np.concatenate(out),SR);dur=round(t,2)
def at(l,pat,n=0):
    z=[y for y in W if y['l']==l and re.search(pat,y['w'],re.I)]
    if len(z)<=n: raise SystemExit(f'нет слова {pat} в {l}')
    return round(z[n]['t0'],3)
a=lambda k:L[k]['a']; f=lambda x:round(round(x*30)/30,4)
X={'st':at('a1','strikes'),'across':at('a1','across'),'ans':at('a1','Iran',1),'mis':at('a1','missiles'),'un':at('a1','United'),'isr':at('a1','Israel'),'why':a('a2'),'ans2':at('a2','answer'),'y53':a('a3'),'coup':at('a3','coup'),'rem':at('a3','removed'),'y79':a('a4'),'topp':at('a4','toppled'),'stud':at('a4','Students'),'held':at('a4','held'),'d444':at('a4','444|four|400',0),'p':a('a6'),'teh':at('a6','Tehran')}
MISS=[] if os.path.exists(R+'/assets/img/tlv1.jpg') else ['tlv']
S=[['blast',0,1.0,'cut'],['hit',1.0,X['un']+.05,'cut'],['sea1',X['un']+.05,X['isr']+.1,'cut'],['launch',X['isr']+.1,X['st']-.35,'cut'],['hit2',X['st']-.35,X['across']+.1,'zoom'],['map1',X['across']+.1,X['mis'] if not MISS else L['a1']['b']+.1,'zoom' if MISS else 'cut']]
if not MISS:S.append(['tlv',X['mis'],L['a1']['b']+.15,'cut'])
S+=[['teh',S[-1][2],X['ans2']-.1,'zoom'],['back',X['ans2']-.1,X['y53']-.55,'cut'],['old',X['y53']-.55,X['y53']+.35,'zoom'],['street',X['y53']+.35,X['coup']-.05,'cut'],['coup',X['coup']-.05,X['rem']-.1,'cut'],['mos',X['rem']-.1,X['y79']-.1,'zoom'],['rev',X['y79']-.1,X['topp']-.05,'cut'],['shah',X['topp']-.05,X['stud']-.1,'cut'],['gate',X['stud']-.1,X['held']-.05,'zoom'],['host',X['held']-.05,X['p']-.12,'zoom'],['posA',X['p']-.12,X['teh']-.1,'cut'],['posB',X['teh']-.1,dur,'cut']]
S=[[k,f(x),f(y),z] for k,x,y,z in S]
num=lambda s:s
caps=[]
for k in ORD:                                                                    # слова сценария ложатся на распознанные времена
    tx=T[k]['text'].split();w=[y for y in W if y['l']==k];g=[]
    ti=np.interp(np.cumsum([0]+[len(re.sub(r'\W','',T_)) for T_ in tx[:-1]]),np.cumsum([0]+[len(re.sub(r'\W','',y['w'])) for y in w[:-1]]) if 0 else np.linspace(0,sum(len(re.sub(r'\W','',q)) for q in tx),len(w),endpoint=False),[y['t0'] for y in w])
    n=[re.sub(r'\W','',y['w']).lower() for y in w];j=0
    for i,q in enumerate(tx):                                                    # точное совпадение важнее оценки
        z=re.sub(r'\W','',q).lower()
        for h in range(j,min(j+5,len(n))):
            if n[h]==z: ti[i]=w[h]['t0'];j=h+1;break
    ti=np.maximum.accumulate(ti)
    for i,q in enumerate(tx):
        g.append({'w':q,'t0':round(float(ti[i]),3)})
        last=i+2==len(tx) or (i+1<len(tx) and re.search(r'[.,:?]$',tx[i+1]))
        if re.search(r'[.,:?]$',q) or ((len(g)>=4 or sum(len(z['w']) for z in g)>17) and not last):caps.append({'w':g,'a':g[0]['t0']-.05,'l':k});g=[]
    if g:caps.append({'w':g,'a':g[0]['t0']-.05,'l':k})
for i,q in enumerate(caps):q['b']=min(caps[i+1]['a'] if i+1<len(caps) else 1e9,L[q['l']]['b']+.2)
fr={k:len(glob.glob(f'{R}/assets/fr/{k}/*.jpg')) for k in os.listdir(R+'/assets/fr')}
J={'dur':f(dur),'L':L,'W':W,'shots':S,'at':{k:x for k,x,_,_ in S},'caps':caps,'fr':fr,'miss':MISS,'answer':X['ans'],'why':X['why'],'ruler':X['ans2'],'hookEnd':X['ans2']-.1,'y53':X['y53']+.35,'y79':X['y79']-.1,'d444':X['d444'],'pA':X['p'],'pB':X['teh']-.1,
 'years':[[0,2027],[X['ans2']-.1,1953,X['y53']-X['ans2']],[X['y79']-.1,1979,.9],[X['p']-.12,2027,1.0]],
 'tags':([[S[5][1],'January 1–2, 2027','Video: U.S. Central Command (released by the US military)'],[S[6][1],'Where blasts were reported','Iranian state media, AP, BBC · January 2, 2027']]+([] if MISS else [[S[7][1],'Tel Aviv, February 28, 2026','Photo: MoserB, CC0 · archive, first day of the war']])+[[999,'Tehran, March 2026','Photo: Avash Media, CC BY 4.0 · archive']])}
open(R+'/src/timeline.js','w').write('window.TL='+json.dumps(J,ensure_ascii=False));json.dump(J,open(R+'/src/timeline.json','w'),ensure_ascii=False)
print('длина',dur,'планов',len(S));[print(k,x,y,round(y-x,2),z) for k,x,y,z in S];print(' | '.join(' '.join(z['w'] for z in q['w']) for q in caps))

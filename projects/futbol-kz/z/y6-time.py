"""Тайминг «Итогов» по голосу: вставки (заставка, рубрики, флаг), таймы ровно по 45 с на часах, +8 → src/y6time.json и public/mix/Y6-vo.wav"""
import json,re,subprocess,numpy as np
SR=48000;L=json.load(open('../voice/y5.json'));W=json.load(open('public/vo/words.json'))
def dec(k):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'public/vo/Y5{k}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'f4')
A={k:dec(k) for k in L};P=[]
for k,v in L.items():
    w=W['Y5'+k]['words'];i=0
    for cap,sp in v:
        n=len([x for x in sp.split() if x!='—']);P.append({'k':k,'cap':cap,'w':w[i:i+n]});i+=n
def quiet(k,t,r=.13):  # самое тихое место рядом с границей
    a=A[k];h=int(.02*SR);c=[(float(np.abs(a[int(x*SR):int(x*SR)+h]).mean()),x) for x in np.arange(max(0,t-r),t+r,.005) if (x+.02)*SR<len(a)];return min(c)[1]+.01
for i,p in enumerate(P):
    first=i==0 or P[i-1]['k']!=p['k'];last=i==len(P)-1 or P[i+1]['k']!=p['k']
    p['a']=0. if first else P[i-1]['b'];p['b']=len(A[p['k']])/SR if last else quiet(p['k'],(p['w'][-1]['e']+P[i+1]['w'][0]['s'])/2)
ix=lambda s:next(i for i,p in enumerate(P) if s in p['cap'])
STING=1.5;T=1.0
ins={0:[('sting',STING)],ix('сенбейсің'):[('t1',T)],ix('әлем чемпионы'):[('t2',T)],ix('ренжідің'):[('t3',T)],ix('теледидардан'):[('t4',T)],ix('өзіміздікі'):[('flag',1.5)]}
half,add,end=ix('ренжідің'),ix('сегіз адым'),len(P)
def tempo(i,j):
    s=sum(p['b']-p['a'] for p in P[i:j]);x=sum(d for q in range(i,j) for n,d in ins.get(q,[]) if n!='sting');return s/(45-x)
TP=[tempo(0,half)]*half+[tempo(half,add)]*(add-half)+[1.1]*(end-add);print('темп',TP[0],TP[half])
out=[];t=0.;runs=[]
for i,p in enumerate(P):
    if i==add: out.append({'id':'add','a':t,'d':.6});t+=.6
    d=(p['b']-p['a'])/TP[i];cw=p['cap'].replace('*','').split();sw=p['w'];f=lambda x:max(0,(x-p['a'])/TP[i])
    cl=lambda s:re.sub(r'[^\w-]','',s.lower());ws=[None]*len(cw);j=0
    for q,c in enumerate(cw):
        for z in range(j,len(sw)):
            if cl(sw[z]['w'])==cl(c) and cl(c):ws[q]=f(sw[z]['s']);j=z+1;break
    kn=[(-1,0.)]+[(q,x) for q,x in enumerate(ws) if x is not None]+[(len(cw),d)]
    ws=[round(float(np.interp(q,[a for a,_ in kn],[b for _,b in kn])),3) if x is None else round(x,3) for q,x in enumerate(ws)];ws[0]=min(ws[0],.05)
    out.append({'id':'p','cap':p['cap'],'a':t,'d':d,'ws':ws});runs.append((p['k'],p['a'],p['b'],t,TP[i]));t+=d
    for n,x in ins.get(i,[]):out.append({'id':n,'a':t,'d':x});t+=x
total=round((47+48+4-1+2)*30)/30 if 0 else 45+45+8+STING
out[-1]['d']+=max(0,total-t);print('конец речи',round(t,2),'длина',total)
N=int(total*SR);V=np.zeros(N,'f4');g=[]
for r in runs:   # склеиваем соседние фразы, если между ними нет вставки
    if g and g[-1][0]==r[0] and abs(g[-1][2]-r[1])<1e-6 and abs(g[-1][3]+(g[-1][2]-g[-1][1])/g[-1][4]-r[3])<1e-3 and g[-1][4]==r[4]:g[-1][2]=r[2]
    else:g.append(list(r))
for k,a,b,s,q in g:
    x=A[k][int(a*SR):int(b*SR)].copy();f=int(.008*SR);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={q}','-f','f32le','-'],input=x.tobytes(),capture_output=True).stdout,'f4')
    i=int(s*SR);y=y[:N-i];V[i:i+len(y)]+=y
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','public/mix/Y6-vo.wav'],input=V.tobytes())
for o in out:o['a']=round(o['a'],3);o['d']=round(o['d'],3)
json.dump(out,open('src/y6time.json','w'),ensure_ascii=False,indent=0)
for o in out:print(round(o['a'],2),round(o['d'],2),o['id'],o.get('cap',''))

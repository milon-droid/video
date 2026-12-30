"""Y7: порядок фраз (новые Y7 + прежние Y5) → src/y7time.json и public/mix/Y7-vo.wav. Запуск из remotion2"""
import json,re,subprocess,numpy as np
SR=48000;W=json.load(open('public/vo/words.json'));P={}
for pre,f in(('Y5','../voice/y5.json'),('Y7','../voice/y7n.json')):
    for k,v in json.load(open(f)).items():
        w=W[pre+k]['words'];i=0;q=[]
        for cap,sp in v:
            n=len([x for x in sp.split() if x!='—']);q.append((cap,w[i:i+n]));i+=n
        assert i==len(w),(pre,k,i,len(w))
        for j,(cap,ws) in enumerate(q):
            a=max(0,ws[0]['s']-.05) if j==0 else max(ws[0]['s']-.05,(q[j-1][1][-1]['e']+ws[0]['s'])/2);b=ws[-1]['e']+.09
            if j+1<len(q):b=min(b,(ws[-1]['e']+q[j+1][1][0]['s'])/2+.01)
            P[cap.replace('*','')]=dict(f=pre+k,cap=cap,w=ws,a=a,b=b)
def g(s):
    r=[p for c,p in P.items() if s in c];assert len(r)==1,(s,len(r));return r[0]
# '#id:сек' — вставка без голоса; '=id:фраза' — карточка главы с голосом; '|' в конце — пауза после темы
S='''Сабыр түбі|.12
2026 соны|.1
#sting:1.5
#c1:1.15
Арсенал чемпиондықты
Наурызда
Қақпашы
ГОООЛ|.25
Мамырда|.12
Он бір күннен
мүлт кетті|.12
Бірақ Еуропаны|.3
Кейн де күтті
Жұрт|.15
73 гол
күліп көрсін|.3
=c2:ешкім күткен жоқ|.2
Комо тоғыз
быт-шытын|.3
үш «Б»
Бермуд|.45
=c3:Кейбірі|.2
мундиальді 12
он адаммен
жүйке|.12
тағы төрт|.35
Ситидің
115 айыптың 114-і дәлелденді@Y7
Жазасын|.35
=c4:Ал екеуін|.2
әлем чемпионы|.15
Месси құрамамен|.12
Роналду 23|.35
=c5:Бұл баланы|.12
#flag:1.5
Челсиге
есебін ашты|.3
Мыңыншы|.25
Ал сен келер'''.split('\n')
C={}
def dec(k):
    if k not in C:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'public/vo/{k}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'f4');v=x[np.abs(x)>.01];C[k]=x*(.09/float(np.sqrt((v*v).mean())))
    return C[k]
T=1.1;t=0.;out=[];V=np.zeros(SR*120,'f4')
for l in S:
    l,_,pz=l.partition('|');pz=float(pz or .06)
    if l[0]=='#':
        n,d=l[1:].split(':');out.append({'id':n,'a':t,'d':float(d)});t+=float(d);continue
    c=None
    if l[0]=='=':c,l=l[1:].split(':')
    if l.endswith('@Y7'):p=[q for k,q in P.items() if q['f'][:2]=='Y7' and '115' in k][0]
    else:p=g(l)
    x=dec(p['f'])[int(p['a']*SR):int(p['b']*SR)].copy();h=int(.012*SR);x[:h]*=np.linspace(0,1,h);x[-h:]*=np.linspace(1,0,h)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={T}','-f','f32le','-'],input=x.tobytes(),capture_output=True).stdout,'f4')
    i=int(t*SR);V[i:i+len(y)]+=y;d=len(y)/SR+pz
    cw=p['cap'].replace('*','').split();cl=lambda s:re.sub(r'[^\w-]','',s.lower());sw=p['w'];F=lambda s:max(0,(s-p['a'])/T);ws=[None]*len(cw);j=0
    for q,w in enumerate(cw):
        for z in range(j,len(sw)):
            if cl(sw[z]['w'])==cl(w) and cl(w):ws[q]=F(sw[z]['s']);j=z+1;break
    kn=[(-1,0.)]+[(q,x) for q,x in enumerate(ws) if x is not None]+[(len(cw),d-pz)]
    ws=[round(float(np.interp(q,[a for a,_ in kn],[b for _,b in kn])),3) if x is None else round(x,3) for q,x in enumerate(ws)];ws[0]=min(ws[0],.05)
    out.append({'id':c or 'p','cap':p['cap'],'a':t,'d':d,'ws':ws});t+=d
end=round((out[-1]['a']+4.1)*30)/30;out[-1]['d']=end-out[-1]['a'];V=V[:int(end*SR)]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','public/mix/Y7-vo.wav'],input=V.tobytes())
for o in out:o['a']=round(o['a'],3);o['d']=round(o['d'],3)
json.dump(out,open('src/y7time.json','w'),ensure_ascii=False,indent=0)
for o in out:print(round(o['a'],2),round(o['d'],2),o['id'],o.get('cap',''))

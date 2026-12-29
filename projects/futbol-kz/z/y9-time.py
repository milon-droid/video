"""Y9: вся озвучка заново (voice/y9.json), резка только по настоящей тишине → src/y9time.json и public/mix/Y9-vo.wav. Запуск из remotion2"""
import json,re,subprocess,numpy as np
SR=48000;W=json.load(open('public/vo/words.json'));P=[];C={}
def dec(k):
    if k not in C:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'public/vo/{k}.mp3','-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,'f4');v=x[np.abs(x)>.01];C[k]=x*(.09/float(np.sqrt((v*v).mean())))
    return C[k]
def quiet(k):
    x=dec(k);e=np.sqrt(np.convolve(x*x,np.ones(960)/960,'same')[::480]);return e<.0125
def add(k,rows):
    w=W[k]['words'];q=quiet(k);i=0;R=[]
    for cap,sp in rows:
        n=len([x for x in sp.split() if x!='—']);R.append((cap,w[i:i+n]));i+=n
    assert i==len(w),(k,i,len(w));N=len(q);cut=[0.]
    for (c,a),(d,b) in zip(R,R[1:]):
        m=(a[-1]['e']+b[0]['s'])/2;lo,hi=int((m-.75)*100),int((m+.4)*100);best=(0,0);st=None
        for z in range(max(0,lo),min(N,hi)+1):
            on=z<min(N,hi) and q[z]
            if on and st is None:st=z
            if not on and st is not None:best=max(best,(z-st,st));st=None
        assert best[0]>=20,(c,best);cut.append((best[1]/100,(best[1]+best[0])/100))
    last=N-1
    while q[last]:last-=1
    first=0
    while q[first]:first+=1
    for j,(cap,ws) in enumerate(R):
        a=first/100 if j==0 else cut[j][1];b=last/100+.01 if j+1==len(R) else cut[j+1][0];P.append(dict(f=k,cap=cap,w=ws,a=max(0,a-.05),b=b+.07))
D=json.load(open('../voice/y9.json'))
for k,v in D.items():add('Y9'+k,v)
add('YN2',[['Неймар, Нойер, Мане — *олар да кетті*','Нэймар, Нойер, Мане — олар да кетті.']]);nm=P.pop()
P=[nm if p['cap'].startswith('Неймар') else p for p in P]
card={'Жыл батырлары':'t1','Жылдың сенсациясы':'t2','Жылдың ред флагы':'t3','Құрмет':'t4','Қазақ футболы':'t5'};pz={'t1':.3,'t2':.3,'t3':.3,'t4':.25,'t5':.05}
PZ={'бес қағазда':.4,'болды':.18,'қызылға':.12,'мүлт':.15,'қатарынан* алды':.3,'күлетін':.14,'Алтын доп':.1,'көрсін':.3,'құлатты':.3,'шығарды':.25,'бірінші орында':.25,'Бермуд':.3,'тоқтатты':.3,'114-і':.25,'он жетіншіге':.28,'үйлерінде':.3,'126 гол':.25,'рекорд*':.2,'олар да':.3,'есебін':.25,'соңғы':.12,'сүрінді':.2,'бір де бір':.35,'не күтеміз':.75,'үшінші кубогын':.4,'мыңыншы':.4,'Челси үшін':.4,'қандай жаза':.35,'Пікірге':.55}
S=[]
for p in P:
    if 'Комодан' in p['cap']:continue  # отзыв 17: убрать Комо у МЮ
    t=p['cap'].replace('*','');c=card.get(t);z=pz[c] if c else next((v for k,v in PZ.items() if k in p['cap']),.07);S.append((c,p,z))
    if 'бес қағазда' in t:S.append(('#sting',1.5,0))
    if c=='t5':S.append(('#flag',1.45,0))
T=1.15;t=0.;out=[];V=np.zeros(SR*120,'f4')
for c,p,pz in S:
    if c and c[0]=='#':out.append({'id':c[1:],'a':t,'d':float(p)});t+=float(p);continue
    x=dec(p['f'])[int(p['a']*SR):int(p['b']*SR)].copy();h=int(.025*SR);x[:h]*=np.linspace(0,1,h);x[-h:]*=np.linspace(1,0,h)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={T}','-f','f32le','-'],input=x.tobytes(),capture_output=True).stdout,'f4')
    i=int(t*SR);V[i:i+len(y)]+=y;d=len(y)/SR+pz
    cw=p['cap'].replace('*','').split();cl=lambda s:re.sub(r'[^\w-]','',s.lower());sw=p['w'];F=lambda s:max(0,(s-p['a'])/T);ws=[None]*len(cw);j=0
    for q,w in enumerate(cw):
        for z in range(j,len(sw)):
            if cl(sw[z]['w'])==cl(w) and cl(w):ws[q]=F(sw[z]['s']);j=z+1;break
    kn=[(-1,0.)]+[(q,x) for q,x in enumerate(ws) if x is not None]+[(len(cw),d-pz)]
    ws=[round(float(np.interp(q,[a for a,_ in kn],[b for _,b in kn])),3) if x is None else round(x,3) for q,x in enumerate(ws)];ws[0]=min(ws[0],.05)
    out.append({'id':c or 'p','cap':p['cap'],'a':t,'d':d,'ws':ws});t+=d
end=round((out[-1]['a']+3.1)*30)/30;out[-1]['d']=end-out[-1]['a'];V=V[:int(end*SR)]
subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','public/mix/Y9-vo.wav'],input=V.tobytes())
for o in out:o['a']=round(o['a'],3);o['d']=round(o['d'],3)
json.dump(out,open('src/y9time.json','w'),ensure_ascii=False,indent=0)
for o in out:print(round(o['a'],2),round(o['d'],2),o['id'],o.get('cap',''))

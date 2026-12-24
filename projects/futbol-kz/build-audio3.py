"""Звук минутных L1–L10. Из корня репо: python3 projects/futbol-kz/build-audio3.py [L1 …]. Голос + скачанная музыка (дроп на начало нужной реплики,
на перемотках играет задом наперёд) + эффекты по видам кадров + эффекты и трибуны из отрывков. Выход: remotion2/public/mix/<id>.wav, <id>-nomusic.wav"""
import sys,os,json,subprocess,re,importlib.util
import numpy as np
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'projects/futbol-kz');sp=importlib.util.spec_from_file_location('ba','projects/futbol-kz/build-audio.py');B=importlib.util.module_from_spec(sp);sp.loader.exec_module(B)
from scripts3 import L as SC
P,R,SR,SRC=B.P,B.R,B.SR,B.SRC;L,BOOM,WH,DR,SL,POP,KICK,NET=B.L,B.BOOM,B.WH,B.DR,B.SL,B.POP,B.KICK,B.NET
T3=json.load(open(f'{P}/remotion2/src/timeline3.json'))
def cues(x,i):
    s,e,k,p=x['s'],x['e'],x['k'],x['p'];d=e-s;o=[]
    if k=='rew': o=[L(s,'digital-corrupt',.7,.8,'start'),L(s+.1,'whoosh-slow-medium',.7,1.3,'start')]+[L(s+.15+j*.11,'click-toggle-off-medium',.45,1.6-j*.05) for j in range(int((d-.2)/.11))]
    if k=='photo': o=[L(s+.02,'mechanical-shutter-heavy',.7),SL(s+.22,.5)]+([L(s+.3,'notification-success-chime',.45)] if p.get('cup') else [])
    if k=='num': o=[WH(s,.4),SL(s+.22,.6)]+([L(s+.45+j*.98,'move-bounce',.5) for j in range(int((d-.3)/.98))] if p.get('ball') else [])+([L(s+j*.5,'click-latch-firm',.5,1+.1*(j%2)) for j in range(int(d/.5))] if p.get('clock') else [])+([L(s+j*.33,'mechanical-shutter-heavy',.35,1.2) for j in range(1,int(d/.33))] if p.get('rec') else [])
    if k=='stad':
        c=p['cam'];o=[SL(s+.22,.5)]
        if c in('fly','crowd'): o+=[L(s,'whoosh-slow-medium',.5,1,'start')]
        if c=='goal': o+=[*KICK(s+.15),*NET(s+.75)]
        if c in('long','wall'): o+=[*KICK(s+.3),*NET(s+1.12)]
        if c=='spot': o+=[L(s+j*.8,'bass-808-medium',.4) for j in range(int(d/.8))]
    if k=='score': o=([DR(s+.05,.8),L(s+.1,'notification-success-chime',.5),SL(s+.2)] if p.get('goal') else [L(s+j*.14,'click-latch-firm',.4,1+.1*(j%2)) for j in range(int(d*.8/.14))])
    if k=='pile': o=[L(s+.25,'whoosh-slow-medium',.5,1,'start'),POP(s+.5,.6)]+([L(s+.35+j*.09,'click-hover-firm',.4,.8+j*.05) for j in range(13)] if p['one']==2 else [])
    if k=='tower':
        c=p['cam'];o=[SL(s+.22,.5)]
        if c in('up','climb'): o+=[L(s,'whoosh-slow-medium',.7,.8,'start')]+[L(s+.2+j*.1,'click-hover-firm',.35,.7+j*.035) for j in range(int((d-.4)/.1))]
        if c=='grow': o+=[L(s+.15+j*.06,'pop-medium-bubble',.35,.7+j*.04) for j in range(20)]
        if c=='bai': o+=[DR(s+.15,.6),L(s+1.05,'impact-heavy-hard',.8,.8)]
        if c=='lay': o+=[L(s+.1+j*.07,'move-bounce',.3,.8+j*.03) for j in range(20)]
        if c=='top': o+=[POP(s+.12*j,.5,.9+j*.07) for j in range(8)]
    if k=='jump':
        m=p['m'];o=[SL(s+.15,.4)]
        if m in('rise','tease'): o+=[L(s+.1,'whoosh-slow-medium',.8,1,'start')]
        if m=='run': o+=[L(s+.1+j*.349,'impact-deep-soft',.6,1+.1*(j%2)) for j in range(int(d/.349))]
        if m=='cross': o+=[*KICK(s+.03,.7),L(s+.1,'whoosh-medium-soft',.6)]
        if m=='hang': o+=[*KICK(s+.3,.9),BOOM(s+.3,.6)]
        if m=='orbit': o+=[L(s,'digital-scan-clear',.4,1,'start')]
        if m=='door': o+=[L(s+.35,'impact-heavy-firm',.6,1.2),L(s+.55,'impact-heavy-firm',.6,1.2)]
    if k=='road': o=[L(s,'whoosh-fast-hard',.6,.8),L(s+.9,'impact-heavy-hard',.7,.9)]+([POP(s+1+j*.09,.4,.9+j*.06) for j in range(8)] if p['v']==992 else [])
    if k=='vs': o=[WH(s,.6),SL(s+.28,.6)]+([L(s+.4+j*.05,'click-hover-firm',.35,.9+j*.03) for j in range(20)]+[L(s+1.6,'impact-heavy-hard',.9),L(s+1.65,'notification-success-ding-ding',.5)] if p.get('win') else [])
    if k=='lie': o=([L(s+.14,'impact-heavy-hard',1,.8),L(s,'digital-corrupt',.6,1,'start'),BOOM(s+.14,.7)] if p['st']==2 else [L(s,'digital-decrypt',.5,.6,'start')] if p['st']==3 else [L(s+j*.16,'writing-chalk-tick',.45 if p['st'] else .25,1+.15*(j%3)) for j in range(int(d/.16))]+[POP(s,.4)])
    if k=='parts': o=[POP(s+.05+j*.045,.3,.8+j*.03) for j in range(18)]+[SL(s+.5)]
    if k=='six': o=[POP(s+j*.13,.5,.8+j*.1) for j in range(6)]+[L(s+.8+j*.63,'move-bounce',.5) for j in range(int((d-.8)/.63))]
    if k=='rank': m=min(1.2,d*.7-.5);o=[L(s+.05,'oc-PAPRRip_PaperTear_OS_01',.4,1.3),L(s+.28,'impact-heavy-hard',.8,1 if p['p']!=1 else .7)]+[POP(s+.5+j/p['n']*m,.38,.8+j*.025) for j in range(p['n'])]+[SL(s+.5+m+.05,.5)]
    if k=='bars': o=[L(s+j*.03,'click-hover-firm',.4,.6+j*.03) for j in range(25)]+[SL(s+1.25,.6)]
    if k=='split': o=[WH(s+.1,.6),L(s+.38,'impact-heavy-firm',.7,.9)]
    if k=='court': o=[L(s+.32,'impact-heavy-hard',1,.75),L(s+.32,'impact-deep-hard',.7)]+([L(s+.72,'impact-heavy-hard',1,.75),L(s+.72,'impact-deep-hard',.7)] if p['st'] else [])
    return o
def go(v):
    V=T3[v];D=round(V['dur']*30)/30;N=int(D*SR);vo=np.zeros((N,2),np.float32);cu=[];am=np.zeros((N,2),np.float32);rms,put,dec,run=B.rms,B.put,B.dec,B.run
    def line(i,at,dur,spd):
        x=dec(f'{R}/vo/{i}.mp3',0,None,f'atempo={spd},highpass=f=70')[:int((dur+.05)*SR)];k=min(len(x),900);x[-k:]*=np.linspace(1,0,k)[:,None];put(vo,x*(.13/rms(x[np.abs(x).max(1)>.02])),at)
    def crowd(s,ss,g,t0,t1):
        c=f'{P}/music/amb3-{s}-{int(ss)}.m4a'
        if not os.path.exists(c): run('ffmpeg','-v','error','-y','-ss',str(ss),'-i',f'{SRC}/amb/{s}.mp3','-vn','-t','20.2','-c:a','aac','-b:a','128k',c)
        x=dec(c,0,t1-t0);x*=.16*g/rms(x);q=min(len(x)//3,4800);x[:q]*=np.linspace(0,1,q)[:,None];x[-q:]*=np.linspace(1,0,q)[:,None];put(am,x,t0)
    for l in V['lines']: line(l['id'],l['at'],l['dur'],V['speed'])
    for c in V['clips']:
        f,d,a=c['f'],c['dur'],c['at'];cu.append(WH(a,.5))
        for l in B.T[c['src']]['lines']:
            if l['id'] in c['lines']: line(l['id'],a+l['at']-f,l['dur'],c['speed'])
        cu+=[dict(q,t=round(q['t']-f+a,2)) for q in B.C[c['src']] if f<=q['t']<f+d-.12]
        for s,ss,g,t0,t1 in B.AMB.get(c['src'],[]):
            t0,t1=max(t0,f),min(t1,f+d)
            if t1-t0>.4: crowd(s,ss,g*.8,t0-f+a,t1-f+a)
    for i,x in enumerate(V['shots']):
        cu+=cues(x,i)
        if x['k']=='stad': crowd('foot',10+i*3,.22,x['s'],x['e'])
        if x['k']=='photo' and(x['p'].get('cup') or x['p'].get('conf')) or x['k']=='score' and x['p'].get('home') or x['k']=='rank' and x['p']['p']==1: crowd('cheer',2+(i%3)*18,.4,x['s'],x['e'])
    h=np.array([np.abs(vo[i:i+480]).max()>.03 for i in range(0,N,480)],float);d=np.zeros_like(h);g=0
    for i,q in enumerate(h): g+=(q-g)*(.35 if q>g else .035);d[i]=g
    d=np.interp(np.arange(N),np.arange(len(d))*480,d)[:,None]
    f0,m,si=SC[v]['mus'];key=next((l['at'] for l in V['lines'] if l['id']==f'{v}-{si}'),None) or next(c['at'] for c in V['clips']);cut=f'{P}/music/{v}-{f0}.m4a'
    if not os.path.exists(cut): run('ffmpeg','-v','error','-y','-ss',str(max(0,m-key)),'-i',f'{SRC}/mus/{f0}.mp3','-vn','-t','62','-c:a','aac','-b:a','160k',cut)
    mu=np.zeros((N,2),np.float32);x=dec(cut);x=x[:N];dur=len(x)/SR
    if len(x)<N-int(max(0,key-m)*SR)-SR:  # трек короче ролика: повтор с нахлёстом
        F=SR;y=x.copy();y[-F:]*=np.linspace(1,0,F)[:,None];z=x[int(8.5*SR):].copy();z[:F]*=np.linspace(0,1,F)[:,None];n=np.zeros((len(y)+len(z)-F,2),np.float32);n[:len(y)]+=y;n[len(y)-F:]+=z;x=n
    put(mu,x,max(0,key-m))
    w=SR*2;env=np.array([rms(mu[max(0,i-w):i+w]) for i in range(0,N,SR//2)]);env=np.interp(np.arange(N),np.arange(len(env))*(SR//2),env)[:,None];mu*=np.clip(.1/np.maximum(env,1e-3),.4,3)*.6+.4*.1/rms(mu)
    for x in V['shots']:
        if x['k']=='hush': i,j=int(x['s']*SR),int(x['e']*SR);q=np.ones(j-i);n=min(2400,(j-i)//3);q[:n]=np.linspace(1,x['p'].get('g',.08),n);q[n:-n]=x['p'].get('g',.08);q[-n:]=np.linspace(x['p'].get('g',.08),1,n);mu[i:j]*=q[:,None]
        if x['k']=='rew': i,j=int(x['s']*SR),int(x['e']*SR);mu[i:j]=mu[i:j][::-1]
    mu*=(1-.8*d);mu[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None];am*=(1-.65*d)
    cu=[dict(q,t=max(0,round(q['t'],2))) for q in cu if q['t']<D-.05];json.dump(cu,open(f'{P}/sfx/{v}.json','w'),ensure_ascii=False);run('python3','tools/sfx.py',f'{P}/sfx/{v}.json','-o',f'{P}/sfx/{v}.wav','--duration',str(N/SR));fx=dec(f'{P}/sfx/{v}.wav');os.remove(f'{P}/sfx/{v}.wav');z=np.zeros_like(vo);put(z,fx,0);z*=min(1,.5/(np.abs(z).max()+1e-6))*(1-.55*d);r=[]
    on=d[:,0]>.8;G=min(1,rms(vo[on])/rms((mu+am+z)[on])/3.16);mu,am,z=[q*(1-(1-G)*d) for q in(mu,am,z)]  # голос громче фона минимум на 10 дБ
    for name,mm in((v,1),(v+'-nomusic',0)):
        o=f'{R}/mix/{name}.wav';B.wav(o+'.t.wav',(vo+mu*mm+am+z)*.7);I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-i',o+'.t.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
        run('ffmpeg','-v','error','-y','-i',o+'.t.wav','-af',f'volume={-13.6-I}dB,alimiter=limit=0.84:level=0:attack=3:release=60','-ar',str(SR),o);os.remove(o+'.t.wav');s=subprocess.run(['ffmpeg','-i',o,'-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr;r+=[re.findall(r'I:\s+(-?[\d.]+) LUFS',s)[-1],re.findall(r'Peak:\s+(-?[\d.]+)',s)[-1]]
    on=d[:,0]>.8;return v,r,'голос−фон',round(20*np.log10(rms(vo[on])/rms((mu+am+z)[on])),1),'эффектов',len(cu)
if __name__=='__main__':
    with ProcessPoolExecutor(4) as ex:
        for q in ex.map(go,sys.argv[1:] or T3): print(*q)

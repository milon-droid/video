# голос выпуска: vo/svet1-raw → assets/vo/svet1/<id>.wav + src/svet/v1/vo.json (длина, губы, слова). python3 scripts/vo-svet.py [темп]
import json,os,re,subprocess,sys,tempfile,numpy as np,soundfile as sf
R=os.path.abspath(os.path.dirname(os.path.abspath(__file__))+'/../..'); NM=os.environ.get('NM','svet1'); RAW,OUT=R+f'/vo/{NM}-raw/',R+f'/assets/vo/{NM}/'; os.makedirs(OUT,exist_ok=True); SP=float(sys.argv[1]) if len(sys.argv)>1 else 1.14
L=json.load(open(R+f'/vo/{NM}.json'))['lines']; D={}; F=R+'/remotion/src/al/vo5.json'; OLD=json.load(open(F)) if NM in('svet5','svet6','svet7','svet8','svet9','svet10','svet11') and os.path.exists(F) else {}; L=[l for l in L if os.path.exists(RAW+l['id']+'.wav')]
def vad(a,sr): fr=int(sr*.01); db=np.array([20*np.log10(np.sqrt(np.mean(a[k:k+fr]**2))+1e-9) for k in range(0,len(a),fr)]); return fr,db>db.max()-40
for l in L:
    k=l['id']; a,sr=sf.read(RAW+k+'.wav'); a=a if a.ndim==1 else a.mean(1); fr,v=vad(a,sr); ix=np.where(v)[0]; keep=[]; run=0
    for i in range(max(0,ix[0]-3),min(len(v),ix[-1]+7)):
        run=0 if v[i] else run+1
        if run<=22: keep.append(i)
    t=tempfile.mktemp('.wav'); sf.write(t,np.concatenate([a[i*fr:(i+1)*fr] for i in keep]),sr); o=OUT+k+'.wav'
    subprocess.run(['ffmpeg','-v','error','-y','-i',t,'-af',f'atempo={SP},highpass=f=75,equalizer=f=3200:t=q:w=1:g=2,deesser=i=0.4,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=90,aresample=48000','-ac','1',o],check=True)
    x,s=sf.read(o); f2,w=vad(x,s); m=np.repeat(w,f2)[:len(x)]; x=x*10**(-17.5/20)/np.sqrt(np.mean(x[:len(m)][m]**2)); x=np.tanh(x/.8)*.8; sf.write(o,x,s)
    y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',o,'-ac','1','-ar','16000','-af','highpass=f=120,lowpass=f=4000','-f','f32le','-'],capture_output=True).stdout,np.float32); h=16000//30
    r=np.array([np.sqrt(np.mean(y[max(0,i*h-320):i*h+320]**2)+1e-12) for i in range(len(y)//h+1)]); db=20*np.log10(r); e=np.clip((db-np.percentile(db,95)+30)/30,0,1)**1.6
    D[k]={'dur':round(len(x)/s,3),'env':[round(float(z),2) for z in np.convolve(e,[.25,.5,.25],'same')],'text':l['text']}
# слова по тишине: каждая пауза ≥ .13 с — граница слов; раскладка с самым ровным темпом (знак препинания у паузы — плюс). words.py на числах съезжал
from functools import lru_cache
def align(x,s,text):
    f,v=vad(x,s); dt=f/s; ix=np.where(v)[0]; i0,i1=ix[0],ix[-1]+1; gaps=[]; i=i0
    while i<i1:
        j=i
        while j<i1 and not v[j]: j+=1
        if (j-i)*dt>=.13: gaps.append((i*dt,j*dt))
        i=j+1
    T=[t for t in text.split() if t!='—']; N=len(T); syl=[max(1,len(re.findall('[аеёиоуыэюя]',t.lower())))+.25*len(re.findall('[бвгджзклмнпрстфхцчшщ]',t.lower())) for t in T]; seg=[]; a=i0*dt
    for g in gaps: seg.append((a,g[0])); a=g[1]
    seg.append((a,i1*dt)); C=np.concatenate([[0],np.cumsum(syl)]); R=sum(q-p for p,q in seg)/C[-1]
    @lru_cache(None)
    def go(k,n):  # сегменты k.. покрывают слова n..
        if k==len(seg): return (0,()) if n==N else (1e9,())
        best=(1e9,())
        for m in range(n,N+1):
            d=seg[k][1]-seg[k][0]; e=(C[m]-C[n])*R; c=(d-e)**2/(d+.1)*6; end=m<N and m>n
            if end: c+=0 if T[m-1][-1] in '.?!,' else 1.1
            if m==n: c+=.8
            r=go(k+1,m); 
            if c+r[0]<best[0]: best=(c+r[0],((n,m),)+r[1])
        return best
    cost,P=go(0,0); w=[0]*N
    for (p,q),(n,m) in zip(seg,P):
        for z in range(n,m): w[z]=p+(q-p)*(C[z]-C[n])/(C[m]-C[n])
    print('  '+' | '.join(' '.join(T[n:m])+f' {p:.2f}–{q:.2f}' for (p,q),(n,m) in zip(seg,P)),'· цена',round(cost,2)); return w
W={}
for k in D: x,s=sf.read(OUT+k+'.wav'); W[k]=align(x,s,D[k]['text'])
# паузы под картинку: перед словом n вставить тишину (телеграф, секундомер — успеть прочесть)
INS={} if NM!='svet1' else {'e4':[(1,.35)],'e6':[(4,.3),(11,.6),(19,1.1)],'e7':[(11,.75)]}
for k,Q in INS.items():
    x,s=sf.read(OUT+k+'.wav'); f,v=vad(x,s); add=0; e=D[k]['env']; w=W[k]=[float(q) for q in W[k]]
    for n,g in Q:
        a,b=int((w[n-1]+.12)*100),int((w[n]+.12)*100); best=(0,a); i=a
        while i<b:
            j=i
            while j<min(b,len(v)) and not v[j]: j+=1
            best=max(best,(j-i,i)); i=j+1
        c=(best[1]+best[0]/2)/100; print(k,'пауза',round(c,2),'тишина была',best[0]/100); x=np.concatenate([x[:int(c*s)],np.zeros(int(g*s)),x[int(c*s):]]); h=int(c*30); e[h:h]=[0.0]*round(g*30); w[n:]=[q+g for q in w[n:]]; w[n]=max(w[n],c+g); v=np.concatenate([v[:int(c*100)],np.zeros(int(g*100),bool),v[int(c*100):]])
    sf.write(OUT+k+'.wav',x,s); D[k]['dur']=round(len(x)/s,3)
for k in D: D[k]['words']=[round(float(x),3) for x in W[k]]; n=len([x for x in D[k]['text'].split() if x!='—']); print(k,D[k]['dur'],n,len(W[k]))
D={**OLD,**D}; json.dump(D,open(R+'/remotion/src/'+('al/vo5.json' if NM in('svet5','svet6','svet7','svet8','svet9','svet10','svet11') else 'svet/'+('v1' if NM=='svet1' else 'v2')+({'svet1v3':'/vo3.json','svet1v4':'/vo4.json'}[NM] if NM in('svet1v3','svet1v4') else '/vo.json')),'w'),ensure_ascii=False); print('сумма',round(sum(d['dur'] for d in D.values()),1))

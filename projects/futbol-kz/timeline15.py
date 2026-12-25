# Нарезка голоса по словам и тайминг GP/GL → timeline10.json. Кусок = слова [с, по) исходника; края — в паузах, с коротким затуханием
import json,os,subprocess
from scripts15 import R
SP=1.33;G=.07
P=dict(pf=.02,li=.1,h=.05,kc=1.9,br=.05,me=.08,ya=.12,pm=0,mk=.05,pk=.35,b1=1.4,rj=.1,b2=.12,b3=.42,ac=.05,mu=.1,tb=.12,qd=.05,ru=.12,wy=.1,eu=.03,tr=.12,ab=.05,sn=.12);INS=3.02 # INS — живая реплика Гарри и Месси (только GL)
F='remotion2/public/vo/';W=json.load(open(F+'words.json'));O=json.load(open('remotion2/src/timeline10.json'))
for v,r in R.items():
    t=.1;L=[]
    for key,src,i,j in r['seg']:
        A=W[src]['words'];j=min(j,len(A));q=A[i:j];id=src
        if i or j<len(A):
            id=f'GPs-{src}-{i}-{j}';s0=max(0,q[0]['s']-.05,A[i-1]['e'] if i else 0);s1=min(q[-1]['e']+.12,A[j]['s']-.02) if j<len(A) else W[src]['dur']
            if not os.path.exists(F+id+'.mp3'): subprocess.run(['ffmpeg','-v','error','-y','-i',F+src+'.mp3','-af',f'atrim={s0:.3f}:{s1:.3f},asetpts=N/SR/TB,afade=t=in:d=0.015,afade=t=out:st={s1-s0-.04:.3f}:d=0.04','-c:a','libmp3lame','-b:a','192k',F+id+'.mp3'],check=True)
            q=[dict(w=x['w'],s=round(x['s']-s0,3),e=round(x['e']-s0,3)) for x in q];W[id]=dict(dur=round(s1-s0,3),words=q)
        w=W[id];L.append(dict(id=id,key=key,src=src,off=i,at=round(t,3),dur=round(min(w['dur'],q[-1]['e']+.15)/SP,3),words=[dict(w=x['w'],s=round(t+x['s']/SP,3),e=round(t+x['e']/SP,3)) for x in q]))
        t=L[-1]['words'][-1]['e']+G+P.get(key,0)+(INS if v=='GL' and key=='me' else 0)
    assert all(q[0]['w'][0].isupper() for q in [l['words'] for l in L]),[l['words'][0]['w'] for l in L if not l['words'][0]['w'][0].isupper()] # кусок обязан начинаться с начала фразы
    O[v]=dict(speed=SP,dur=round(round((t-G+.55)*30)/30,4),lines=L);print(v,O[v]['dur'],' '.join(f"{l['key']}:{l['at']:.1f}" for l in L))
json.dump(W,open(F+'words.json','w'),ensure_ascii=False);json.dump(O,open('remotion2/src/timeline10.json','w'),ensure_ascii=False)

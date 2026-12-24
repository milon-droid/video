# Тайминг минутных роликов: новые реплики + отрывки готовых роликов → remotion2/src/timeline3.json
import json
from scripts3 import L
W=json.load(open('remotion2/public/vo/words.json'));T=json.load(open('remotion2/src/timeline.json'));O={}
fr=lambda x:round(round(x*30)/30,4)
def build(k,v,SP,GAP,log=0):
    t=0;lines=[];clips=[];shots=[];n=len(v['seg'])
    for i,s in enumerate(v['seg']):
        if s[0]=='x':
            _,src,a,b=s;q=T[src]['lines'];x=[l for l in q if int(l['id'].split('-')[1])>=a and int(l['id'].split('-')[1])<=b]
            f=fr(max(0,x[0]['words'][0]['s']-.03));e=x[-1]['words'][-1]['e'];nx=[l['at'] for l in q if l['at']>e]
            d=fr(min((T[src]['dur'] if i==n-1 else e+.14),nx[0]-.02 if nx else T[src]['dur'])-f)
            clips.append(dict(src=src,f=f,at=t,dur=d,lines=[l['id'] for l in x],speed=T[src]['speed']));t=fr(t+d);continue
        w=W[f'{k}-{i}'];a0=t+(.02 if i==0 else GAP*.5);ws=[dict(w=x['w'],s=round(a0+x['s']/SP,3),e=round(a0+x['e']/SP,3)) for x in w['words']];d=min(w['dur'],w['words'][-1]['e']+.15)/SP
        lines.append(dict(id=f'{k}-{i}',at=round(a0,3),dur=round(d,3),words=ws));end=fr(a0+d+GAP*.5+(1.3 if i==n-1 else 0));st=[];p=0
        for wd,kind,pr in s[2]:
            j=next((j for j in range(p,len(ws)) if ws[j]['w'].lower().startswith(wd.lower())),None)
            if j is None and log: print('НЕТ СЛОВА',k,i,wd,[x['w'] for x in ws])
            p=j if j is not None else p;st.append([t if not st else fr(ws[p]['s']-.06),kind,pr])
        for q,(s0,kind,pr) in enumerate(st): shots.append(dict(s=s0,e=st[q+1][0] if q+1<len(st) else end,k=kind,p=pr))
        t=end
    if not log: return t
    O[k]=dict(speed=SP,dur=t,lines=lines,clips=clips,shots=shots)
    print(k,v['name'],round(t,1),'планов',len(shots),'отрывки',round(sum(c['dur'] for c in clips),1),'короткие',[(x['k'],round(x['e']-x['s'],2)) for x in shots if x['e']-x['s']<.55],'длинные',[(x['k'],round(x['e']-x['s'],1)) for x in shots if x['e']-x['s']>4.5])
for k,v in L.items():  # темп голоса и паузы подбираются под минуту (55–60 с), но не медленнее естественного
    SP,GAP=next(((a,b) for a,b in((1.0,.45),(1.0,.35),(1.03,.3),(1.06,.25),(1.1,.2),(1.12,.15)) if build(k,v,a,b)<=60),(1.12,.12));build(k,v,SP,GAP,1)
json.dump(O,open('remotion2/src/timeline3.json','w'),ensure_ascii=False)

# Тайминг коротких N1a–N7c (≤ 20 с) → remotion2/src/timeline5.json
import json
from scripts5 import N
PAUSE={('N4a',1):.5,('N4a',2):.5,('N4b',2):.4,('N1c',3):.7,('N3c',1):.3}
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in N.items():
    def build(SP,G):
        t=.05;L=[]
        for i in range(len(v['seg'])):
            w=W[f'{k}-{i}'];L.append(dict(id=f'{k}-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/SP,3),words=[dict(w=x['w'],s=round(t+x['s']/SP,3),e=round(t+x['e']/SP,3)) for x in w['words']]))
            t=L[-1]['words'][-1]['e']+G+PAUSE.get((k,i),0)
        return L,round(round((t-G+1.3)*30)/30,4)
    for SP,G in((1,.45),(1,.35),(1.04,.28),(1.08,.22),(1.12,.18),(1.16,.14),(1.2,.1)):
        L,d=build(SP,G)
        if d<=19.9: break
    O[k]=dict(speed=SP,dur=d,lines=L);print(k,d,SP,end=' | ')
json.dump(O,open('remotion2/src/timeline5.json','w'),ensure_ascii=False)

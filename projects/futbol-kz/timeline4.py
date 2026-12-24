# Тайминг M1–M7 → remotion2/src/timeline4.json. SKIP — реплики, снятые ради минуты
import json
from scripts4 import M
SKIP={'M1':[3],'M3':[12],'M7':[11]}
PAUSE={('M4',7):.5,('M4',5):.5,('M2',9):.7,('M4',8):.35}  # драматические паузы после реплики
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in M.items():
    ids=[i for i in range(len(v['seg'])) if i not in SKIP.get(k,[])]
    def build(SP,G):
        t=.05;L=[]
        for i in ids:
            w=W[f'{k}-{i}'];L.append(dict(id=f'{k}-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/SP,3),words=[dict(w=x['w'],s=round(t+x['s']/SP,3),e=round(t+x['e']/SP,3)) for x in w['words']]))
            t=L[-1]['words'][-1]['e']+G+PAUSE.get((k,i),0)
        return L,round(round((t-G+1.5)*30)/30,4)
    for SP,G in((1,.35),(1.03,.3),(1.05,.26),(1.07,.22),(1.09,.2),(1.11,.17)):
        L,d=build(SP,G)
        if d<=61.5: break
    O[k]=dict(speed=SP,dur=d,lines=L);print(k,v['name'],d,SP)
json.dump(O,open('remotion2/src/timeline4.json','w'),ensure_ascii=False)

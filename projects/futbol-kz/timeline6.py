# Тайминг партии 6 → remotion2/src/timeline6.json (паузы для загадок и поворотов)
import json
from scripts6 import R
G={'Q1':.55,'Q2':.45,'Q3':.45}
PAUSE={('C1',6):.9,('C1',7):.35,('B1',5):.8,('B1',3):.3,('K1',0):.3,('S1',0):.35,('S1',4):.3}
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in R.items():
    SP,g=1.06,G.get(k,.3);t=.1;L=[]
    for i in range(len(v['seg'])):
        w=W[f'{k}-{i}'];L.append(dict(id=f'{k}-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/SP,3),words=[dict(w=x['w'],s=round(t+x['s']/SP,3),e=round(t+x['e']/SP,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+g+PAUSE.get((k,i),0)
    O[k]=dict(speed=SP,dur=round(round((t-g+(2.2 if k[0]=='Q' else 1.6))*30)/30,4),lines=L);print(k,O[k]['dur'],end=' | ')
json.dump(O,open('remotion2/src/timeline6.json','w'),ensure_ascii=False)

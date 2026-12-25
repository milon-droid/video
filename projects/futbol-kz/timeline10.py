# Тайминг партии 10 (DS — Сатпаев, KM — чек Комо) → remotion2/src/timeline10.json. P — пауза после фразы
import json
from scripts10 import R
G=.14;SP=dict(DS=1.2,KM=1.2)
P=dict(DS={1:.35,2:.2,4:.15,6:.35,7:2.1,8:.2,11:.2,12:.2,13:.25},KM={0:.45,1:.35,2:.3,4:.2,5:.25,6:.5,7:.35,8:.25,9:4.6,10:.5,11:.3})
END=dict(DS=1.9,KM=2.0)
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in R.items():
    t=.12;L=[]
    for i in range(len(v['seg'])):
        w=W[f'{k}w-{i}'];s=SP[k];L.append(dict(id=f'{k}w-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/s,3),words=[dict(w=x['w'],s=round(t+x['s']/s,3),e=round(t+x['e']/s,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P[k].get(i,0)
    O[k]=dict(speed=SP[k],dur=round(round((t-G+END[k])*30)/30,4),lines=L);print(k,O[k]['dur']);[print('  ',i,l['at'],round(l['words'][-1]['e'],2),' '.join(x['w'] for x in l['words'])) for i,l in enumerate(L)]
json.dump(O,open('remotion2/src/timeline10.json','w'),ensure_ascii=False)

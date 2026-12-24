# Тайминг партии 9 (QZ v3, BD v3) → remotion2/src/timeline9.json. P — пауза после фразы (отсчёт, логотип, вставка со звуком)
import json
from scripts9 import R
G=.15;SP=dict(QZ=1.22,BD=1.2)
P=dict(QZ={0:.1,1:2.2,2:.8,4:3.5,5:.3,6:2.2,7:.7,9:.45,10:2.2,11:.7,13:.4,14:.2},BD={0:2.3,1:.15,2:.1,4:.25,5:.1,6:.15,8:.3,9:.35,10:6.7,11:5.2,12:.2})
END=dict(QZ=1.7,BD=2.6)
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in R.items():
    t=.12;L=[]
    for i in range(len(v['seg'])):
        w=W[f'{k}w-{i}'];s=SP[k];L.append(dict(id=f'{k}w-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/s,3),words=[dict(w=x['w'],s=round(t+x['s']/s,3),e=round(t+x['e']/s,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P[k].get(i,0)
    O[k]=dict(speed=SP[k],dur=round(round((t-G+END[k])*30)/30,4),lines=L);print(k,O[k]['dur']);[print('  ',i,l['at'],round(l['words'][-1]['e'],2),' '.join(x['w'] for x in l['words'])) for i,l in enumerate(L)]
json.dump(O,open('remotion2/src/timeline9.json','w'),ensure_ascii=False)

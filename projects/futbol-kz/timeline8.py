# Тайминг партии 8 (QZ v2, BD) → remotion2/src/timeline8.json. P — пауза после фразы (отсчёт, логотип, вставка со звуком)
import json
from scripts8 import R
G=.17;SP=dict(QZ=1.24,BD=1.2)
P=dict(QZ={0:.1,3:1.9,4:.75,5:3.75,6:.35,9:1.9,10:.75,11:.3,14:1.9,15:.75,16:.25,17:.5},BD={0:2.75,1:.1,3:.25,4:.35,5:.5,6:.15,7:.45,8:.4})
END=dict(QZ=1.6,BD=3.4)
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in R.items():
    t=.12;L=[]
    for i in range(len(v['seg'])):
        w=W[f'{k}v-{i}'];s=SP[k];L.append(dict(id=f'{k}v-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/s,3),words=[dict(w=x['w'],s=round(t+x['s']/s,3),e=round(t+x['e']/s,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P[k].get(i,0)
    O[k]=dict(speed=SP[k],dur=round(round((t-G+END[k])*30)/30,4),lines=L);print(k,O[k]['dur'],[(l['at'],l['words'][-1]['e']) for l in L])
json.dump(O,open('remotion2/src/timeline8.json','w'),ensure_ascii=False)

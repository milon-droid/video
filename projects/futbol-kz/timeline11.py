# Тайминг партии 11 (EN — Дастан в Англии, KM — чек v3) → remotion2/src/timeline10.json (KM перезаписан, DS остаётся в истории git)
import json
from scripts11 import R,vid
G=.13;SP=dict(EN=1.25,KM=1.24)
P=dict(EN={0:.3,1:.15,2:3.0,3:.25,4:.15,5:.1,6:.3,7:.4,8:2.5,9:.1,10:.4,11:.35,12:.3,13:.4,14:.3,15:.3},KM={0:.4,1:.3,2:.2,4:.1,5:.15,6:.25,7:.2,8:.25,9:.3,10:.2,11:2.1,12:.9,13:.3,14:.2,15:.55})
END=dict(EN=2.0,KM=2.0)
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in R.items():
    t=.12;L=[]
    for i in range(len(v['seg'])):
        n=vid(k,i);w=W[n];s=SP[k];L.append(dict(id=n,at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/s,3),words=[dict(w=x['w'],s=round(t+x['s']/s,3),e=round(t+x['e']/s,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P[k].get(i,0)
    O[k]=dict(speed=SP[k],dur=round(round((t-G+END[k])*30)/30,4),lines=L);print(k,O[k]['dur']);[print('  ',i,l['at'],round(l['words'][-1]['e'],2),' '.join(x['w'] for x in l['words'])) for i,l in enumerate(L)]
json.dump(O,open('remotion2/src/timeline10.json','w'),ensure_ascii=False)

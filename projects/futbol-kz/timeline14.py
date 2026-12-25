# Тайминг партии 14 (GP v3) → remotion2/src/timeline10.json
import json
from scripts14 import R
G=.12;SP=dict(GP=1.33)
P=dict(GP={0:.1,1:.3,2:.2,3:.35,4:3.05,5:.05,6:.4,7:.15,8:.2,9:.15,10:.9,11:.15,12:.3,13:.12,14:.3,15:.3,16:.12,17:.5,18:.1,19:.35})
END=dict(GP=1.6)
W=json.load(open('remotion2/public/vo/words.json'));O=json.load(open('remotion2/src/timeline10.json'))
for k,v in R.items():
    t=.12;L=[]
    for i,q in enumerate(v['seg']):
        w=W[q['id']];s=SP[k];L.append(dict(id=q['id'],at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/s,3),words=[dict(w=x['w'],s=round(t+x['s']/s,3),e=round(t+x['e']/s,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P[k].get(i,0)
    O[k]=dict(speed=SP[k],dur=round(round((t-G+END[k])*30)/30,4),lines=L);print(k,O[k]['dur']);[print('  ',i,l['at'],round(l['words'][-1]['e'],2),len(l['words']),' '.join(x['w'] for x in l['words'])) for i,l in enumerate(L)]
json.dump(O,open('remotion2/src/timeline10.json','w'),ensure_ascii=False)

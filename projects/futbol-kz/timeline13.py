# Тайминг партии 13 (GP) → добавляется в remotion2/src/timeline10.json
import json
from scripts13 import R,vid
G=.13;SP=dict(GP=1.3)
P=dict(GP={0:.12,1:.25,2:.12,3:3.0,4:.15,5:.12,6:.12,7:.55,8:.35,9:.55,10:.35,11:.12,12:.5})
END=dict(GP=1.5)
W=json.load(open('remotion2/public/vo/words.json'));O=json.load(open('remotion2/src/timeline10.json'))
for k,v in R.items():
    t=.12;L=[]
    for i in range(len(v['seg'])):
        n=vid(k,i);w=W[n];s=SP[k];L.append(dict(id=n,at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/s,3),words=[dict(w=x['w'],s=round(t+x['s']/s,3),e=round(t+x['e']/s,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P[k].get(i,0)
    O[k]=dict(speed=SP[k],dur=round(round((t-G+END[k])*30)/30,4),lines=L);print(k,O[k]['dur']);[print('  ',i,l['at'],round(l['words'][-1]['e'],2),' '.join(x['w'] for x in l['words'])) for i,l in enumerate(L)]
json.dump(O,open('remotion2/src/timeline10.json','w'),ensure_ascii=False)

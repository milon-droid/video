# Тайминг партии 7 (квиз) → remotion2/src/timeline7.json. После 3-й подсказки — пауза на отсчёт, после ответа — пауза на кадры клуба
import json
from scripts7 import R
SP=1.2;G=.2;P={0:.1,3:2.6,4:.5,7:2.6,8:1.3,11:2.6,12:1.7,14:.15}
W=json.load(open('remotion2/public/vo/words.json'));O={}
for k,v in R.items():
    t=.12;L=[]
    for i in range(len(v['seg'])):
        w=W[f'{k}-{i}'];L.append(dict(id=f'{k}-{i}',at=round(t,3),dur=round(min(w['dur'],w['words'][-1]['e']+.15)/SP,3),words=[dict(w=x['w'],s=round(t+x['s']/SP,3),e=round(t+x['e']/SP,3)) for x in w['words']]))
        t=L[-1]['words'][-1]['e']+G+P.get(i,0)
    O[k]=dict(speed=SP,dur=round(round((t-G+1.7)*30)/30,4),lines=L);print(k,O[k]['dur'],[(l['at'],l['words'][-1]['e']) for l in L])
json.dump(O,open('remotion2/src/timeline7.json','w'),ensure_ascii=False)

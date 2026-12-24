# Единый тайминг: голос ускорен в SPEED раз, пауза перед репликой — GAP. Картинка: src/timeline.json, звук: build-audio.py
import json
from scripts2 import S
W=json.load(open('remotion2/public/vo/words.json'));SPEED=1.12
# пауза перед каждой репликой; '-' — реплика не используется; tail — хвост
G={'f1':([0,.2,.2,.15,1.5],.35),'f2':([0,.9,.25,.3],1.6),'f3':([.15,.15,.15,.15,.15],1.0),'f4':([0,.15,.25,.35,.25],.8),'f5':([0,.15,.2,.25],1.4),'f6':([0,2.5,.1,1.9,'-',.15,'-'],.5),
'g1':([0,.25,.2,.2,.2],.8),'g2':([0,.2,.25,.3],1.0),'g3':([0,.3,.2,.3],1.0),'g4':([0,.25,.2,.25,.4],1.0),'g5':([0,.25,.25,.25],1.2),'g6':([0,.1,1.7,.25,1.6],.8)}
T={}
for k,(gs,tail) in G.items():
    SP=SPEED
    while True:  # ролик не длиннее 19,9 с
        t=0;L=[]
        for i,g in enumerate(gs):
            if g=='-': continue
            w=W[f'{k}-{i}'];t+=g;last=w['words'][-1]['e'];d=min(w['dur'],last+.15)/SP
            L.append(dict(id=f'{k}-{i}',at=round(t,3),dur=round(d,3),words=[dict(w=x['w'],s=round(t+x['s']/SP,3),e=round(t+x['e']/SP,3)) for x in w['words']]));t+=d
        if t+tail<=19.9 or SP>1.24: break
        SP+=.01
    T[k]=dict(speed=round(SP,2),dur=round(t+tail,2),lines=L)
json.dump(T,open('remotion2/src/timeline.json','w'),ensure_ascii=False)
if __name__=='__main__':
    for k,v in T.items(): print(k,v['speed'],v['dur'],[l['at'] for l in v['lines']],'!!' if v['dur']>20 else '')

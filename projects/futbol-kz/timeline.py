# Единый тайминг для картинки (src/timeline.json) и звука (build-audio.py)
import json
from scripts2 import S
W=json.load(open('remotion2/public/vo/words.json'))
AT={'f1':([0,3.3,8.2,12.8,17.65],23),'f2':([0,5.6,9.6,14.6],20.5),'f3':([.2,4.6,7.7,13.2,18.55],21),'f4':([0,5.5,9.1,11.9,15.9],21),'f5':([0,3.95,7.8,13.1],20),'f6':([0,6.35,10.8,14.1,17.6,21.2,25.8],27.6)}
T={k:dict(dur=d,lines=[dict(at=a,dur=W[f'{k}-{i}']['dur'],id=f'{k}-{i}',words=[dict(w=w['w'],s=round(a+w['s'],3),e=round(a+w['e'],3)) for w in W[f'{k}-{i}']['words']]) for i,a in enumerate(A)]) for k,(A,d) in AT.items()}
json.dump(T,open('remotion2/src/timeline.json','w'),ensure_ascii=False)
if __name__=='__main__':
    for k,v in T.items():
        for l in v['lines']: print(l['id'],' '.join(f"{w['w']}@{w['s']:.1f}" for w in l['words']))
        for a,b in zip(v['lines'],v['lines'][1:]): assert a['at']+a['dur']<=b['at']+.05,(a['id'],a['at']+a['dur'],b['at'])

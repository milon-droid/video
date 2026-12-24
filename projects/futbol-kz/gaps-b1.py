"""B1 v3: раздвигает озвучку паузами под реплики фильма. python3 gaps-b1.py (повторный запуск безопасен: исходник хранится в orig)."""
import json,copy
P='remotion2/src/timeline6.json';T=json.load(open(P));O=T['B1'].get('orig') or {k:T['B1'][k] for k in('dur','lines')}
G=[[0,1.0],[13.62,2.35],[26.39,3.15],[41.99,2.75]]  # [где в озвучке, сколько секунд вставить]
sh=lambda t:round(t+sum(d for a,d in G if t>=a),3)
B=copy.deepcopy(T['B1']);B['lines']=copy.deepcopy(O['lines']);B['orig']=O;B['gaps']=G
for l in B['lines']:
    l['at']=sh(l['at'])
    for w in l['words']: d=w['e']-w['s'];w['s']=sh(w['s']);w['e']=round(w['s']+d,3)
B['dur']=67.8;T['B1']=B;json.dump(T,open(P,'w'),ensure_ascii=False);print([l['at'] for l in B['lines']])

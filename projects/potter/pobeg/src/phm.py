"""Модели Poly Haven целиком (blend 1k + фактуры). python3 -I phm.py <папка big/ph> имена…"""
import json,sys,os,urllib.request as U
from concurrent.futures import ThreadPoolExecutor as P
B=sys.argv[1]; g=lambda u:U.urlopen(U.Request(u,headers={'User-Agent':'video-research/1.0'}),timeout=60).read()
def one(n):
    d=json.loads(g('https://api.polyhaven.com/files/'+n))['blend']['1k']['blend']; F={f'{n}_1k.blend':d['url'],**{k:v['url'] for k,v in d['include'].items()}}
    for k,u in F.items():
        p=os.path.realpath(f'{B}/{n}/{k}'); assert p.startswith(os.path.realpath(B)); os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(g(u))
    return n
print(list(P(6).map(one,sys.argv[2:])))

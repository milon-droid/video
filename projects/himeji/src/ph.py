import json,sys,os,urllib.request as U
from concurrent.futures import ThreadPoolExecutor as P
B=sys.argv[1]; g=lambda u:U.urlopen(U.Request(u,headers={'User-Agent':'video-research/1.0'}),timeout=60).read()
def one(n):
    d=json.loads(g('https://api.polyhaven.com/files/'+n)); k=next(x for x in d if x.lower().startswith('diff')); u=d[k]['2k']['jpg']['url']; p=f'{B}/{n}/textures'; os.makedirs(p,exist_ok=True); open(f'{p}/{n}_diff_2k.jpg','wb').write(g(u)); return n
print(list(P(4).map(one,sys.argv[2:])))

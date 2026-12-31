"""Модели Poly Haven (CC0): python3 -I ph-get.py <папка ph> имя… — кладёт <имя>/<имя>_1k.blend с текстурами"""
import json, os, sys, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
O = sys.argv[1]; G = lambda u: U.urlopen(U.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
def one(n):
    d = json.loads(G(f'https://api.polyhaven.com/files/{n}'))['blend']['1k']['blend']; L = [(f'{n}_1k.blend', d['url'])] + [(k, v['url']) for k, v in d.get('include', {}).items()]
    for p, u in L:
        f = os.path.normpath(os.path.join(O, n, p)); assert f.startswith(os.path.normpath(O) + os.sep); os.makedirs(os.path.dirname(f), exist_ok=True)
        if not os.path.exists(f): open(f, 'wb').write(G(u))
    return n, len(L)
with ThreadPoolExecutor(6) as P:
    for r in P.map(one, sys.argv[2:]): print(*r)

# модели Poly Haven (CC0): PH=<папка>/ python3 scripts/phget.py Television_01 …
import json,os,sys,urllib.request as U,concurrent.futures as F
R=os.environ.get('PH','ph/')
def g(u):
    q=U.Request(u,headers={'User-Agent':'Mozilla/5.0 asset-fetch'}); return U.urlopen(q,timeout=60).read()
def one(a):
    res='1k'
    try:
        d=json.loads(g('https://api.polyhaven.com/files/'+a)); f=d['gltf'][res]['gltf']; os.makedirs(R+a,exist_ok=True); L=[(a+'.gltf',f['url'],f['size'])]+[(k,v['url'],v['size']) for k,v in f['include'].items()]
        for k,u,s in L:
            p=os.path.normpath(R+a+'/'+k); assert p.startswith(R+a+'/')
            if os.path.exists(p): continue
            os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(g(u))
        return a,round(sum(s for *_,s in L)/1e6,1)
    except Exception as e: return a,repr(e)[:90]
with F.ThreadPoolExecutor(8) as x: [print(*r) for r in x.map(one,sys.argv[1:])]

import sys,json,os,urllib.request as u
from concurrent.futures import ThreadPoolExecutor as P
B=sys.argv[1]
def g(url,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    r=u.Request(url,headers={'User-Agent':'blender-fetch'}); d=u.urlopen(r,timeout=50).read(); open(p,'wb').write(d); return len(d)
def one(a):
    try:
        j=json.load(u.urlopen(u.Request(f'https://api.polyhaven.com/files/{a}',headers={'User-Agent':'blender-fetch'}),timeout=30))
        if 'blend' in j:
            f=j['blend']['1k']['blend']; n=g(f['url'],f'{B}/{a}/{a}_1k.blend')
            for k,v in f['include'].items(): n+=g(v['url'],f'{B}/{a}/{k}')
            return a,n//1000
    except Exception as e: return a,repr(e)[:80]
print(list(P(8).map(one,sys.argv[2:])))

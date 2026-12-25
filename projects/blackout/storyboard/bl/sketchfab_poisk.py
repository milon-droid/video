import json,gzip,urllib.request,urllib.parse,sys
from concurrent.futures import ThreadPoolExecutor
P=json.load(gzip.open('/opt/obj/p.json.gz'))
def q(t):
    R=[]; u='https://api.sketchfab.com/v3/search?'+urllib.parse.urlencode(dict(type='models',q=t,downloadable='true',count=24))
    for _ in range(4):
        try: d=json.load(urllib.request.urlopen(u,timeout=30))
        except Exception as e: R.append(str(e)); break
        R+=[(m['uid'],m['name'][:46],m['faceCount'],m['user']['username'],(m.get('license') or {}).get('label','')) for m in d['results'] if m['uid'] in P]; u=d.get('next')
        if not u: break
    return t,R
for t,R in ThreadPoolExecutor(4).map(q,sys.argv[1:]):
    print('##',t); [print('  ',*r) if isinstance(r,tuple) else print('  !',r) for r in R[:9]]

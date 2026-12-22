import json,gzip,urllib.request,urllib.parse,sys
from concurrent.futures import ThreadPoolExecutor
P=json.load(gzip.open('/opt/obj/p.json.gz'))
def q(s):
    out=[];u='https://api.sketchfab.com/v3/search?'+urllib.parse.urlencode({'type':'models','q':s,'downloadable':'true','count':24,'sort_by':'-likeCount'})
    for _ in range(5):
        try:d=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'sb/1.0'}),timeout=40))
        except Exception as e: out.append(('ERR',str(e)));break
        for m in d['results']:
            if m['uid'] in P: out.append((m['uid'],m['name'][:44],(m.get('license') or {}).get('label','?'),m['faceCount'],m['likeCount'],m['user']['username']))
        u=d.get('next')
        if not u:break
    return s,out
for s,o in ThreadPoolExecutor(6).map(q,sys.argv[1:]):
    print('##',s); [print('  ',*x) for x in o[:9]]

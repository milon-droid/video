import sys,re,urllib.request,urllib.parse,concurrent.futures as cf,io,html,hashlib
from PIL import Image
H={'User-Agent':'Mozilla/5.0'}
def g(u,t=25): return urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u,safe=':/?&=%,+~@;!()*'),headers=H),timeout=t).read()
def page(a):
    n,u=a.split('=',1)
    try: s=html.unescape(g(u).decode('utf8','ignore'))
    except Exception as e: return [(n,'ERR '+str(e)[:60])]
    L=[]
    for m in re.findall(r'(?:https?:)?(?://|/)[^"\'\s<>()\\]+?\.(?:jpe?g|png|webp)(?:\?[^"\'\s<>()\\]*)?',s):
        x=urllib.parse.urljoin(u,m)
        if x not in L and not re.search(r'logo|icon|avatar|flag|sprite|emoji|banner',x,re.I): L.append(x)
    return [(n,x) for x in L[:28]]
J=[q for r in cf.ThreadPoolExecutor(8).map(page,sys.argv[1:]) for q in r]
def dl(a):
    n,u=a
    if u.startswith('ERR'): return n+' '+u
    try:
        b=g(u,15);m=Image.open(io.BytesIO(b))
        if min(m.size)<380: return
        f=f"ph2/{n}-{hashlib.md5(u.encode()).hexdigest()[:5]}.jpg";m.convert('RGB').save(f,quality=94)
    except Exception: pass
for r in cf.ThreadPoolExecutor(12).map(dl,J):
    if r: print(r)

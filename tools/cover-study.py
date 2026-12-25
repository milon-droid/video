#!/usr/bin/env python3
"""Лист настоящих обложек Shorts с просмотрами: python3 -I tools/cover-study.py папка лист.png "@канал" "поисковый запрос" …
Берёт открытые страницы YouTube и картинки i.ytimg.com (только посмотреть, в ролики не вставлять)."""
import sys,re,os,subprocess
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageDraw
d,out,Q=sys.argv[1],sys.argv[2],sys.argv[3:];os.makedirs(d,exist_ok=True);C=['curl','-s','-L','-m','25','-H','Accept-Language: en'];U={'million':1e6,'M':1e6,'thousand':1e3,'K':1e3,'B':1e9,None:1}
def page(q):
    a=C+[f'https://www.youtube.com/{q}/shorts'] if q[0]=='@' else C+['-G','--data-urlencode','search_query='+q,'https://www.youtube.com/results']
    t=subprocess.run(a,capture_output=True).stdout.decode('utf8','ignore');r={}
    for i,s in re.findall(r'"entityId":"shorts-shelf-item-([\w-]{11})","accessibilityText":"((?:[^"\\]|\\.)*?) - play Short"',t):
        m=re.search(r'([\d.,]+) ?(million|thousand|[KMB])? views?',s)
        if m: r[i]=float(m[1].replace(',',''))*U[m[2]]
    print(q,len(r));return [(q,v,i) for i,v in sorted(r.items(),key=lambda x:-x[1])[:8]]
def img(x):
    f=f'{d}/{x[2]}.jpg'
    if not os.path.exists(f): subprocess.run(['curl','-sf','-m','15','-o',f,f'https://i.ytimg.com/vi/{x[2]}/oardefault.jpg'])
    return x,f
with T(8) as p: R=[(x,f) for x,f in p.map(img,{x[2]:x for r in p.map(page,Q) for x in r}.values()) if os.path.exists(f)]
if not R: sys.exit('обложек не нашлось')
n=12;W=Image.new('RGB',(n*160,((len(R)-1)//n+1)*300),(30,30,30));D=ImageDraw.Draw(W)
for k,(x,f) in enumerate(R): i=Image.open(f).convert('RGB');i.thumbnail((156,277));W.paste(i,(k%n*160,k//n*300));D.text((k%n*160,k//n*300+280),f'{x[1]/1e6:.2f}M {x[2]}',fill='yellow')
W.save(out);print(len(R),out)

#!/usr/bin/env python3
"""archive.org: python3 -I tools/ia-get.py ls <id>…            — видеофайлы (номер, МБ, высота, длина)
python3 -I tools/ia-get.py get <id> <номер|часть имени> <куда.mp4> [потоков=12] — качает кусками по 8 МБ в много потоков (одно соединение ползёт)
python3 -I tools/ia-get.py url <id> <номер> — прямая ссылка (для ffmpeg -ss … -i URL -t …)"""
import sys,json,subprocess,os,time,urllib.parse as u
from concurrent.futures import ThreadPoolExecutor as T
def meta(i):
    for k in range(4):
        try: return json.loads(subprocess.run(['curl','-s','-m','25',f'https://archive.org/metadata/{i}'],capture_output=True).stdout)
        except Exception: time.sleep(2)
    return {}
def vids(d): return [f for f in d.get('files',[]) if f['name'].lower().endswith(('.mp4','.mkv','.avi','.webm','.mov','.mpg','.wmv','.ts','.m4v'))]
def link(d,f): return f"https://{d['d1'] if 'd1' in d else d['server']}{d['dir']}/{u.quote(f['name'])}"
c=sys.argv[1]
if c=='ls':
    for i in sys.argv[2:]:
        d=meta(i);print('##',i,'|',str(d.get('metadata',{}).get('title'))[:70])
        for k,f in enumerate(vids(d)[:14]): print('  ',k,f['name'][:90],'|',int(f.get('size',0))>>20,'|',f.get('height'),f.get('length'))
else:
    d=meta(sys.argv[2]);V=vids(d);s=sys.argv[3];f=V[int(s)] if s.isdigit() else next(f for f in V if s.lower() in f['name'].lower());L=link(d,f)
    if c=='url': print(L);sys.exit()
    o=sys.argv[4];n=int(sys.argv[5]) if len(sys.argv)>5 else 12;N=int(f['size']);C=8<<20;t=time.time()
    open(o+'.part','wb').truncate(N)
    def g(a):
        b=min(a+C,N)-1
        for k in range(8):
            r=subprocess.run(['curl','-sL','-m','150','-r',f'{a}-{b}',L],capture_output=True).stdout
            if len(r)==b-a+1:
                with open(o+'.part','r+b') as h: h.seek(a);h.write(r)
                return 1
            time.sleep(1+k)
        return 0
    with T(n) as p: R=list(p.map(g,range(0,N,C)))
    if all(R): os.rename(o+'.part',o);print('готово',o,N>>20,'МБ',round(time.time()-t),'с')
    else: print('СБОЙ',o,R.count(0),'кусков')

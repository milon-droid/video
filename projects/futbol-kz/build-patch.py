"""Версия без музыки = тот же видеопоток + другой звук. site/p/<id>.bin: [u32 длина][json [[литерал, откуда, сколько], …]][литералы] → страница собирает файл из v/<id>.mp4.
Зачем: у артефакта потолок 256 МБ. python3 build-patch.py; в конце сверка байт в байт"""
import subprocess,json,struct,glob,os
from concurrent.futures import ThreadPoolExecutor
os.makedirs('site/p',exist_ok=True)
def pk(f): return [tuple(map(int,l.split(',')[:2])) for l in subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','packet=size,pos','-of','csv=p=0',f],capture_output=True,text=True).stdout.split()]
def go(f):
    i=os.path.basename(f)[:-12];a=open(f'site/v/{i}.mp4','rb').read();b=open(f,'rb').read();A=sorted(p for _,p in pk(f'site/v/{i}.mp4'));A=pk(f'site/v/{i}.mp4');B=pk(f);assert [s for s,_ in A]==[s for s,_ in B],i
    ops=[];lit=[];q=0
    for (s,pa),(_,pb) in sorted(zip(A,B),key=lambda z:z[1][1]):
        if ops and pb==q and pa==ops[-1][1]+ops[-1][2]: ops[-1][2]+=s
        else: lit.append(b[q:pb]);ops.append([pb-q,pa,s])
        q=pb+s
    lit.append(b[q:]);ops.append([len(b)-q,0,0]);h=json.dumps(ops,separators=(',',':')).encode();L=b''.join(lit);open(f'site/p/{i}.bin','wb').write(struct.pack('<I',len(h))+h+L)
    out=[];k=0
    for n,o,c in ops: out+=[L[k:k+n],a[o:o+c]];k+=n
    assert b''.join(out)==b,i;return i,len(L)+len(h)
with ThreadPoolExecutor(4) as ex: r=list(ex.map(go,sorted(glob.glob('site/v/*-nomusic.mp4'))))
print(len(r),'совпали байт в байт, добавки МБ',round(sum(x[1] for x in r)/1e6,1))

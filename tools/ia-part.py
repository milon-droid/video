#!/usr/bin/env python3
"""Частичная закачка большого mp4 (archive.org и любой сервер с Range): качает только индекс и нужные секунды в «дырявый» файл.
python3 -I tools/ia-part.py <url> файл.mp4 init                 — индекс (moov) + список пакетов файл.mp4.idx
python3 -I tools/ia-part.py <url> файл.mp4 get 100-130 640-650  — эти секунды (потом обычный ffmpeg -ss внутри них)
python3 -I tools/ia-part.py <url> файл.mp4 scan лист.jpg шаг с по — лист по одному ключевому кадру"""
import sys,subprocess as sp,os,struct,time,io,json
from concurrent.futures import ThreadPoolExecutor as T
U,O,M=sys.argv[1:4];A=sys.argv[4:]
def rng(a,b,tries=8):
    for k in range(tries):
        r=sp.run(['curl','-sL','-m','90','-r',f'{a}-{b-1}',U],capture_output=True).stdout
        if len(r)==b-a: return r
        time.sleep(1+k)
    raise SystemExit(f'не скачалось {a}-{b}')
def put(a,d):
    with open(O,'r+b') as h: h.seek(a);h.write(d)
def many(R,n=10):
    P=[(x,min(x+(2<<20),b)) for a,b in R for x in range(a,b,2<<20)]
    with T(n) as p: list(p.map(lambda q:put(q[0],rng(*q)),P))
if M=='init':
    h=sp.run(['curl','-sIL','-m','40',U],capture_output=True,text=True).stdout.lower();N=int([l for l in h.splitlines() if l.startswith('content-length')][-1].split(':')[1]);open(O,'wb').truncate(N)
    a=0
    while a<N:
        b=rng(a,a+16);s,t=struct.unpack('>I4s',b[:8]);s=struct.unpack('>Q',b[8:])[0] if s==1 else s or N-a
        if t!=b'mdat': many([(a,a+s)])
        else: put(a,b)
        print(t.decode(),s,flush=True);a+=s
    r=sp.run(['ffprobe','-v','quiet','-select_streams','v:0','-show_entries','packet=pts_time,pos,size,flags','-of','csv=p=0',O],capture_output=True,text=True).stdout
    I=[]
    for l in r.splitlines():
        q=l.strip(',').split(',')
        try: I.append((float(q[0]),int(q[2]),int(q[1]),'K' in q[3]))
        except Exception: pass
    if not any(p[3] for p in I):  # на нулях парсер снимает флаг ключевого кадра → берём таблицу stss из индекса
        h=open(O,'rb');a=0;mv=b''
        while a<N:
            h.seek(a);q=h.read(16);z,t=struct.unpack('>I4s',q[:8]);z=struct.unpack('>Q',q[8:])[0] if z==1 else z or N-a
            if t==b'moov': h.seek(a);mv=h.read(z);break
            a+=z
        j=mv.find(b'stss');n=struct.unpack('>I',mv[j+8:j+12])[0];K=set(struct.unpack(f'>{n}I',mv[j+12:j+12+4*n]));I=[(*p[:3],i+1 in K) for i,p in enumerate(I)]
    json.dump(I,open(O+'.idx','w'));print('пакетов',len(I))
else:
    I=json.load(open(O+'.idx'))
    if M=='get':
        R=[]
        for q in A:
            a,b=map(float,q.split('-'));k=max(i for i,p in enumerate(I) if p[3] and p[0]<=a+.02);S=[p for p in I[k:] if p[0]<=b+.5];R.append((min(p[1] for p in S),max(p[1]+p[2] for p in S)+4096))
        print('МБ',sum(b-a for a,b in R)>>20);many(R)
    if M=='scan':
        from PIL import Image,ImageDraw
        o,st,a,b=A[0],*map(float,A[1:4]);K=[p for p in I if p[3]];L=[];t=a
        while t<b: L.append(min(K,key=lambda p:abs(p[0]-t)));t+=st
        L=list(dict.fromkeys(map(tuple,L)))
        with T(12) as p: list(p.map(lambda q:put(q[1],rng(q[1],q[1]+q[2])),L))
        c=9;W=Image.new('RGB',(c*200,-(-len(L)//c)*113))
        def g(q):
            r=sp.run(['ffmpeg','-v','quiet','-ss',f'{q[0]:.3f}','-i',O,'-frames:v','1','-vf','scale=200:113','-f','image2pipe','-c:v','mjpeg','-'],capture_output=True).stdout
            try: i=Image.open(io.BytesIO(r)).convert('RGB')
            except Exception: i=Image.new('RGB',(200,113),'#300')
            ImageDraw.Draw(i).text((2,2),f'{q[0]:.0f}',fill='yellow',font_size=17,stroke_width=2,stroke_fill='black');return i
        with T(3) as p:
            for k,i in enumerate(p.map(g,L)): W.paste(i,(k%c*200,k//c*113))
        W.save(o,quality=80);print(W.size)

"""Лента кадров по коротким файлам: python3 z/strip.py лист.jpg шаг файл… — строка на файл, подпись = секунда внутри файла"""
import sys,subprocess,os
from concurrent.futures import ThreadPoolExecutor as TP
from PIL import Image,ImageDraw
import numpy as np
o,st,*F=sys.argv[1:];st=float(st);w,h=(200,113);N=int(os.environ.get("N",9))
def g(f):
    r=subprocess.run(['ffmpeg','-v','error','-skip_frame','nokey','-i',f,'-vf',f'fps={1/st}:round=up:start_time=0,scale={w}:{h}','-frames:v',str(N),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(r,'u1');n=len(a)//(w*h*3);return a[:n*w*h*3].reshape(n,h,w,3)
with TP(2) as p: R=list(p.map(g,F))
S=Image.new('RGB',(w*N,h*len(F)));D=ImageDraw.Draw(S)
for y,(f,r) in enumerate(zip(F,R)):
    for x,i in enumerate(r): S.paste(Image.fromarray(i),(x*w,y*h));D.text((x*w+3,y*h+2),(os.path.basename(f)[:-4]+' ' if x==0 else '')+f'{x*st:g}',fill='yellow',font_size=16,stroke_width=2,stroke_fill='black')
S.save(o,quality=82);print(S.size)

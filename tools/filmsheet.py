# fs.py видео старт конец шаг столбцов ширина выход — лист кадров с секундами
import sys,subprocess,io
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
f,a,b,st,W,w,o=sys.argv[1],*map(float,sys.argv[2:5]),int(sys.argv[5]),int(sys.argv[6]),sys.argv[7]
T=[];t=a
while t<b: T.append(t);t+=st
def g(t):
    r=subprocess.run(['ffmpeg','-v','error','-ss',str(t),'-i',f,'-frames:v','1','-vf',f'scale={w}:-2','-f','image2pipe','-c:v','mjpeg','-'],capture_output=True).stdout
    try: i=Image.open(io.BytesIO(r)).convert('RGB')
    except Exception: return None
    ImageDraw.Draw(i).text((3,2),f'{t:g}',fill='yellow',stroke_width=2,stroke_fill='black',font_size=20);return i
with ThreadPoolExecutor(6) as e: I=[i for i in e.map(g,T) if i]
h=I[0].height;m=Image.new('RGB',(W*w,-(-len(I)//W)*h))
for k,i in enumerate(I): m.paste(i,(k%W*w,k//W*h))
m.save(o,quality=80);print(len(I),m.size)

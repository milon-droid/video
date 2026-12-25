# локальный лист: python3 z/lscan.py файл лист.jpg шаг с по [ширина=200] [колонок=9]
import sys,subprocess as sp,io
from concurrent.futures import ThreadPoolExecutor as T
from PIL import Image,ImageDraw
f,o,st,a,b=sys.argv[1],sys.argv[2],*map(float,sys.argv[3:6]);w=int(sys.argv[6]) if len(sys.argv)>6 else 200;c=int(sys.argv[7]) if len(sys.argv)>7 else 9;h=w*9//16
L=[a+i*st for i in range(int((b-a)/st))]
def g(t):
    try: i=Image.open(io.BytesIO(sp.run(['ffmpeg','-v','quiet','-ss',f'{t:.2f}','-i',f,'-frames:v','1','-vf',f'scale={w}:{h}','-f','image2pipe','-c:v','mjpeg','-'],capture_output=True).stdout)).convert('RGB')
    except Exception: i=Image.new('RGB',(w,h),'#300')
    ImageDraw.Draw(i).text((2,2),f'{t:.1f}',fill='yellow',font_size=15,stroke_width=2,stroke_fill='black');return i
with T(4) as p: I=list(p.map(g,L))
S=Image.new('RGB',(c*w,-(-len(I)//c)*h))
for k,i in enumerate(I): S.paste(i,(k%c*w,k//c*h))
S.save(o,quality=82);print(S.size)

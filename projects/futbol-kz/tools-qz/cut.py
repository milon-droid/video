import subprocess
from concurrent.futures import ThreadPoolExecutor
O='/home/user/video/projects/futbol-kz/remotion2/public/rv/q-'
# имя: источник, старт, длина, центр x (доля), верх y, низ y (доля), доп. фильтр
J=dict(
lz_empty=('seg/lg14.mp4',7.2,8.5,.42,.03,.80),lz_back=('seg/lg14.mp4',1.6,3.6,.57,.1,.84),gatt=('seg/lg76.mp4',1.0,3.9,.545,.0,.84),lz_duel=('seg/lg186.mp4',2.0,3,.72,.12,.84),
un_build=('union.mp4',149,1.95,.42,.02,.98),un_build2=('union.mp4',151.1,2.8,.62,.05,.95),un_build0=('union.mp4',146.4,2.5,.3,.02,.98),un_team=('union.mp4',25.0,2.8,.45,.0,1),un_fans=('union.mp4',28.1,3.5,.6,.0,1),un_run=('union.mp4',163.6,1.4,.42,.0,1),
ju_team=('seg/jm638.mp4',2.0,2.6,.62,.1,.84),ju_fans=('seg/jm638.mp4',5.2,5,.52,.14,.84),ju_air=('seg/jm2082.mp4',6,6,.5,.08,.84),
school=('mx/35954.mp4',2,5,.42,0,1),wash=('mx/45121.mp4',1,9,.57,0,1),uk=('mx/19326.mp4',1,5,.55,0,1),box=('mx/42131.mp4',0,4,.35,0,1),deliv=('mx/31155.mp4',4.2,5,.6,0,1),
lab=('mx/4711.mp4',5,5,.42,0,1),drop=('mx/12514.mp4',0,8,.55,0,1),candle=('mx/41739.mp4',1,6,.5,0,1),candles=('mx/17426.mp4',2,7,.3,0,1),crowd=('mx/9585.mp4',3,8,.5,.3,1),city=('mx/17398.mp4',3,6,.52,0,1),flag9=('mx/30601.mp4',1,8,.5,0,1))
def f(a):
    n,(s,ss,d,x,y0,y1)=a
    w,h=map(int,subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',s],capture_output=True,text=True).stdout.strip().strip(',').split(',')[:2])
    H=int(h*(y1-y0))//2*2;W=min(w,int(H*9/16)//2*2);X=int(min(max(0,x*w-W/2),w-W));sh=',unsharp=5:5:0.7' if H<1000 else ''
    r=subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',s,'-t',str(d),'-an','-vf',f'crop={W}:{H}:{X}:{int(y0*h)},scale=720:1280:flags=lanczos{sh},fps=30,setsar=1','-c:v','libx264','-crf','15','-g','15','-pix_fmt','yuv420p',O+n+'.mp4'],capture_output=True,text=True);return n,r.stderr[-90:]
import os,sys
T=[(k,v) for k,v in J.items() if k in sys.argv[1:] or not sys.argv[1:]]
with ThreadPoolExecutor(2) as e: print([x for x in e.map(f,T) if x[1]])
import glob
from PIL import Image,ImageDraw
S=Image.new('RGB',(13*160,2*285*2));k=0
for n in J:
    for q in(.1,.85):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(J[n][2]*q),'-i',O+n+'.mp4','-frames:v','1','-vf','scale=160:285','t2.jpg']);S.paste(Image.open('t2.jpg'),(k%13*160,k//13*285));ImageDraw.Draw(S).text((k%13*160+3,k//13*285+3),n,fill='yellow',stroke_width=2,stroke_fill='black');k+=1
S.save('cut.jpg',quality=85)

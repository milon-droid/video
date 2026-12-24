# нарезка партии 9: источник, старт, длина, центр x, верх y, низ y, фильтр
import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
O='/home/user/video/projects/futbol-kz/remotion2/public/rv/n-'
G='format=gray,format=yuv420p,eq=contrast=1.12,';C='crop=iw*0.72:ih*0.96:iw*0.14:ih*0.02,'
J=dict(
bar_y=('bm1',3.0,3.4,.58,0,.84),bar_h=('bm2',2.2,5.5,.5,0,.84),bar_f=('bm5',2.4,4.4,.42,0,.84),bar_g=('bm3',0,2.2,.4,0,.84),bar_s=('bm1',0,2.6,.45,0,.84),bar_10=('bm4',3.8,3,.42,0,.84),
lv_a=('lv2',1.7,2.6,.5,.0,.84),lv_b=('lv4',2.2,3.6,.52,.1,.84),lv_c=('lv1',4,3,.52,.1,.84),
stand=('li2',4.3,3.5,.5,.03,.93,G),cert=('li1',.2,2,.5,.02,.98),crowd=('li3',2.5,11,.5,.03,.97,G),tun=('li4',0,8,.4,.03,.85,G),
eng1=('e1',0,14,.42,0,1),eng2=('e2',0,46,.5,.03,.97,G),
bul_run=('bul.mov',5.2,5.2,.5,0,.86),bul_sit=('bul.mov',10.3,5.6,.55,0,.80),bul_goal=('bul.mov',1.5,3.6,.55,.05,1),brown=('brown.mov',.2,8,.4,0,.82))
def sz(s): return list(map(int,subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',s],capture_output=True,text=True).stdout.strip().strip(',').split(',')[:2]))
def f(a):
    n,v=a;k,ss,d,x,y0,y1=v[:6];vf=v[6] if len(v)>6 else '';s='seg/'+(k if '.' in k else k+'.mp4');w,h=sz(s)
    H=int(h*(y1-y0))//2*2;W=min(w,int(H*9/16)//2*2);X=int(min(max(0,x*w-W/2),w-W))
    r=subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',s,'-t',str(d),'-an','-vf',f'crop={W}:{H}:{X}:{int(y0*h)},scale=720:1280:flags=lanczos,{vf}fps=30,setsar=1','-c:v','libx264','-crf','15','-g','15','-pix_fmt','yuv420p',O+n+'.mp4'],capture_output=True,text=True);return n,r.stderr[-160:]
# широкие 4:3 / 16:9 без обрезки
WI=dict(tvset=('tv1.mp4',.5,2.5),brw=('/home/user/video/projects/futbol-kz/remotion2/public/rv/q-br_wide.mp4',0,3))
T=[(k,v) for k,v in J.items() if k in sys.argv[1:] or not sys.argv[1:]]
with ThreadPoolExecutor(3) as e: print([x for x in e.map(f,T) if x[1]])
S=Image.new('RGB',(16*120,214*((len(T)*2+15)//16)));k=0
for n,v in T:
    for q in(.08,.85):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(v[2]*q),'-i',O+n+'.mp4','-frames:v','1','-vf','scale=120:214','t2.jpg']);S.paste(Image.open('t2.jpg'),(k%16*120,k//16*214));ImageDraw.Draw(S).text((k%16*120+3,k//16*214+3),n,fill='yellow',stroke_width=2,stroke_fill='black');k+=1
S.save('cut9.jpg',quality=85)

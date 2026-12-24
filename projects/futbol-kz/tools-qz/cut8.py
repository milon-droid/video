import subprocess,sys
from concurrent.futures import ThreadPoolExecutor
O='/home/user/video/projects/futbol-kz/remotion2/public/rv/q-'
HD='zscale=t=linear:npl=130,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,eq=saturation=1.15:contrast=1.08,'
# имя: источник, старт, длина, центр x, верх y, низ y, доп. фильтр
J=dict(
loco=('mx/17791.mp4',2,7,.42,0,1),wheels=('mx/47671.mp4',1,6,.5,0,1),eagle=('mx/48820.mp4',1,5,.62,0,1),eagle2=('mx/7311.mp4',2,6,.5,0,1),sky=('mx/1706.mp4',1,8,.45,.1,1),hands=('mx/48789.mp4',1,5,.45,0,1),oldw=('mx/33681.mp4',1,6,.35,0,1),snowst=('mx/3323.mp4',5,6,.5,0,1),gift=('mx/42063.mp4',5.4,4.5,.42,0,1),
mu_cunha=('seg/md66.mp4',0,1.9,.58,.1,.84),mu_bench=('seg/mv0.mp4',4.6,4.3,.5,.12,.84),mu_crest=('seg/mv0.mp4',7.7,1.3,.22,.0,.84),
hu_fans=('seg/HM42.mp4',0,1,.5,.3,1,HD),hu_tun=('seg/HM42.mp4',8,4,.72,0,1,HD),hu_out=('seg/HM62.mp4',5.2,5,.6,0,1,HD),hu_cap=('seg/HM62.mp4',10.2,5,.6,.08,1,HD),
liv_flag=('seg/lc3.mp4',.5,5,.45,.12,.84),city_h=('seg/lc68.mp4',.6,4,.62,.1,.84),city_hud=('seg/lc68.mp4',5.5,4,.5,.1,.84),new_hud=('seg/nl77.mp4',.3,6,.5,.1,.84),
br_close=('seg/py2770.mp4',26.0,1.3,.42,.05,1),br_wide=('seg/py2770.mp4',27.4,3.0,.62,.12,.95),br_sad=('seg/py2770.mp4',30.5,1.0,.5,.05,1),br_faces=('seg/py2770.mp4',31.6,2.6,.6,.05,.83),br_goal=('seg/py2770.mp4',12.2,3,.5,.1,1),
)
def f(a):
    n,v=a;s,ss,d,x,y0,y1=v[:6];vf=v[6] if len(v)>6 else ''
    w,h=map(int,subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',s],capture_output=True,text=True).stdout.strip().strip(',').split(',')[:2])
    H=int(h*(y1-y0))//2*2;W=min(w,int(H*9/16)//2*2);X=int(min(max(0,x*w-W/2),w-W))
    r=subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ss),'-i',s,'-t',str(d),'-an','-vf',f'crop={W}:{H}:{X}:{int(y0*h)},scale=720:1280:flags=lanczos,{vf}fps=30,setsar=1','-c:v','libx264','-crf','15','-g','15','-pix_fmt','yuv420p',O+n+'.mp4'],capture_output=True,text=True);return n,r.stderr[-160:]
T=[(k,v) for k,v in J.items() if k in sys.argv[1:] or not sys.argv[1:]]
with ThreadPoolExecutor(2) as e: print([x for x in e.map(f,T) if x[1]])
from PIL import Image,ImageDraw
S=Image.new('RGB',(12*160,285*((len(T)*2+11)//12)));k=0
for n,v in T:
    for q in(.08,.85):
        subprocess.run(['ffmpeg','-v','error','-y','-ss',str(v[2]*q),'-i',O+n+'.mp4','-frames:v','1','-vf','scale=160:285','t2.jpg']);S.paste(Image.open('t2.jpg'),(k%12*160,k//12*285));ImageDraw.Draw(S).text((k%12*160+3,k//12*285+3),n,fill='yellow',stroke_width=2,stroke_fill='black');k+=1
S.save('cut8.jpg',quality=85)

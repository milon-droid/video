# нарезка партии 12 (GP): трейлеры → 720x1280 вертикаль; v(имя, источник, старт, длина, центр x 0..1)
import subprocess
R='/home/user/video/projects/futbol-kz/remotion2/public/rv/';P=[]
def v(n,s,a,d,x,H,y,h,W=1920,x1=None,f=''):
    w=int(h*9/16/2)*2;p=lambda q:max(0,min(W-w,int(q*W-w/2)));X=str(p(x)) if x1 is None else f"'{p(x)}+({p(x1)}-{p(x)})*min(t/{d},1)'"
    P.append(subprocess.Popen(['ffmpeg','-nostdin','-v','error','-y','-ss',str(a),'-t',str(d),'-i',f'yt/{s}.mp4','-vf',f"crop={w}:{h}:{X}:{y},scale=720:1280:flags=lanczos,{f or 'unsharp=5:5:.4'}",'-r','30','-an','-c:v','libx264','-crf','15','-preset','fast','-g','15',R+n+'.mp4']))
    if len(P)%6==0: [q.wait() for q in P]
A=dict(H=0,y=142,h=796)
v('g-sad','final',141.78,.5,.55,**A);v('g-eyes','ts1',48.95,2.2,.30,**A);v('g-ron','final',144.3,.6,.52,**A);v('g-ron2','final',117.68,1.2,.62,**A)
v('g-herm','final',115.2,2.2,.53,**A);v('g-snape','final',81.2,.95,.72,**A);v('g-hag','ts1',46.75,2.1,.62,**A);v('g-fly','final',147.98,1.06,.58,**A)
v('g-malf','final',143.85,.36,.5,**A);v('g-crowd','final',127.6,.5,.4,**A);v('g-wide','final',126.7,.8,.4,**A);v('g-door','ts2',5.05,2.4,.5,**A)
v('g-hall','ts2',5.1,2.6,.5,**A);v('g-plat','final',1.7,3.1,.5,x1=.35,**A);v('g-hp10','final',9.2,2.0,.22,**A)
O=dict(H=0,W=848)
v('g-old','old',67.85,2.3,.5,y=2,h=356,**O);v('g-wand','old',10,3,.36,y=2,h=356,**O);v('g-oron','old',61.6,1.1,.5,y=2,h=356,**O);v('g-snit','old',75.34,1.12,.46,y=2,h=356,**O);v('g-snit2','old',76.54,.92,.5,y=2,h=356,**O)
v('g-wc','gof',67.0,1.15,.55,y=2,h=428,H=0,W=1016)
v('g-jam','tw1',0.05,1.6,.335,y=80,h=750,H=0)
v('g-oli','tw1',2.4,4,.5,y=20,h=800,H=0)
[p.wait() for p in P]

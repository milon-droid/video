# Сборка пролёта: EXR → проявка → недостающие нечётные кадры (движение между соседями) → субтитры → звук серии. python3 polet_sborka.py <папка exr> <итог.mp4> [W H]
import sys,os,glob,subprocess,cv2,numpy as np; from PIL import Image,ImageDraw,ImageFont; from smaz import smaz
HD=os.path.dirname(os.path.abspath(__file__)); D,O=sys.argv[1:3]; W,H=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (720,1280); N=336; F=HD+'/../../../../fonts/'
P=f'{D}/png{W}'; os.environ.get('BEZ_PROYAVKI') or subprocess.run([sys.executable,HD+'/../polet3d/src/post3d.py',D,P,str(W),str(H)],check=True)
R=lambda i: cv2.imread(f'{P}/{i:04d}.png'); have={int(os.path.basename(f)[:4]) for f in glob.glob(P+'/*.png')}
def mezhdu(a,b): # промежуточный кадр по движению точек
    g=[cv2.cvtColor(x,cv2.COLOR_BGR2GRAY) for x in(a,b)]; d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); f1,f2=d.calc(g[0],g[1],None),d.calc(g[1],g[0],None); yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
    p=cv2.remap(a,xx-f1[...,0]*.5,yy-f1[...,1]*.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); q=cv2.remap(b,xx-f2[...,0]*.5,yy-f2[...,1]*.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE); return ((p.astype(np.float32)+q)/2).astype(np.uint8)
SUB=[(2.35,4.0,'ВОДИТЕЛЬ',[('Сдай назад, ',0),('бл***!',1)]),(4.2,6.25,'ВОДИТЕЛЬНИЦА',[('Сам сдай! ',0),('Глаза разуй!',1)]),(6.6,8.3,'ВОДИТЕЛЬНИЦА',[('Вы чё встали, ',0),('бараны?!',1)])]
def plashka(q):
    im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); k=W/720; f=ImageFont.truetype(F+'Inter-Black.otf',int(43*k)); g=ImageFont.truetype(F+'Inter-Black.otf',int(20*k)); y=int(H*.782); w=sum(d.textlength(t,font=f) for t,_ in q[3]); x=(W-w)/2
    n=d.textlength(q[2],font=g); X0,X1=W/2-n/2-26*k,W/2+n/2+30*k; d.rounded_rectangle([X0,y-64*k,X1,y-30*k],7*k,fill=(14,14,17,235)); d.rectangle([X0-6*k,y-64*k,X0-1*k,y-30*k],fill=(255,138,40)); d.text((X0+14*k,y-47*k),q[2],font=g,fill=(255,150,60),anchor='lm'); [d.line([(X1-12*k,y-36*k-i*9*k),(X1-4*k,y-44*k-i*9*k)],fill=(255,190,40),width=max(2,int(3*k))) for i in range(3)]
    for t,o in q[3]: d.text((x,y),t,font=f,fill=(255,150,55) if o else (255,255,255),anchor='lm',stroke_width=int(5*k),stroke_fill=(10,10,14)); x+=d.textlength(t,font=f)
    a=np.asarray(im).astype(np.float32); return a[...,2::-1],a[...,3:]/255
S=[(a,b,plashka((a,b,n,t))) for a,b,n,t in SUB]; os.makedirs(D+'/fin',exist_ok=True); net=[]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); PYA=np.exp(-(((xx/W-.5)/.30)**2+((yy/H-.54)/.15)**2)*1.1)[...,None]; ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def podsvet(im,t): # лицо первого водителя было темнее остальных
    k=float(ss(2.2,2.7,t)*(1-ss(3.9,4.3,t)))*PYA; return im if k.max()<.01 else ((im/255.)**(1-.36*k)*255).astype(np.uint8)
for i in range(N):
    if i in have: im=R(i)
    elif i-1 in have and i+1 in have: im=mezhdu(R(i-1),R(i+1)); net.append(i)
    elif i-1 in have: im=R(i-1); net.append(i)
    else: sys.exit(f'нет кадра {i}')
    im=smaz(podsvet(im,i/30),i/30)
    for a,b,(c,al) in S:
        if a<=i/30<b: u=min(1,(i/30-a)/.1); im=(im*(1-al*u)+c*al*u).astype(np.uint8)
    cv2.imwrite(f'{D}/fin/{i:04d}.png',im)
print('дорисовано по движению:',len(net)); T=N/30; A=HD+'/../../out/s2-mix-m.wav'
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',D+'/fin/%04d.png','-ss','128.633','-t',str(T),'-i',A,'-vf',f'fade=t=out:st={T-.35}:d=0.35,format=yuv420p','-af',f'afade=t=in:d=0.15,afade=t=out:st={T-.5}:d=0.5,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:v','libx264','-crf','17','-preset','slow','-color_range','tv','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',O],check=True)

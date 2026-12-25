# Склейка планов в ролик: python3 sc3_film.py kuhnya|avtobus|raketa <итог.mp4> [W H]  (фоны $S/f3, люди $S/kin9)
import sys,os,subprocess,cv2,numpy as np; from PIL import Image,ImageDraw,ImageFont; from concurrent.futures import ThreadPoolExecutor
HD=os.path.dirname(os.path.abspath(__file__)); S=os.environ['S']; Q,O=sys.argv[1:3]; W,H=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (720,1280); F=HD+'/../../../../fonts/'; A=HD+'/../../out/'
src=open(HD+'/polet_sborka.py').read(); i=src.index('def plashka'); exec(src[i:src.index('S=[(a,b',i)]) # плашка субтитров серии
R_=lambda *q:[(t,k) for t,k in q]
F_=dict(kuhnya=dict(pl=[('eat',119),('ripple',66),('under',57),('jet1',84),('jet2',102)],zv=('s1-mix-m.wav',57.8333),sub=[(.30,3.68,'БЕКА',R_(('Приятного нам ',0),('аппе… тита',1))),(6.37,7.6,'ДИАС',R_(('Землетрясение?..',1))),(11.07,13.95,'',0)]),
 avtobus=dict(pl=[('bus1',64),('bus2',102)],zv=('s2-mix-m.wav',76.6),sub=[(.70,2.10,'ПАССАЖИР',R_(('Видите же — ',0),('нет связи!',1))),(2.13,2.95,'КОНДУКТОР',R_(('Тогда ',0),('выходи!',1))),(2.99,3.98,'ПАССАЖИР',R_(('Сама ',0),('выходи!',1))),(4.02,4.72,'КОНДУКТОР',R_(('Ты как со мной',0))),(4.72,5.5,'КОНДУКТОР',R_(('разговариваешь?!',1)))]),
 raketa=dict(pl=[('start1',108),('start2',75)],zv=None,sub=[(1.0,2.0,'ОПЕРАТОР',R_(('Поехали!',1)))]))[Q]
def rasskaz(L): # рассказчик: две строки без плашки
    im=Image.new('RGBA',(W,H)); d=ImageDraw.Draw(im); k=W/720; f=ImageFont.truetype(F+'Inter-Black.otf',int(43*k)); y=int(H*.765)
    for l in L: x=(W-sum(d.textlength(t,font=f) for t,_ in l))/2; [(d.text((x+sum(d.textlength(q,font=f) for q,_ in l[:j]),y),t,font=f,fill=(255,150,55) if o else (255,255,255),anchor='lm',stroke_width=int(5*k),stroke_fill=(10,10,14))) for j,(t,o) in enumerate(l)]; y+=int(56*k)
    a=np.asarray(im).astype(np.float32); return a[...,2::-1],a[...,3:]/255
PL=[(a,b,rasskaz([R_(('Никто в городе ещё не знал,',0)),R_(('что ',0),('запад уже молчит',1))]) if not t else plashka((a,b,n,t))) for a,b,n,t in F_['sub']]
def plan(q): subprocess.run([sys.executable,HD+'/sc3_sborka.py',q,f'{S}/f3/{q}','-' if q[:3] in('jet','sta') else f'{S}/kin9/{q}',f'{S}/g3/{q}',str(W),str(H)],check=True)
[plan(q) for q,_ in F_['pl']]; fin=f'{S}/g3/{Q}'; os.makedirs(fin,exist_ok=True); L=[f'{S}/g3/{q}/{i:04d}.png' for q,n in F_['pl'] for i in range(n)]
def one(a):
    i,p=a; im=cv2.imread(p); t=i/30
    if im is None: raise SystemExit('нет кадра '+p)
    for x,y,(c,al) in PL:
        if x<=t<y: u=min(1,(t-x)/.1); im=(im*(1-al*u)+c*al*u).astype(np.uint8)
    cv2.imwrite(f'{fin}/{i:04d}.png',im)
with ThreadPoolExecutor(4) as e: list(e.map(one,enumerate(L)))
T=len(L)/30; z=F_['zv']; inp=['-ss',str(z[1]),'-t',str(T),'-i',A+z[0]] if z else ['-i',S+'/raketa.wav']
subprocess.run(['ffmpeg','-v','error','-y','-framerate','30','-i',fin+'/%04d.png',*inp,'-t',str(T),'-vf',f'fade=t=out:st={T-.35}:d=0.35,format=yuv420p','-af',f'afade=t=in:d=0.08,afade=t=out:st={T-.5}:d=0.5,loudnorm=I=-14:TP=-1.5:LRA=11','-ar','48000','-c:v','libx264','-crf','17','-preset','slow','-color_range','tv','-c:a','aac','-b:a','192k','-movflags','+faststart',O],check=True)
import re; lu=lambda:float(re.findall(r'I:\s+(-[\d.]+) LUFS',subprocess.run(['ffmpeg','-i',O,'-af','ebur128','-vn','-f','null','-'],capture_output=True,text=True).stderr)[-1]) # короткий ролик loudnorm промахивает — довести до −14
g=-14-lu(); subprocess.run(['ffmpeg','-v','error','-y','-i',O,'-c:v','copy','-af',f'volume={g:.2f}dB,alimiter=limit=0.84:level=0','-ar','48000','-c:a','aac','-b:a','192k','-movflags','+faststart',O+'.t.mp4'],check=True); os.replace(O+'.t.mp4',O); print('ГОТОВО',O,T,lu(),'LUFS')

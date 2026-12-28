import sys,re,subprocess,glob,numpy as np;sys.path.insert(0,'/home/user/video/projects/futbol-kz/z')
from zaudio import dec,put,db,rms,SR
from PIL import Image,ImageDraw,ImageFont
from concurrent.futures import ThreadPoolExecutor as P
S='/tmp/claude-0/s/593694171505/scratchpad/';V='/home/user/video/projects/futbol-kz/site/v/T17.mp4'
T=[('18','One Cool Minute'),('05','Coexistenz'),('06','Everyone'),('24','Dirty Shoes Blues'),('31','Dressed in Black'),('12','Happy Sadie')]
F=(glob.glob('/home/user/video/**/InterTight*.ttf',recursive=True)+glob.glob('/home/user/video/fonts/**/*.ttf',recursive=True))[0]
def f(z):
    x=ImageFont.truetype(F,z)
    try:x.set_variation_by_axes([900]+[32]*(len(x.get_variation_axes())-1) if len(x.get_variation_axes())==1 else [32,900])
    except Exception:pass
    return x
D=14
def go(i):
    k,n=T[i];m=dec(S+f'bg/{k}.mp3')
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss','15','-t','45','-i',S+f'bg/{k}.mp3','-af','loudnorm=I=-16:TP=-1.5,afade=t=in:d=0.4,afade=t=out:st=43.5:d=1.5','-ar','44100','-b:a','128k','-map_metadata','-1',S+f'idea2/a/{i+1}.mp3'],check=True)
    N=D*SR;x=m[18*SR:][:N].copy();x*=db(-17-rms(x));L=np.zeros((N,2),'f4')
    for t,c,s,d,g in((0,'new1g',0,3.9,-22),(3.9,'new1c',.5,3.6,-28),(7.5,'new2g',0,5.6,-22),(13.1,'new2c',.5,.8,-26)):
        y=dec(S+f't17/nv/{c}.wav')[int(s*SR):][:int((d+.3)*SR)];y=y*db(g-rms(y));q=int(.3*SR);r=np.linspace(0,1,q)[:,None];y[:q]*=r;y[-q:]*=r[::-1];put(L,y,t,1)
    x=x+L;q=int(.25*SR);r=np.linspace(0,1,q)[:,None];x[:q]*=r;x[-q:]*=r[::-1]
    im=Image.new('RGBA',(720,1280));d=ImageDraw.Draw(im);d.rectangle((0,800,720,1280),fill=(11,10,9,255));d.rounded_rectangle((40,860,200,1020),36,fill='#ffc83a');d.text((120,938),str(i+1),font=f(130),fill='#0b0a09',anchor='mm');d.text((230,938),n,font=f(44),fill='white',anchor='lm');im.save(S+f'fon6/{i}.png')
    subprocess.run(['ffmpeg','-v','error','-y','-ss','20.9','-t',str(D),'-i',V,'-i',S+f'fon6/{i}.png','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-filter_complex','[0:v][1:v]overlay,setpts=PTS-STARTPTS[v]','-map','[v]','-map','2:a','-r','30','-c:v','libx264','-crf','24','-preset','fast','-pix_fmt','yuv420p','-af','loudnorm=I=-15:TP=-1.5','-ar','48000','-c:a','aac','-b:a','160k',S+f'fon6/{i}.mp4'],input=x.astype('f4').tobytes(),check=True)
with P(3) as p:list(p.map(go,range(6)))
open(S+'fon6/l.txt','w').write(''.join(f"file '{i}.mp4'\n" for i in range(6)))
subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-f','concat','-i',S+'fon6/l.txt','-c','copy','-movflags','+faststart',S+'fon6/fon-6-trekov.mp4'],check=True)

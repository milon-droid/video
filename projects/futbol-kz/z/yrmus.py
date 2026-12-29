"""Музыка для YR: монтаж одной темы под эмоцию (драйв → тихо на проигрыше → пик → тихо на интриге → финал). python3 z/yrmus.py папка_mp3 длина"""
import subprocess,sys,numpy as np
D,DUR=sys.argv[1],float(sys.argv[2]);SR=48000
# границы кусков в ролике и откуда их брать в треке
CUT=[0,20.11,26.54,55.87,63.02]
T={'luminance':[150,41,181,46,224],'emergent':[136,24,158,0,176],'horizons':[136,30,166,30,180],'ascension':[270,60,290,40,312]}
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').reshape(-1,2).copy()
def onset(m,s,w=1.2):  # самый сильный удар рядом с s
    h=480;a=m[int((s-w)*SR) if s>w else 0:int((s+w)*SR)].mean(1);e=np.array([np.sqrt((a[i:i+h]**2).mean()) for i in range(0,len(a)-h,h)]);d=np.convolve(np.maximum(np.diff(e),0),np.ones(3),'same');return max(0,(s-w if s>w else 0)+d.argmax()*h/SR-.02)
for n,src in T.items():
    m=dec(f'{D}/{n}.mp3');out=np.zeros((int(DUR*SR)+SR,2),'f4');f=int(.18*SR)
    for i,(a,s) in enumerate(zip(CUT,src)):
        b=CUT[i+1] if i+1<len(CUT) else DUR;o=onset(m,s);x=m[int(o*SR):int((o+b-a)*SR)+f].copy();r=np.sqrt((x**2).mean())
        x*=10**((-26 if i in(1,3) else -19)/20)/r;k=min(f,len(x));x[:k]*=np.linspace(0,1,k)[:,None]**.5 if i else 1;x[-f:]*=np.linspace(1,0,f)[:,None]**.5
        p=int(a*SR);x=x[:len(out)-p];out[p:p+len(x)]+=x
    out=out[:int(DUR*SR)];out[-int(.8*SR):]*=np.linspace(1,0,int(.8*SR))[:,None]
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','alimiter=limit=.9:level=0','-b:a','256k',f'/home/user/video/projects/futbol-kz/remotion2/public/mus/mk/yr_{n}.mp3'],input=out.astype('f4').tobytes());print(n,len(out)/SR)

# Где голос переигрывает: высота и громкость слова против обычных для диктора (таймлайн футбольного проекта).
# Запуск из projects/futbol-kz: python3 ../../tools/voice-act.py GL. Слово выше обычного на 5+ полутонов и громкое — кандидат на перезапись:
# точка вместо «!» и --stability 0.8 в vo-eleven-kz.py
import json,subprocess,sys,numpy as np
T=json.load(open('remotion2/src/timeline10.json'))[sys.argv[1]]['lines'];W=json.load(open('remotion2/public/vo/words.json'));SR=16000;R=[]
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def f0(x):
    r=[]
    for i in range(0,len(x)-800,320):
        y=x[i:i+800]*np.hanning(800)
        if np.sqrt((y**2).mean())<.02: continue
        c=np.fft.irfft(np.abs(np.fft.rfft(y,2048))**2);c=c/c[0];k=40+np.argmax(c[40:229])
        if c[k]>.5:r.append(SR/k)
    return r
for l in T:
    x=dec(f"remotion2/public/vo/{l['id']}.mp3");x=x/ (np.sqrt((x[np.abs(x)>.02]**2).mean())+1e-9)*.13
    for w in W[l['id']]['words']:
        y=x[int(w['s']*SR):int(w['e']*SR)];f=f0(y)
        if len(f)>3:R.append((l['key'],w['w'],np.percentile(f,90),np.log2(np.percentile(f,95)/np.percentile(f,5))*12,20*np.log10(np.sqrt((y**2).mean())/.13),w['e']-w['s'],len(w['w'])))
m=np.median([r[2] for r in R]);print('обычная высота',round(m))
for r in sorted(R,key=lambda r:-r[2])[:16]: print(r[0],r[1],'+%.1f полутона'%(12*np.log2(r[2]/m)),'размах %.0f'%r[3],'%.1f дБ'%r[4],'%.2f с/букву'%(r[5]/r[6]))

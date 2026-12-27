"""Нарезка вертикальных клипов: python3 z/clip.py <источник> <имя>:<старт>:<длина>[:x][:опции] … → public/z/<имя>.mp4 720×1280@30. x — центр окна в % ширины (или a>b — ведение от a к b).
опции через запятую: di (деинтерлейс), sq (слева срез логотипа не нужен), z1.2 (окно мельче), y40, bw. SCAN: python3 z/clip.py scan <источник> <лист.jpg> <шаг сек> [с] [по] — контрольный лист с временем"""
import sys,subprocess,os,json
from concurrent.futures import ThreadPoolExecutor as TP
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=f'{P}/remotion2/public/z/'
def pr(f): return json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,sample_aspect_ratio,field_order','-show_entries','format=duration','-of','json',f],capture_output=True,text=True).stdout)
if sys.argv[1]=='scan':
    s,o,st=sys.argv[2],sys.argv[3],float(sys.argv[4]);a=float(sys.argv[5]) if len(sys.argv)>5 else 0;b=float(sys.argv[6]) if len(sys.argv)>6 else float(pr(s)['format']['duration']);ts=[];t=a
    while t<b and len(ts)<84: ts.append(t);t+=st
    import tempfile;d=tempfile.mkdtemp(dir=os.environ.get('TMP_','/tmp'))
    def g(k): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(ts[k]),'-i',s,'-frames:v','1','-vf',f"scale=300:-2,drawtext=text='{ts[k]:.1f}':x=4:y=4:fontsize=20:fontcolor=yellow:box=1:boxcolor=black@.6",f'{d}/{k:03d}.jpg'])
    with TP(4) as p: list(p.map(g,range(len(ts))))
    from PIL import Image;I=[Image.open(f'{d}/{k:03d}.jpg') for k in range(len(ts)) if os.path.exists(f'{d}/{k:03d}.jpg')];w,h=I[0].size;c=6;S=Image.new('RGB',(c*w,-(-len(I)//c)*h))
    for k,i in enumerate(I): S.paste(i,(k%c*w,k//c*h))
    S.save(o,quality=80);print(o,S.size)
else:
    os.makedirs(O,exist_ok=True);s=sys.argv[1];q=pr(s)['streams'][0];w,h=q['width'],q['height'];sar=q.get('sample_aspect_ratio','1:1');sar=1 if sar in('0:1','N/A',None) else eval(sar.replace(':','/'));W=w*sar
    def go(a):
        n,ss,d,*r=a.split(':');assert len(r)<3,'опции клипа — через запятую: x:z1.7,y8 ('+a+')';xx=r[0] if r and r[0] else '50';op=r[1].split(',') if len(r)>1 else [];z=next((float(i[1:]) for i in op if i[0]=='z'),1);y=next((float(i[1:]) for i in op if i[0]=='y'),50)
        ch=h/z;cw=min(W,ch*9/16);X=[float(i) for i in xx.split('>')];X=X*2 if len(X)<2 else X;m=(W-cw)
        px=[max(0,min(m,W*i/100-cw/2))/sar for i in X];ex=f"{px[0]:.1f}+({px[1]-px[0]:.1f})*(1-cos(PI*min(t/{d}\\,1)))/2"
        f=('bwdif,' if 'di' in op else '')+('zscale=pin=bt2020:tin=smpte2084:min=bt2020nc:t=linear:npl=250,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,' if 'pq' in op else '')+f"crop={cw/sar:.0f}:{ch:.0f}:x='{ex}':y={max(0,(h-ch)*y/100):.0f},"+("hqdn3d=2:1:3:2," if h<700 else '')+"scale=720:1280:flags=lanczos,setsar=1,"+("unsharp=5:5:.55:3:3:0" if h<700 else "unsharp=5:5:.35:3:3:0")+(',eq=contrast=1.2:saturation=1.4:gamma=.93' if 'hlg' in op else ',eq=contrast=1.1:saturation=1.3:gamma=1.1' if 'wc' in op else '')+(',hue=s=0' if 'bw' in op else '')+',fps=30'
        r=subprocess.run(['ffmpeg','-v','error','-y','-ss',ss,'-t',d,'-i',s,'-an','-vf',f,'-c:v','libx264','-crf','17','-preset','veryfast','-g','15','-pix_fmt','yuv420p',O+n+'.mp4'],capture_output=True,text=True);return n+(' СБОЙ '+r.stderr[-200:] if r.returncode else '')
    with TP(3) as p: print('клипы:',' '.join(p.map(go,sys.argv[2:])))

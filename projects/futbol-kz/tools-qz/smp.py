import subprocess,urllib.parse,sys,os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
B='https://archive.org/download/';q=urllib.parse.quote
V=dict(lg=B+'football-one-archive-lazio-vs-genoa-serie-a-2026-2027-ro-70370272a3/'+q('Lazio vs Genoa – Serie A 2026 - 2027 - Round 2 - Unknown.mp4'),lm=B+'football-one-archive-lazio-vs-milan-serie-a-2026-2027-ro-419c7fa3c4/'+q('Lazio vs Milan – Serie A 2026 - 2027 - Round 4 - Amer Abdullah.mp4'),jm=B+'football-one-archive-juventus-vs-milan-serie-a-2026-2027-ee6581c90d/'+q('Juventus vs Milan – Serie A 2026 - 2027 - Round 3 - Faris Awad.mp4'),bu=B+'bayern-vs-union-berlin-4-k/'+q('Bayern vs Union Berlin 4K.mp4'),rb=B+'dd192a09-5195-45db-9e99-1a5e7c2aa0d4_hd1080-avc1080/dd192a09-5195-45db-9e99-1a5e7c2aa0d4_hd1080-avc1080.mp4',dw=B+'DW_20191103_140000_DW_News/DW_20191103_140000_DW_News.mp4')
def f(a):
    k,t=a;o=f'smp/{k}-{t}.jpg'
    try: subprocess.run(['ffmpeg','-v','error','-y','-ss',str(t),'-i',V[k],'-frames:v','1','-vf','scale=300:-1',o],timeout=45,capture_output=True)
    except Exception: pass
    return o
if __name__=='__main__':
    J=[]
    for s in sys.argv[2:]:
        k,a,b,n=s.split(':');J+=[(k,round(float(a)+(float(b)-float(a))*i/max(1,int(n)-1),1)) for i in range(int(n))]
    with ThreadPoolExecutor(10) as e: R=[r for r in e.map(f,J) if os.path.exists(r)]
    S=Image.new('RGB',(8*300,170*((len(R)+7)//8)))
    for i,r in enumerate(R): im=Image.open(r);S.paste(im,(i%8*300,i//8*170));ImageDraw.Draw(S).text((i%8*300+4,i//8*170+4),r[4:-4],fill='yellow',stroke_width=2,stroke_fill='black')
    S.save(sys.argv[1],quality=82);print(len(R))

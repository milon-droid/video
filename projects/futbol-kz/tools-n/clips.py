import glob,subprocess,io,os,sys
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor as T
F=sorted(glob.glob('/home/user/video/projects/futbol-kz/remotion2/public/z/'+sys.argv[1]))
H=Image.new('RGB',(3*102*4,(len(F)+3)//4*195));D=ImageDraw.Draw(H)
def g(f):
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f],capture_output=True,text=True).stdout)
    return d,[subprocess.run(['ffmpeg','-v','error','-ss',str(round(j*(d-.1)/2,2)),'-i',f,'-frames:v','1','-vf','scale=100:-2','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout for j in range(3)]
for i,(f,(d,R)) in enumerate(zip(F,T(4).map(g,F))):
    for j,r in enumerate(R):
        if r: H.paste(Image.open(io.BytesIO(r)),((i%4)*306+j*102,i//4*195+14))
    D.text(((i%4)*306,i//4*195),os.path.basename(f)+f' {d:.1f}',fill='yellow')
H.save(sys.argv[2])

# Скачать миниатюры галереи FILMGRAB и собрать лист: python3 th.py <имя> в папке, где лежит <имя>.html (curl страницы фильма).
# Адреса полных кадров — в <имя>.urls (в именах файлов есть пробелы и скобки, их надо кодировать). Кадры фильмов в git не класть.
import re,sys,os,html,subprocess,glob
from PIL import Image,ImageDraw
k=sys.argv[1]; s=open(k+'.html',errors='ignore').read(); os.makedirs(k,exist_ok=True)
u=[]
for a in re.findall(r'<a[^>]*bwg-a[^>]*href="([^"]+)"',s):
    a=html.unescape(a)
    if a not in u: u.append(a)
open(k+'.urls','w').write('\n'.join(u))
cfg=''.join(f'url="{x.replace("/photo-gallery/","/photo-gallery/thumb/").replace(" ","%20").replace("(","%28").replace(")","%29")}"\noutput="{k}/{i:02d}.jpg"\n' for i,x in enumerate(u) if not os.path.exists(f'{k}/{i:02d}.jpg'))
if cfg: open(k+'.cfg','w').write(cfg); subprocess.run(['curl','-s','-f','-m','55','--parallel','--parallel-max','4','-K',k+'.cfg'])
n=8; im=[]
for i in range(len(u)):
    try: a=Image.open(f'{k}/{i:02d}.jpg').convert('RGB')
    except Exception: continue
    a.thumbnail((225,140)); d=ImageDraw.Draw(a); d.rectangle((0,0,20,12),fill=0); d.text((3,1),str(i),fill=(255,255,0)); im.append(a)
h=max((a.height for a in im),default=100)+3; o=Image.new('RGB',(n*228,-(-len(im)//n)*h))
for i,a in enumerate(im): o.paste(a,(i%n*228,i//n*h))
o.save(k+'_s.jpg',quality=82); print(k,len(u),len(im),o.size)

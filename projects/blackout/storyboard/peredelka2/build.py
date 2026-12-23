# python3 build.py <чистовики> <папка листов>
import sys,os
from PIL import Image,ImageDraw,ImageFont
h=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,h);from data import L
src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
def ft(s,w): f=ImageFont.truetype(h+'/../../remotion/public/fonts/Montserrat-VF.ttf',s);f.set_variation_by_axes([w]);return f
def wrap(d,s,w,f):
    o=[];c=''
    for q in s.split():
        if d.textlength((c+' '+q).strip(),font=f)>w:o.append(c);c=q
        else:c=(c+' '+q).strip()
    return o+[c]
md='# Второй заход по разбору 2026-12-23\n\n'
for s in range(0,len(L),3):
    im=Image.new('RGB',(1720,1240),'#0b1622');d=ImageDraw.Draw(im)
    for c,(n,k,t,what,where) in enumerate(L[s:s+3]):
        a=Image.open(f'{h}/../{k[1:].split("/")[0]}/k/{k.split("/")[1]}.jpg' if k[0]=='@' else f'{src}/{k}.jpg').convert('RGB')
        if k[0]!='@': a.save(f'{h}/k/{k}.jpg',quality=88,optimize=True)
        x=20+c*570;d.text((x,14),f'{n}. {t}',font=ft(31,800),fill='white');im.paste(a.resize((540,960),Image.LANCZOS),(x,62));y=1036
        for q in wrap(d,what,535,ft(23,600)):d.text((x,y),q,font=ft(23,600),fill='#e4ebf3');y+=30
        d.text((x,y+4),where,font=ft(22,700),fill='#8fe0b0');md+=f'- **{n}. {t}** (`{k}`) — {what} {where}\n'
    im.save(f'{out}/zahod2-{s//3+1}.jpg',quality=91)
open(h+'/peredelka2.md','w').write(md+'\nУбрано: 43, 44, 48, 58, 83, 106, 119Г; 19 уже есть. Без правок («норм»): 81, 3Б, 90, 124.\n')

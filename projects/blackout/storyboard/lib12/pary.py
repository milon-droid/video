# Пары «сейчас / если заменить»: собрать картинки. python pary.py <папка>
import sys,glob; from PIL import Image,ImageDraw
Q=sys.argv[1]; o=Image.open(Q+'/fr42.png').convert('RGB'); m=Image.open(glob.glob(Q+'/mn/**/Shema*.png',recursive=True)[0]).convert('RGBA').resize((720,1280)); a=o.copy()
row0,row1=o.crop((0,128,720,129)),o.crop((0,560,720,561))
for y in range(128,560): a.paste(Image.blend(row0,row1,((y-128)/432)**1.0),(0,y))
box=Image.new('RGBA',(720,1280)); d=ImageDraw.Draw(box); [d.ellipse((x-r,y-r,x+r,y+r),outline=(150,205,235,255),width=4) for x,y,r in ((345,455,14),(356,494,10),(360,526,6))]; a.paste(box,(0,0),box); a.paste(m,(0,0),m); a.save(Q+'/rm-b.jpg',quality=90); o.save(Q+'/rm-a.jpg',quality=90)
f=Image.open(Q+'/fr5.4.png').convert('RGB'); import subprocess
b=Image.open(Q+'/px-1b.jpg'); b.paste(f.crop((455,72,720,150)),(455,72)); b.save(Q+'/px-1b.jpg',quality=90)

# python3 list.py <папка> инструмент… → лист 8 в ряд
import sys; from PIL import Image,ImageDraw
O=sys.argv[1]; T=sys.argv[2:]; w,h=236,295; o=Image.new('RGB',(8*w,len(T)*h)); d=ImageDraw.Draw(o)
for r,t in enumerate(T):
    for i in range(8):
        try: a=Image.open(f'{O}/{t}-{i+1}.jpg').convert('RGB').resize((w-3,h-3)); o.paste(a,(i*w,r*h))
        except Exception as e: d.text((i*w+9,r*h+99),'нет',fill='red')
        d.text((i*w+4,r*h+2),f'{t} {i+1}',fill=(255,255,0))
o.save(O+'/../l.jpg',quality=88)

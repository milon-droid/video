# лист композиций из слоёв: sheet0.py <passes> <out> <кадры…>
import sys,numpy as np; from PIL import Image,ImageDraw
P,O,*F=sys.argv[1:]; w,h=236,420; n=9; R=-(-len(F)//n); o=Image.new('RGB',(n*w,R*h))
for i,f in enumerate(F):
    x=np.clip(np.load(f'{P}/{f}.npz')['C'].astype(np.float32),0,40)*1.25; a=(np.clip((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)*255).astype(np.uint8); m=Image.fromarray(a).resize((w-3,h-3)); ImageDraw.Draw(m).text((4,4),f,fill=(255,60,60)); o.paste(m,(i%n*w,i//n*h))
o.save(O,quality=90)

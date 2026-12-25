#!/bin/bash
# list_exr.sh <папка exr> [ширина] — проявить кадры и сложить лист
D=$1; W=${2:-288}; cd "$(dirname "$0")"; python3 ../polet3d/src/post3d.py $D $D/png $W $((W*16/9)) && python3 - $D <<'P'
import sys,glob; from PIL import Image,ImageDraw; F=sorted(glob.glob(sys.argv[1]+'/png/*.png')); I=[Image.open(f).convert('RGB') for f in F]; w,h=I[0].size; n=min(len(I),7); W=Image.new('RGB',(w*n,h*((len(I)+n-1)//n)))
for i,(m,f) in enumerate(zip(I,F)): ImageDraw.Draw(m).text((5,5),f[-8:-4],fill='yellow'); W.paste(m,(i%n*w,i//n*h))
W.save(sys.argv[1]+'/list.jpg',quality=88); print(W.size)
P

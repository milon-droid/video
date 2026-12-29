#!/bin/bash
# Маски «что стоит ПЕРЕД словом» на каждый кадр 30 к/с: BIG=… maski.sh <папка> план:порог_м …  → <папка>/<план>/0000.png (альфа)
cd "$(dirname "$0")"; O=$1; shift; mkdir -p $O; export SHOTS=$PWD/shots3.py GLUB=1
for q in "$@"; do k=${q%:*}; m=${q#*:}; N=$(python3 -c "import json;a,b=json.load(open('timeline.json'))['shot']['$k'];print(round(b*30)-round(a*30))")
python3 ../../yurta/src/film.py $k $O/_$k $N --pct 60 > $O/$k.log 2>&1 < /dev/null
python3 - $O $k $m <<'P'
import sys,os,glob,numpy as np
from PIL import Image,ImageFilter
O,k,m=sys.argv[1:];os.makedirs(f'{O}/{k}',exist_ok=True)
for f in sorted(glob.glob(f'{O}/_{k}/*.png')):
    a=np.array(Image.open(f)); a=a/ (65535. if a.dtype==np.uint16 else 255.); q=Image.fromarray(((a[...,3]>.5)&(a[...,0]*400<float(m))).astype('u1')*255).filter(ImageFilter.GaussianBlur(.6)); z=Image.new('LA',q.size,255); z.putalpha(q); z.save(f'{O}/{k}/'+os.path.basename(f))
P
echo "$k $(ls $O/$k | wc -l)/$N $(date +%H:%M)" >> $O/done.txt; done

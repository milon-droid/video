#!/bin/bash
# Маски «что стоит ПЕРЕД словом»: BIG=… maski.sh <папка> <папка RIFE> план:порог_м …  → <папка>/<план>/0000.png (альфа, 30 к/с). Снимаем каждый 4-й кадр, между ними RIFE
cd "$(dirname "$0")"; O=$1; RF=$2; shift 2; mkdir -p $O; export SHOTS=$PWD/shots3.py
for q in "$@"; do k=${q%:*}; m=${q#*:}; N=$(python3 -c "import json;a,b=json.load(open('timeline.json'))['shot']['$k'];print(round(b*30)-round(a*30))"); n=$(( (N+3)/4+1 ))
GLUB=1 python3 ../../yurta/src/film.py $k $O/_$k $n --pct 60 > $O/$k.log 2>&1 < /dev/null
python3 - $O $k $m <<'P'
import sys,os,glob,numpy as np
from PIL import Image
O,k,m=sys.argv[1:];os.makedirs(f'{O}/_{k}_c',exist_ok=True)
for f in sorted(glob.glob(f'{O}/_{k}/*.png')):
    a=np.array(Image.open(f)); a=a/ (65535. if a.dtype==np.uint16 else 255.); Image.fromarray(((a[...,3]>.5)&(a[...,0]*400<float(m))).astype('u1')*255).convert('RGB').save(f'{O}/_{k}_c/'+os.path.basename(f))
P
mkdir -p $O/_${k}_r; ~/.venvs/qwentts/bin/python ../../../tools/rife_cpu.py $O/_${k}_c $O/_${k}_r $N $RF/rife-v4.6 >> $O/$k.log 2>&1
python3 - $O $k <<'P'
import sys,os,glob
from PIL import Image
O,k=sys.argv[1:];os.makedirs(f'{O}/{k}',exist_ok=True)
for i,f in enumerate(sorted(glob.glob(f'{O}/_{k}_r/*.png'))): q=Image.open(f).convert('L').point(lambda v:max(0,min(255,(v-64)*2))); z=Image.new('LA',q.size,255); z.putalpha(q); z.save(f'{O}/{k}/{i:04d}.png')
P
echo "$k $(ls $O/$k | wc -l)/$N $(date +%H:%M)" >> $O/done.txt; done

#!/bin/bash
# Маски «всё, кроме неба» для слов в сцене: maska.sh планы… → $O/msk/<план>/NNNN.png (тот же счёт кадров, что в съёмке; старые планы берут счёт из ba)
cd "$(dirname "$0")"; export B=/tmp/claude-0/s/935394983640/scratchpad/big GLUB=1 LITE=1 SHOTS=$PWD/shots.py; mkdir -p $B/msk
one(){ k=$1; n=$(ls $B/b2/$k 2>/dev/null | grep -c png); if [ $n -gt 0 ]; then ON=$(seq -s, 0 $((n-1))); else n=$(ls $B/ba/$k | tail -1); n=$((10#${n%.png}+1)); ON=$(ls $B/ba/$k | sed 's/.png//' | sed 's/^0*\([0-9]\)/\1/' | paste -sd,); fi
mkdir -p $B/msk/$k; nice -n 4 python3 ../../yurta/src/film.py $k $B/msk/$k $n --only $ON --pct 50 --spp ${SPP:-1} > $B/msk/$k.log 2>&1; python3 - $B/msk/$k <<'P'
import sys,glob
from PIL import Image
for f in glob.glob(sys.argv[1]+'/*.png'):
    im=Image.open(f)
    if im.mode=='L' : continue
    a=im.convert('RGBA').getchannel('A'); a.save(f)
P
echo "$k $(ls $B/msk/$k | wc -l)"; }; export -f one
printf '%s\n' "$@" | xargs -P${J:-1} -I{} bash -c "one {}"

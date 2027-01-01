#!/bin/bash
# маски неба до 30 к/с: bash om.sh <папка 3D> <rife-v4.6>
cd "$(dirname "$0")"; T=$1; export R=$2
for k in signal signal2 signal3 motor stup palka telefon bashnya polet vbok lunadisk stol; do [ -d $T/$k/m ] || continue; n=$(ls $T/$k/m | wc -l); N=$(python3 -c "import json;print(round(($n-1)*30/json.load(open('$T/$k/cam.json'))['fps'])+1)"); [ "$(ls $T/om_$k 2>/dev/null | wc -l)" -ge $N ] && continue; python3 - $T/$k/m $T/mr_$k <<'P'
import cv2,sys,os
a,b=sys.argv[1:]; os.makedirs(b,exist_ok=True)
for f in os.listdir(a): m=cv2.imread(f'{a}/{f}',-1)[:,:,3]; m=cv2.resize(m,(576//2*2,1024)); cv2.imwrite(f'{b}/{f}',cv2.merge([cv2.medianBlur(m,3)]*3))
P
echo "$T/mr_$k $T/om_$k $N"; done | xargs -r -P 4 -L 1 bash -c 'rm -rf $1; mkdir -p $1; RT=1 ~/.venvs/qwentts/bin/python ../../../tools/rife_cpu.py $0 $1 $2 $R > $0.log 2>&1; echo "$(basename $1) $(ls $1 | wc -l)/$2"'

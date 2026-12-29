#!/bin/bash
# Съёмка: BIG=<скачанное> shoot.sh <папка> [планы...]; 10 к/с, дальше до 30 досчитывает RIFE. Готовые кадры пропускает.
cd "$(dirname "$0")"; O=$1; shift; mkdir -p $O; export SHOTS=$PWD/shots.py
python3 - "$@" <<'P' > $O/plan.txt
import json,sys,math
S=json.load(open('timeline.json'))['shot']
for k in (sys.argv[1:] or 'h1 v1 s2 k1 v2 t1 s1 z1 c1 q1 e1 h2 s3'.split()): print(k, math.ceil((S[k][1]-S[k][0])*10)+1)
P
while read k n; do for z in 1 2 3; do python3 ../../yurta/src/film.py $k $O/$k $n --spp ${SPP:-8} --pct ${PCT:-100} > $O/$k.log 2>&1 < /dev/null && break; done; echo "$k $(ls $O/$k | grep -c png)/$n $(date +%H:%M)" >> $O/done.txt; done < $O/plan.txt

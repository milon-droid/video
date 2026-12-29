#!/bin/bash
# Съёмка: BIG=<скачанное> shoot.sh <папка> [планы...]; 10 к/с, дальше до 30 досчитывает RIFE. Готовые кадры пропускает.
cd "$(dirname "$0")"; O=$1; shift; mkdir -p $O; export SHOTS=$PWD/shots.py
python3 - "$@" <<'P' > $O/plan_$$.txt
import json,sys,math
S=json.load(open('timeline.json'))['shot']
for k in (sys.argv[1:] or 'h1 h2 s1 d1 b5 a1 s2 b4 b6 q1 b3 d2 d3 s3 i1 b0 b2 b1'.split()): print(k, math.ceil((S[k][1]-S[k][0])*10)+1)
P
while read k n; do for z in 1 2 3; do python3 ../../yurta/src/film.py $k $O/$k $n --spp ${SPP:-8} --pct ${PCT:-100} > $O/$k.log 2>&1 < /dev/null && break; done; echo "$k $(ls $O/$k | grep -c png)/$n $(date +%H:%M)" >> $O/done.txt; done < $O/plan_$$.txt

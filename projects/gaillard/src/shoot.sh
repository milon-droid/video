#!/bin/bash
# Съёмка: BIG=<скачанное> shoot.sh <папка> [планы...]; 10 к/с, дальше до 30 досчитывает RIFE. Готовые кадры пропускает.
cd "$(dirname "$0")"; O=$1; shift; mkdir -p $O; export SHOTS=$PWD/shots3.py
python3 - "$@" <<'P' > $O/plan_$$.txt
import json,sys,math
S=json.load(open('timeline.json'))['shot']; S.pop('m1')
SLOW = set('h2 m2 b0 d1 q1 pk pv'.split())                                            # плавные планы: 5 к/с при 100 %, остальные 10 к/с при 82 %
for k in sys.argv[1:] or S: r = 5 if k in SLOW else 10; print(k, math.ceil((S[k][1]-S[k][0])*r)+1, 100 if k in SLOW else 82)
P
while read k n pc; do for z in 1 2 3; do python3 ../../yurta/src/film.py $k $O/$k $n --spp ${SPP:-8} --pct ${PCT:-$pc} > $O/$k.log 2>&1 < /dev/null && break; done; echo "$k $(ls $O/$k | grep -c png)/$n $(date +%H:%M)" >> $O/done.txt; done < $O/plan_$$.txt

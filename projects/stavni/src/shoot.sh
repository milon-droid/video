#!/bin/bash
# Съёмка 3D ставен: shoot.sh <папка> [планы...] — через film.py юрты со своими планами. Готовые кадры пропускает.
cd "$(dirname "$0")"; O=$1; shift; mkdir -p $O; export SHOTS=$PWD/shots.py; PL=$O/plan_$$.txt
python3 - "$@" <<'P' > $PL
import json,sys,math
S=json.load(open('timeline.json'))['shot'];FAST=set('h3 w1 w2 r1 f2'.split());O='h3 f1 c1 w2 q1 g1 p1 v1 q2 f2 r1 w1 m1 g3 p2 g2'.split()
for k in (sys.argv[1:] or O):
    n=math.ceil((S[k][1]-S[k][0])*10)+1; st=1 if k in FAST else 2; n+=(st==2 and n%2==0); print(k,n,','.join(map(str,range(0,n,st))),76 if k in FAST else 100)
P
while read k n fr pc; do for z in 1 2 3; do python3 ../../yurta/src/film.py $k $O/$k $n --only $fr --spp ${SPP:-8} --pct ${PCT:-$pc} > $O/$k.log 2>&1 < /dev/null && break; done; echo "$k $(ls $O/$k | grep -c png) $(date +%H:%M)" >> $O/done.txt; done < $PL

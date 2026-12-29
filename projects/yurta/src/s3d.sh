#!/bin/bash
# Съёмка планов по таймингу: bash s3d.sh <папка> [планы...]. Время кадра — 1/10 с; спокойные планы снимаются через кадр (5 к/с), быстрые — все 10.
# Готовые кадры пропускает, поэтому можно прервать и запустить снова.
cd "$(dirname "$0")"; O=$1; shift; mkdir -p $O; PL=$O/plan_$$.txt
python3 - "$@" <<'P' > $PL
import json,sys,math
S=json.load(open('timeline_ru.json'))['shot'];FULL=('P1','P2','W','Q','G');FAST=set('w1 a1 a2 a3 k1 k2 k3 b1 s2 u1 w2 w3 z1 z2 o1'.split())
O='a1 a2 z1 s2 w3 i1 i2 i5 i3 k2 k3 u1 a3 b1 w1 w2 z2 o1 e1 e3 d1 k1 k4 s1 u2 u3 i4 m2 m1'.split();F=O+[k for k in S if k not in FULL and k not in O]
for k in (sys.argv[1:] or F):
    n=math.ceil((S[k][1]-S[k][0])*10)+1; st=1 if k in FAST else 2; n+=(st==2 and n%2==0); print(k,n,','.join(map(str,range(0,n,st))),76 if k in FAST and k not in('a1','a2') else 100)
P
while read k n fr pc; do for z in 1 2 3; do python3 film.py $k $O/$k $n --only $fr --spp ${SPP:-8} --pct ${PCT:-$pc} > $O/$k.log 2>&1 < /dev/null && break; done; echo "$k $(ls $O/$k | grep -c png) $(date +%H:%M)" >> $O/done.txt; done < $PL

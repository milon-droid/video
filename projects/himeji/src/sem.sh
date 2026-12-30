#!/bin/bash
# Съёмка всех планов: BIG=… bash sem.sh <папка> [планы…]; медленные планы 5 к/с, остальные 8, до 30 досчитывает RIFE; два процесса; готовые кадры пропускает
cd "$(dirname "$0")"; export SHOTS=$PWD/scen.py O=$1; shift; mkdir -p $O
python3 - "$@" <<'P' | xargs -P 2 -L 1 bash -c 'cd ../../yurta/src; for z in 1 2 3; do OMP_NUM_THREADS=2 python3 film.py $0 $O/$0 $1 --spp 8 --pct 80 > $O/$0.log 2>&1 < /dev/null && break; done; echo "$0 $(ls $O/$0 | grep -c png)/$1 $(date +%H:%M)" >> $O/done.txt'
import json,sys,math
S=json.load(open('nuzhno.json'))
SLOW=set('e1 b2 b3 f1 f2 q1 k2 k3 c1 b4 q3 w5 o3'.split())                                       # плавная камера, людей в движении нет
for k in sys.argv[1:] or S: print(k, math.ceil(S[k]*(5 if k in SLOW else 8)/30)+1)
P
echo ГОТОВО >> $O/done.txt

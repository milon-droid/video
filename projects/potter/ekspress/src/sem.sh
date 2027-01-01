#!/bin/bash
# Съёмка всех планов: BIG=… bash sem.sh <папка> [планы…]; медленные планы 5 к/с, быстрые 15, остальные 8, до 30 досчитывает RIFE; два процесса; готовые кадры пропускает
export KINO=1 PCT=${PCT:-100} SVET=${SVET:-1} SVP=${SVP:-kupd:-.7,topka:-.2} SHUM=${SHUM:-BALANCED}; cd "$(dirname "$0")"; export SHOTS=$PWD/scen.py O=$1; shift; mkdir -p $O
python3 - "$@" <<'P' | xargs -P ${J:-1} -L 1 bash -c 'cd ../../../yurta/src; for z in 1 2 3; do OMP_NUM_THREADS=2 python3 film.py $0 $O/$0 $1 --spp ${SPP:-8} --pct ${PCT:-100} > $O/$0.log 2>&1 < /dev/null && break; done; echo "$0 $(ls $O/$0 | grep -c png)/$1 $(date +%H:%M)" >> $O/done.txt'
import json,sys,math
S=json.load(open('snimat.json')); NZ=json.load(open('nuzhno.json'))                    # сколько кадров реально звучит в монтаже
SLOW=set('bash kolok gost pus kol dug2 gos2 okn ram kotl yama opor dolp tet2 kg0 kg1 kg2 kupe kupd svod opal st1 st2 zub gost m12 b1 e3 v7 v9 zalz dugi tabl m0 m4 sverlo b6 v8'.split())
BYSTR=set('chasv v10 v4 e8 truba koleso'.split())                    # камни падают, машина несётся: 15 к/с, иначе дорисовка даёт блюр (отзыв №47)                                       # плавная камера, людей в движении нет
for k in sys.argv[1:] or S:                                                       # план или план@камера@от@до
    q=k.split('@'); d=float(q[3])-float(q[2]) if len(q)>3 else 1; print(k, math.ceil(NZ.get(k,S.get(q[0],60)*d)*1.06*(15 if q[0] in BYSTR else 5 if q[0] in SLOW else 8)/30)+1)
P
echo ГОТОВО >> $O/done.txt

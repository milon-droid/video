#!/bin/bash
# Съёмка всех планов: BIG=… bash sem.sh <папка> [планы…]; медленные планы 5 к/с, быстрые 15, остальные 8, до 30 досчитывает RIFE; два процесса; готовые кадры пропускает
export KINO=1 PCT=${PCT:-100} SVET=${SVET:-1} SVP=${SVP:-m3:.7,mf:.45,u2:.3,u1:1.4,mn:.5,g3b:.3} SHUM=${SHUM:-BALANCED}; cd "$(dirname "$0")"; export SHOTS=$PWD/scen.py O=$1; shift; mkdir -p $O
python3 - "$@" <<'P' | xargs -P ${J:-1} -L 1 bash -c 'cd ../../../yurta/src; for z in 1 2 3; do OMP_NUM_THREADS=2 python3 film.py $0 $O/$0 $1 --spp ${SPP:-12} --pct ${PCT:-100} > $O/$0.log 2>&1 < /dev/null && break; done; echo "$0 $(ls $O/$0 | grep -c png)/$1 $(date +%H:%M)" >> $O/done.txt'
import json,sys,math
S=json.load(open('snimat.json')); NZ=json.load(open('nuzhno.json'))                    # сколько кадров реально звучит в монтаже
SLOW=set('t6 m4 m7 m3 t5 w6a t2b t3a m3a m5a m6 m6b g1 k2a mf mn kn kc d1b o1 s6 s8 s9 s7 u1 u5 u6 c4 c5 trk kuh mar0 mar1 mar2 mar3 znak u4'.split())
BYSTR=set('s1 s2 s3 s4 s4b u3 u2 c1 c3 d1c d1a kb m2'.split())                    # камни падают, машина несётся: 15 к/с, иначе дорисовка даёт блюр (отзыв №47)                                       # плавная камера, людей в движении нет
for k in sys.argv[1:] or S:                                                       # план или план@камера@от@до
    q=k.split('@'); d=float(q[3])-float(q[2]) if len(q)>3 else 1; print(k, math.ceil(NZ.get(k,S[q[0]]*d)*1.06*(15 if q[0] in BYSTR else 5 if q[0] in SLOW else 8)/30)+1)
P
echo ГОТОВО >> $O/done.txt

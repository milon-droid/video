#!/bin/bash
# 3D-планы до 30 к/с: bash rife3.sh <папка 3D> <папка rife-v4.6> [планы…]
cd "$(dirname "$0")"; T=$1; export R=$2; shift 2
for k in ${@:-$(ls $T)}; do [ -f $T/$k/cam.json ] && [[ $k != o_* ]] || continue; n=$(ls $T/$k | grep -c jpg); [ $n -gt 3 ] || continue; N=$(python3 -c "import json;print(round(($n-1)*30/json.load(open('$T/$k/cam.json'))['fps'])+1)"); [ "$(ls $T/o_$k 2>/dev/null | wc -l)" -ge $N ] && continue; echo "$T/$k $T/o_$k $N"; done | xargs -r -P 4 -L 1 bash -c 'rm -rf $1; mkdir -p $1; RT=1 ~/.venvs/qwentts/bin/python ../../../tools/rife_cpu.py $0 $1 $2 $R > $0.rife.log 2>&1; echo "$(basename $0) $(ls $1 | wc -l)/$2"'

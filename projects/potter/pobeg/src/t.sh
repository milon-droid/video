#!/bin/bash
# проба кадров: BIG=… bash t.sh <вывод.jpg> <pct> "план кадр всего" …
O=$1; P=$2; shift 2; D=$(cd $(dirname $0); pwd); T=$(dirname $O)/pr; mkdir -p $T; F=()
for a in "$@"; do set -- $a; rm -f $T/$1/$(printf %04d $2).png; (cd $D/../../../yurta/src; SHOTS=$D/scen.py timeout 170 python3 film.py $1 $T/$1 $3 --spp 8 --pct $P --only $2 2>&1 | grep -A6 "Trace\|Error" | tail -8); F+=(-i $T/$1/$(printf %04d $2).png); N=$((N+1)); done
[ $N = 1 ] && ffmpeg -v error -y ${F[@]} $O || ffmpeg -v error -y ${F[@]} -filter_complex "hstack=$N" $O

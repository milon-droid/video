#!/bin/bash
# лист проб: BIG=… bash l.sh <вывод.jpg> <pct> "план кадр всего" … — по 3 параллельно
O=$1; P=$2; shift 2; D=$(cd $(dirname $0); pwd); W=$(dirname $O)/l; mkdir -p $W; rm -f $W/*.jpg; i=0; I=()
for a in "$@"; do n=$(printf %02d $i); (bash $D/t.sh $W/$n.jpg $P "$a" > $W/$n.log 2>&1; [ -s $W/$n.log ] && { echo "== $a"; tail -3 $W/$n.log; }) & I+=($W/$n.jpg); i=$((i+1)); while [ $(jobs -r | wc -l) -ge 3 ]; do sleep .3; done; done; wait
F=(); for f in ${I[@]}; do [ -f $f ] && F+=(-i $f); done; ffmpeg -v error -y ${F[@]} -filter_complex "hstack=$((${#F[@]}/2))" $O

#!/bin/bash
# вариант 2: планы с буквами в кадре → $O/b_*; ждёт, пока доснимутся иконки
cd "$(dirname "$0")"; export IKON=1 LITE=1 SHOTS=$PWD/shots.py; O=/tmp/claude-0/s/935394983640/scratchpad/big/b2; while [ ! -d ../assets/ik/gelik ]; do sleep 5; done
for q in b_kafe:18 b_zhel:14 b_365:15 b_instr:14; do k=${q%:*}; mkdir -p $O/$k; nice -n 5 python3 ../../yurta/src/film.py $k $O/$k ${q#*:} --pct 60 --spp 6 > $O/$k.log 2>&1; done; echo готово

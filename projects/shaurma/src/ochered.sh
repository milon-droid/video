#!/bin/bash
# Очередь съёмки: готовые кадры пропускаются, убитый кусок повторяется. ochered.sh "план:кадры план:кадры ..." [папка]
cd "$(dirname "$0")"; exec 9>/tmp/ochered.lock; flock -n 9 || { echo "очередь уже идёт"; exit 1; }; export O=${2:-${LIB:-/tmp/claude-0/s/470318469109/scratchpad}/an}; export LG=$O/../w/ochered.log
one(){ p=${1%%:*}; f=${1#*:}; for k in 1 2 3; do python3 anim.py $p --f ${f/+/:} --w 540 --spp 12 --out $O 2>&1 | grep -E " с$|Error" >> $LG && [ ${PIPESTATUS[0]} = 0 ] && break; done; echo "готово $1" >> $LG; }; export -f one
echo $1 | tr ' ' '\n' | xargs -P2 -I{} bash -c 'one {} 9>&-'

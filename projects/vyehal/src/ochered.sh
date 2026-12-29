#!/bin/bash
# Очередь съёмки: 2 процесса по 2 потока, готовые кадры пропускаются, упавший кусок повторяется. ochered.sh "план план:кадры …"
cd "$(dirname "$0")"; export LIB=${LIB:-/tmp/claude-0/s/470318469109/scratchpad}; exec 9>/tmp/ochered.lock; flock -n 9 || { echo "очередь уже идёт"; exit 1; }; export LG=$LIB/w/ochered.log
one(){ p=${1%%:*}; f=; [[ $1 == *:* ]] && f=${1#*:}; for k in 1 2 3; do python3 semka.py $p --f "$f" --w 576 --spp 14 --th 2 2>&1 | grep -E " с$|повтор|Error" >> $LG; [ ${PIPESTATUS[0]} = 0 ] && break; done; echo "готово $1" >> $LG; }; export -f one
echo $1 | tr ' ' '\n' | xargs -P2 -I{} bash -c 'one {} 9>&-'

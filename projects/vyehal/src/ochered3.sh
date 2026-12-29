#!/bin/bash
# Очередь съёмки v3: 2 процесса по 2 потока; готовые кадры пропускаются, упавший кусок повторяется. ochered3.sh "план[:a-b] …"
cd "$(dirname "$0")"; export LIB=${LIB:-/tmp/claude-0/s/470318469109/scratchpad}; exec 9>/tmp/ochered3.lock; flock -n 9 || { echo "очередь уже идёт"; exit 1; }; export LG=$LIB/w/ochered3.log
one(){ p=${1%%:*}; f=; [[ $1 == *:* ]] && f=${1#*:}; for k in 1 2 3; do python3 semka3.py $p --f "$f" 2>&1 | grep -E " с$|Error" >> $LG; [ ${PIPESTATUS[0]} = 0 ] && break; done; echo "готово $1" >> $LG; }; export -f one
echo ${1:-son kap pov shl glaz kom pol shch dver lico zakr got dush:0-52 dush:53-104 kart:0-42 kart:43-84 glazok} | tr ' ' '\n' | xargs -P2 -I{} bash -c 'one {} 9>&-'

#!/bin/bash
# чистовые картинки по очереди → $S/fin (готовые не переделывает)
export S=/tmp/claude-0/s/423230473234/scratchpad PERS=/tmp/claude-0/s/423230473234/scratchpad/pers; cd "$(dirname "$0")"; mkdir -p $S/fin; B="timeout 1500 /opt/bl/blender -b -t 4 --python"
# люди уже собраны: lyudi_vse.sh, kuh_lyudi.py
g(){ [ -s $S/fin/$1.png ] && return; shift; $B "$@" 2>&1 | grep -E "СНЯТО|Error|НЕТ|line [0-9]" | grep -v CUEW; }
N=puhovik,vodW,alik,babushka,beka,kostyum,dias,palto,alish,ded,student,tetya,vodA,rabochiy
g ryadR tolpa.py -- $S/persR $S/fin/ryadR.png $N ryad 1600 720 16; g ryadN tolpa.py -- $S/persN $S/fin/ryadN.png $N ryad 1600 720 16
for n in alik beka dias alish palto babushka; do for q in R N; do g p-$n-$q tolpa.py -- $S/pers$q $S/fin/p-$n-$q.png $n portret 480 600 20; done; done
export PERS=$S/persN; for k in zebra sverhu taksi; do g s-$k kadry.py -- $k $S/fin/s-$k.png 810 16; done; export PERS=$S/pers
for v in obsh bok stol; do for l in 1 0; do g k-$v-$l komnata.py -- $v $S/fin/k-$v-$l.png $l 810 20; done; done
for v in sobor gost kok nurly; do for l in 1 0; do g d-$v-$l dostop.py -- $v $S/fin/d-$v-$l.png $l 810 16; done; done
echo ОЧЕРЕДЬ ГОТОВА

#!/bin/bash
# t.sh "план номер кадров" ... — пробные кадры (по два сразу) и лист $T/t.jpg
export SHOTS=/home/user/video/projects/stavni/src/shots.py S=/tmp/claude-0/s/935394983640/scratchpad/big; T=$S/t2; rm -f $T/_*.png; cd /home/user/video/projects/yurta/src
one(){ rm -f $S/t2/$1/*.png; timeout 170 python3 film.py $1 $S/t2/$1 $3 --only $2 --pct ${PCT:-60} --spp ${SPP:-6} > $S/t2/$1.log 2>&1; grep -E "^КАДР|Error|error" $S/t2/$1.log | tail -3; for i in ${2//,/ }; do f=$(printf %04d $i); convert $S/t2/$1/$f.png -gravity NorthWest -fill yellow -pointsize 20 -annotate +6+6 "$1 $i" $S/t2/_$1_$f.png; done; }; export -f one
printf '%s\n' "$@" | xargs -P2 -I{} bash -c "one {}"; montage $T/_*.png -tile ${TILE:-4}x -geometry 480x+4+4 $T/t.jpg

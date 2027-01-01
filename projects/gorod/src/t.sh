#!/bin/bash
# t.sh план… → пробные кадры (кадр F из 11) и лист $T/t.jpg
S=/tmp/claude-0/s/093717525681/scratchpad; export BIG=$S/big KAR=$S/big/kar_arh LITE=1 SHOTS=/home/user/video/projects/gorod/src/shots.py T=$S/pr; mkdir -p $T; cd /home/user/video/projects/yurta/src
one(){ [[ $1 == *:* ]] && export CAMV=${1#*:}; P=${1%%:*}; O=${1//[:,]/_}; timeout ${TO:-110} python3 film.py $P $T/$O 11 --only ${F:-5} --pct ${PCT:-50} --spp ${SPP:-6} > $T/$O.log 2>&1; grep -E "^КАДР|^НЕТ|^ТВ|Error|line .*in" $T/$O.log | tail -${TL:-4}; }; export -f one
printf '%s\n' "$@" | xargs -P${J:-2} -I{} nice -n 5 taskset -c ${CPU:-2,3} bash -c "one {}"; L=(); for p in "$@"; do for f in ${F//,/ }; do L+=($T/${p//[:,]/_}/$(printf %04d $f).png); done; [ -z "$F" ] && L+=($T/${p//[:,]/_}/0005.png); done; montage "${L[@]}" -tile ${C:-4}x -geometry ${G:-360}x+4+4 $T/t.jpg

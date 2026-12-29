#!/bin/bash
# t.sh план… — пробные кадры по два сразу → $T/<план>/0000.png и лист $T/t.jpg
export SHOTS=/home/user/video/projects/bashnya/src/shots.py T=/tmp/claude-0/s/935394983640/scratchpad/big/bp; mkdir -p $T; cd /home/user/video/projects/yurta/src
one(){ [[ $1 == *:* ]] && export CAMV=${1#*:}; P=${1%%:*}; O=${1//[:,]/_}; timeout 100 python3 film.py $P $T/$O 11 --only ${F:-5} --pct ${PCT:-50} --spp ${SPP:-8} > $T/$O.log 2>&1; grep -E "^КАДР|Error|line .*in" $T/$O.log | tail -3; }; export -f one
printf '%s\n' "$@" | xargs -P${J:-2} -I{} bash -c "one {}"; montage $(for p in "$@"; do echo $T/${p//[:,]/_}/$(printf %04d ${F:-5}).png; done) -tile ${C:-4}x -geometry ${G:-480}x+4+4 $T/t.jpg

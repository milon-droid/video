#!/bin/bash
# пробные кадры: bash t.sh "план сек моменты" … → лист $T/t.jpg
S=/tmp/claude-0/s/844599000050/scratchpad; T=$S/pr; P=$(dirname "$(readlink -f "$0")")
one(){ set -- $1; rm -rf $T/$1; timeout 115 /opt/bl/blender -b -P $P/s3d.py -- $1 $T/$1 $2 --only $3 --pct ${PCT:-45} --spp ${SPP:-10} > $T/$1.log 2>&1; grep -E "ПОДГ|^КАДР|Error|line .*in" $T/$1.log | tail -4; }; export -f one; export T P PCT SPP
printf '%s\n' "$@" | xargs -P ${J:-3} -I{} bash -c 'one "{}"'; montage $(for a in "$@"; do set -- $a; ls $T/$1/*.jpg; done) -tile ${C:-6}x -geometry 360x+3+3 $T/t.jpg

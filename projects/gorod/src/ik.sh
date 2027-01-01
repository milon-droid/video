#!/bin/bash
# ik.sh имена… → ../assets/ik/<имя>/00..12.webp (N=1 только середина → проба)
cd "$(dirname "$0")"; export BIG=${BIG:-/tmp/claude-0/s/093717525681/scratchpad/big} KAR=/tmp/claude-0/s/093717525681/scratchpad/big/kar_arh IKON=1 LITE=1 SHOTS=$PWD/shots.py T=/tmp/claude-0/s/093717525681/scratchpad/big/ik; mkdir -p $T
one(){ nice -n 3 python3 ../../yurta/src/film.py ik_$1 $T/$1 13 ${ONLY:+--only $ONLY} --spp ${SPP:-24} --pct ${PCT:-100} > $T/$1.log 2>&1; grep -E "Error|line .*in" $T/$1.log | tail -2; mkdir -p ${OUT:-../assets/ik}/$1; for f in $T/$1/*.png; do b=$(basename $f .png); cwebp -quiet -q 86 $f -o ${OUT:-../assets/ik}/$1/${b:2}.webp 2>/dev/null || python3 -c "from PIL import Image;Image.open('$f').save('${OUT:-../assets/ik}/$1/${b:2}.webp',quality=86)"; done; }; export -f one
printf '%s\n' "$@" | xargs -P${J:-3} -I{} bash -c "one {}"

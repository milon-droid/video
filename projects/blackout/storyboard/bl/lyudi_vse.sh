#!/bin/bash
# все люди шагают: настоящие → $S/persR, в стиле → $S/persN
export S=${S:-/tmp/claude-0/s/423230473234/scratchpad} KON=12 IDUT=1; cd "$(dirname "$0")"; mkdir -p $S/persR $S/persN
G="alik,beka,dias,alish,vodA vodB,vodW,puhovik,palto,ded babushka,student,devushka,kostyum tetya,rabochiy,kid"
for R in 1 0; do export REAL=$R; for g in $G; do timeout 280 /opt/bl/blender -b -t 1 --python persona.py -- $S/pers$([ $R = 1 ] && echo R || echo N) $g 2>&1 | grep -E "Error|line [0-9]" | cut -c1-160 & done; wait; done

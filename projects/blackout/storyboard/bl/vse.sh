#!/bin/bash
# vse.sh — собрать всех людей пролёта (4 процесса по одному ядру)
export S=${S:-/tmp/claude-0/s/423230473234/scratchpad}; cd "$(dirname "$0")"; D=${1:-$S/pers}
for g in vodA,vodB,vodW,dias alik,student,tetya,rabochiy beka,puhovik,babushka,alish devushka,palto,ded,kostyum; do timeout 280 /opt/bl/blender -b -t 1 --python persona.py -- $D $g 2>&1 | grep -E "ЧЕЛОВЕК|Error|line [0-9]" | cut -c1-160 & done; wait; rm -f $D/*.blend1

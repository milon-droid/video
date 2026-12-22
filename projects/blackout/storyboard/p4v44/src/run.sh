#!/bin/bash
# run.sh <папка слоёв> <pct> <сэмплы> <кадры…> — слои тремя процессами параллельно
D=$1;P=$2;S=$3;shift 3;cd "$(dirname "$0")";n=0;for f in "$@";do L[$((n%3))]+=" $f";n=$((n+1));done
for i in 0 1 2;do [ -n "${L[$i]}" ] && (/opt/bl/blender-5.3.1-linux-x64/blender -b -t 2 --python passes.py -- $D $P $S ${L[$i]} 2>&1 | grep -E "^[A-Za-z]*Error|line [0-9]+, in f") & done;wait

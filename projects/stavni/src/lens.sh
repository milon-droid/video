#!/bin/bash
# lens.sh t1 t2 ... — кадры основы (клипы/3D, что готово) с интерфейсом одним листом: $B/ln.jpg
B=/tmp/claude-0/s/935394983640/scratchpad/nb; cd "$(dirname "$0")"; rm -rf $B/ln; mkdir $B/ln; node ui_list.js $B/ln "$@"
for f in $B/ln/*.png; do t=$(basename $f .png | sed 's/^0*\([0-9]\)/\1/'); read k o <<< $(python3 -c "
import json,sys
for k,(a,b) in json.load(open('timeline.json'))['shot'].items():
    if a<=$t<b: print(k,round($t-a,3))"); v=$B/v/$k.mp4; if [ -f $v ]; then ffmpeg -v error -y -ss $o -i $v -frames:v 1 $B/ln/b.bmp; else convert -size 720x1280 xc:'#5a7a90' $B/ln/b.bmp; fi; convert $B/ln/b.bmp \( $f -resize 720x1280 \) -composite -resize 360x $B/ln/$t.jpg; done; montage $B/ln/*.jpg -tile ${TILE:-7}x -geometry +4+4 $B/ln.jpg

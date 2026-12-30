#!/bin/bash
# Кадры плоских сцен под текущий таймлайн: интро (3d:it) и буквы «Строим вместе!» с прозрачным фоном (vm). bash intro_snyat.sh <рабочая папка>
S=$1; cd "$(dirname "$0")"; R=$S/v5/m,$S/v3/m,$S/v2/m; F=$(python3 -c "import json;print(round(next(q for q in json.load(open('timeline3.json'))['cuts'] if q['i']=='i1')['a']*30))")
node kino3_list.js $R - film $S/hv.mp4 $((F-1)) $F >/dev/null; ffmpeg -v error -y -i $S/hv.mp4 -frames:v 1 -q:v 2 ../assets/hvost-huka.jpg
read t1 t2 d < vm.txt; cd ..; rm -rf $S/it_ $S/vm_
STR=risovka MS=.6667 node intro/kadry.js $S/it_ 2.8 & STR=risovka MD="vmeste&bukvy=1&t1=$t1&t2=$t2" MS=.6667 node intro/kadry.js $S/vm_ $d & wait
for k in it vm; do rm -rf $S/v5/m/o_$k; mv $S/${k}_ $S/v5/m/o_$k; done; rm -f $S/v5/m/o_it/0084.png; ls $S/v5/m/o_it | wc -l; ls $S/v5/m/o_vm | wc -l

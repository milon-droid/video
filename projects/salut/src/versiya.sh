#!/bin/bash
# Вся сборка версии: bash versiya.sh a|b <папка 3D> <ролики> <рабочая> <выход.mp4>
cd "$(dirname "$0")"; export VER=$1; python3 versii.py $VER; python3 timeline.py > $4-tl.txt; head -1 $4-tl.txt; rm -rf $4; mkdir -p $4; bash syomka.sh $3 $4/syo 2>&1 | tail -2; bash sborka.sh $2 $4/syo $3 $4 $5 2>&1 | grep -v "^$" | tail -12

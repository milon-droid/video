#!/bin/bash
# Голос → темп → паузы → слова → монтаж. bash golos.sh   (реплики q7, q8 уже готовые)
cd "$(dirname "$0")"; V=../assets/vo/v1
python3 tempo6.py | while read i t r; do [[ $i == q7 || $i == q8 ]] && continue; ffmpeg -v error -y -i $V/$i.wav -af "atempo=$t" $V/z_$i.wav < /dev/null; done
python3 uzhat.py $V; ~/.venvs/qwentts/bin/python words3.py v1 || python3 words3.py v1; python3 timeline.py

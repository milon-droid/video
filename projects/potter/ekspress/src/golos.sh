#!/bin/bash
# голос → темп → паузы → слова → монтаж
cd "$(dirname "$0")"; V=../assets/vo/v1
python3 tempo6.py | while read i t r; do [[ $i =~ ^(i1|q7|q8)$ ]] && continue; ffmpeg -v error -y -i $V/$i.wav -af "atempo=$t" $V/z_$i.wav < /dev/null; done
python3 uzhat.py $V; ~/.venvs/qwentts/bin/python words4.py v1; python3 timeline.py

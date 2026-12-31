#!/bin/bash
# Голос → темп 1,0 (просьба автора) → паузы → слова → монтаж. bash golos.sh   (i1, q7, q8 уже готовые)
cd "$(dirname "$0")"; V=../assets/vo/v4
python3 -c "from lines import L; print(*[i for i, _ in L])" | tr ' ' '\n' | while read i; do [[ $i =~ ^(i1|q7|q8|g1|g2|g3)$ ]] || cp $V/$i.wav $V/z_$i.wav; done
python3 uzhat.py $V; ~/.venvs/qwentts/bin/python words4.py v4; python3 timeline.py

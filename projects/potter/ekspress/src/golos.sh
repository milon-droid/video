#!/bin/bash
# Голос → темп 1,0 (просьба автора) → паузы → слова → монтаж. bash golos.sh   (i1, q7, q8 уже готовые)
cd "$(dirname "$0")"; V=../assets/vo/v5
python3 -c "from lines import L; print(*[i for i, _ in L])" | tr ' ' '\n' | while read i; do [[ $i =~ ^(i1|q7|q8)$ ]] || cp $V/$i.wav $V/z_$i.wav; done
python3 uzhat.py $V .34; ~/.venvs/qwentts/bin/python words4.py v5; [ -f timeline.py ] && python3 timeline.py

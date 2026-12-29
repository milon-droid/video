#!/bin/bash
# дочитать недостающие реплики: bash vo.sh (рядом не снимать: вместе не хватает памяти)
cd /home/user/video; P=projects/bashnya; O=$(cd $P/src && python3 -c "
import os
from lines import L;print(','.join(i for i,_,_ in L if not os.path.exists(f'../assets/vo/ru/{i}.wav')))")
[ -n "$O" ] && ~/.venvs/qwentts/bin/python tools/vo-qwen.py $P/assets/vo/lines.json -o $P/assets/vo/ru --only $O

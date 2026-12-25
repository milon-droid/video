#!/bin/bash
# pers.sh "a,b" "c,d" кадр [снять] — собрать людей двумя процессами и показать лист $S/p.jpg
export S=${S:-/tmp/claude-0/s/423230473234/scratchpad}; cd "$(dirname "$0")"; mkdir -p $S/pers $S/l
r(){ [ -z "$1" ] && return; [ "$3" = snap ] || { timeout 230 /opt/bl/blender -b -t 2 --python persona.py -- $S/pers $1 > $S/pers-$1.log 2>&1; grep -E "ЧЕЛОВЕК|Error|line [0-9]|НЕ упак" $S/pers-$1.log | cut -c1-200; }; timeout 100 /opt/bl/blender -b -t 2 --python proba_pers.py -- $1 $2 2>&1 | grep -E "Error|line [0-9]" | grep -v CUEW; }
r "$1" $3 $4 & r "$2" $3 $4 & wait
python3 - "$1,$2" <<'P'
import sys; from PIL import Image; S='/tmp/claude-0/s/423230473234/scratchpad/'; N=[n for n in sys.argv[1].split(',') if n]; w=Image.new('RGB',(360*len(N),840))
for i,n in enumerate(N):
    for j,q in enumerate('lt'):
        try: w.paste(Image.open(f'{S}l/{n}-{q}.png').convert('RGB'),(i*360,j*420))
        except Exception as e: print(e)
w.thumbnail((1680,1680)); w.save(S+'p.jpg')
P

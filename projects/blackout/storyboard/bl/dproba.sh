#!/bin/bash
# dproba.sh скрипт "что-свет что-свет" ширина сэмплы — по одному, лист в $S/d.jpg
export S=/tmp/claude-0/s/423230473234/scratchpad PERS=/tmp/claude-0/s/423230473234/scratchpad/pers; cd "$(dirname "$0")"; mkdir -p $S/d
for q in $2; do k=${q%-*}; timeout 250 /opt/bl/blender -b -t 4 --python $1 -- $k $S/d/$q.png ${q##*-} $3 $4 2>&1 | grep -E "СНЯТО|Error|line [0-9]|НЕТ" | grep -v CUEW | cut -c1-220; done
python3 - "$2" <<'P'
import sys,os; from PIL import Image; S='/tmp/claude-0/s/423230473234/scratchpad/d'; I=[Image.open(f'{S}/{q}.png').convert('RGB') for q in sys.argv[1].split() if os.path.exists(f'{S}/{q}.png')]
if I: h=max(i.height for i in I); W=Image.new('RGB',(sum(i.width for i in I),h)); x=0
for i in I: W.paste(i,(x,0)); x+=i.width
I and W.save(S+'.jpg',quality=88)
P

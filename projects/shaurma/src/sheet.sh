#!/bin/bash
# sheet.sh "план план" ширина сэмплы — снять в 2 потока по 2 ядра и лист r/a.jpg
R=${LIB:-/tmp/claude-0/s/470318469109/scratchpad}/r; cd "$(dirname "$0")"; echo $1 | tr ' ' '\n' | xargs -P2 -I{} sh -c "python3 go.py {} --w $2 --spp $3 2>&1 | grep -E 'Error|shots2.py|scena.py| с\$'"
python3 - $R $1 <<'P'
import sys,os
from PIL import Image
L=[Image.open(f'{sys.argv[1]}/{n}.png').convert('RGB').resize((360,640)) for n in sys.argv[2:] if os.path.exists(f'{sys.argv[1]}/{n}.png')]
s=Image.new('RGB',(364*len(L),640));[s.paste(i,(k*364,0)) for k,i in enumerate(L)];s.save(sys.argv[1]+'/a.jpg',quality=88)
P

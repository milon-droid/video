#!/bin/bash
# проверка сценариев + общий лист: bash z/look.sh OUT.jpg ID… (старый лист удаляется, чтобы не смотреть прошлую картинку)
cd "$(dirname "$0")/.."; S=${SCR:-/tmp/claude-0/s/593694171505/scratchpad}; o=$1; shift; rm -f $o; for i in "$@"; do rm -f $S/$i.jpg; python3 z/zlib.py $i || exit 1; done
COLS=${COLS:-17} SCALE=${SCALE:-.17} timeout 110 python3 z/sheet.py "$@" | grep -v "^ *$"
python3 - $o "$@" <<'P'
import sys;from PIL import Image
I=[Image.open(f'/tmp/claude-0/s/593694171505/scratchpad/{i}.jpg').convert('RGB') for i in sys.argv[2:]];S=Image.new('RGB',(max(i.width for i in I),sum(i.height for i in I)));y=0
for i in I: S.paste(i,(0,y));y+=i.height
S.save(sys.argv[1],quality=82);print(S.size)
P

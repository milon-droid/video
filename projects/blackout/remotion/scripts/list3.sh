#!/bin/bash
# лист планов: bash scripts/list3.sh M3|R3 out.jpg доля id… 
C=$1; O=$2; Q=$3; shift 3; D=$(mktemp -d); E=main3; case $C in M4*) export TT=t4; E=main4;; esac; F=$(node scripts/plany3.mjs $Q $@ | sed "s/M3:/$C:/g"); ENTRY=src/svet/v2/$E.entry.tsx SCALE=${SCALE:-.36} REMOTION_TELEMETRY=0 nice -n 8 node scripts/kadr.mjs $D $F 2>&1 | grep "НЕТ\|M4\|M3:\|R3:\|rror" | head -5
python3 - $D $O $F <<'P'
import sys,os; from PIL import Image
d,o,*F=sys.argv[1:]; I=[Image.open(f"{d}/{f.replace(':','_')}.jpg") for f in F if os.path.exists(f"{d}/{f.replace(':','_')}.jpg")]; w,h=I[0].size; n=min(6,len(I)); r=-(-len(I)//n); S=Image.new('RGB',(n*(w+4),r*(h+4)))
for i,m in enumerate(I): S.paste(m,(i%n*(w+4),i//n*(h+4)))
S.save(o,quality=86)
P
rm -r $D

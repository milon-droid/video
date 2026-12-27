#!/bin/bash
# лист планов роликов Алихана: SCALE=.3 bash scripts/list9.sh AB out.jpg <доля плана> [план…]  (план:доля — своя доля)
C=$1; O=$2; Q=$3; shift 3; D=$(mktemp -d); F=$(node scripts/plany9.mjs $C $Q $@); ENTRY=src/al/al.entry.tsx SCALE=${SCALE:-.3} REMOTION_TELEMETRY=0 node scripts/kadr.mjs $D $F 2>&1 | grep -E "НЕТ|A[BET2]:|rror" | head -8
python3 - $D $O $F <<'P'
import sys,os; from PIL import Image
d,o,*F=sys.argv[1:]; I=[Image.open(f"{d}/{f.replace(':','_')}.jpg") for f in F if os.path.exists(f"{d}/{f.replace(':','_')}.jpg")]; w,h=I[0].size; n=min(6,len(I)); r=-(-len(I)//n); S=Image.new('RGB',(n*(w+4),r*(h+4)))
for i,m in enumerate(I): S.paste(m,(i%n*(w+4),i//n*(h+4)))
S.save(o,quality=86)
P

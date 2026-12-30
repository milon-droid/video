#!/bin/bash
# лист проб: BIG=… bash l.sh <вывод.jpg> <pct> "план кадр всего" … — по 2 параллельно; ошибки печатает
O=$1; P=$2; shift 2; D=$(cd $(dirname $0); pwd); W=$(dirname $O)/l; mkdir -p $W; rm -f $W/*.png $W/*.log; i=0; L=()
for a in "$@"; do set -- $a; n=$(printf %02d $i); (cd $D/../../../yurta/src; SHOTS=$D/scen.py timeout 280 python3 film.py $1 $W/$n $3 --spp 8 --pct $P --only $2 > $W/$n.log 2>&1; f=$W/$n/$(printf %04d $2).png; [ -s $f ] && mv $f $W/$n.png && grep КАДР $W/$n.log || { echo "== $a"; grep -A12 "Trace\|Error" $W/$n.log | tail -14 | cut -c1-400; }) & i=$((i+1)); while [ $(jobs -r | wc -l) -ge ${J:-2} ]; do sleep .3; done; done; wait
python3 - $O $W <<'P'
import sys,glob; from PIL import Image
I=[Image.open(f).convert('RGB') for f in sorted(glob.glob(sys.argv[2]+'/*.png'))]
if I: h=I[0].height; W=Image.new('RGB',(sum(i.width+6 for i in I),h)); x=0; [(W.paste(i,(sum(q.width+6 for q in I[:k]),0))) for k,i in enumerate(I)]; W.save(sys.argv[1])
P

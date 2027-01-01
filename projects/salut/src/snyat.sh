#!/bin/bash
# bash snyat.sh <папка> "план[:fps][:моменты]" … — съёмка планов с метками из plany.json. PCT, SPP, J (сколько разом)
# 3D снимается по plany_3d.json (метки первой съёмки), монтаж версий тянет время в kadry.py. Новый план: скопировать его из plany.json
cd "$(dirname "$0")"; export T=$1; shift; export PCT=${PCT:-80} SPP=${SPP:-14}
one(){ IFS=: read k f m <<< "$1"; f=${f:-15}; D=$(python3 -c "import json;print(json.load(open('plany_3d.json'))['$k']['D'])"); M=$(python3 -c "import json;print(json.dumps(json.load(open('plany_3d.json'))['$k']['M']))"); mkdir -p $T/$k; /opt/bl/blender -b -t ${TH:-0} -P s3d.py -- $k $T/$k $D --fps $f --pct $PCT --spp $SPP --m "$M" ${MASKA:+--maska} ${TOLKO:+--tolko} ${m:+--only $m} > $T/$k.log 2>&1; echo "$k $(ls $T/$k/*.jpg 2>/dev/null | wc -l) $(grep -E 'Error' $T/$k.log | grep -v CUEW | head -2)"; }; export -f one; printf '%s\n' "$@" | xargs -P ${J:-2} -I{} bash -c 'one "{}"'

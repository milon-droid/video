#!/bin/bash
# Отзыв 25.12.2026 «кадры из сериала и фильма очень низкого качества»: каждый видеоклип ролика ≥ 720 px по высоте. bash hdcheck.sh GP
cd "$(dirname "$0")/remotion2"; bad=0
for f in "${@:-GP}"; do for n in $(grep -oE '<V n="[a-z0-9]+"' src/$f.tsx | sed 's/.*"\(.*\)"/\1/' | sort -u); do h=$(ffprobe -v error -select_streams v -show_entries stream=height -of csv=p=0 public/rv/p-$n.mp4 2>/dev/null | tr -d ,); [ "${h:-0}" -ge 720 ] || { echo "ОШИБКА $f: клип $n высота ${h:-нет файла}"; bad=1; }; done; done
[ $bad = 0 ] && echo "hdcheck: чисто"; exit $bad

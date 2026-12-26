#!/bin/bash
# Громкость микса → −14,5 LUFS с лимитером −2 дБ (до рендера). Из remotion2: bash ../norm.sh ID …   С MUXV=1 вклеивает звук в готовый ролик.
for i in "$@"; do f=public/mix/$i.wav; L=$(ffmpeg -hide_banner -nostats -i $f -af ebur128 -f null - 2>&1 | awk '/^ +I:/{x=$2}END{print x}'); g=$(python3 -c "print(round(-14.5-($L),2))")
ffmpeg -v error -y -i $f -af "volume=${g}dB,alimiter=limit=0.76:level=false" -ar 48000 $f.t.wav && mv $f.t.wav $f; echo "$i $L → $g дБ"
[ -n "$MUXV" ] && ffmpeg -v error -y -i render/$i-s.mp4 -i $f -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../site/v/$i.mp4; done; true

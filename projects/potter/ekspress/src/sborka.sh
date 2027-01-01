#!/bin/bash
# Сборка черновика. bash sborka.sh <рабочая папка> [rife] [it] [film] [zvuk]   (без слов — всё). Голос: tempo6 → uzhat → words3 v2 → timeline (см. MAP.md)
S=$1; shift; DO="${*:-rife it film zvuk}"; P=$(cd "$(dirname "$0")/.." && pwd); cd $P/src; python3 ../../../../tools/balans.py timeline.json || { echo '✗ СТОП: баланс красный, не собираю'; exit 1; }; R=$S/m; OUT=${OUT:-ekspress-v1-720p.mp4}
[[ $DO == *rife* ]] && bash rife.sh $S
[[ $DO == *it* ]] && python3 it.py $S
NET=$(node list.js $R - sob 2>/dev/null | grep 'нет кадров: [^—]'); [[ $DO == *film* && -n $NET ]] && { echo "✗ СТОП: вместо сцены будет пустая заглушка — $NET"; exit 1; }
N=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['dur']*30))"); T=$((N/3))
if [[ $DO == *film* ]]; then node list.js $R - film $S/k1.mp4 0 $T & node list.js $R - film $S/k2.mp4 $T $((2*T)) & node list.js $R - film $S/k3.mp4 $((2*T)) $N & wait; printf "file '$S/k1.mp4'\nfile '$S/k2.mp4'\nfile '$S/k3.mp4'\n" > $S/k.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/k.txt -c copy $S/kv.mp4; fi
if [[ $DO == *zvuk* ]]; then node list.js $R - sob > /dev/null; python3 audio.py; cd $P; ffmpeg -v error -y -i render/mix.wav -af "acompressor=threshold=-32dB:ratio=2.2:attack=6:release=180:makeup=1,volume=9dB,alimiter=limit=0.5:level=false" -ar 48000 $S/kmix.wav; ffmpeg -v error -y -i $S/kv.mp4 -i $S/kmix.wav -map 0:v -map 1:a -vf "eq=contrast=1.04:saturation=1.06" -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 10M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a pcm_s16le -shortest $S/kf.mkv; python3 ../../../tools/master.py $S/kf.mkv render/$OUT; ls -la render/$OUT; fi; echo "СОБРАН $(date +%H:%M)"

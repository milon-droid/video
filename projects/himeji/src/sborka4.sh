#!/bin/bash
# Сборка черновика. bash sborka4.sh <рабочая папка> [rife] [it] [film] [zvuk]   (без слов — всё). Голос: tempo6 → uzhat → words3 v2 → timeline4 (см. MAP.md)
S=$1; shift; DO="${*:-rife it film zvuk}"; P=$(cd "$(dirname "$0")/.." && pwd); cd $P/src; R=$S/him/m; OUT=${OUT:-himeji-v1-720p.mp4}
[[ $DO == *rife* ]] && bash rife4.sh $S
[[ $DO == *it* ]] && python3 it4.py $S
N=$(python3 -c "import json;print(round(json.load(open('timeline4.json'))['dur']*30))"); T=$((N/3))
if [[ $DO == *film* ]]; then node kino4_list.js $R - film $S/him/k1.mp4 0 $T & node kino4_list.js $R - film $S/him/k2.mp4 $T $((2*T)) & node kino4_list.js $R - film $S/him/k3.mp4 $((2*T)) $N & wait; printf "file '$S/him/k1.mp4'\nfile '$S/him/k2.mp4'\nfile '$S/him/k3.mp4'\n" > $S/him/k.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/him/k.txt -c copy $S/him/kv.mp4; fi
if [[ $DO == *zvuk* ]]; then node kino4_list.js $R - sob > /dev/null; python3 audio4.py; cd $P; ffmpeg -v error -y -i render/mix.wav -af "acompressor=threshold=-32dB:ratio=2.2:attack=6:release=180:makeup=1,volume=9dB,alimiter=limit=0.5:level=false" -ar 48000 $S/him/kmix.wav; ffmpeg -v error -y -i $S/him/kv.mp4 -i $S/him/kmix.wav -map 0:v -map 1:a -vf "eq=contrast=1.04:saturation=1.06" -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 10M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a pcm_s16le -shortest $S/him/kf.mkv; python3 ../../tools/master.py $S/him/kf.mkv render/$OUT; ls -la render/$OUT; fi; echo "СОБРАН $(date +%H:%M)"

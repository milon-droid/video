#!/bin/bash
# Только интерфейс и звук поверх готовых кадров $B/f2: fin2.sh <версия>
cd "$(dirname "$0")"; V=${1:-v2}; B=/tmp/claude-0/s/935394983640/scratchpad/big; F=${F:-$B/f4}; N=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['dur']*30))"); rm -f $B/p_*.mp4 $B/p.txt
python3 perehody.py $F; python3 styki.py $F > /dev/null
for i in 0 1 2 3; do echo "file '$B/p_$i.mp4'" >> $B/p.txt; node kino.js film "{\"st\":1,\"baza\":\"$F/f\",\"mbaza\":\"$F/m\"}" $B/p_$i.mp4 $((N*i/4)) $((N*(i+1)/4)) & done; wait
# собран ли каждый кусок целиком (30.12: кусок оборвался на пропавшей иконке, а ролик всё равно склеился)
M=0; for i in 0 1 2 3; do M=$((M+$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $B/p_$i.mp4))); done; [ $M = $N ] || { echo "ОШИБКА: кадров $M из $N"; exit 1; }
node sobytia.js > /dev/null; python3 audio.py; ffmpeg -v error -y -f concat -safe 0 -i $B/p.txt -i ../render/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $B/fin_$V.mp4 && echo СОБРАНО
O=../render; ffmpeg -v error -y -i $B/fin_$V.mp4 -c:v libx264 -preset fast -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a copy -movflags +faststart $B/fin_s.mp4; python3 ../../../tools/master.py $B/fin_s.mp4 $O/bashnya-$V.mp4 --audio $O/mix.wav 2>&1 | tail -1

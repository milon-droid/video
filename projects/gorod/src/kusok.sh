#!/bin/bash
# Пересобрать только нужные четверти ролика после правки интерфейса: kusok.sh <версия> <номера 0-3…> (F — папка кадров, как в fin2.sh)
cd "$(dirname "$0")"; V=$1; shift; B=/tmp/claude-0/s/093717525681/scratchpad/big; F=${F:-$B/f5}; N=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['dur']*30))")
for i in "$@"; do node kino.js film "{\"st\":1,\"baza\":\"$F/f\",\"mbaza\":\"$F/m\"}" $B/p_$i.mp4 $((N*i/4)) $((N*(i+1)/4)) & done; wait
M=0; for i in 0 1 2 3; do M=$((M+$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $B/p_$i.mp4))); done; [ $M = $N ] || { echo "ОШИБКА: кадров $M из $N"; exit 1; }
node sobytia.js > /dev/null; python3 audio.py; ffmpeg -v error -y -f concat -safe 0 -i $B/p.txt -i ../render/mix.wav -map 0:v -map 1:a -c:v libx264 -preset fast -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $B/fin_s.mp4
python3 ../../../tools/master.py $B/fin_s.mp4 ../render/gorod-$V.mp4 --audio ../render/mix.wav 2>&1 | tail -1

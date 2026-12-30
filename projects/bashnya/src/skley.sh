#!/bin/bash
# склейка готовых кусков $B/p.txt + звук → render/bashnya-<версия>.mp4, с проверкой числа кадров
cd "$(dirname "$0")"; B=/tmp/claude-0/s/935394983640/scratchpad/big; O=../render; N=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['dur']*30))")
ffmpeg -v error -y -f concat -safe 0 -i $B/p.txt -i $O/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k $B/fin_$1.mp4 || exit 1
M=$(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 $B/fin_$1.mp4); [ "$M" = "$N" ] || { echo "ОШИБКА: кадров $M из $N"; exit 1; }
ffmpeg -v error -y -i $B/fin_$1.mp4 -c:v libx264 -preset fast -crf 21 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a copy -movflags +faststart $B/fin_s.mp4; python3 ../../../tools/master.py $B/fin_s.mp4 $O/bashnya-$1.mp4 --audio $O/mix.wav 2>&1 | tail -1

#!/bin/bash
# Только интерфейс и звук поверх готовых кадров $B/f2: fin2.sh <версия>
cd "$(dirname "$0")"; V=${1:-v2}; B=/tmp/claude-0/s/935394983640/scratchpad/big; F=$B/f2; N=$(ls $F/f | wc -l); rm -f $B/p_*.mp4 $B/p.txt
for i in 0 1 2 3; do echo "file '$B/p_$i.mp4'" >> $B/p.txt; node kino.js film "{\"st\":1,\"baza\":\"$F/f\",\"mbaza\":\"$F/m\"}" $B/p_$i.mp4 $((N*i/4)) $((N*(i+1)/4)) & done; wait
node sobytia.js > /dev/null; python3 audio.py; ffmpeg -v error -y -f concat -safe 0 -i $B/p.txt -i ../render/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $B/fin_$V.mp4 && echo СОБРАНО

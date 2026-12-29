#!/bin/bash
# Сборка: fin.sh <версия>. Ждёт съёмку (последний план k_arka), затем маски → RIFE → интерфейс 4 потоками → звук → render/bashnya-<версия>.mp4
cd "$(dirname "$0")"; V=${1:-v2}; B=/tmp/claude-0/s/935394983640/scratchpad/big; F=$B/f2; until grep -q "^k_arka" $B/b2/done.txt && grep -q "^o_stoit" $B/b2/done.txt; do sleep 10; done
NEED=""; for k in n_kafe n_kol n_foto n_365 k_veter n_tabun n_vozd p_perekos e_poyas n_tryas n_tryas2 o_stoit i_verh n_stoyat; do n=$(ls $B/b2/$k 2>/dev/null | grep -c png); [ $n = 0 ] && n=$(ls $B/ba/$k | grep -c png); [ "$(ls $B/msk/$k 2>/dev/null | wc -l)" = $n ] || NEED="$NEED $k"; done; echo "маски:$NEED"; [ -n "$NEED" ] && J=2 bash maska.sh $NEED
rm -rf $F; python3 montaj.py $F || exit 1; N=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['dur']*30))"); echo "кадров $(ls $F/f | wc -l) из $N"
rm -f $B/p_*.mp4 $B/p.txt; for i in 0 1 2 3; do a=$((N*i/4)); b=$((N*(i+1)/4)); echo "file '$B/p_$i.mp4'" >> $B/p.txt; node kino.js film "{\"st\":1,\"baza\":\"$F/f\",\"mbaza\":\"$F/m\"}" $B/p_$i.mp4 $a $b & done; wait
node sobytia.js > /dev/null; python3 audio.py; mkdir -p ../render; ffmpeg -v error -y -f concat -safe 0 -i $B/p.txt -i ../render/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest $B/fin_$V.mp4; ls -la $B/fin_$V.mp4; echo СОБРАНО

#!/bin/bash
# Вклейка переснятых кусков в готовую серию 2: patch-s2.sh <старый.mp4> <новый.mp4> <a-b=кусок.mp4> …  (кадры по порядку, включительно; звук — out/s2-mix-m.wav)
set -e; OLD=$1; NEW=$2; shift 2; G="eq=gamma=1.34:contrast=1.07:saturation=1.05"; IN=(-i "$OLD"); F=""; L=""; p=0; n=0; i=1
for r in "$@"; do k=${r%%=*}; a=${k%-*}; b=${k#*-}; IN+=(-i "${r#*=}")
  [ $a -gt $p ] && { F+="[0:v]trim=start_frame=$p:end_frame=$a,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[o$n];"; L+="[o$n]"; n=$((n+1)); }
  F+="[$i:v]setpts=PTS-STARTPTS,$G,format=yuv420p,setsar=1[o$n];"; L+="[o$n]"; n=$((n+1)); p=$((b+1)); i=$((i+1)); done
F+="[0:v]trim=start_frame=$p,setpts=PTS-STARTPTS,format=yuv420p,setsar=1[o$n];"; L+="[o$n]"; n=$((n+1))
A=$(cd "$(dirname "$0")/../../out" && pwd)/s2-mix-m.wav
ffmpeg -v error -y "${IN[@]}" -i "$A" -filter_complex "$F${L}concat=n=$n:v=1,fps=30[v]" -map "[v]" -map $i:a -c:v libx264 -crf ${CRF:-19} -preset medium -color_range tv -c:a aac -b:a 192k -movflags +faststart -shortest "$NEW"

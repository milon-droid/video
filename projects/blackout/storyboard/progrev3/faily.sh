#!/bin/bash
# видео и кадры для страницы: bash faily.sh <ролик…>
cd "$(dirname "$0")"; mkdir -p v p; R=../../render/pg
declare -A T=([kino]="1.6 9.2 17.4 20.6 22.6 26" [show]="2.6 12 25 32 41 63" [noch]="6 1.5 15 28 32 40" [diy]="29.5 1.5 6 12 20 24" [ent]="3 9.5 20 41 56 71" [blk]="7 1.2 14 30 45 58")
for k in "$@"; do ffmpeg -v error -y -i $R/$k-720.mp4 -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -c:a copy -movflags +faststart v/$k.mp4; i=0
 for t in ${T[$k]}; do ffmpeg -v error -y -ss $t -i $R/$k-720.mp4 -frames:v 1 -vf scale=540:-1 -q:v 3 p/$k-$i.jpg; i=$((i+1)); done; done; ls -la v | awk '{print $5,$9}'

#!/bin/bash
# Куски хроники для планов x_*: <ролик> <с какой секунды> → $S/big/kino/<план>_<a|b>/NNN.jpg, 15 к/с, 5 с. Ролики — archive.org, общественное достояние (список в v3.md)
S=/tmp/claude-0/s/093717525681/scratchpad; O=$S/big/kino; V=$S/arh3/v
g(){ mkdir -p $O/$1; rm -f $O/$1/*.jpg; ffmpeg -v error -y -ss $3 -t 5 -i $V/$2.mp4 -vf "crop=iw*.94:ih*.94,fps=15,scale=800:600:flags=lanczos,eq=contrast=${4:-1.05}:brightness=${5:-0},unsharp=5:5:.5" -q:v 3 $O/$1/%03d.jpg; echo $1 $(ls $O/$1 | wc -l); }
g x_ruda_a rud 421.3 & g x_ruda_b rud 446 & g x_poezd_a rud 1304.2 & g x_poezd_b rud 1299.5 & wait
g x_doroga_a dor 200.2 1.1 .03 & g x_doroga_b dor 258.6 1.1 .03 & g x_parovoz_a rud 1244.3 & g x_parovoz_b par2 36 1.15 .08 & wait
g x_panama_a pan 81.5 1.1 & g x_panama_b pan 84.6 1.1 & wait

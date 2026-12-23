#!/bin/bash
# Проба «рисунок внутри серии»: 2 с до, наш кадр, 2 с после. Рисунки — remotion/scripts/proba.mjs. bash proba-clips.sh <папка с pr1, pr2, s1m.wav> <куда>
X=$1; O=$2; mkdir -p $O; cd "$(dirname "$0")/.."; S=render/s2-full-v49b-720.mp4
E="-c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -movflags +faststart"
s1(){ ffmpeg -nostdin -v error -y -i $X/pr1/$1.mp4 -ss $2 -t 5.07 -i $X/s1m.wav -map 0:v -map 1:a -af "afade=t=in:d=0.05" $E -shortest $O/$3.mp4; }
s2(){ read n0 a b n1 ss d <<< $(python3 -c "a=round($2*30);b=round($3*30);print(a-60,a,b,b+60,(a-60)/30,(b-a+120)/30)")
 ffmpeg -nostdin -v error -y -i $S -i $X/pr2/$1.mp4 -filter_complex "[0:v]split[u][v];[u]trim=start_frame=$n0:end_frame=$a,setpts=PTS-STARTPTS,setsar=1[p];[v]trim=start_frame=$b:end_frame=$n1,setpts=PTS-STARTPTS,setsar=1[q];[1:v]setpts=PTS-STARTPTS,format=yuv420p,scale=720:1280,setsar=1[m];[p][m][q]concat=n=3:v=1,fps=30[o];[0:a]atrim=start=$ss:duration=$d,asetpts=PTS-STARTPTS,afade=t=in:d=0.05[s]" -map "[o]" -map "[s]" $E $O/$4.mp4; }
s1 B11 53.233 s1-50-utyug & s1 C03 78.967 s1-67-router & s1 C02 124.767 s1-66-strana & s1 C11 169.4 s1-75-ruchka & wait
s2 K3A 24.33 25.33 s2-3A-vagon & s2 Z08 28.53 29.33 s2-8-steklo & wait; s2 E04 29.5 30.4 s2-116-liniya & s2 D11 41 41.7 s2-91-portret & wait
s2 K10A 144.9 145.9 s2-10A-devochka & s2 D31 149.57 150.57 s2-110-kamaz & wait; s2 K11A 150.83 151.53 s2-11A-glaz

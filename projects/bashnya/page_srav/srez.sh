#!/bin/bash
# фрагменты сравнения из готовых роликов: имя версия начало конец момент-обложки
cd "$(dirname "$0")"
k(){ d=$(python3 -c "print($4-$3)"); ffmpeg -nostdin -v error -y -ss $3 -t $d -i ../render/bashnya-$2.mp4 -vf scale=480:-2 -af "afade=t=in:d=0.05,afade=t=out:st=$(python3 -c "print($d-.12)"):d=0.12" -c:v libx264 -preset medium -crf 25 -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart img/$1.mp4; ffmpeg -nostdin -v error -y -ss $5 -i ../render/bashnya-$2.mp4 -frames:v 1 -vf scale=480:-2 -q:v 4 img/$1.jpg; }; export -f k
xargs -P4 -L1 bash -c 'k $0 $1 $2 $3 $4' <<'L'
d_eif v4 14.83 20.4 16.8
d_arka v4 26.1 28.7 28.0
d_foto v4 53.13 54.83 54.2
d_rab v4 64.53 69.17 68.6
d_lus v4 73.83 78.83 77.8
d_kok v4 89.93 97.87 96.8
m_a v3 44.2 49.5 48.5
m_b v4 39.63 47.33 42.9
n_a v3 37.7 41.95 41.0
n_b v4 33.8 37.57 36.8
z_a v3 68.83 74.25 73.0
z_b v4 65.93 69.17 68.4
a_a v3 95.33 105.8 97.2
a_b v4 97.93 104.8 100.8
s_a v3 105.83 110.5 108.5
s_b v4 104.83 109.0 107.9
u_a v3 18.03 34.75 24.0
u_b v4 20.43 33.75 24.8
v_foto v3 6.83 9.63 8.5
v_vet v3 34.8 37.65 36.8
v_yar v3 78.9 80.75 80.2
L

#!/bin/bash
# ролики Алихана (блэкаут 2003 — AB, ЕНТ — AE): bash scripts/build9.sh sound AB | video AB 0-899 [потоков] | mux AB
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0; P=projects/blackout; K=$2
case $1 in
sound) D=$(python3 $P/svet/zvuk5.py $K); python3 tools/sfx.py $P/sfx-$K.json -o $P/out/$K.wav --duration $D | tail -1; ffmpeg -v error -y -i $P/out/$K.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=0.3dB,alimiter=limit=0.8:level=false" -ar 48000 $P/out/$K-m.wav;;
video) cd $P/remotion; nice -n 5 npx remotion render src/al/al.entry.tsx $K-720 ../render/al-$K-$3.mp4 --frames=$3 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=${4:-4} --crf=15 2>&1 | grep -v "memory\|Memory" | tail -1;;
mux) cd $P; ls render/al-$K-*.mp4 | sort -V | sed "s#.*/#file '#;s#\$#'#" > render/l-$K.txt; case $K in AB) N=ekran-molchal;; AT) N=konets-sveta-1;; *) N=ent-1-v2;; esac; O=render/$N.mp4; ffmpeg -nostdin -v error -y -f concat -safe 0 -i render/l-$K.txt -i out/$K-m.wav -map 0:v -map 1:a -vf format=yuv420p -c:v libx264 -crf 18 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart $O; ffmpeg -hide_banner -nostdin -i $O -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):|Duration"; echo $O;;
esac; echo BUILD-DONE

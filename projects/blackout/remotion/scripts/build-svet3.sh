#!/bin/bash
# выпуск 1 v3: bash scripts/build-svet3.sh sound | video M3|R3 | mux M3|R3
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0; P=projects/blackout
case $1 in
sound) D=$(python3 $P/svet/zvuk3.py); python3 tools/sfx.py $P/sfx-svet1v3.json -o $P/out/sv3.wav --duration $D | tail -1; ffmpeg -v error -y -i $P/out/sv3.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=0.3dB,alimiter=limit=0.8:level=false" -ar 48000 $P/out/sv3-m.wav;;
video) cd $P/remotion; nice -n 5 npx remotion render src/svet/v2/main3.entry.tsx $2-720 ../render/sv3-$2-$3.mp4 --frames=$3 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=${4:-4} --crf=15 2>&1 | grep -v "memory\|Memory" | tail -1;;
mux) cd $P; ls render/sv3-$2-*.mp4 | sort -V | sed "s#.*/#file '#;s#\$#'#" > render/l.txt; O=render/kto-vyklyuchil-$([ $2 = R3 ] && echo risovka || echo 3d).mp4; ffmpeg -nostdin -v error -y -f concat -safe 0 -i render/l.txt -i out/sv3-m.wav -map 0:v -map 1:a -vf format=yuv420p -c:v libx264 -crf 18 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart $O; ffmpeg -hide_banner -nostdin -i $O -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):|Duration"; echo $O;;
esac; echo BUILD-DONE

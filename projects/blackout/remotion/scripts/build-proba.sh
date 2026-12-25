#!/bin/bash
# живой отрывок v2 720p: bash scripts/build-proba.sh
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0; P=projects/blackout; D=$(python3 $P/svet/proba-zvuk.py)
python3 tools/sfx.py $P/sfx-svet1v2.json -o $P/out/sv2.wav --duration $D | tail -1; ffmpeg -v error -y -i $P/out/sv2.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=0.3dB,alimiter=limit=0.8:level=false" -ar 48000 $P/out/sv2-m.wav
cd $P/remotion; [ "$1" = sound ] || npx remotion render src/svet/v2/Proba.tsx Proba-720 ../render/sv2-mute.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 --crf=15 2>&1 | tail -1
cd ..; ffmpeg -v error -y -i render/sv2-mute.mp4 -i out/sv2-m.wav -map 0:v -map 1:a -vf format=yuv420p -c:v libx264 -crf 18 -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart render/kto-vyklyuchil-otryvok.mp4; ffmpeg -hide_banner -nostdin -i render/kto-vyklyuchil-otryvok.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"; echo BUILD-DONE

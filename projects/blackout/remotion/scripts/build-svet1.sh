#!/bin/bash
# «Пока нет света», выпуск 1, 720p: bash scripts/build-svet1.sh [voice|sound|video|mux] — без слова всё сразу
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0; W=${1:-all}; V=${V:-1}; P=projects/blackout
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
if [ $W = voice ]; then python3 $P/remotion/scripts/vo-svet.py ${SPEED:-1.14}; fi
if [ $W = all ] || [ $W = sound ]; then DUR=$(cd $P/remotion && node scripts/svet-sound.mjs | grep -o "DUR [0-9.]*" | cut -d' ' -f2)
python3 tools/sfx.py $P/sfx-svet1.json -o $P/out/svet1-mix.wav --duration $DUR 2>&1 | tail -3
(cd $P; ffmpeg -v error -y -i out/svet1-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=0.3dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false" -ar 48000 out/svet1-mix-m.wav); fi
if [ $W = all ] || [ $W = video ]; then (cd $P/remotion; mkdir -p ../render; npx remotion render src/svet/v1/Main.tsx Svet1-720 ../render/svet1-v$V-mute.mp4 --browser-executable=$BX --concurrency=4 --crf=16 ${FR:+--frames=$FR} 2>&1 | tail -2); fi
if [ $W = all ] || [ $W = mux ]; then cd $P; ffmpeg -v error -y -i render/svet1-v$V-mute.mp4 -i out/svet1-mix-m.wav -map 0:v -map 1:a -vf format=yuv420p -c:v libx264 -crf 18 -preset medium -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart render/svet1-v$V-720.mp4
ffmpeg -hide_banner -nostdin -i render/svet1-v$V-720.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"; ffprobe -v error -show_entries format=duration -of csv=p=0 render/svet1-v$V-720.mp4; fi; echo BUILD-DONE

#!/bin/bash
# С.3, черновик 720p: bash scripts/build-s3.sh [sound|video|mux] — без слова всё сразу. Картинка в 2 параллельных куска.
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0; W=${1:-all}; V=${V:-1}
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
if [ $W = all ] || [ $W = sound ]; then DUR=$(cd projects/blackout/remotion && node scripts/export-s3.mjs | grep -o "DUR [0-9.]*" | cut -d' ' -f2)
python3 tools/sfx.py projects/blackout/sfx-s3.json -o projects/blackout/out/s3-mix.wav --duration $DUR 2>&1 | tail -3
(cd projects/blackout; ffmpeg -v error -y -i out/s3-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=1.5dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false" -ar 48000 out/s3-mix-m.wav); fi
if [ $W = all ] || [ $W = video ]; then cd projects/blackout/remotion; mkdir -p ../render; npx remotion render S3-mute ../render/s3-v$V-720-mute.mp4 --browser-executable=$BX --concurrency=4 2>&1 | tail -2; cd /home/user/video; fi
if [ $W = all ] || [ $W = mux ]; then cd projects/blackout; ffmpeg -v error -y -i render/s3-v$V-720-mute.mp4 -i out/s3-mix-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.34:contrast=1.07:saturation=1.05,format=yuv420p" -c:v libx264 -crf 18 -preset medium -color_range tv -c:a aac -b:a 192k -shortest -movflags +faststart render/s3-v$V-720.mp4
ffmpeg -hide_banner -nostdin -i render/s3-v$V-720.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"; ffprobe -v error -show_entries format=duration -of csv=p=0 render/s3-v$V-720.mp4; fi; echo BUILD-DONE

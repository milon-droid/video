#!/bin/bash
# V7b: полная сборка 720p-превью. Музыка пользователя (Sonogram, Day R «Wasteland») не на сервере → временно m-darkest / m-blackout.
set -e; cd /home/user/video
export REMOTION_TELEMETRY=0
(cd projects/blackout/remotion && node scripts/export-s1.mjs | tail -1)
# V7d: t4 рвётся (после vo-fit.py обязательно: python3 projects/blackout/remotion/scripts/vo-t4-glitch.py)
python3 - <<'PY'
import json; p='projects/blackout/sfx-s1.json'; s=open(p).read()
s=s.replace('u-sonogram.mp3','m-darkest.wav'); open('projects/blackout/sfx-s1-tmp.json','w').write(s)
PY
DUR=$(cd projects/blackout/remotion && node scripts/export-s1.mjs | grep -o "DUR [0-9.]*" | cut -d' ' -f2)
python3 tools/sfx.py projects/blackout/sfx-s1-tmp.json -o projects/blackout/out/s1-mix.wav --duration $DUR 2>&1 | tail -2
cd projects/blackout/remotion
npx remotion render S1-mute ../render/s1-v7f-720-mute.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 2>&1 | tail -2
cd ..
ffmpeg -v error -y -i out/s1-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=1.5dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false" -ar 48000 out/s1-mix-m.wav
ffmpeg -v error -y -i render/s1-v7f-720-mute.mp4 -i out/s1-mix-m.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -shortest render/s1-v7f-720.mp4
ffmpeg -hide_banner -i render/s1-v7f-720.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" ; ffprobe -v error -show_entries format=duration -of csv=p=0 render/s1-v7f-720.mp4
echo BUILD-DONE

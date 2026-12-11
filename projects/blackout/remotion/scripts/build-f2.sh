#!/bin/bash
# филлер с.2 (Нурсултан): 720p-превью со звуком (голоса пока нет — субтитры)
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0
(cd projects/blackout/remotion && node -e "import('./src/s2/filler.mjs').then(m=>{require('fs').writeFileSync('../sfx-f2.json',JSON.stringify(m.CUES));console.log('DUR',m.DUR.toFixed(2))})") | tee /tmp/f2dur
python3 - <<'PY'
import os; p='projects/blackout/sfx-f2.json'; s=open(p).read(); M='projects/blackout/assets/music/'
for u,f in [('u-sonogram.mp3','m-darkest.wav'),('u-wasteland.mp3','m-blackout.wav')]:
    if not os.path.exists(M+u): s=s.replace(u,f)
open(p,'w').write(s)
PY
DUR=$(cut -d' ' -f2 /tmp/f2dur)
python3 tools/sfx.py projects/blackout/sfx-f2.json -o projects/blackout/out/f2-mix.wav --duration $DUR 2>&1 | tail -1
cd projects/blackout/remotion; mkdir -p ../render
npx remotion render F2-mute ../render/f2-v${V:-1}-720-mute.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 2>&1 | tail -1
cd ..
ffmpeg -v error -y -i out/f2-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=4dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false" -ar 48000 out/f2-mix-m.wav
ffmpeg -v error -y -i render/f2-v${V:-1}-720-mute.mp4 -i out/f2-mix-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.14:contrast=1.04:saturation=1.05,format=yuv420p" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -shortest render/f2-v${V:-1}-720.mp4
ffmpeg -hide_banner -i render/f2-v${V:-1}-720.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"; echo BUILD-DONE

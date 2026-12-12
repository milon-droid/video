#!/bin/bash
# филлер «Одна галочка» (Диас и Аружан): 720p со звуком, без голоса (субтитры по времени чтения)
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0
(cd projects/blackout/remotion && node -e "import('./src/fd/timeline.mjs').then(m=>{require('fs').writeFileSync('../sfx-fd.json',JSON.stringify(m.CUES));console.log('DUR',m.DUR.toFixed(2))})") | tee /tmp/fddur
DUR=$(cut -d' ' -f2 /tmp/fddur)
python3 tools/sfx.py projects/blackout/sfx-fd.json -o projects/blackout/out/fd-mix.wav --duration $DUR 2>&1 | tail -1
cd projects/blackout/remotion; mkdir -p ../render
npx remotion render FD-720 ../render/fd-v${V:-1}-720-mute.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 2>&1 | tail -1
cd ..
ffmpeg -v error -y -i out/fd-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.6:level=false" -ar 48000 out/fd-mix-m.wav
ffmpeg -v error -y -i render/fd-v${V:-1}-720-mute.mp4 -i out/fd-mix-m.wav -map 0:v -map 1:a -vf "format=yuv420p" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -shortest render/fd-v${V:-1}-720.mp4
ffmpeg -hide_banner -i render/fd-v${V:-1}-720.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"; echo BUILD-DONE

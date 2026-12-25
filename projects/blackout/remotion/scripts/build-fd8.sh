#!/bin/bash
# филлер v8, 720p. bash scripts/build-fd8.sh video "0-899 900-1799 …" | sound | join
set -e; cd "$(dirname "$0")/.."; export REMOTION_TELEMETRY=0; R=../render; BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
case $1 in
 video) for r in $2; do npx remotion render src/fd8/entry.tsx FD8-720 $R/fd8-$r.mp4 --frames=$r --timeout=120000 --browser-executable=$BX --concurrency=4 --crf=14 </dev/null 2>&1 | grep -v emory | tail -1; date +%T; done;;
 sound) node -e "import('./src/fd8/timeline.mjs').then(m=>{require('fs').writeFileSync('../sfx-fd8.json',JSON.stringify(m.CUES));console.log(m.DUR.toFixed(2))})" > /tmp/fd8dur; cd ../../..; mkdir -p projects/blackout/out; python3 tools/sfx.py projects/blackout/sfx-fd8.json -o projects/blackout/out/fd8-mix.wav --duration $(cat /tmp/fd8dur) 2>&1 | tail -1
   I=$(ffmpeg -hide_banner -nostats -i projects/blackout/out/fd8-mix.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | grep -oE "[-0-9.]+"); G=$(python3 -c "print(-13.6-($I))"); ffmpeg -v error -y -i projects/blackout/out/fd8-mix.wav -af "volume=${G}dB,alimiter=limit=0.78:level=false:attack=3:release=60" -ar 48000 projects/blackout/out/fd8-mix-m.wav; ffmpeg -hide_banner -nostats -i projects/blackout/out/fd8-mix-m.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):";;
 join) : > $R/fd8.txt; for r in $2; do echo "file 'fd8-$r.mp4'" >> $R/fd8.txt; done; ffmpeg -v error -y -f concat -safe 0 -i $R/fd8.txt -i ../out/fd8-mix-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.14:saturation=1.05,format=yuv420p" -c:v libx264 -crf ${CRF:-19} -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart $R/fd-v8-720.mp4; ls -la $R/fd-v8-720.mp4;;
esac

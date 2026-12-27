#!/bin/bash
# прогрев, 720p: bash scripts/build-pg.sh sound <ролик> [bez] | video <ролик> | join <ролик> [bez]
set -e; cd "$(dirname "$0")/.."; export REMOTION_TELEMETRY=0; R=../render/pg; O=../out/pg; mkdir -p $R $O; K=$2; V=${3:+-$3}
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
dur() { node -e "import('./src/pg/films.mjs').then(m=>console.log(m.build('$K').DUR))"; }
case $1 in
 video) npx remotion render src/pg/entry.tsx $K-720 $R/$K-v.mp4 --timeout=120000 --browser-executable=$BX --concurrency=${CC:-4} --crf=14 </dev/null 2>&1 | grep -v emory | tail -1; date +%T;;
 sound) node -e "import('./src/pg/sfx.mjs').then(m=>{require('fs').writeFileSync('$O/$K$V.json',JSON.stringify(m.cues('$K','$3'==='bez'?{mus:'net'}:{}).C))})"
   D=$(dur); cd ../../..; P=projects/blackout/out/pg/$K$V; python3 tools/sfx.py $P.json -o $P.wav --duration $D 2>&1 | tail -1
   I=$(ffmpeg -hide_banner -nostats -i $P.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | grep -oE "[-0-9.]+"); G=$(python3 -c "print(-13.6-($I))"); ffmpeg -v error -y -i $P.wav -af "volume=${G}dB,alimiter=limit=0.78:level=false:attack=3:release=60" -ar 48000 $P-m.wav; ffmpeg -hide_banner -nostats -i $P-m.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" | tr '\n' ' '; echo $K$V;;
 join) ffmpeg -v error -y -i $R/$K-v.mp4 -i $O/$K$V-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.14:saturation=1.05,format=yuv420p" -c:v libx264 -crf ${CRF:-19} -preset medium -c:a aac -b:a 192k -shortest -movflags +faststart $R/$K$V-720.mp4; ls -la $R/$K$V-720.mp4 | awk '{print $5,$9}';;
esac

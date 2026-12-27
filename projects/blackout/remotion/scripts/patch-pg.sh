#!/bin/bash
# перерендер одних планов и вклейка: bash scripts/patch-pg.sh <ролик> <с плана> [по план]
set -e; cd "$(dirname "$0")/.."; export REMOTION_TELEMETRY=0; K=$1; R=../render/pg
read A B N <<<"$(node -e "import('./src/pg/films.mjs').then(m=>{const F=m.build('$K'),s=i=>F.SHOTS.find(x=>x.id===i);console.log(Math.round(s('$2').a*30),Math.round(s('${3:-$2}').b*30),Math.round(F.DUR*30))})")"
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; E=$((B-1)); [ $B -ge $N ] && E=$((N-1))
npx remotion render src/pg2/PG2.tsx $K-720 $R/$K-p.mp4 --frames=$A-$E --timeout=120000 --browser-executable=$BX --concurrency=${CC:-3} --crf=14 </dev/null 2>&1 | grep -v emory | tail -1
ffmpeg -v error -y -i $R/$K-v.mp4 -i $R/$K-p.mp4 -filter_complex "[1:v]setpts=PTS-STARTPTS+$A/30/TB[p];[0:v][p]overlay=enable='between(n,$A,$E)':eof_action=pass[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p -y $R/$K-n.mp4 2>/dev/null || exit 1
echo "$K $2..${3:-$2}: кадры $A–$E"
mv $R/$K-n.mp4 $R/$K-v.mp4

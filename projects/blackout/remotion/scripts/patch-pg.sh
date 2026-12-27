#!/bin/bash
# перерендер одних планов и вклейка: bash scripts/patch-pg.sh <ролик> <с плана> [по план]
set -e; cd "$(dirname "$0")/.."; export REMOTION_TELEMETRY=0; K=$1; R=../render/pg
read A B N <<<"$(node -e "import('./src/pg/films.mjs').then(m=>{const F=m.build('$K'),s=i=>F.SHOTS.find(x=>x.id===i);console.log(Math.round(s('$2').a*30),Math.round(s('${3:-$2}').b*30),Math.round(F.DUR*30))})")"
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; E=$((B-1)); [ $B -ge $N ] && E=$((N-1))
[ -n "$SKIP" ] || npx remotion render src/pg2/PG2.tsx $K-720 $R/$K-p.mp4 --frames=$A-$E --timeout=120000 --browser-executable=$BX --concurrency=${CC:-3} --crf=14 </dev/null 2>&1 | grep -v emory | tail -1
# склейка встык: до куска, кусок, после (overlay с enable молча оставлял старые кадры)
P=${SKIP:-$R/$K-p.mp4}; F=""; C=""; n=0
[ $A -gt 0 ] && { F="[0:v]trim=end_frame=$A,setpts=PTS-STARTPTS[a];"; C="[a]"; n=1; }
F="$F[1:v]setpts=PTS-STARTPTS[b];"; C="$C[b]"; n=$((n+1))
[ $((E+1)) -lt $N ] && { F="$F[0:v]trim=start_frame=$((E+1)),setpts=PTS-STARTPTS[c];"; C="$C[c]"; n=$((n+1)); }
ffmpeg -v error -y -i $R/$K-v.mp4 -i $P -filter_complex "$F${C}concat=n=$n:v=1:a=0,fps=30[v]" -map "[v]" -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p $R/$K-n.mp4
[ "$(ffprobe -v error -select_streams v -show_entries stream=nb_frames -of csv=p=0 $R/$K-n.mp4)" = "$N" ] || { echo "ОШИБКА: число кадров не $N"; exit 1; }
mv $R/$K-n.mp4 $R/$K-v.mp4; echo "$K $2..${3:-$2}: кадры $A–$E"

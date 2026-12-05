#!/bin/bash
# V7f-2: три варианта CTA отдельными роликами 720p: хвост серии V7f (титр со стуками, 175.8–178.0) + новый CTA.
# bash projects/blackout/remotion/scripts/build-cta.sh [door peep board]
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
EP=projects/blackout/render/s1-v7f-720.mp4; A=175.8; B=178.0; OUT=projects/blackout/render/cta; mkdir -p $OUT projects/blackout/out
for V in ${@:-door peep board}; do
python3 - $V <<'PY'
import json, sys
v = sys.argv[1]; M = 'projects/blackout/assets/music/u-wasteland.mp3'
c = [{"t": 0, "type": "file", "path": M, "gain": .15, "from": 47.3, "dur": 6.4, "fin": .05, "fout": 1.2, "voice": False}]
L = lambda t, i, g, **k: c.append({"t": t, "type": "lib", "id": i, "gain": g, **k})
for o in (.1, .55, 1.0):  # бирки
    if v == 'board': L(o, 'click-clip-medium', .7); L(o + .02, 'foley-paper-touch', .5)
    else: L(o, 'foley-paper-touch', .6)
    L(o + .35, 'impact-light-soft', .5)  # штамп
for o in (1.55, 2.75, 3.95):  # свет переходит на следующую бирку
    L(o - .05, 'click-toggle-on-soft', .5); L(o - .12, 'whoosh-fast-soft', .12)
L(5.15, 'impact-light-soft', .45); L(5.15, 'whoosh-fast-soft', .2)
if v == 'board':
    for o in (.05, .2, .4, .65, .85): L(o, 'click-clip-soft', .35)
if v == 'peep': L(0, 'bsb-heartbeat-fast', .22, dur=6.4); L(0, 'time-clock', .12, dur=6.4)
if v == 'door': L(0, 'time-clock', .12, dur=6.4)
json.dump(c, open(f'projects/blackout/out/cta-{v}.json', 'w'))
PY
python3 tools/sfx.py projects/blackout/out/cta-$V.json -o projects/blackout/out/cta-$V.wav --duration 6.4 --no-norm 2>&1 | tail -1
(cd projects/blackout/remotion && npx remotion render Cta-$V-720 ../out/cta-$V-mute.mp4 --browser-executable=$BX --concurrency=4 2>&1 | tail -1)
# громкость CTA — как у CTA в серии (178–183 в V7f)
REF=$(ffmpeg -hide_banner -ss $B -t 5 -i $EP -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
CUR=$(ffmpeg -hide_banner -i projects/blackout/out/cta-$V.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round($REF-($CUR),2))")
ffmpeg -v error -y -ss $A -t $(python3 -c "print($B-$A)") -i $EP -i projects/blackout/out/cta-$V-mute.mp4 -i projects/blackout/out/cta-$V.wav -filter_complex \
 "[1:v]fps=30,format=yuv420p,setsar=1[v1];[0:v]fps=30,format=yuv420p,setsar=1[v0];[2:a]volume=${G}dB,alimiter=limit=0.66:level=false,aresample=48000,aformat=channel_layouts=stereo[a1];[0:a]aresample=48000,aformat=channel_layouts=stereo[a0];[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT/cta-$V-720.mp4
echo "$V gain ${G} dB → $OUT/cta-$V-720.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/cta-$V-720.mp4)"
done
echo CTA-DONE

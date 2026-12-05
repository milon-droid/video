#!/bin/bash
# V7f-2: три варианта CTA отдельными роликами 720p. Картинка — композиция Cta-*-720 целиком (кадр «КТО-ТО СТУЧИТ» + CTA поверх двери);
# звук: первые CT=2,0 с — из серии V7f (стуки, 175.8–177.8), дальше — свой микс CTA.
# bash projects/blackout/remotion/scripts/build-cta.sh [door peep board]
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
EP=projects/blackout/render/s1-v7f-720.mp4; A=175.8; B=177.8; CT=2.0; OUT=projects/blackout/render/cta; mkdir -p $OUT projects/blackout/out
for V in ${@:-door peep board}; do
python3 - $V <<'PY'
import json, sys
v = sys.argv[1]; P = {'door': .45, 'board': .45, 'peep': 1.5}[v]; M = 'projects/blackout/assets/music/u-wasteland.mp3'
c = [{"t": 0, "type": "file", "path": M, "gain": .15, "from": 47.3, "dur": 6.4 + P, "fin": .05, "fout": 1.2, "voice": False}]
L = lambda t, i, g, **k: c.append({"t": round(t + P, 3), "type": "lib", "id": i, "gain": g, **k})
for o in (.1, .55, 1.0):  # бирки
    if v == 'board': L(o, 'click-clip-medium', .7); L(o + .02, 'foley-paper-touch', .5)
    else: L(o, 'foley-paper-touch', .6)
    L(o + .35, 'impact-light-soft', .5)  # штамп
for o in (1.55, 2.75, 3.95):  # свет переходит на следующую бирку
    L(o - .05, 'click-toggle-on-soft', .5); L(o - .12, 'whoosh-fast-soft', .12)
L(5.15, 'impact-light-soft', .45); L(5.15, 'whoosh-fast-soft', .2)
if v == 'board':
    for o in (.05, .2, .4, .65, .85): L(o, 'click-clip-soft', .35)
if v == 'peep':  # наезд в глазок: свист, у глазка — шорох и низкий удар, дальше сердце и часы
    L(-P, 'whoosh-fast-soft', .35); L(-P + .95, 'foley-fabric-touch', .4); L(-P + 1.0, 'bass-rumble-short', .35); L(-P + 1.0, 'bsb-heartbeat-fast', .22, dur=6.9); L(-P + 1.0, 'time-clock', .12, dur=6.9)
if v in ('door', 'board'): L(-P, 'whoosh-fast-soft', .2); L(-P, 'time-clock', .12, dur=6.4 + P)
json.dump(c, open(f'projects/blackout/out/cta-{v}.json', 'w'))
PY
python3 tools/sfx.py projects/blackout/out/cta-$V.json -o projects/blackout/out/cta-$V.wav --duration $(python3 -c "print({'door':6.85,'board':6.85,'peep':7.9}['$V'])") --no-norm 2>&1 | tail -1
(cd projects/blackout/remotion && npx remotion render Cta-$V-720 ../out/cta-$V-mute.mp4 --browser-executable=$BX --concurrency=4 2>&1 | tail -1)
# громкость CTA — как у CTA в серии (178–183 в V7f)
REF=$(ffmpeg -hide_banner -ss 178.0 -t 5 -i $EP -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
CUR=$(ffmpeg -hide_banner -i projects/blackout/out/cta-$V.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round($REF-($CUR),2))")
ffmpeg -v error -y -ss $A -t $CT -i $EP -i projects/blackout/out/cta-$V-mute.mp4 -i projects/blackout/out/cta-$V.wav -filter_complex \
 "[2:a]volume=${G}dB,alimiter=limit=0.66:level=false,aresample=48000,aformat=channel_layouts=stereo[a1];[0:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=1.85:d=0.15[a0];[a0][a1]concat=n=2:v=0:a=1[a]" \
 -map 1:v -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT/cta-$V-720.mp4
echo "$V gain ${G} dB → $OUT/cta-$V-720.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/cta-$V-720.mp4)"
done
echo CTA-DONE

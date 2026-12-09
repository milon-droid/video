#!/bin/bash
# V7f-2: три варианта CTA отдельными роликами 720p. Картинка — композиция Cta-*-720 целиком (кадр «КТО-ТО СТУЧИТ» + CTA поверх двери);
# звук: стуки — из серии V7f (175.8–177.8), дальше свой микс CTA.
# «Переход между дверью и CTA — музыкальный звуковой переход плавнее»: CTA-микс начинается за PRE=0,8 с до конца кадра с надписью
# (сразу после третьего удара), музыка CTA проступает за 1,4 с, звук двери уходит за 0,7 с — внахлёст, без обрыва.
# bash projects/blackout/remotion/scripts/build-cta.sh [door peep board]
set -e; cd /home/user/video; export REMOTION_TELEMETRY=0
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
EP=projects/blackout/render/s1-v7f-720.mp4; A=175.8; CT=2.0; OUT=projects/blackout/render/cta; mkdir -p $OUT projects/blackout/out
for V in ${@:-door peep board}; do
python3 - $V <<'PY'
import json, sys
v = sys.argv[1]; PRE = .8; P = {'door': .35, 'board': .35, 'peep': 1.25}[v]; T = 5.15; M = 'projects/blackout/assets/music/u-wasteland.mp3'
c = [{"t": 0, "type": "file", "path": M, "gain": .15, "from": 47.3 - PRE - P + .45, "dur": PRE + P + T, "fin": 1.4, "fout": 1.2, "voice": False}]
L = lambda t, i, g, **k: c.append({"t": round(t + P + PRE, 3), "type": "lib", "id": i, "gain": g, **k})
for o in (.1, .55, 1.0):  # бирки
    if v == 'board': L(o, 'click-clip-medium', .7); L(o + .02, 'foley-paper-touch', .5)
    else: L(o, 'foley-paper-touch', .6)
    L(o + .35, 'impact-light-soft', .5)  # штамп
for o in (1.4, 2.3, 3.2):  # свет переходит на следующую бирку
    L(o - .05, 'click-toggle-on-soft', .5); L(o - .12, 'whoosh-fast-soft', .12)
L(4.1, 'impact-light-soft', .45); L(4.1, 'whoosh-fast-soft', .2)
if v == 'board':
    for o in (.05, .2, .4, .65, .85): L(o, 'click-clip-soft', .35)
if v == 'peep':  # наезд в глазок: свист, у глазка шорох и низкий удар, дальше сердце и часы
    L(-P, 'whoosh-fast-soft', .3); L(-P + .8, 'foley-fabric-touch', .4); L(-P + .85, 'bass-rumble-short', .3); L(-P + .85, 'bsb-heartbeat-fast', .22, dur=T + .5); L(-P + .85, 'time-clock', .12, dur=T + .5)
if v in ('door', 'board'): L(-P, 'whoosh-fast-soft', .15); L(-P, 'time-clock', .12, dur=T + P)
json.dump(c, open(f'projects/blackout/out/cta-{v}.json', 'w')); print(round(PRE + P + T, 2), file=open(f'projects/blackout/out/cta-{v}.len', 'w'))
PY
python3 tools/sfx.py projects/blackout/out/cta-$V.json -o projects/blackout/out/cta-$V.wav --duration $(cat projects/blackout/out/cta-$V.len) --no-norm 2>&1 | tail -1
(cd projects/blackout/remotion && npx remotion render Cta-$V-720 ../out/cta-$V-mute.mp4 --browser-executable=$BX --concurrency=4 2>&1 | tail -1)
# громкость CTA — как у CTA в серии (178–183 в V7f)
REF=$(ffmpeg -hide_banner -ss 178.0 -t 5 -i $EP -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
CUR=$(ffmpeg -hide_banner -ss 1.5 -i projects/blackout/out/cta-$V.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
G=$(python3 -c "print(round($REF-($CUR),2))")
D=$(python3 -c "print(int(($CT-0.8)*1000))")
ffmpeg -v error -y -ss $A -t $CT -i $EP -i projects/blackout/out/cta-$V-mute.mp4 -i projects/blackout/out/cta-$V.wav -filter_complex \
 "[2:a]volume=${G}dB,aresample=48000,aformat=channel_layouts=stereo,adelay=${D}|${D}[a1];[0:a]aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=1.2:d=0.7[a0];[a0][a1]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.66:level=false[a]" \
 -map 1:v -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart $OUT/cta-$V-720.mp4
echo "$V gain ${G} dB → $OUT/cta-$V-720.mp4 $(ffprobe -v error -show_entries format=duration -of csv=p=0 $OUT/cta-$V-720.mp4)"
done
echo CTA-DONE

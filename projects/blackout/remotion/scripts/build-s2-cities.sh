#!/bin/bash
# с.2: полная сборка 720p-превью. Музыка пользователя (Sonogram, Day R «Wasteland») не на сервере → временно m-darkest / m-blackout.
set -e; cd /home/user/video
export REMOTION_TELEMETRY=0
(cd projects/blackout/remotion && node scripts/export-s2.mjs)
python3 - <<'PY'
import json,os; p='projects/blackout/sfx-s2.json'; s=open(p).read(); M='projects/blackout/assets/music/'
for u,f in [('u-sonogram.mp3','m-darkest.wav'),('u-wasteland.mp3','m-blackout.wav')]:
    if not os.path.exists(M+u): s=s.replace(u,f)
d=json.loads(s); keep=[c for c in d if c.get('type')!='file' or os.path.exists(c['path'])]  # 2026-12-18: нет файла (запись автора не в git) — звук пропускается
if len(keep)<len(d): print('нет файлов, пропущено звуков:', len(d)-len(keep))
s=json.dumps(keep,ensure_ascii=False)
open('projects/blackout/sfx-s2-tmp.json','w').write(s)
PY
DUR=$(cd projects/blackout/remotion && node scripts/export-s2.mjs | grep -o "DUR [0-9.]*" | cut -d' ' -f2)
python3 tools/sfx.py projects/blackout/sfx-s2-tmp.json -o projects/blackout/out/s2-mix.wav --duration $DUR 2>&1 | tail -3
# лифт (Караганда) — свой микс сцены, вклеивается в общий по времени плана kzKar
KA=$(cd projects/blackout/remotion && node -e "import('./src/s2/timeline.mjs').then(m=>console.log(m.SHOT.kzKar.a))")
KD=$(cd projects/blackout/remotion && node -e "import('./src/s2/timeline.mjs').then(m=>console.log(m.SHOT.kzKar.b-m.SHOT.kzKar.a))")
(cd projects/blackout/remotion && python3 scripts/lift500-audio.py $KD ../out/lift-scene.wav)
ffmpeg -v error -y -i projects/blackout/out/s2-mix.wav -i projects/blackout/out/lift-scene.wav -filter_complex "[1:a]adelay=delays=$(python3 -c "print(int($KA*1000))"):all=1[l];[0:a][l]amix=inputs=2:normalize=0:duration=first" projects/blackout/out/s2-mix-l.wav && mv projects/blackout/out/s2-mix-l.wav projects/blackout/out/s2-mix.wav
# 2026-12-15: рендер только связки городов (kzA…kzW) — «мне пока только с2 города рендер»
# любой кусок: FROM/TO — id планов, PRE/POST — запас в секундах (по умолчанию связка городов)
read A B < <(cd projects/blackout/remotion && node -e "import('./src/s2/timeline.mjs').then(m=>console.log(m.SHOT['${FROM:-kzAst}'].a + (${PRE:-0}), m.SHOT['${TO:-kzW}'].b + (${POST:-0})))")
F0=$(python3 -c "print(int($A*30))"); F1=$(python3 -c "print(int($B*30)-1)")
cd projects/blackout/remotion; mkdir -p ../render
npx remotion render S2-mute ../render/s2-${NAME:-cities}-v${V:-1}-720-mute.mp4 --frames=$F0-$F1 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 2>&1 | tail -2
cd ..
ffmpeg -v error -y -i out/s2-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=1.5dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false" -ar 48000 out/s2-mix-m.wav
SS=$(python3 -c "print($F0/30)"); LEN=$(python3 -c "print(($F1-$F0+1)/30)")
ffmpeg -v error -y -i render/s2-${NAME:-cities}-v${V:-1}-720-mute.mp4 -ss $SS -t $LEN -i out/s2-mix-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.34:contrast=1.07:saturation=1.05,format=yuv420p" -c:v libx264 -crf 18 -preset medium -color_range tv -c:a aac -b:a 192k -shortest render/s2-${NAME:-cities}-v${V:-1}-720.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 render/s2-${NAME:-cities}-v${V:-1}-720.mp4
echo BUILD-DONE

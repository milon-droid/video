#!/bin/bash
# с.2: полная сборка 720p-превью. Музыка пользователя (Sonogram, Day R «Wasteland») не на сервере → временно m-darkest / m-blackout.
set -e; cd /home/user/video
export REMOTION_TELEMETRY=0
(cd projects/blackout/remotion && node scripts/export-s2.mjs)
python3 - <<'PY'
import json,os; p='projects/blackout/sfx-s2.json'; s=open(p).read(); M='projects/blackout/assets/music/'
for u,f in [('u-sonogram.mp3','m-darkest.wav'),('u-wasteland.mp3','m-blackout.wav')]:
    if not os.path.exists(M+u): s=s.replace(u,f)
open('projects/blackout/sfx-s2-tmp.json','w').write(s)
PY
DUR=$(cd projects/blackout/remotion && node scripts/export-s2.mjs | grep -o "DUR [0-9.]*" | cut -d' ' -f2)
python3 tools/sfx.py projects/blackout/sfx-s2-tmp.json -o projects/blackout/out/s2-mix.wav --duration $DUR 2>&1 | tail -3
# лифт (Караганда) — свой микс сцены, вклеивается в общий по времени плана kzKar
KA=$(cd projects/blackout/remotion && node -e "import('./src/s2/timeline.mjs').then(m=>console.log(m.SHOT.kzKar.a))")
KD=$(cd projects/blackout/remotion && node -e "import('./src/s2/timeline.mjs').then(m=>console.log(m.SHOT.kzKar.b-m.SHOT.kzKar.a))")
(cd projects/blackout/remotion && python3 scripts/lift500-audio.py $KD ../out/lift-scene.wav)
ffmpeg -v error -y -i projects/blackout/out/s2-mix.wav -i projects/blackout/out/lift-scene.wav -filter_complex "[1:a]adelay=delays=$(python3 -c "print(int($KA*1000))"):all=1[l];[0:a][l]amix=inputs=2:normalize=0:duration=first" projects/blackout/out/s2-mix-l.wav && mv projects/blackout/out/s2-mix-l.wav projects/blackout/out/s2-mix.wav
M='loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=1.5dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false'
# SOUND=1 — только звук (out/s2-mix-m.wav): картинку вклеивает scripts/patch-s2.sh
[ -n "${SOUND:-}" ] && { cd projects/blackout; ffmpeg -v error -y -i out/s2-mix.wav -af "$M" -ar 48000 out/s2-mix-m.wav; echo SOUND-DONE; exit 0; }
cd projects/blackout/remotion; mkdir -p ../render
npx remotion render ${COMP:-S2-mute} ../render/s2-v${V:-2}-720-mute.mp4 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 2>&1 | tail -2
cd ..
ffmpeg -v error -y -i out/s2-mix.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=1.5dB,aresample=192000,alimiter=limit=0.6:attack=1:release=40:level=false,aresample=48000,alimiter=limit=0.66:level=false" -ar 48000 out/s2-mix-m.wav
# v9 (разбор п.45): ночь светлее — на телефоне при 50% яркости людей видно
ffmpeg -v error -y -i render/s2-v${V:-2}-720-mute.mp4 -i out/s2-mix-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.34:contrast=1.07:saturation=1.05,format=yuv420p" -c:v libx264 -crf 18 -preset medium -color_range tv -c:a aac -b:a 192k -shortest render/s2-v${V:-2}-720.mp4
ffmpeg -hide_banner -i render/s2-v${V:-2}-720.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):" ; ffprobe -v error -show_entries format=duration -of csv=p=0 render/s2-v${V:-2}-720.mp4
echo BUILD-DONE

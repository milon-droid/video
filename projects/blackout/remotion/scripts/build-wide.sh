#!/bin/bash
# «Блэкаут», серии 1+2 одним фильмом, 1920×1080. Звук: out/s1-mix-m.wav и out/s2-mix-m.wav (build-v8.sh sound, SOUND=1 build-s2.sh).
#   video — рендер обеих частей (готовые куски пропускает); join — склейка и звук.
# Стык: с.1 до «КТО-ТО СТУЧИТ» (174,5 с), без CTA; с.2 сразу со стука (9,3 с), без хука и рекапа.
set -e; cd "$(dirname "$0")/.."; export REMOTION_TELEMETRY=0; R=../render/wide; mkdir -p $R
A1=5233; B0=280; B1=5457   # с.1: кадры 0–5233, с.2: 280–5457
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
if [ "$1" = video ]; then
  npx remotion bundle src/wide/index.ts --out-dir /tmp/wb --log=error
  part() { local o=$R/$1-$(printf %05d $2).mp4; [ -s $o ] || { npx remotion render /tmp/wb $1 $o.tmp.mp4 --frames=$2-$3 --browser-executable=$BX --concurrency=4 --crf=16 --gl=angle --log=error && mv $o.tmp.mp4 $o; }; echo "$1 $2-$3"; }
  for ((a=0;a<=A1;a+=600)); do part W1 $a $((a+599<A1?a+599:A1)); done
  for ((a=B0;a<=B1;a+=600)); do part W2 $a $((a+599<B1?a+599:B1)); done
fi
if [ "$1" = join ]; then
  for k in 1 2; do ls $R/W$k-*.mp4 | sed "s|.*/|file '|;s|$|'|" > $R/w$k.txt; ffmpeg -v error -y -f concat -safe 0 -i $R/w$k.txt -c copy $R/w$k.mp4; done
  T1=$(python3 -c "print(($A1+1)/30)"); T0=$(python3 -c "print($B0/30)"); T2=$(python3 -c "print(($B1-$B0+1)/30)")
  # серия 2 светлее, как в принятой вертикальной сборке (build-s2.sh)
  ffmpeg -v error -y -i $R/w1.mp4 -i $R/w2.mp4 -i ../out/s1-mix-m.wav -i ../out/s2-mix-m.wav -filter_complex \
   "[0:v]setsar=1,format=yuv420p[a];[1:v]eq=gamma=1.34:contrast=1.07:saturation=1.05,setsar=1,format=yuv420p[b];[a][b]concat=n=2:v=1,fps=30[v];\
    [2:a]atrim=0:$T1,asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=out:st=$(python3 -c "print($T1-.25)"):d=0.25,volume=0.4dB[x];[3:a]atrim=$T0:$(python3 -c "print($T0+$T2)"),asetpts=PTS-STARTPTS,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.03,volume=1dB[y];[x][y]concat=n=2:v=0:a=1[s]" \
   -map "[v]" -map "[s]" -c:v libx264 -crf ${CRF:-19} -preset medium -c:a aac -b:a 192k -movflags +faststart ../render/blackout-1-2-wide.mp4
  ffprobe -v error -show_entries stream=width,height,nb_frames,duration -of csv=p=0 ../render/blackout-1-2-wide.mp4
fi

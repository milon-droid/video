#!/bin/bash
# чистые куски серий для подводки → public/svet/v2/s_<имя>/0000.jpg. bash scripts/serial-klipy.sh <временная папка>
cd /home/user/video/projects/blackout/remotion; export REMOTION_TELEMETRY=0; T=$1; B="--browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=1"
while read n c a b; do [ -f $T/$n.mp4 ] || npx remotion render src/svet/v2/serial.tsx $c $T/$n.mp4 --frames=$a-$b --crf=12 $B > $T/$n.log 2>&1 < /dev/null; d=public/svet/v2/s_$n; mkdir -p $d; ffmpeg -nostdin -v error -y -i $T/$n.mp4 -q:v 3 -start_number 0 $d/%04d.jpg; echo $n $(ls $d | wc -l); done <<L
karta S2c 3669 3746
zapad S2c 2640 2687
astana S2c 3042 3130
gorod S1c 3990 4094
kuhnya S1c 3684 3800
mama S2c 1998 2078
L
echo KLIPY-DONE

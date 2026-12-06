#!/bin/bash
# с.2: перерисовать только отрезок кадров (a-b) в готовом немом ролике и пересобрать финал со звуком.
# bash scripts/patch-s2.sh <композиция> <V> <кадр-a> <кадр-b>   (пример: S2-mute-25 3-25 2439 2585)
set -e; cd "$(dirname "$0")/.."; C=$1; V=$2; A=$3; B=$4; R=../render; T=/tmp/claude-0/s/925055109337/scratchpad
REMOTION_TELEMETRY=0 npx remotion render $C $T/seg.mp4 --frames=$A-$B --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 2>&1 | tail -1
ffmpeg -v error -y -i $R/s2-v$V-720-mute.mp4 -i $T/seg.mp4 -filter_complex "[0:v]trim=start_frame=0:end_frame=$A,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=$((B+1)),setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[v]" -map "[v]" -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p $T/mute2.mp4
mv $T/mute2.mp4 $R/s2-v$V-720-mute.mp4
ffmpeg -v error -y -i $R/s2-v$V-720-mute.mp4 -i ../out/s2-mix-m.wav -map 0:v -map 1:a -vf "eq=gamma=1.14:contrast=1.04:saturation=1.05,format=yuv420p" -c:v libx264 -crf 18 -preset medium -color_range tv -c:a aac -b:a 192k -shortest $R/s2-v$V-720.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $R/s2-v$V-720.mp4; echo PATCH-DONE

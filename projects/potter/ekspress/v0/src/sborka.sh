#!/bin/bash
# сборка черновика: bash sborka.sh <рабочая папка>
S=$1; cd "$(dirname "$0")"; N=$(python3 -c "import json;print(round(json.load(open('timeline.json'))['dur']*30))"); : > $S/ek.txt
for i in 0 1 2 3; do node list.js film $S/ek$i.mp4 $((N*i/4)) $((N*(i+1)/4)) & echo "file '$S/ek$i.mp4'" >> $S/ek.txt; done; python3 audio.py; wait
ffmpeg -v error -y -f concat -safe 0 -i $S/ek.txt -i ../render/mix.wav -map 0:v -map 1:a -af "acompressor=threshold=-32dB:ratio=2.2:attack=6:release=180,volume=9dB,alimiter=limit=0.5:level=false" -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 10M -pix_fmt yuv420p -c:a pcm_s16le -ar 48000 -shortest $S/ekf.mkv
python3 ../../../../tools/master.py $S/ekf.mkv ../render/ekspress-v0-720p.mp4; echo "СОБРАН"

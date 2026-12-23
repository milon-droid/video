#!/bin/bash
# sborka.sh <папка сплава> <итог.mp4> — отрывок «рисовка → 3D → рисовка» со звуком серии.
# Начало: фраза «Ни одного светофора» стартует раньше плана светофора, поэтому первые 36 кадров плана замедлены до 66 (с подмешиванием соседних).
set -e; D=$1; O=$2; A=$(cd "$(dirname "$0")/../../../out" && pwd)/s2-mix-m.wav
python3 - "$D" <<'P'
import sys,os,cv2,numpy as np
D=sys.argv[1]; os.makedirs(D+'/fin',exist_ok=True); n=0; R=lambda k:cv2.imread(f'{D}/{k:04d}.png').astype(np.float32)
for i in range(66): x=36*(i/66)*(.75+.25*(i/66)); a=int(x); q=x-a; cv2.imwrite(f'{D}/fin/{n:04d}.png',(R(a)*(1-q)+R(a+1)*q+.5).astype(np.uint8)); n+=1
for k in range(36,490):
    f=f'{D}/fin/{n:04d}.png'; os.path.lexists(f) and os.remove(f); os.symlink(f'{D}/{k:04d}.png',f); n+=1
print('кадров',n)
P
S=$(python3 -c "print((3785+36-66)/30)"); T=$(python3 -c "print((66+454)/30)")
ffmpeg -v error -y -framerate 30 -i "$D/fin/%04d.png" -ss $S -t $T -i "$A" -vf "fade=t=out:st=$(python3 -c "print($T-0.35)"):d=0.35,format=yuv420p" -af "afade=t=in:d=0.12,afade=t=out:st=$(python3 -c "print($T-0.5)"):d=0.5" -c:v libx264 -crf 17 -preset slow -color_range tv -c:a aac -b:a 192k -movflags +faststart -shortest "$O"
ffprobe -v error -count_packets -select_streams v -show_entries stream=width,height,nb_read_packets,duration -of csv=p=0 "$O"

#!/bin/bash
# v3: сборка после голоса и съёмки. bash sborka3.sh <рабочая папка> [golos] [rife] [film] [zvuk]   (без слов — всё)
S=$1; shift; DO="${*:-golos rife film zvuk}"; P=$(cd "$(dirname "$0")/.." && pwd); PY=~/.venvs/qwentts/bin/python; cd $P/src
if [[ $DO == *golos* ]]; then python3 tempo6.py | tee $S/tempo.txt; while read i T _; do ffmpeg -v error -nostdin -y -i ../assets/vo/v9/$i.wav -af atempo=$T ../assets/vo/v9/z_$i.wav || echo "ОШИБКА $i"; done < $S/tempo.txt; python3 uzhat.py ../assets/vo/v9; OMP_NUM_THREADS=4 $PY words3.py v9; fi
python3 timeline3.py
if [[ $DO == *rife* ]]; then mkdir -p $S/v5/m; python3 - $S <<'Q' > $S/rife3.txt
import json,os,sys
S=sys.argv[1]; N=json.load(open('nuzhno.json'))
for k,n in N.items():
    a,b=f'{S}/v5/{k}',f'{S}/v3/{k}'
    if not os.path.isdir(b): b=f'{S}/v2/{k}'
    o=f'{S}/v5/m/o_{k}'; have=len(os.listdir(o)) if os.path.isdir(o) else 0; old=f'{S}/v2/m/o_{k}'
    if not os.path.isdir(a) and any(os.path.isdir(x) and len(os.listdir(x))*1.1>=n for x in (old,f'{S}/v3/m/o_{k}')): continue
    r=a if os.path.isdir(a) else b
    if have<n*.97: print(r,o,min(n+4,420))
Q
cat $S/rife3.txt | sed "s#$S/##g"; xargs -P 2 -L 1 bash -c 'rm -rf $1; mkdir -p $1; OMP_NUM_THREADS=2 ~/.venvs/qwentts/bin/python ../../../tools/rife_cpu.py $0 $1 $2 '$S'/rife/rife-ncnn-vulkan-20221029-ubuntu/rife-v4.6 > /dev/null 2>&1; echo "$(basename $1) $(ls $1 | wc -l)/$2"' < $S/rife3.txt; fi
R=$S/v5/m,$S/v3/m,$S/v2/m; N=$(python3 -c "import json;print(round(json.load(open('timeline3.json'))['dur']*30))"); T=$((N/3))
if [[ $DO == *film* ]]; then node kino3_list.js $R $S/msk film $S/k1.mp4 0 $T & node kino3_list.js $R $S/msk film $S/k2.mp4 $T $((2*T)) & node kino3_list.js $R $S/msk film $S/k3.mp4 $((2*T)) $N & wait; printf "file '$S/k1.mp4'\nfile '$S/k2.mp4'\nfile '$S/k3.mp4'\n" > $S/k.txt; ffmpeg -v error -y -f concat -safe 0 -i $S/k.txt -c copy $S/kv.mp4; fi
if [[ $DO == *zvuk* ]]; then node kino3_list.js $R - sob > /dev/null; python3 audio5.py; cd $P; ffmpeg -v error -y -i render/mix.wav -af "acompressor=threshold=-32dB:ratio=2.2:attack=6:release=180:makeup=1,volume=9dB,alimiter=limit=0.5:level=false" -ar 48000 $S/kmix.wav; ffmpeg -v error -y -i $S/kv.mp4 -i $S/kmix.wav -map 0:v -map 1:a -vf "eq=contrast=1.04:saturation=1.06" -c:v libx264 -preset medium -crf 20 -maxrate 6M -bufsize 10M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a pcm_s16le -shortest $S/kf.mkv; python3 ../../tools/master.py $S/kf.mkv render/gaillard-v10-720p.mp4; ls -la render/gaillard-v10-720p.mp4; fi; echo "СОБРАН $(date +%H:%M)"

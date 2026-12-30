#!/bin/bash
# Досчёт до 30 к/с для уже снятых планов. bash rife4.sh <рабочая папка> [планы…]
S=$1; shift; cd "$(dirname "$0")"; mkdir -p $S/him/m
python3 - $S "$@" <<'P' > $S/him/rife.txt
import json,os,sys
S=sys.argv[1]; N=json.load(open('nuzhno.json'))
for k in sys.argv[2:] or N:
    r,o=f'{S}/him/film/{k}',f'{S}/him/m/o_{k}'; n=N[k]; have=len(os.listdir(o)) if os.path.isdir(o) else 0
    if os.path.isdir(r) and os.listdir(r) and have<n*.97: print(r,o,min(n+4,420))
P
xargs -r -P 2 -L 1 bash -c 'rm -rf $1; mkdir -p $1; OMP_NUM_THREADS=2 ~/.venvs/qwentts/bin/python ../../../tools/rife_cpu.py $0 $1 $2 '$S'/rife/rife-ncnn-vulkan-20221029-ubuntu/rife-v4.6 > /dev/null 2>&1; echo "$(basename $1) $(ls $1 | wc -l)/$2"' < $S/him/rife.txt

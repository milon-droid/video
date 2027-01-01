#!/bin/bash
# Съёмка авторов: вырезать куски из монтажного листа в 30 к/с и подтянуть (шум, полосы в тёмном небе, резкость, тени). bash syomka.sh <папка роликов> <выход>
cd "$(dirname "$0")"; python3 - "$1" "$2" <<'P' | xargs -P 4 -I{} bash -c "{}"
import json, sys, glob
for n, q in enumerate(json.load(open('timeline.json'))['cuts']):
    if q['src'][:4] != 'vid:': continue
    k, s, v = q['src'][4:].split('@'); f = glob.glob(f'{sys.argv[1]}/{k}*.mp4')[0]; d = f'{sys.argv[2]}/{n:02d}'; L = q['b'] - q['a'] + .5; g = {'Dau': 'eq=gamma=1.28:saturation=1.12', 'Dgq': 'eq=gamma=1.22:saturation=1.15', 'DU6': 'eq=gamma=1.06:saturation=1.06'}[k]
    print(f'rm -rf {d}; mkdir -p {d}; ffmpeg -v error -ss {float(s)} -t {L * float(v) + .2:.2f} -i {f} -vf "hqdn3d=3:2.5:7:6,deband=1thr=0.03:2thr=0.03:3thr=0.03:range=22:blur=1,setpts=PTS/{v},minterpolate=fps=30:mi_mode=blend,scale=720:1280:flags=lanczos,{g},unsharp=5:5:0.9:3:3:0.0,noise=alls=3:allf=t" -t {L:.2f} -q:v 2 -start_number 0 {d}/%04d.jpg')
P

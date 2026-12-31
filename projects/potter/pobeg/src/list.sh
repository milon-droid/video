#!/bin/bash
# Лист кадров интерфейса: bash list.sh <папка кадров> <выход.jpg> [img|3d|все] — по кадру на кусок монтажа (3 процесса)
R=$1; O=$2; K=${3:-img}; D=$(mktemp -d); cd "$(dirname "$0")"
python3 - $K <<'P' | xargs -P ${JL:-3} -L 1 node list.js $R - $D 2>&1 | grep -v "нет кадров" | cut -c1-200
import json,sys; T=json.load(open('timeline.json')); k=sys.argv[1]
L=[str(round(q['a']+(q['b']-q['a'])*.74,2)) for q in T['cuts'] if k=='все' or (q['src'][:2]=='3d')==(k=='3d')]; n=-(-len(L)//3)
for i in range(3): print(*L[i*n:(i+1)*n])
P
python3 - $D $O <<'P'
import sys,glob; from PIL import Image
F=sorted(glob.glob(sys.argv[1]+'/*.jpg')); C=12; w,h=162,288; W=Image.new('RGB',(C*w,-(-len(F)//C)*h)); [W.paste(Image.open(f).resize((w-3,h-3)),(k%C*w,k//C*h)) for k,f in enumerate(F)]; W.save(sys.argv[2],quality=90); print(len(F))
P

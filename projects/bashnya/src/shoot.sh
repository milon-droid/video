#!/bin/bash
# Съёмка: shoot.sh [планы…] → $O/<план>/NNNN.png, готовые кадры пропускает. Кадр раз в 1/BASE с; J — сколько планов сразу (город занимает ≈4 ГБ памяти)
cd "$(dirname "$0")"; export O=${O:-/tmp/claude-0/s/935394983640/scratchpad/big/ba} BASE=10 SHOTS=$PWD/shots.py; mkdir -p $O
python3 - "$@" <<'P' > $O/plan_$$.txt
import json,sys,math
S=json.load(open('timeline.json'))['shot'];F=set('h_net h_rost e_poyas v_tryas z_zak v_kach s_nomer'.split())
for k in (sys.argv[1:] or [k for k in S if k[0]!='U']):
    n=math.ceil((S[k][1]-S[k][0])*10)+1; st=1 if k in F else 2; n+=(st==2 and n%2==0); print(k,n,','.join(map(str,range(0,n,st))))
P
one(){ k=$1; n=$2; D=$O/$k; mkdir -p $D; for z in 1 2 3; do L=$(python3 -c "import os,sys;print(','.join(i for i in '$3'.split(',') if not os.path.exists('$D/%04d.png'%int(i))))"); [ -z "$L" ] && break; python3 ../../yurta/src/film.py $k $D $n --only $L --spp ${SPP:-8} --pct ${PCT:-100} > $O/$k.log 2>&1 < /dev/null; done; echo "$k $(ls $D | grep -c png) $(date +%H:%M)" >> $O/done.txt; }; export -f one
xargs -a $O/plan_$$.txt -P${J:-2} -L1 bash -c 'one $0 $1 $2'

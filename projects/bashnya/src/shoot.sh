#!/bin/bash
# Съёмка: shoot.sh [планы…] → $O/<план>/NNNN.png, готовые кадры пропускает. Частота — по плану (F): тряска 30 к/с, быстрые 10–15, спокойные 5; J — сколько планов сразу (город ≈4 ГБ памяти)
cd "$(dirname "$0")"; export O=${O:-/tmp/claude-0/s/935394983640/scratchpad/big/b2} LITE=1 SHOTS=$PWD/shots.py; mkdir -p $O
python3 - "$@" <<'P' > $O/plan_$$.txt
import json,sys,math
S=json.load(open('timeline.json'))['shot'];F={}
for f,L in {30:'n_tryas n_tryas2',15:'n_kafe n_vverh n_kol n_tabun',10:'n_almat n_vzryv n_365 n_vozd n_prosp e_poyas z_zak n_stoyat p_perekos',7:'i_verh n_tv n_dve n_voin n_mon i_plosh n_zhel n_foto n_instr z_bolt v_kach g_yarus c_kopia s_kran'}.items(): F.update({k:f for k in L.split()})
for k in (sys.argv[1:] or S): print(k,math.ceil((S[k][1]-S[k][0])*F.get(k,5))+1)
P
one(){ D=$O/$1; mkdir -p $D; for z in 1 2 3; do [ $(ls $D | grep -c png) -ge $2 ] && break; nice -n 5 python3 ../../yurta/src/film.py $1 $D $2 --spp ${SPP:-6} --pct ${PCT:-100} > $O/$1.log 2>&1 < /dev/null; done; echo "$1 $(ls $D | grep -c png)/$2 $(date +%H:%M)" >> $O/done.txt; }; export -f one
xargs -a $O/plan_$$.txt -P${J:-2} -L1 bash -c 'one $0 $1'

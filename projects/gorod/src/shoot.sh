#!/bin/bash
# Полная съёмка: shoot.sh [планы…] → $O/<план>/NNNN.png; готовые кадры пропускает. Частота по плану: экраны 15, действие 10, проезды 7, облёты 5 (дальше RIFE до 30)
cd "$(dirname "$0")"; S=${S:-/tmp/claude-0/s/093717525681/scratchpad}; export BIG=${BIG:-$S/big} LITE=1 SHOTS=$PWD/shots.py; export O=${O:-$BIG/f8}; mkdir -p $O
export KAR=${KAR:-$BIG/kar_arh}
python3 - "$@" <<'P' > $O/plan_$$.txt
import json,sys,math
S=json.load(open('timeline.json'))['shot'];F={}
for f,L in {15:'n_kafe n_vverh n_tabun g_yarus',10:'h_pik h_tv1 h_tv2 i_tv h_arh h_mat i_znak i_kredit i_remont o_kanal o_port o_globus d_postavka st_kotlovan st_panel st_stavni st_derevo st_homut h_tv3 g_bur v_idet v_okna v_skvoz m_nemoe h_dver h_uhod g_pasport g_kolodec g_zhk g_park g_plosh g_kontur g_sverhu d_pust a_dvor a_rasshir n_vzryv n_365 e_poyas z_zak p_perekos c_zhitel c_vopros c_kacheli',9:'u_karta u_flag u_snos i_vyveska i_pusto w_nasos w_bak e_paneli e_svet re_asb re_krysha y_gazon y_finiki st_etazh',8:'o_gorod o_vecher i_oblet i_zakat',8:'o_gorod o_vecher i_oblet i_zakat',12:'ro_srez ro_asf st_svar',7:'u_dunay m_lager c_centr c_ogon i_ulica o_okean i_sverhu i_kryshi i_karer st_parizh m_flag m_linii m_more m_karta m_vadi n_zhel n_instr z_bolt s_kran p_pesok i_lin'}.items(): F.update({k:f for k in L.split()})
for k in (sys.argv[1:] or [q for q in S if q[:2] not in ('f_','x_')]): print(k,math.ceil((S[k][1]-S[k][0])*F.get(k,5))+1)
P
one(){ D=$O/$1; mkdir -p $D; for z in 1 2 3; do [ $(ls $D | grep -c png) -ge $2 ] && break; nice -n 10 python3 ../../yurta/src/film.py $1 $D $2 --spp ${SPP:-6} --pct ${PCT:-100} > $O/$1.log 2>&1 < /dev/null; done; echo "$1 $(ls $D | grep -c png)/$2 $(date +%H:%M)" >> $O/done.txt; }; export -f one
xargs -a $O/plan_$$.txt -P${J:-2} -L1 bash -c 'one $0 $1'

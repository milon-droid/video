#!/bin/bash
# порядок съёмки v2: сначала то, что нужно для показа интерфейса
cd "$(dirname "$0")"; J=1 PCT=100 bash shoot.sh n_kafe n_vverh & (PCT=85 J=1 bash shoot.sh n_365 n_zhel n_instr); wait
PCT=85 J=2 bash shoot.sh n_kol n_tryas n_almat n_foto n_tabun n_vozd n_vzryv n_prosp n_mon n_tryas2 n_yurta n_stoyat a_mesto v_kach o_vecher o_stoit k_arka

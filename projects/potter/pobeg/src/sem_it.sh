#!/bin/bash
# Интро: BIG=… bash sem_it.sh <папка> — 84 кадра 30 к/с, «СТРОЙ / КИНО», дыра в последней «О» прозрачная
cd "$(dirname "$0")/../../../yurta/src"; export SHOTS=$OLDPWD/scen.py INTRO="СТРОЙ/КИНО"; OMP_NUM_THREADS=2 python3 film.py mk $1 84 --spp 12 --pct 100

#!/bin/bash
# t.sh <вывод> "план кадр всего" ... — пробы и лист; BIG — папка скачанного
cd "$(dirname "$0")"; export SHOTS=$PWD/shots.py; O=$1; shift; mkdir -p $O; one(){ rm -rf $O/$1_$2; timeout ${TMO:-110} python3 ../../yurta/src/film.py $1 $O/$1_$2 $3 --only $2 --pct ${PCT:-45} --spp 6 > $O/$1.log 2>&1; grep -E "^КАДР|Error|line [0-9]+, in" $O/$1.log | tail -4; }
export -f one; export O; printf '%s\n' "$@" | xargs -P 2 -L 1 bash -c 'one "$0" "$1" "$2"'

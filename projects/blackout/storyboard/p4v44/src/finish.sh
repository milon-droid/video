#!/bin/bash
# finish.sh <слои> <штрихи> <лучи> <куда> — вся раскадровка: тушь и живопись по таблице
D="$(cd "$(dirname "$0")";pwd)";P=$1;H=$2;R=$3;O=$4;L="python3 $D/look.py $P $H /opt/ph/paper/Paper005_2K-JPG_Color.jpg $R $O"
$L ink f01a f02a f03a f04a f05a f06a f07a f08a f09a f10a f11a f12a f13a f02c f04c f05c f08c1 f08c2 f08c3 f08c4 f11c f12c &
$L paint f01b f02b f03b f04b f05b f06b f07b f08b f09b f10b f11b & $L paint f12b f13b f01c f03c f06c f07c f09c f10c f13c f10a & wait

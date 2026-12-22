#!/bin/bash
# batch.sh <папка> <процент> <сэмплы> <параллельно> <кадры…>
D=$1;P=$2;S=$3;J=$4;shift 4;mkdir -p $D;cd "$(dirname "$0")"
printf "%s\n" "$@" | xargs -P $J -I{} sh -c "/opt/bl/blender-5.3.1-linux-x64/blender -b -t $((4/J)) --python shots.py -- {} $D/{}.png $P $S > $D/{}.log 2>&1; grep -E '^[A-Za-z]*Error|line [0-9]+, in s' $D/{}.log | tail -2; echo {} \$(date +%T)"

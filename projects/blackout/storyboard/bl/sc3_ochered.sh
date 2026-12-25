#!/bin/bash
# Чистовые фоны очередью: bash sc3_ochered.sh <потоки> план:кадры … ; кадры, что уже есть, пропускаются
export S=${S:?}; n=$1; shift; for a in "$@"; do /opt/bl/blender -b -t $n --python "$(dirname "$0")/sc3.py" -- ${a%%:*} ${a#*:} $S/f3/${a%%:*} 576 10 2>&1 | grep --line-buffered -E "КАДР|Error|line [0-9]" | grep --line-buffered -v CUEW; done

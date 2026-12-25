#!/bin/bash
# сборка роликов Z целиком: bash z/make.sh RN CI … → site/v/<id>.mp4 (720p) 
cd "$(dirname "$0")/.."; export REMOTION_TELEMETRY=0
for i in "$@"; do python3 z/zlib.py $i || continue; python3 z/zaudio.py $i; (cd remotion2; OCRF=20 MR=5200k BS=10000k bash ../build-video.sh $i); done

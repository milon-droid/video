#!/bin/bash
# 3D-подложки уличных планов с.2 → public/s3d/plates/<id>/NNN.jpeg (кадры). Использование: bash scripts/plates.sh [id ...]
cd "$(dirname "$0")/.." || exit 1
B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
IDS=${*:-"freeze turn cross jet taxi truck avenue down"}
for id in $IDS; do
  out=public/s3d/plates/$id; rm -rf "$out"; mkdir -p "$out"; t0=$(date +%s)
  REMOTION_TELEMETRY=0 npx remotion render S3Plate "$out" --sequence --image-format=jpeg --jpeg-quality=92 --props="{\"id\":\"$id\"}" \
    --image-sequence-pattern='[frame].[ext]' --browser-executable=$B --gl=angle --concurrency=${CONC:-4} --timeout=300000 > /tmp/claude-0/s/925055109337/scratchpad/plate-$id.log 2>&1 \
    && echo "$id ok $(ls $out | wc -l) кадров $(( $(date +%s) - t0 )) с" || echo "$id FAIL"
done

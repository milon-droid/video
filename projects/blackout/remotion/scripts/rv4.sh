#!/bin/bash
# рендер выпуска 1 v4 (всё в 3D): bash scripts/rv4.sh "0-499 500-999" [потоков] → render/sv4-<a-b>.mp4 (заплатки: PRE=sv4p)
cd /home/user/video/projects/blackout/remotion; export REMOTION_TELEMETRY=0
for r in $1; do nice -n 5 npx remotion render src/svet/v2/main4.entry.tsx M4-720 ../render/${PRE:-sv4}-$r.mp4 --frames=$r --timeout=120000 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=${2:-4} --crf=15 </dev/null 2>&1 | grep -v emory | tail -1; date +%T; done; echo RV-DONE

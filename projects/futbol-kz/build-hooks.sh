#!/usr/bin/env bash
# Все шесть хуков: звук → рендер 720p → мастер громкости. bash projects/futbol-kz/build-hooks.sh [f1 f2 …]
set -euo pipefail; cd "$(dirname "$0")/../.."; P=projects/futbol-kz; export REMOTION_TELEMETRY=0; IDS="${*:-f1 f2 f3 f4 f5 f6}"
BX=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
(cd $P/remotion && npx remotion bundle --out-dir=/tmp/fkz-bundle src/index.ts >/dev/null 2>&1)
one() { (cd $P/remotion && npx remotion render /tmp/fkz-bundle $1 ../render/$1-raw.mp4 --browser-executable=$BX --concurrency=2 --crf=21 --log=error >/dev/null) && python3 tools/master.py $P/render/$1-raw.mp4 $P/render/$1.mp4 | tail -1; }
export -f one; export P BX; echo $IDS | tr ' ' '\n' | xargs -P 2 -I{} bash -c 'one {}'

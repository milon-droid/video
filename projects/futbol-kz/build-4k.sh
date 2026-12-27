#!/bin/bash
# 4K: один рендер 2160×3840 → <id>4K (≈10 Мбит/с, 2 прохода, с музыкой и без) + 720p для страницы. Из remotion2: bash ../build-4k.sh GL
export REMOTION_TELEMETRY=0; i=$1; BD=/tmp/fkz4k-$$; mkdir -p render ../site/v
if [ -z "$ENC" ]; then node scripts/bundle.mjs $BD >/dev/null || exit 1; trap 'rm -rf $BD' EXIT
npx remotion render $BD $i render/$i-4kr.mp4 --muted --scale=3 --crf=13 --jpeg-quality=95 --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 >render/$i-4k.log 2>&1 || { echo "СБОЙ"; tail -5 render/$i-4k.log; exit 1; }; fi
X="-c:v libx264 -preset medium -b:v ${BR:-10000k} -maxrate 24000k -bufsize 40000k -pix_fmt yuv420p -an"
ffmpeg -v error -y -i render/$i-4kr.mp4 $X -pass 1 -passlogfile render/p4k -f null - && ffmpeg -v error -y -i render/$i-4kr.mp4 $X -pass 2 -passlogfile render/p4k render/$i-4ks.mp4
ffmpeg -v error -y -i render/$i-4kr.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset medium -crf 21 -maxrate 4500k -bufsize 9000k -pix_fmt yuv420p -an render/$i-s.mp4
for q in "" -nomusic; do for p in "4ks:4K" "s:"; do ffmpeg -v error -y -i render/$i-${p%%:*}.mp4 -i public/mix/$i$q.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../site/v/$i${p##*:}$q.mp4; done; done
ls -la ../site/v/$i*

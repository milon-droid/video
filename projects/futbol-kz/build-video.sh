#!/bin/bash
# Картинка один раз без звука → два файла: с музыкой и без. Запуск из remotion2: bash ../build-video.sh f1 g2 …
export REMOTION_TELEMETRY=0; mkdir -p render ../site/v
BD=/tmp/fkz-bundle-$$; [ -n "$MUX" ] || node scripts/bundle.mjs $BD >/dev/null || exit 1; trap 'rm -rf $BD' EXIT  # материалы ссылкой: копии забивали диск
for i in "$@"; do
 [ -n "$MUX" ] || npx remotion render $BD $i render/$i.mp4 --muted ${SCALE:+--scale=$SCALE} --crf=${CRF:-17} --browser-executable=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell --concurrency=4 >render/$i.log 2>&1 || { echo "СБОЙ $i"; tail -5 render/$i.log; continue; }
 [ -n "$MUX" ] || ffmpeg -v error -y -i render/$i.mp4 -c:v libx264 -preset medium -crf ${OCRF:-23} -maxrate ${MR:-3800k} -bufsize ${BS:-7600k} -pix_fmt yuv420p -an render/$i-s.mp4
 for q in "" -nomusic; do ffmpeg -v error -y -i render/$i-s.mp4 -i public/mix/$i$q.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../site/v/$i$q.mp4; done
 echo "$i готов $(du -h ../site/v/$i.mp4 | cut -f1)"
done

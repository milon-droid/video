#!/bin/bash
# Вклеить живые врезки (live4.json) в готовые render/M*.mp4 без полного рендера. Из remotion2: bash ../patch-live.sh M1 …
export REMOTION_TELEMETRY=0; B=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell; mkdir -p render/seg
for v in "$@"; do [ -f render/$v-base.mp4 ] || cp render/$v.mp4 render/$v-base.mp4; k=0; T=(); IN=(-i render/$v-base.mp4); F=""; last=0:v
 while read a b; do T+=("$k:$(( (a+b)/2 )):$(( (b-a)/2 ))"); [ -f render/seg/$v-$k.mp4 -a -n "$MUX" ] || npx remotion render $v render/seg/$v-$k.mp4 --frames=$a-$b --muted --crf=17 --browser-executable=$B --concurrency=4 </dev/null >render/seg/$v-$k.log 2>&1 || { echo "СБОЙ $v $k"; tail -3 render/seg/$v-$k.log; }
  k=$((k+1)); IN+=(-i render/seg/$v-$((k-1)).mp4); F+="[$k:v]setpts=PTS-STARTPTS+$a/30/TB[s$k];[$last][s$k]overlay=eof_action=pass[o$k];"; last=o$k
 done < <(python3 -c "
import json,math,sys
L=json.load(open('src/live4.json'))['$v'];S=[(math.ceil(x['a']*30-.03),math.ceil(x['b']*30)-1) for x in L]
if '$v'=='M2': S.append((round(55.8*30),1e9))
if '$v'=='M7': S.append((round(33.45*30),round(35.2*30)))
D=round(json.load(open('src/timeline4.json'))['$v']['dur']*30)-1
for a,b in S: print(a,int(min(b,D)))")
 ffmpeg -nostdin -v error -y "${IN[@]}" -filter_complex "${F%;}" -map "[$last]" -c:v libx264 -preset medium -crf 23 -maxrate 3800k -bufsize 7600k -pix_fmt yuv420p -an render/$v-s.mp4 && cp render/$v-s.mp4 render/$v.mp4
 for q in "" -nomusic; do ffmpeg -v error -y -i render/$v-s.mp4 -i public/mix/$v$q.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ../site/v/$v$q.mp4; done; # сверка: кадр посреди каждой врезки в итоге = кадр врезки (иначе вклейка молча не сработала)
 for q in "${T[@]}"; do IFS=: read i n m <<<"$q"; p=$(ffmpeg -nostdin -i render/$v-s.mp4 -i render/seg/$v-$i.mp4 -filter_complex "[0:v]select=eq(n\,$n),setpts=0[x];[1:v]select=eq(n\,$m),setpts=0[y];[x][y]psnr" -frames:v 1 -f null - 2>&1 | grep -oE 'average:[0-9.inf]+' | cut -d: -f2); awk "BEGIN{exit !(\"$p\"==\"inf\"||$p+0>27)}" && echo "  врезка $i ок ($p дБ)" || echo "СБОЙ врезка $v-$i: $p дБ"; done
 echo "$v готов $(du -h ../site/v/$v.mp4|cut -f1)"; done

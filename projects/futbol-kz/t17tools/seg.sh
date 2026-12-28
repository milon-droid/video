# seg.sh КЛЮЧ имя старт длит — кусок матча со звуком + лист кадров
cd /tmp/claude-0/s/593694171505/scratchpad/t17; U=$(grep "^$1 " u.txt | cut -d' ' -f2); f=m/$2.mp4; mkdir -p m l
for i in 1 2 3; do timeout 500 ffmpeg -v error -y -ss $3 -i "$U" -t $4 -map 0:v:0 -map 0:a:0? -c copy -avoid_negative_ts make_zero m/$2.part.mp4 </dev/null 2>>err.log && mv m/$2.part.mp4 $f && break; done
ffmpeg -v error -y -i $f -vf "fps=1/2,scale=240:-2,drawtext=text='%{pts\:flt}':fontcolor=yellow:fontsize=26:box=1:boxcolor=black,tile=9x$(( ($4/2+8)/9 ))" -frames:v 1 -q:v 4 l/$2.jpg </dev/null; echo "$2 $(date +%T)" >> done.txt

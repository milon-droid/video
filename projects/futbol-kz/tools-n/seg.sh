# seg.sh E|N|W имя старт длит → $имя/w.mp4 + лист имя.jpg (кадр каждые длит/60)
cd ${S:?папка}; U=$(grep "^$1 " u3.txt | cut -d' ' -f2); mkdir -p $2
for i in 1 2 3; do timeout 200 ffmpeg -v error -y -ss $3 -i "$U" -t $4 -map 0:v:0 -c copy -avoid_negative_ts make_zero $2/w.mp4 2>/dev/null && break; done
ffmpeg -v error -y -i $2/w.mp4 -vf "fps=60/$4,scale=200:-2,drawtext=text='%{pts\:flt}':fontcolor=yellow:fontsize=20:box=1:boxcolor=black,tile=10x6" -frames:v 1 $2.jpg; ls -la $2/w.mp4

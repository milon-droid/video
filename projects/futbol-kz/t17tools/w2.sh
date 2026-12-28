# w.sh сегмент старт длит [fps] — лист для ведения камеры: сетка по x каждые 10%
f=${4:-2}; n=$(python3 -c "import math;print(math.ceil($3*$f/5))")
ffmpeg -v error -y -ss $2 -t $3 -i m/$1.mp4 -vf "fps=$f,scale=420:-2,drawgrid=w=42:h=0:t=1:c=white@0.35,drawtext=text='%{pts\:flt}':fontcolor=yellow:fontsize=18:x=4:y=214:box=1:boxcolor=black,tile=5x$n" -frames:v 1 -q:v 4 ${W:-w}/$1-$2.jpg </dev/null

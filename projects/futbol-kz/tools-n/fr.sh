cd ${S:?папка}; k=$1; shift; U=$(grep "^$k " u3.txt | cut -d' ' -f2)
for t in $*; do timeout 70 ffmpeg -v error -y -ss $t -i "$U" -frames:v 1 -vf "scale=480:-2,drawtext=text='$k $t':fontcolor=yellow:fontsize=30:box=1:boxcolor=black:x=300:y=200" fs/$k$t.jpg 2>/dev/null & done; wait

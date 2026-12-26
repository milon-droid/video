# c720.sh папка имя старт длит центр0 центр1 (1280x720 -> 720x1280)
S=${S:?папка для исходников}
set -- "$1" "$2" "$3" "$(echo "$4"|sed s/^\\./0./)" "$5" "$6"
[ -e /home/user/video/projects/futbol-kz/remotion2/public/z/$2.mp4 ] && [ -z "$RE" ] && { echo "клип $2 уже есть (RE=1 — перезаписать)"; exit 1; }
ffmpeg -v error -y -ss $3 -t $4 -i $S/$1/w.mp4 -an -vf "fps=30,crop=607:1080:'max(0,min(1313,1920*($5+($6-$5)*min(1,t/$4))-303))':0,scale=720:1280:flags=lanczos,unsharp=5:5:.5" -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p /home/user/video/projects/futbol-kz/remotion2/public/z/$2.mp4 </dev/null 2>/dev/null

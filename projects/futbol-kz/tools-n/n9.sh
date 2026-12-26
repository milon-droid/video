# n9.sh папка клип старт длит центр0 центр1 — кадр без нижних 180 px (водяной знак)
S=${S:?папка для исходников}
[ -e /home/user/video/projects/futbol-kz/remotion2/public/z/$2.mp4 ] && [ -z "$RE" ] && { echo "клип $2 уже есть (RE=1 — перезаписать)"; exit 1; }
ffmpeg -v error -y -ss $3 -t $4 -i $S/$1/w.mp4 -an -vf "fps=30,crop=506:900:'max(0,min(1414,1920*($5+($6-$5)*min(1,t/$4))-253))':0,scale=720:1280:flags=lanczos,unsharp=5:5:.5" -c:v libx264 -crf 18 -preset veryfast -pix_fmt yuv420p /home/user/video/projects/futbol-kz/remotion2/public/z/$2.mp4 </dev/null

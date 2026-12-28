Z=/home/user/video/projects/futbol-kz/remotion2/public; cd $1
E="-an -c:v libx264 -preset medium -crf 27 -pix_fmt yuv420p -movflags +faststart -r 30"; T(){ echo $Z/z/t-$1.mp4; }
V="crop=532:946,scale=360:640,setsar=1,fps=30"; F="ffmpeg -nostdin -v error -y"
$F -ss 3.35 -t 1.15 -i $(T tot1g) -ss 1.0 -t 0.75 -i $(T tot1r) -ss 1.2 -t 0.9 -i $(T tot1c) -ss 1.0 -t 0.6 -i $(T tot1r) -filter_complex "[0]$V[a];[1]$V[b];[2]$V[c];[3]crop=300:533:210:300,scale=360:640,setsar=1,fps=30[d];[a][d][b][c]concat=n=4:v=1" $E m/angles.mp4 &
$F -ss 0.3 -t 3.2 -i $(T eve2g) -filter_complex "[0]$V,split=3[a][b][c];[a]trim=0:0.75,setpts=(PTS-STARTPTS)*0.55[x];[b]trim=0.75:1.35,setpts=(PTS-STARTPTS)*2.6[y];[c]trim=1.35:3,setpts=(PTS-STARTPTS)*0.62[z];[x][y][z]concat=n=3:v=1,fps=30" $E m/ramp.mp4 &
$F -ss 2.1 -t 2.9 -i $(T cov1g) -ss 1.2 -t 2.9 -i $(T cov2g) -ss 0.8 -t 2.9 -i $(T cov3g) -filter_complex "[0]crop=720:426:0:150,scale=360:213[a];[1]crop=720:426:0:150,scale=360:213[b];[2]crop=720:428:0:150,scale=360:214[c];[a][b][c]vstack=3,setsar=1,fps=30" $E m/three.mp4 &
$F -ss 0 -t 3.2 -i $(T hul2s) -ss 0.7 -t 3.2 -i $(T hul2g) -filter_complex "[0]crop=720:640:0:40,scale=360:320[a];[1]crop=720:640:0:120,scale=360:320[b];[a][b]vstack=2,setsar=1,fps=30" $E m/split.mp4 &
$F -ss 0.3 -t 2.9 -i $(T cry2g) -filter_complex "[0]$V,split=2[a][c];[a]trim=0:1.1,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.7[x];[c]trim=1.1:2.9,setpts=PTS-STARTPTS[z];[x][z]concat=n=2:v=1,fps=30" $E m/draw.mp4 &
wait

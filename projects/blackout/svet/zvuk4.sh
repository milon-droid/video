# звук выпуска 1 v4 → out/sv4-m.wav
set -e; cd /home/user/video; P=projects/blackout; D=$(python3 $P/svet/zvuk4.py); python3 tools/sfx.py $P/sfx-svet1v4.json -o $P/out/sv4.wav --duration $D | tail -1; ffmpeg -v error -y -i $P/out/sv4.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:linear=false,volume=0.3dB,alimiter=limit=0.8:level=false" -ar 48000 $P/out/sv4-m.wav; echo SND-OK

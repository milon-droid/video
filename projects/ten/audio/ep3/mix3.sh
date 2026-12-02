#!/bin/bash
# Сведение серии 3: музыка + шумы приглушаются под голос, −14 LUFS, лимитер с передискретизацией.
cd "$(dirname "$0")"
D=$(python3 -c "from timing import load;print(round(load()['total'],3))")
python3 score3.py music3.wav >/dev/null && python3 build_sfx3.py >/dev/null && python3 /home/user/video/tools/sfx.py sfx3.json -o sfx3.wav --duration $D >/dev/null && python3 build_vo3.py
ffmpeg -v error -y -i music3.wav -i sfx3.wav -i vo3.wav -filter_complex "[0:a]volume=-3dB[m];[1:a]volume=0dB[s];[m][s]amix=inputs=2:normalize=0[bg];[2:a]asplit=2[v][vk];[bg][vk]sidechaincompress=threshold=0.02:ratio=9:attack=15:release=300:makeup=1[bgd];[v]volume=4dB[vv];[bgd][vv]amix=inputs=2:normalize=0:duration=longest,acompressor=threshold=-24dB:ratio=3:attack=5:release=180:makeup=4,loudnorm=I=-14:TP=-2.5:LRA=10,aresample=192000,alimiter=limit=0.7:attack=1:release=40:level=disabled,aresample=48000" -ar 48000 mix3.wav
ffmpeg -i mix3.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:" | tail -2

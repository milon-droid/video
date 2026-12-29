#!/bin/bash
# Основа + прозрачный интерфейс + звук → готовый 720p с громкостью −14: bash tools/sborka.sh основа.mp4 ui.mov mix.wav выход.mp4
set -e; T=$(dirname "$0"); mkdir -p "$(dirname "$4")"; W="${4%.mp4}_raw.mp4"
[ "$(df -m --output=avail "$(dirname "$4")" | tail -1)" -gt 1500 ] || { echo "СТОП: на диске меньше 1,5 ГБ, сборка оборвётся"; exit 1; }
# сжатие динамики: без него пики ударов не дают дойти до −14 LUFS
M="${W%.mp4}_mix.wav"; ffmpeg -v error -y -i "$3" -af "acompressor=threshold=-32dB:ratio=2.2:attack=6:release=180:makeup=1,volume=9dB,alimiter=limit=0.5:level=false" -ar 48000 "$M"; set -- "$1" "$2" "$M" "$4"
ffmpeg -v error -y -i "$1" -i "$2" -i "$3" -filter_complex "[0:v]setpts=N/30/TB[b];[1:v]setpts=N/30/TB[u];[b][u]overlay=format=auto:eof_action=pass,fps=30[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 17 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a pcm_s16le -shortest "${W%.mp4}.mkv"
python3 "$T/master.py" "${W%.mp4}.mkv" "$4" && rm "${W%.mp4}.mkv" "$M" && ffprobe -v error -show_entries format=duration,size -of csv "$4"

#!/bin/bash
# Основа + прозрачный интерфейс + звук → готовый 720p с громкостью −14: bash tools/sborka.sh основа.mp4 ui.mov mix.wav выход.mp4
set -e; T=$(dirname "$0"); mkdir -p "$(dirname "$4")"; W="${4%.mp4}_raw.mp4"
ffmpeg -v error -y -i "$1" -i "$2" -i "$3" -filter_complex "[0:v]setpts=N/30/TB[b];[1:v]setpts=N/30/TB[u];[b][u]overlay=format=auto:eof_action=pass,fps=30[v]" -map "[v]" -map 2:a -c:v libx264 -preset slow -crf 17 -maxrate 14M -bufsize 20M -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a pcm_s16le -shortest "${W%.mp4}.mkv"
python3 "$T/master.py" "${W%.mp4}.mkv" "$4" && rm "${W%.mp4}.mkv" && ffprobe -v error -show_entries format=duration,size -of csv "$4"

#!/usr/bin/env bash
# Озвучка от пользователя (ElevenLabs, голос Ivan, 2026-12-11) → assets/vo/final/s0..s7.wav, по одной реплике на сцену.
# Сцена 7,5 с: длинные реплики s3, s4 — паузы ужаты до 0,15 с и темп +3 % / +9 %, остальные как есть.
# Потом слова субтитров: VO.words в timeline.js (faster-whisper, по доле символов), звук — make-sfx.cjs → tools/sfx.py.
set -e; cd "$(dirname "$0")/.."; V=assets/vo; mkdir -p $V/raw $V/final
for i in 0 1 2 3 4 5 6 7; do ffmpeg -v error -y -i assets/voice/s$i.mp3 -ac 1 -ar 44100 $V/raw/s$i.wav; done
python3 ../../tools/vo-tighten.py $V/raw -o $V/tight --gap .15 --edge .04 --only s3,s4 > /dev/null
declare -A TEMPO=([3]=1.026745 [4]=1.085912)
for i in 0 1 2 3 4 5 6 7; do src=$V/raw/s$i.wav; [ -n "${TEMPO[$i]}" ] && src=$V/tight/s$i.wav
  ffmpeg -v error -y -i $src -af "atempo=${TEMPO[$i]:-1.0}" $V/final/s$i.wav; done
echo "готово: $V/final"

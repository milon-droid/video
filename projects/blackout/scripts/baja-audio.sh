#!/bin/bash
# Звук тоя (с.2, Шымкент): запись автора «БАЖА — Айыптама мені» (Google Drive «Ассеты», в git не кладём).
# До отключения света: 9:10.8 → после слова «сенің» (9:14.85; автор 18.12: +0,8 — «сенің» целиком), как есть, под фонограмму.
# После: с 19:24 + 0,5 с (автор 18.12: начало срезать на 0,5), 5.3 с, только голос певца — без зала (разделение demucs htdemucs, --two-stems=vocals).
# Нужен python с demucs (ставится во временный venv: pip install torch torchaudio --index-url https://download.pytorch.org/whl/cpu; pip install demucs soundfile).
set -e; cd "$(dirname "$0")/.."; M=assets/music/baja-src.mp3; D=assets/sfx/s2; T=$(mktemp -d); PY=${DEMUCS_PY:-python3}
[ -s $M ] || curl -sSL -o $M "https://drive.usercontent.google.com/download?id=1aIBuHY2dORIG7BiwcCH077E2HXtXvaHz&export=download&confirm=t"
ffmpeg -v error -y -ss 550.8 -t 4.05 -i $M -af "afade=t=in:d=0.03,afade=t=out:st=4.0:d=0.05" -ar 48000 -ac 2 $D/baja-pre.wav
ffmpeg -v error -y -ss 1160 -t 40 -i $M -ar 44100 -ac 2 $T/bpost.wav
$PY -m demucs --two-stems=vocals -n htdemucs -o $T/sep $T/bpost.wav
ffmpeg -v error -y -ss 4.45 -t 5.35 -i $T/sep/htdemucs/bpost/vocals.wav -af "highpass=f=120,afftdn=nf=-40,afade=t=in:d=0.03,afade=t=out:st=5.0:d=0.35" -ar 48000 -ac 2 $D/baja-post.wav
rm -rf $T; echo ok

#!/usr/bin/env bash
# Музыка «Блэкаут» с.1 v6 — OpenGameArt, все треки CC0 (проверено на страницах 2026-12-03). Скачать в assets/music/lib/ (не в git)
set -e; d="$(dirname "$0")/assets/music/lib"; mkdir -p "$d"
get() { [ -s "$d/$1" ] || curl -sSL "$2" -o "$d/$1"; }
get lofi.mp3 https://opengameart.org/sites/default/files/ChillLofiR.mp3                      # /content/chill-lofi-inspired
get doubts.ogg https://opengameart.org/sites/default/files/doubts.ogg                        # /content/doubts (синт, тревога)
get darkest.mp3 'https://opengameart.org/sites/default/files/Darkest%20Hour.mp3'             # /content/darkest-hour
get badthing.ogg https://opengameart.org/sites/default/files/bad_thing.ogg                   # /content/bad-thing-happen (удар-саспенс)
get emptycity.ogg https://opengameart.org/sites/default/files/EmptyCity_0.ogg                # /content/emptycity-background-music
get horror01.ogg https://opengameart.org/sites/default/files/ambient_horror_track01.ogg      # /content/ambient-horror-track-01
get blackout.mp3 https://opengameart.org/sites/default/files/blackout_3mzut0qtwao_0.mp3      # /content/blackout
get deep.mp3 https://opengameart.org/sites/default/files/deepasitgets.mp3                    # /content/deep-as-it-gets
# нормированные куски: assets/music/m-*.wav (−20 LUFS, 48 кГц стерео)
m="$(dirname "$0")/assets/music"
for f in "$d"/*; do b=$(basename "${f%.*}"); [ -s "$m/m-$b.wav" ] || ffmpeg -v error -i "$f" -af "loudnorm=I=-20:TP=-2:LRA=11" -ar 48000 -ac 2 "$m/m-$b.wav"; done
# с.2 v19 (2026-12-15, «на фон другие песни, потом укажем в титрах»): Kevin MacLeod, incompetech.com — CC BY 4.0, указать в титрах
mkdir -p "$m/cc"; for n in "Lightless Dawn" "Gathering Darkness" "Darkness Speaks" "Ossuary 6 - Air" "Long Note Four" "Echoes of Time v2" "Hitman" "Volatile Reaction" "Cipher"; do f="$m/cc/$(echo "$n" | tr ' ' '_').mp3"
  [ -s "$f" ] || curl -sSL -o "$f" "https://incompetech.com/music/royalty-free/mp3-royaltyfree/$(python3 -c "import urllib.parse,sys;print(urllib.parse.quote(sys.argv[1]))" "$n").mp3"
  w="$m/m-km-$(basename "${f%.mp3}").wav"; [ -s "$w" ] || ffmpeg -v error -i "$f" -af "loudnorm=I=-20:TP=-2:LRA=11" -ar 48000 -ac 2 "$w"; done
# с.2 лифт: песня пользователя The Smiths (Google Drive «Ассеты», файл открыт по ссылке; в git не кладём)
[ -s "$m/smiths-light.mp3" ] || curl -sSL -o "$m/smiths-light.mp3" "https://drive.usercontent.google.com/download?id=1rMkfTo1aQiJy-a51CwW7N6EYIe8QAkvd&export=download&confirm=t"

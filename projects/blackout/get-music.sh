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

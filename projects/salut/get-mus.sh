#!/bin/bash
# Музыка (Kevin MacLeod, CC BY 4.0) → assets/mus; голос из assets/golos → assets/vo/v1
cd "$(dirname "$0")"; mkdir -p assets/mus assets/vo/v1
for n in "Movement Proposition" "Spy Glass" "Mischief Maker" "Motherlode" "Rising Tide"; do f=assets/mus/${n// /_}.mp3; [ -s $f ] || curl -sSL -o $f "https://incompetech.com/music/royalty-free/mp3-royaltyfree/${n// /%20}.mp3"; done
for f in assets/golos/*.ogg; do w=assets/vo/v1/$(basename ${f%.ogg}).wav; [ -s $w ] || ffmpeg -v error -y -i $f $w; done; cp -n assets/golos/words.json assets/vo/v1/

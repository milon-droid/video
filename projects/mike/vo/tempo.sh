# голос ×1.1 (просьба держать ~60 с при новых репликах): vo/q1 → vo/q1t
cd "$(dirname "$0")"; mkdir -p q1t; cp lines.json q1t/lines.json
for f in q1/*.wav; do ffmpeg -loglevel error -y -i "$f" -af atempo=1.1 "q1t/$(basename "$f")"; done

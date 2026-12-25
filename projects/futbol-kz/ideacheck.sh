#!/bin/bash
# Отзыв 25.12: «из-за вставок видео пропадают фишечки». В сценах ролика должно быть ≥5 разных интерфейсов-идей
cd "$(dirname "$0")/remotion2/src"; [ "$1" = GP ] || exit 0
n=$(grep -oE '<(Marauder|Cv|Cards|Table|Board|Slot|Poster)\b' "$1.tsx" | sort -u | wc -l)
[ "$n" -ge 5 ] && echo "ideacheck ✓ интерфейсов: $n" || { echo "ideacheck ✗ интерфейсов: $n (<5)"; exit 1; }

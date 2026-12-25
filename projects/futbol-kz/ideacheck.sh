#!/bin/bash
# Отзыв 25.12: «из-за вставок видео пропадают фишечки». В сценах ролика должно быть ≥5 разных интерфейсов-идей
cd "$(dirname "$0")/remotion2/src"; [ "$1" = GP ] || [ "$1" = GL ] || exit 0
n=$(grep -oE '<(Marauder|Versus|Alive|Final|Duo|Table|Board|Slot|Shoot|Who|Tear|Tunnel|Page|Inside|Portraits|Rule|Bus)\b' GP.tsx | sort -u | wc -l)
[ "$n" -ge 5 ] && echo "ideacheck ✓ интерфейсов: $n" || { echo "ideacheck ✗ интерфейсов: $n (<5)"; exit 1; }

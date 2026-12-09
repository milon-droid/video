#!/bin/bash
# v16c: одно и то же место — одна картинка. Кухонное окно должно показывать тот же вид, что кадр окна.
cd "$(dirname "$0")/../src/s1" || exit 1
ok=1
grep -q 'PImg src="city-lit.jpg"' sets.tsx || { echo "ОШИБКА: кухонное окно (sets.tsx) не показывает city-lit.jpg — вид не совпадёт с кадром окна"; ok=0; }
grep -q "city-lit.jpg" ShotsB.tsx || { echo "ОШИБКА: кадр окна (ShotsB WindowShot) не на city-lit.jpg"; ok=0; }
[ $ok = 1 ] && echo "samecheck: ok"

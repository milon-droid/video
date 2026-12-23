#!/usr/bin/env python3
"""Все ли файлы звука из cue-листа лежат на диске (2026-12-23: песня тоя «БАЖА» пропала молча — файл не в git, контейнер сменился).
    python3 tools/sfx-files.py projects/<проект>/sfx-*.json      код 1 — чего-то нет"""
import json, os, sys
# чужая музыка автора, которую сборка сознательно меняет на временную (build-s2.sh)
SUB = {'u-sonogram.mp3': 'm-darkest.wav', 'u-wasteland.mp3': 'm-blackout.wav'}
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); bad = 0
for f in sys.argv[1:]:
    s = json.load(open(f)); L = s if isinstance(s, list) else next((v for v in s.values() if isinstance(v, list)), []); miss = {}
    for c in L:
        p = c.get('path') if isinstance(c, dict) else None
        if p and not (os.path.exists(os.path.join(R, p)) or os.path.exists(p)): miss.setdefault(p, []).append(c.get('t'))
    for p, t in miss.items():
        n = os.path.basename(p); sb = SUB.get(n)
        if sb and os.path.exists(os.path.join(R, os.path.dirname(p), sb)): print(f'внимание: {n} нет, вместо него пойдёт временная {sb} (с {t[0]} с)')
        else: bad = 1; print(f'ОШИБКА: нет файла {p} — на {", ".join(map(str, t[:4]))} с будет тишина' + (' → bash projects/blackout/scripts/baja-audio.sh (песня с Google Drive)' if 'baja' in n else ''))
sys.exit(bad)

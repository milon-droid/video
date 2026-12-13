#!/usr/bin/env python3
"""Пустые стены / пустой фон (отзыв 2026-12-13: «пустоватые комнаты, стенки пустые»).
Кадр раз в N с; верхние 60 % кадра делятся на клетки 12×12; клетка «пустая», если в ней почти нет деталей
(разброс яркости < порога и нет контуров). Доля пустых клеток > 45 % — ОШИБКА, > 32 % — внимание.
Чаты/телефон/чёрные кадры (средняя яркость < 25) пропускаются. Пример: python3 tools/emptycheck.py ролик.mp4 --step 2
"""
import argparse, subprocess, sys, json
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument('video'); ap.add_argument('--step', type=float, default=2.0)
ap.add_argument('--err', type=float, default=.45); ap.add_argument('--warn', type=float, default=.32)
a = ap.parse_args()
dur = float(json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', a.video]))['format']['duration'])
W, H = 270, 480
bad = warn = 0; t = .5
while t < dur:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.2f}', '-i', a.video, '-frames:v', '1', '-vf', f'scale={W}:{H}', '-f', 'rawvideo', '-pix_fmt', 'gray', '-'], capture_output=True).stdout
    if len(raw) < W * H: break
    g = np.frombuffer(raw, np.uint8).reshape(H, W).astype(float)
    top = g[: int(H * .6)]
    if top.mean() < 25: t += a.step; continue
    gx = np.abs(np.diff(top, axis=1))[:-1, :]; gy = np.abs(np.diff(top, axis=0))[:, :-1]; edge = (gx + gy) > 18
    rows, cols = 12, 12; th, tw = top.shape[0] // rows, top.shape[1] // cols; empty = 0
    for r in range(rows):
        for c in range(cols):
            tile = top[r * th:(r + 1) * th, c * tw:(c + 1) * tw]; e = edge[r * th:(r + 1) * th - 1, c * tw:(c + 1) * tw - 1]
            if tile.std() < 6 and e.mean() < .01: empty += 1
    k = empty / (rows * cols)
    if k > a.err: bad += 1; print(f'ОШИБКА {t:6.1f} с: пустой фон {k:.0%} верха кадра — добавить предметы на стены/фон')
    elif k > a.warn: warn += 1; print(f'внимание {t:6.1f} с: пустоватый фон {k:.0%}')
    t += a.step
print(f'emptycheck: ошибок {bad}, внимание {warn}')
sys.exit(1 if bad else 0)

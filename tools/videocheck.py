#!/usr/bin/env python3
"""Проверка динамики готового ролика (2026-12-12, «больше автопроверок»): работает для любого движка — смотрит только MP4.
  • застывший кадр — картинка почти не меняется дольше 2 с (моргание и дыхание не в счёт; полоса субтитров не в счёт);
  • длинный план — между склейками дольше 6 с: сцена снята одним планом (нужен крупный реакции / деталь / смена ракурса).
Склейка — резкая смена кадра; наезд камеры склейкой не считается, но и застывшим кадром тоже.
  python3 tools/videocheck.py ролик.mp4 [--frozen 2] [--plan 6]      код 1 — есть ОШИБКИ (застывшие отрезки)"""
import sys, subprocess, argparse
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument('mp4'); ap.add_argument('--frozen', type=float, default=2.0); ap.add_argument('--plan', type=float, default=6.0)
ap.add_argument('--fps', type=float, default=10); a = ap.parse_args()
W, H = 90, 160
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.mp4, '-vf', f'fps={a.fps},scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
n = len(F); dur = n / a.fps
mask = np.ones((H, W), bool); mask[int(H * .58):int(H * .76)] = False  # полоса субтитров (их смена — не движение картинки)
d = np.abs(np.diff(F, axis=0))[:, mask]
moving = (d > 10).mean(1)          # доля заметно изменившихся пикселей
mad = d.mean(1)                    # средняя разница
cut = (mad > 28) | ((moving > .55) & (mad > 18))
# застывшие отрезки
err, warn = [], []
still = moving < .006; i = 0
while i < len(still):
    if still[i]:
        j = i
        while j < len(still) and still[j]: j += 1
        if (j - i) / a.fps >= a.frozen: err.append(f'{i / a.fps:.1f}–{j / a.fps:.1f} с: кадр почти не меняется {(j - i) / a.fps:.1f} с — наезд, реакция, движение фона или склейка')
        i = j
    else: i += 1
# планы между склейками
cuts = [0.0] + [(k + 1) / a.fps for k in np.nonzero(cut)[0]] + [dur]
cuts = [c for k, c in enumerate(cuts) if k == 0 or c - cuts[k - 1] > .25]
plans = np.diff(cuts)
for s, L in zip(cuts, plans):
    if L > a.plan: warn.append(f'{s:.1f}–{s + L:.1f} с: один план {L:.1f} с — сцена одним планом? добавить крупный реакции / деталь / другой ракурс')
print(f'videocheck: {dur:.1f} с, склеек {len(plans) - 1}, средний план {plans.mean():.1f} с, самый длинный {plans.max():.1f} с')
for m in err: print('ОШИБКА', m)
for m in warn: print('внимание', m)
sys.exit(1 if err else 0)

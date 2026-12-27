"""Гербы таблицы АПЛ видны на тёмном фоне? python3 projects/futbol-kz/logocheck.py"""
import re, sys, pathlib, numpy as np
from PIL import Image
R = pathlib.Path(__file__).parent / 'remotion2'; S = (R / 'src/GPu.tsx').read_text()
tb = next(l for l in S.split('\n') if l.startswith('const TB:')); row = next(l for l in S.split('\n') if '<Logo n={l} s={81}' in l)
white = set(re.findall(r"l === '(\w+)'", row.split('<Logo n={l} s={81}')[1].split('/>')[0])); bad = []
for k in re.findall(r"\['(\w+)', '", tb):
    if k in white: continue
    a = np.asarray(Image.open(R / f'public/logo/{k}.png').convert('RGBA')).astype(float); m = a[..., 3] > 128
    r = ((a[..., :3][m] / 255) ** 2.2 @ [.2126, .7152, .0722] + .05) / .0575
    if (r > 3).mean() < .1: bad.append(k)
print('✗ не видно на тёмном: ' + ', '.join(bad) if bad else '✓ гербы видны'); sys.exit(bool(bad))

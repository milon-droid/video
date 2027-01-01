"""Чёткость вставок и мест, где камера смотрит (отзыв №47: «качество 144»). python3 kachestvo.py <projects/…/проект>
Для каждой картинки монтажа: сколько настоящих пикселей по высоте остаётся на весь экран 1920 после обрезки и наезда, и насколько кадр резкий."""
import json, os, sys, numpy as np
from PIL import Image
P = sys.argv[1]; T = json.load(open(f'{P}/src/timeline.json')); bad = []; n = 0; DY = open(f'{P}/src/dymka.txt').read().split() if os.path.exists(f'{P}/src/dymka.txt') else []   # туман и ночь в самом кадре: резкость не меряем
for q in T['cuts']:
    k, _, f = q['src'].partition(':'); f = f'{P}/{f}'
    if k not in ('img', 'shir') or not os.path.exists(f): continue
    im = Image.open(f).convert('L'); _o = os.path.join(os.path.dirname(f), 'orig', os.path.basename(f)); w, h = Image.open(_o).size if os.path.exists(_o) else im.size;   # мерим исходник: увеличение размера чёткости не добавляет (отзыв №49)
    z = max(q.get('z') or [1]); n += 1
    px = min(h, w * 1920 / 1080) / z if k == 'img' else w * 1.08 / z                                # видимая высота в точках исходника; карточка — ширина 1000 из 1080
    a = np.asarray(im.resize((round(im.width * 900 / im.height), 900)), float); lap = np.abs(4 * a[1:-1, 1:-1] - a[:-2, 1:-1] - a[2:, 1:-1] - a[1:-1, :-2] - a[1:-1, 2:]); rez = np.percentile(lap, 97)
    if px < (780 if k == 'img' else 900): bad.append(f"МЕЛКО {q['i']} {q['a']:.1f} с: {os.path.basename(f)} {w}×{h}, видно {px:.0f} точек по высоте")
    elif rez < 9 and os.path.basename(f) not in DY: bad.append(f"МЫЛО {q['i']} {q['a']:.1f} с: {os.path.basename(f)} резкость {rez:.1f}")
print('\n'.join(bad)); print(f'вставок {n}, плохих {len(bad)}'); sys.exit(bool(bad))

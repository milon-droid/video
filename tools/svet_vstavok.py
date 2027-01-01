"""Свет вставок (отзыв №47 «света вообще нет»; «Экспресс» v2). python3 svet_vstavok.py <projects/…/проект> [pravit]
Меряет среднюю яркость видимой в кадре части каждой картинки монтажа; темнее .22 — ошибка. С «pravit» поднимает гаммой до .29 (файл правится на месте, исходник в git)."""
import json, os, sys, numpy as np
from PIL import Image
P = sys.argv[1]; PR = 'pravit' in sys.argv[2:]; bad = []; done = set(); Y = lambda b: float((b @ [.3, .59, .11]).mean())
for q in json.load(open(f'{P}/src/timeline.json'))['cuts']:
    k, _, f = q['src'].partition(':'); f = f'{P}/{f}'
    if k != 'img' or f in done or not os.path.exists(f): continue
    done.add(f); a = np.asarray(Image.open(f).convert('RGB'), float) / 255; h, w, _ = a.shape; p = q.get('p') or ((.5, .5), (.5, .5)); cw = min(w, h * 9 / 16); x = int(max(0, min(w - cw, (p[0][0] + p[1][0]) / 2 * w - cw / 2))); c = a[:, x:int(x + cw)]; m = Y(c)
    if PR and m < .27:
        g = 1.
        while g > .5 and Y(c ** g) < .29: g -= .03
        b = a ** g; L = (b @ [.3, .59, .11])[..., None]; Image.fromarray((np.clip(L + (b - L) * 1.1, 0, 1) * 255).round().astype('uint8')).save(f, quality=95); print(f'{os.path.basename(f)} {m:.2f} → {Y(c ** g):.2f}')
    elif m < .22: bad.append(f"ТЕМНО {q['a']:.1f} с: {os.path.basename(f)} {m:.2f}")
print('\n'.join(bad)); print(f'вставок {len(done)}, тёмных {len(bad)}'); sys.exit(bool(bad))

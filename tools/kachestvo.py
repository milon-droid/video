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
def _otp(f):                                                                                 # одна и та же картинка под другим именем или чуть иначе обрезанная (v2 «Экспресса»: машина у поезда, мальчик у окна)
    im = Image.open(f).convert('L').resize((200, 200)); return im                            # ширина и высота выравниваются, кадрирование ловим перебором масштаба
def _kont(im, w, h): a = np.asarray(im.resize((w + 1, h + 1)), float); g = np.hypot(a[:-1, 1:] - a[:-1, :-1], a[1:, :-1] - a[:-1, :-1]); return np.minimum(g, np.percentile(g, 95))
def _pohozh(a, b):                                                                           # контуры, а не яркость: светлый верх и тёмный низ есть у половины кадров
    best = 0
    for A, B in ((a, b), (b, a)):
        t_ = _kont(B, 32, 32)
        for kx in (.76, .84, .92, 1.):
            for ky in (.76, .84, .92, 1.):
                w, h = round(32 / kx), round(32 / ky); q = _kont(A, w, h)                     # B — кусок A: увеличенный A больше, ищем в нём B
                for y in range(h - 31):
                    for x in range(w - 31): r = q[y:y + 32, x:x + 32]; best = max(best, float(((t_ - t_.mean()) * (r - r.mean())).mean() / (t_.std() * r.std() + 1e-6)))
    return best
_F = [(q['a'], f"{P}/{q['src'].partition(':')[2]}") for q in T['cuts'] if q['src'].startswith(('img:', 'shir:'))]; _F = [(a, f) for a, f in _F if os.path.exists(f)]; _O = [_otp(f) for _, f in _F]
for i in range(len(_F)):
    for j in range(i):
        if (r := _pohozh(_O[i], _O[j])) > .6: bad.append(f'ПОВТОР {_F[j][0]:.1f} и {_F[i][0]:.1f} с: {os.path.basename(_F[j][1])} = {os.path.basename(_F[i][1])} ({r:.2f})')
print('\n'.join(bad)); print(f'вставок {n}, плохих {len(bad)}'); sys.exit(bool(bad))

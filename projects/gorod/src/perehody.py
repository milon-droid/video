"""Плавные переходы между 3D-планами прямо в готовых кадрах: python3 perehody.py <папка>. Обычный стык — короткий наплыв с общим наездом (6 кадров), OBL — пролёт сквозь облако (16 кадров).
Наплыв кладётся вокруг стыка: последние n/2 кадров плана А и первые n/2 плана Б. Маска на этих кадрах снимается."""
import json, os, sys, numpy as np
from PIL import Image, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); S = json.load(open(H + '/timeline.json'))['shot']; R = sys.argv[1]; K = list(S); P = lambda i: f'{R}/f/{i:05d}.jpg'
OBL = {'d_pust': 20}                                                    # после этого плана летим сквозь облако
REZ = {'g_plosh', 'h_tv1', 'h_tv2', 'h_tv3', 'h_arh', 'h_mat', 'i_sverhu', 'i_tv'}                                             # тут стык нужен резкий (один и тот же план продолжается / удар)
def zum(im, z):
    w, h = im.size; a, b = w / z, h / z; return im.resize((w, h), Image.BICUBIC, ((w - a) / 2, (h - b) / 2, (w + a) / 2, (h + b) / 2))
def oblako(w, h, seed=7):                                               # клубы: шум нескольких размеров
    r = np.random.RandomState(seed); a = np.zeros((h, w))
    for k, g in ((5, .5), (11, .28), (24, .15), (50, .07)): a += g * np.asarray(Image.fromarray((r.rand(k * 2, k) * 255).astype('u1')).resize((w, h), Image.BICUBIC), float) / 255
    return (a - a.min()) / (a.max() - a.min())
if __name__ == '__main__':
    TOL = set(sys.argv[2:])                                              # только после этих планов (пересняли кусок)
    if os.path.exists(f'{R}/perehody.ok') and not TOL: sys.exit('уже сделано')
    n_ = 0
    for a, b in zip(K, K[1:]):
        if a[:2] == 'f_' or b[:2] == 'f_' or a in REZ or (TOL and a not in TOL): continue
        c = round(S[a][1] * 30); n = OBL.get(a, 6); L0, L1 = round(S[a][0] * 30), round(S[b][1] * 30); h = n // 2; A = [Image.open(P(c - h + 1 + i)).convert('RGB') for i in range(h)]; Bq = [Image.open(P(c + 1 + i)).convert('RGB') for i in range(n - h)]; a1, b0 = A[-1], Bq[0]; w_, h_ = a1.size
        for i in range(n):
            u = (i + .5) / n; q = u * u * (3 - 2 * u); fa = A[i] if i < h else a1; fb = b0 if i < h else Bq[i - h]
            if a in OBL:
                if i == 0: cl = [oblako(w_, h_, s) for s in (3, 9)]
                x = np.asarray(zum(fa, 1 + .5 * q ** 1.5), float); y = np.asarray(zum(fb, 1 + .22 * (1 - q) ** 1.5), float); k = np.clip((u - .32) / .36, 0, 1); im = x * (1 - k) + y * k
                den = np.clip(1.75 * np.sin(np.pi * u) ** 1.3 - .75 + .9 * np.sin(np.pi * u) * np.asarray(zum(Image.fromarray((cl[0] * 255).astype('u1')), 1 + 1.6 * u), float) / 255, 0, 1) ; te = np.asarray(zum(Image.fromarray((cl[1] * 255).astype('u1')), 1 + 2.2 * u), float) / 255; col = np.array([232, 240, 250]) + (te[..., None] - .5) * np.array([34, 26, 18]); im = im * (1 - den[..., None]) + col * den[..., None]
            else: x = np.asarray(zum(fa, 1 + .07 * q), float); y = np.asarray(zum(fb, 1 + .07 * (1 - q)), float); im = x * (1 - q) + y * q
            j = c - h + 1 + i; Image.fromarray(np.clip(im, 0, 255).astype('u1')).save(P(j), quality=95); m = f'{R}/m/{j:05d}.png'
            if os.path.exists(m) and .15 < u < .85: os.remove(m)
        n_ += 1
    open(f'{R}/perehody.ok', 'w').write('1'); print('переходов', n_)

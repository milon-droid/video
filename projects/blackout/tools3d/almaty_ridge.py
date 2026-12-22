"""Настоящая линия гор Алматы: вид на юг с проспекта Назарбаева по открытым данным высот (AWS Terrain Tiles / SRTM).
python3 almaty_ridge.py <папка тайлов z11 terrarium> <out.png>   →  прозрачная PNG, мультяшная заливка (лунный свет слева-сверху)"""
import sys, math, glob, os, numpy as np
from PIL import Image, ImageFilter
D, OUT = sys.argv[1:3]; Z = 11; n = 2 ** Z
T = {tuple(map(int, os.path.basename(f)[:-4].split('_'))): f for f in glob.glob(D + '/*_*.png')}
xs = sorted({k[0] for k in T}); ys = sorted({k[1] for k in T}); H = np.zeros((len(ys) * 256, len(xs) * 256))
for (x, y), f in T.items():
    a = np.asarray(Image.open(f).convert('RGB')).astype(float); H[(y - ys[0]) * 256:(y - ys[0] + 1) * 256, (x - xs[0]) * 256:(x - xs[0] + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
LAT, LON = 43.2480, 76.9455  # пр. Назарбаева, центр
def px(lat, lon): return ((lon + 180) / 360 * n - xs[0]) * 256, ((1 - np.arcsinh(np.tan(np.radians(lat))) / math.pi) / 2 * n - ys[0]) * 256
def smp(A, x, y):
    x = np.clip(x, 0, A.shape[1] - 2); y = np.clip(y, 0, A.shape[0] - 2); i = x.astype(int); j = y.astype(int); u = x - i; v = y - j
    return A[j, i] * (1 - u) * (1 - v) + A[j, i + 1] * u * (1 - v) + A[j + 1, i] * (1 - u) * v + A[j + 1, i + 1] * u * v
mpp = 40075016 * math.cos(math.radians(LAT)) / n / 256
gy, gx = np.gradient(H, mpp); L = np.array([-.62, .10, .78]); L /= np.linalg.norm(L)  # свет: слева (восток), чуть от зрителя, сверху
VE = 1.45; N = np.stack([-gx * 1.5, -gy * 1.5, np.ones_like(H)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); SH = N @ np.array([.70, -.30, .52])  # восток = +x, север = −y (к зрителю)
W, F = 3400, 1900; HT = 560; az = (np.arange(W) - W / 2) / F; eye = float(smp(H, *[np.array([v]) for v in px(LAT, LON)])[0]) + 25; print('высота точки', round(eye))
out = np.zeros((HT, W, 4), np.float32); top = np.full(W, HT, int); pk = []
prevd = np.zeros((HT, W), np.float32)
d = 3200.
while d < 52000:
    lat = LAT - d * np.cos(az) / 111320; lon = LON - d * np.sin(az) / (111320 * math.cos(math.radians(LAT)))  # смотрим на юг: слева восток
    x, y = px(lat, lon); h = smp(H, x, y); s = smp(SH, x, y); ang = (h - eye - d * d / 12742000 * .87) / d; row = (HT - 8 - ang * F * VE).astype(int); row = np.clip(row, 0, HT)
    vis = row < top
    for c in np.nonzero(vis)[0]:
        q = slice(row[c], top[c]); out[q, c, 0] = s[c]; out[q, c, 1] = h[c]; out[q, c, 2] = d; out[q, c, 3] = 1
    top = np.minimum(top, row); d += max(18, d * .0016)
s, h, dd, a = out[..., 0], out[..., 1], out[..., 2], out[..., 3]
def blur(A, r):
    k = np.exp(-(np.arange(-int(3 * r + 1), int(3 * r + 2)) / r) ** 2 / 2); k /= k.sum(); m = len(k) // 2
    for ax in (0, 1):
        B = np.pad(A, [(m, m) if i == ax else (0, 0) for i in (0, 1)], mode='edge'); A = sum(k[i] * np.take(B, np.arange(A.shape[ax]) + i, axis=ax) for i in range(len(k)))
    return A
def col(c): return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], float)
# тона: снег (свет / полутон / тень), ельник, предгорья; граница снега рваная
rng = np.random.default_rng(3); nz = blur(rng.normal(size=s.shape), 5); nz /= nz.std(); s2 = s + nz * .03
fz = np.sin(h / 61 + s * 9) * 70 + nz * 45; snow = np.clip((h - 1980 + (s - .5) * 620 + fz) / 60, 0, 1)  # на освещённых гранях снег ниже, в распадках ельник выше
st = lambda v, e, w=.035: np.clip((v - e) / w + .5, 0, 1)[..., None]
sn = col('#46598c') * (1 - st(s2, .34)) + col('#7f97cc') * st(s2, .34); sn = sn * (1 - st(s2, .56)) + col('#b4c8ee') * st(s2, .56); sn = sn * (1 - st(s2, .74)) + col('#e6eefc') * st(s2, .74)
fr = col('#121b38') * (1 - st(s2, .45)) + col('#1d2a50') * st(s2, .45); fr = fr * (1 - st(s2, .7)) + col('#2c3d6a') * st(s2, .7)
C = fr * (1 - snow[..., None]) + sn * snow[..., None]
hz = np.clip((dd - 6000) / 46000, 0, 1)[..., None] * .42; C = C * (1 - hz) + col('#5a70a8') * hz  # воздух
# контур хребтов: скачок дальности
e = np.zeros_like(dd); e[1:] = np.where((dd[:-1] - dd[1:] > 1400) & (a[1:] > 0) & (a[:-1] > 0), 1, 0); e = np.clip(blur(e, 1.1) * 2.6, 0, 1)[..., None]; C = C * (1 - e * .55) + col('#141d3c') * e * .55
base = np.clip((np.arange(HT) - HT + 120) / 120, 0, 1)[:, None, None]; C = C * (1 - base * .8) + col('#1a2547') * base * .8
im = Image.fromarray(np.dstack([np.clip(C, 0, 255), blur(a * 255, .7)]).astype(np.uint8), 'RGBA'); im.save(OUT, quality=90, method=6); print(im.size, os.path.getsize(OUT), 'верх', top.min())

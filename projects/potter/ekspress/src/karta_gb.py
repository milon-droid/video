"""Карта «Экспресса»: настоящий рельеф Британии на пергаменте. python3 karta_gb.py <папка тайлов> <шрифт.ttf>
Высоты: Terrain Tiles (Mapzen/AWS open data). Пишет assets/karta/gb.jpg, gb_h.png (высоты 0..255), gb.json (точки 0..1)"""
import sys, os, json, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
def gb(a, s):                                                                      # размытие без потери точности
    n = int(3 * s); k = np.exp(-np.arange(-n, n + 1) ** 2 / (2 * s * s)); k /= k.sum(); f = lambda v: np.convolve(np.pad(v, n, 'edge'), k, 'valid')
    return np.apply_along_axis(f, 1, np.apply_along_axis(f, 0, a))
D, FT = sys.argv[1], sys.argv[2]; O = os.path.dirname(os.path.abspath(__file__)) + '/../assets/karta/'; Z = 8; X0, X1, Y0, Y1 = 122, 130, 76, 87
E = np.zeros(((Y1 - Y0) * 256, (X1 - X0) * 256), np.float32)
for x in range(X0, X1):
    for y in range(Y0, Y1): a = np.asarray(Image.open(f'{D}/{x}_{y}.png').convert('RGB'), np.float32); E[(y - Y0) * 256:(y - Y0 + 1) * 256, (x - X0) * 256:(x - X0 + 1) * 256] = a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768
px = lambda lat, lon: (((lon + 180) / 360 * 2 ** Z - X0) * 256, ((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2 ** Z - Y0) * 256)
l, t = px(57.75, -8.0); r, b = px(50.55, 2.1); w, h = r - l, b - t; W = 1792; H = 2048; k = max(w / W, h / H); cx, cy = (l + r) / 2, (t + b) / 2; box = (cx - W * k / 2, cy - H * k / 2, cx + W * k / 2, cy + H * k / 2)
e = np.asarray(Image.fromarray(E).crop(tuple(round(q) for q in box)).resize((W, H), Image.BICUBIC)); sea = (e <= .5).astype(np.float32); sea = np.asarray(Image.fromarray((sea * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)), np.float32) / 255
g = np.clip(e, 0, None); gy, gx = np.gradient(gb(g, 1.6)); rel = np.clip((-gx - gy) * .035, -.42, .24) * (1 - sea)
R = np.random.default_rng(2); pat = lambda s: np.asarray(Image.fromarray((R.random((H // s + 2, W // s + 2)) * 255).astype('uint8')).resize((W, H), Image.BICUBIC), np.float32) / 255
bum = .90 + .10 * pat(180) - .10 * pat(40) - .05 * pat(3); land = np.array([.80, .66, .43]); mor = np.array([.50, .50, .40]); im = (land * (1 - sea[..., None]) + mor * sea[..., None]) * (bum + rel)[..., None]
s_ = Image.fromarray((sea * 255).astype('uint8')); d = np.asarray(s_.filter(ImageFilter.GaussianBlur(9)), np.float32) / 255; q = np.asarray(s_.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3)), np.float32) / 255; im *= (1 - .34 * sea * np.clip(1 - np.abs(d - .8) * 5, 0, 1))[..., None]; im *= (1 - .75 * q)[..., None]
y, x = np.mgrid[0:H, 0:W]; kr = np.minimum(np.minimum(x, W - x), np.minimum(y, H - y)); im *= (.55 + .45 * np.clip(kr / 150 + .3 * pat(60), 0, 1))[..., None]
for f in (.25, .5, .75): im *= (1 - .10 * np.exp(-((x - W * f) / 5.) ** 2) + .05 * np.exp(-((x - W * f - 9) / 6.) ** 2))[..., None]
for f in (.33, .66): im *= (1 - .10 * np.exp(-((y - H * f) / 5.) ** 2) + .05 * np.exp(-((y - H * f - 9) / 6.) ** 2))[..., None]
I = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8')); Dr = ImageDraw.Draw(I); INK, KR = (38, 22, 12), (120, 14, 16); F = lambda s: ImageFont.truetype(FT, s)
def T(la, lo): a, c = px(la, lo); return (a - box[0]) / k, (c - box[1]) / k
P = dict(lon=T(51.53, -.124), gle=T(56.876, -5.431), got=T(54.40, -.72)); M = {1: ('lon', T(55.0, -2.9), 'gle'), 2: ('gle', T(56.0, -1.9), 'got')}
for a, m, c in M.values():
    a, c = P[a], P[c]; L = [((1 - u) ** 2 * a[0] + 2 * u * (1 - u) * m[0] + u * u * c[0], (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * m[1] + u * u * c[1]) for u in np.linspace(0, 1, 81)]
    for i in range(0, 80, 2): Dr.line([L[i], L[i + 1]], fill=KR, width=13)
for n, s, dx, dy in (('lon', 'Вокзал', -150, 45), ('gle', 'Мост', -400, -60), ('got', 'Хогсмид', 40, -110)):
    a, c = P[n]; Dr.ellipse((a - 20, c - 20, a + 20, c + 20), outline=KR, width=7); Dr.line((a - 11, c - 11, a + 11, c + 11), fill=KR, width=7); Dr.line((a - 11, c + 11, a + 11, c - 11), fill=KR, width=7); Dr.text((a + dx, c + dy), s, font=F(112), fill=INK, stroke_width=3, stroke_fill=INK)
for s, la, lo in (('Шотландия', 57.45, -4.3), ('Англия', 52.75, -2.0), ('Северное море', 55.75, -.6)): Dr.text(T(la, lo), s, font=F(74), fill=(40, 24, 12), stroke_width=2, stroke_fill=(40, 24, 12))
I.save(O + 'gb.jpg', quality=92); hh = np.asarray(Image.fromarray(gb(np.sqrt(g / max(1, np.percentile(g, 99.9))), 5).astype(np.float32)).resize((448, 512))); Image.fromarray((np.clip(hh, 0, 1) * 255).astype('uint8')).save(O + 'gb_h.png')
json.dump(dict(P={a: (b_[0] / W, b_[1] / H) for a, b_ in P.items()}, M={n: (a, (m[0] / W, m[1] / H), c) for n, (a, m, c) in M.items()}), open(O + 'gb.json', 'w'))

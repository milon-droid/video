"""Старая карта для стола: пергамент, море и суша тушью, подписи от руки. python3 karta3d.py <куда.jpg>"""
import sys, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); K = Image.open(H + '/../assets/karta/manche.jpg').convert('RGB'); w, h = K.size; a = np.asarray(K, np.float32) / 255
sea = np.asarray(Image.fromarray(((a[..., 2] > a[..., 1] * 1.05) * 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)), np.float32) / 255; l = a.mean(2); lo = np.asarray(Image.fromarray((l * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(14)), np.float32) / 255; rel = np.clip((l - lo) * 3.2, -.38, .18) * (1 - sea)
r = np.random.default_rng(2); pat = lambda s: np.asarray(Image.fromarray((r.random((h // s + 2, w // s + 2)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC), np.float32) / 255
bum = .90 + .10 * pat(180) - .10 * pat(40) - .05 * pat(3); land = np.array([.80, .66, .43]); more = np.array([.56, .53, .40]); im = (land * (1 - sea[..., None]) + more * sea[..., None]) * (bum + rel)[..., None]
s_ = Image.fromarray((sea * 255).astype('uint8')); d = np.asarray(s_.filter(ImageFilter.GaussianBlur(9)), np.float32) / 255; e = np.asarray(s_.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3)), np.float32) / 255; im *= (1 - .34 * sea * np.clip(1 - np.abs(d - .8) * 5, 0, 1))[..., None]; im *= (1 - .75 * e)[..., None]
y, x = np.mgrid[0:h, 0:w]; kr = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)); im *= (.55 + .45 * np.clip(kr / 150 + .3 * pat(60), 0, 1))[..., None]
for f in (.25, .5, .75): im *= (1 - .10 * np.exp(-((x - w * f) / 5.) ** 2) + .05 * np.exp(-((x - w * f - 9) / 6.) ** 2))[..., None]
for f in (.33, .66): im *= (1 - .10 * np.exp(-((y - h * f) / 5.) ** 2) + .05 * np.exp(-((y - h * f - 9) / 6.) ** 2))[..., None]
I = Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8')); D = ImageDraw.Draw(I); INK, KR = (38, 22, 12), (120, 14, 16); F = lambda s: ImageFont.truetype(sys.argv[2], s)
T = dict(dar=(1149, 327), kad=(674, 684), tev=(814, 1747)); B = [(T['dar'], (930, 520), T['kad']), (T['kad'], (430, 1230), T['tev'])]
for a_, m, b in B:                                                                 # красный пунктир пути
    P = [((1 - u) ** 2 * a_[0] + 2 * u * (1 - u) * m[0] + u * u * b[0], (1 - u) ** 2 * a_[1] + 2 * u * (1 - u) * m[1] + u * u * b[1]) for u in np.linspace(0, 1, 61)]
    for i in range(0, 60, 2): D.line([P[i], P[i + 1]], fill=KR, width=15)
for k, s, dx, dy in (('dar', 'Отель', -170, 60), ('kad', 'Деревня', -470, 40), ('tev', 'Маяк', -400, -40)):
    X, Y = T[k]; D.ellipse((X - 20, Y - 20, X + 20, Y + 20), outline=KR, width=7); D.line((X - 11, Y - 11, X + 11, Y + 11), fill=KR, width=7); D.line((X - 11, Y + 11, X + 11, Y - 11), fill=KR, width=7); D.text((X + dx, Y + dy), s, font=F(128), fill=INK, stroke_width=3, stroke_fill=INK)
D.text((1180, 110), 'Англия', font=F(84), fill=(80, 52, 28)); D.text((1230, 1840), 'Франция', font=F(84), fill=(80, 52, 28)); D.text((900, 1120), 'Ла-Манш', font=F(84), fill=(58, 48, 32)); I.save(sys.argv[1], quality=92)

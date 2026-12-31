"""Щиты отеля «Рейлвью», как в сериале: облезлая краска, золотая фигурная рамка, буквы аркой, две звезды из трёх. python3 shchit.py <папка шрифтов got.ttf abr.ttf>"""
import sys, os, math, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
O = os.path.dirname(os.path.abspath(__file__)) + '/../assets/karta/'; T = sys.argv[1]; R = np.random.default_rng(5); F = lambda n, s: ImageFont.truetype(f'{T}/{n}.ttf', s)
def ns(h, w, s): return np.asarray(Image.fromarray((R.random((h // s + 3, w // s + 3)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC), np.float32) / 255
def ramka(D, w, h, m, arka):
    n = 60; P = [(m + 40, m + 70), (m + 40, m + 40), (m + 100, m + 40)] if not arka else [(m, m + 120), (m, m + 90), (m + 34, m + 90), (m + 34, m + 60), (m + 100, m + 60)]
    if arka: top = [(m + 100 + (w - 2 * m - 200) * i / n, m + 60 - 62 * math.sin(math.pi * i / n)) for i in range(n + 1)]
    else: top = [(m + 100, m + 40), (w - m - 100, m + 40)]
    Q = P + top + [(w - x, y) for x, y in P[::-1]]; B = [(m, h - m - 60), (m + 34, h - m - 60), (m + 34, h - m), (m + 90, h - m)]; Q += [(w - x, y) for x, y in B] + B[::-1]; Q.append(Q[0])
    D.line(Q, fill=255, width=9, joint='curve'); c = (w / 2, h / 2); D.line([(c[0] + (x - c[0]) * .972, c[1] + (y - c[1]) * .94) for x, y in Q], fill=170, width=4, joint='curve')
def fin(w, h, zol, nm, st):
    n = .5 * ns(h, w, 90) + .3 * ns(h, w, 24) + .2 * ns(h, w, 6); a = np.array([.045, .060, .055]) * (.7 + .9 * n[..., None]); pot = ns(8, w, 9)[:1].repeat(h, 0) * np.linspace(0, 1, h)[:, None]; a = a + np.array([.05, .032, .018]) * (pot[..., None] * (n[..., None] > .48)); g = np.asarray(zol, np.float32) / 255 * np.clip((n - .22) * 5, .25, 1) * st; a = a * (1 - g[..., None]) + np.array([.80, .62, .36]) * (.75 + .4 * n[..., None]) * g[..., None]
    Image.fromarray((np.clip(a, 0, 1) ** (1 / 2.2) * 255).astype('uint8')).save(O + nm, quality=93); zol.save(O + nm.replace('.jpg', '_m.png'))
w, h = 1600, 820; Z = Image.new('L', (w, h)); D = ImageDraw.Draw(Z); ramka(D, w, h, 60, True); f = F('abr', 205); t = 'RAILVIEW'; L = [f.getlength(c) for c in t]; tot = sum(L) + 14 * 7; x = -tot / 2; RR = 1500
for c, l in zip(t, L):                                                             # буквы по дуге
    a = (x + l / 2) / RR; q = Image.new('L', (420, 420)); ImageDraw.Draw(q).text((210, 210), c, font=f, fill=255, anchor='mm'); q = q.rotate(-math.degrees(a), resample=Image.BICUBIC); Z.paste(255, (int(w / 2 + RR * math.sin(a) - 210), int(300 + RR * (1 - math.cos(a)) - 210)), q); x += l + 14
D = ImageDraw.Draw(Z); D.text((w / 2, 515), 'HOTEL', font=F('abr', 200), fill=255, anchor='mm')
for i, fl in ((-1, 1), (0, 1), (1, 0)): P = [(w / 2 + i * 150 + (52 if k % 2 == 0 else 21) * math.sin(k * math.pi / 5), 680 - (52 if k % 2 == 0 else 21) * math.cos(k * math.pi / 5)) for k in range(10)]; D.polygon(P, fill=255 if fl else 0, outline=255 if fl else 110, width=4)
fin(w, h, Z, 'shchit1.jpg', 1.); w, h = 1600, 620; Z = Image.new('L', (w, h)); D = ImageDraw.Draw(Z); ramka(D, w, h, 50, False); f = F('got', 170); D.text((w / 2, 200), 'Bed, Breakfast', font=f, fill=255, anchor='mm'); D.text((w / 2, 425), 'Evening Dinner', font=f, fill=255, anchor='mm'); D.text((w / 2, 312), 'and', font=F('got', 80), fill=220, anchor='mm'); [D.line([(w / 2 + e * 110, 318), (w / 2 + e * 520, 318)], fill=230, width=6) for e in (-1, 1)]; fin(w, h, Z, 'shchit2.jpg', .92)

"""Картина на мольберте: река и лодка в стиле мазков (рисует сам). python3 kart.py <файл>"""
import numpy as np, sys, random
from PIL import Image, ImageDraw
W, H = 900, 720; im = Image.new('RGB', (W, H), (232, 214, 190)); d = ImageDraw.Draw(im); R = random.Random(5)
def col(x, y):
    v = y / H
    if v < .52: a, b, k = (246, 196, 140), (120, 160, 190), 1 - v / .52
    elif v < .60 + .03 * np.sin(x / 60): return (70 + R.randint(-12, 12), 92 + R.randint(-14, 14), 62)
    else: a, b, k = (236, 178, 120), (58, 98, 122), (v - .6) / .4
    return tuple(int(p + (q - p) * k) + R.randint(-14, 14) for p, q in zip(a, b))
for n, L, w in ((5200, 60, 20), (7000, 34, 10), (5000, 20, 6)):
    for _ in range(n): x, y = R.uniform(0, W), R.uniform(0, H); a = R.uniform(-.25, .25); d.line((x, y, x + L * np.cos(a), y + L * np.sin(a)), fill=col(x, y), width=w)
d.ellipse((585, 215, 665, 295), fill=(255, 232, 190)); [d.line((600 + R.uniform(-20, 20) - 0, y, 660 + R.uniform(-20, 20), y), fill=(255, 226, 176), width=5) for y in range(450, 640, 14)]
d.polygon([(230, 500), (430, 500), (400, 540), (262, 540)], fill=(74, 44, 30)); d.line((320, 500, 320, 452), fill=(60, 40, 34), width=16); d.ellipse((306, 420, 336, 452), fill=(60, 40, 34)); d.line((250, 474, 410, 520), fill=(96, 62, 40), width=6)
im.save(sys.argv[1])

"""Лист превью: python3 list.py <папка кадров> <out.jpg>"""
import sys, os
from PIL import Image, ImageDraw, ImageFont
F = os.path.dirname(os.path.abspath(__file__)) + '/../../../fonts/'; f = lambda n, s: ImageFont.truetype(F + n, s)
K = [('k1', '1 · «Всё, я уже выехал!»'), ('k2', '2 · А он в кровати'), ('k2b', '2 · Время 11:40'), ('k3b', '3 · Фен = окно'), ('k3', '3 · Утка = сигнал'), ('k4', '4 · «Дверь закрыл?»'), ('k5', '5 · Тень из двери'), ('k6', '6 · «Да тут»'), ('k7', '7 · Взгляд от двери')]
w, h, g, t = 432, 768, 16, 50; n = 5; s = Image.new('RGB', (n * (w + g) + g, 2 * (h + t + g) + g), (14, 16, 22)); d = ImageDraw.Draw(s)
for i, (k, c) in enumerate(K):
    r, q = divmod(i, n); x = g + q * (w + g) + (0 if r == 0 else (w + g) // 2); y = g + r * (h + t + g); s.paste(Image.open(f'{sys.argv[1]}/{k}.png').convert('RGB').resize((w, h), 1), (x, y)); d.text((x + 4, y + h + 10), c, font=f('Inter-SemiBold.otf', 26), fill=(235, 235, 240))
s.save(sys.argv[2], quality=90)

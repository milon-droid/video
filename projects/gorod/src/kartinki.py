"""Картинки для предметов в сцене: экраны телевизоров, флаг, паспорт. python3 kartinki.py <BIG> → $B/kar/*.png"""
import sys, os, json, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance, ImageChops
import numpy as np
B = sys.argv[1]; O = f'{B}/kar'; os.makedirs(O, exist_ok=True); FN = '/home/user/video/fonts'; NE = json.load(open(f'{B}/geo/ne_admin_0_countries.json'))['features']
def F(sz, w=800):
    f = ImageFont.truetype(next(f'{FN}/{n}' for n in ('Inter-VF.ttf', 'Inter.ttf', 'InterVariable.ttf', 'Oswald-VF.ttf') if os.path.exists(f'{FN}/{n}')), sz)
    try: f.set_variation_by_axes([w] if len(f.get_variation_axes()) == 1 else [14, w])
    except Exception: pass
    return f
merc = lambda lon, lat: ((lon + 180) / 360, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2)
def poly(n): g = next(x for x in NE if x['properties']['NAME'] == n)['geometry']; return [p[0] for p in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']])]
def ekran(f, kar, strana, c, span, tsel, podp):                     # экран: снимок, страна красным, цель с кольцами; 4 фазы кольца
    im = Image.open(f'{B}/geo/{kar}.jpg').convert('RGB'); b = json.load(open(f'{B}/geo/{kar}.json')); W, H = 960, 720; x, y = merc(*c); w = span / 360; h = w * H / W; px = lambda q: ((q[0] - (x - w / 2)) / w * W, (q[1] - (y - h / 2)) / h * H)
    a = [(x - w / 2 - b[0]) / (b[2] - b[0]) * im.width, (y - h / 2 - b[1]) / (b[3] - b[1]) * im.height, (x + w / 2 - b[0]) / (b[2] - b[0]) * im.width, (y + h / 2 - b[1]) / (b[3] - b[1]) * im.height]
    m = im.crop([round(q) for q in a]).resize((W, H), Image.LANCZOS); m = ImageEnhance.Color(m).enhance(.35); m = ImageEnhance.Brightness(m).enhance(1.35 if kar == 'ukr' else .8)
    k = Image.new('L', (W, H), 0); d = ImageDraw.Draw(k); [d.polygon([px(merc(*q)) for q in p], fill=255) for p in poly(strana)]; m = Image.composite(Image.blend(m, Image.new('RGB', (W, H), (215, 30, 20)), .55), m, k); e = ImageChops.difference(k.filter(ImageFilter.MaxFilter(5)), k); m.paste((255, 120, 90), mask=e)
    for i in range(4):
        q = m.copy(); g = Image.new('L', (W, H), 0); d = ImageDraw.Draw(g); X, Y = px(merc(*tsel)); [d.ellipse([X - r, Y - r, X + r, Y + r], outline=int(255 * (1 - r / 190)), width=12) for r in ((i * 20 + 18) + 80 * j for j in range(3)) if r < 188]; d.ellipse([X - 15, Y - 15, X + 15, Y + 15], fill=255); q.paste((255, 235, 200), mask=g); d = ImageDraw.Draw(q)
        d.rectangle([0, 490, W, H], fill=(18, 20, 30)); d.rectangle([0, 490, 400, 590], fill=(214, 24, 24)); d.text((44, 494), 'СРОЧНО', font=F(74, 900), fill='white'); d.text((44, 596), podp, font=F(82, 800), fill='white'); a_ = np.asarray(q).astype(float); a_[::4] *= .72; a_[1::4] *= .88; Image.fromarray(a_.astype('u1')).save(f'{O}/{f}{i}.png')
ekran('tv_a', 'cuba', 'Cuba', (-79.2, 21.2), 11.5, (-82.35, 23.12), 'Удар по Кубе'); ekran('tv_b', 'livan', 'Lebanon', (35.75, 33.65), 2.9, (35.5, 33.87), 'Удар по Ливану'); ekran('tv_c', 'ukr', 'Ukraine', (31.2, 48.75), 17.5, (30.52, 50.45), 'Удар по Киеву')
for i in range(4): r = np.random.default_rng(i); n = r.integers(20, 235, (120, 160, 1)).repeat(3, 2).astype('u1'); Image.fromarray(n).resize((960, 720), Image.NEAREST).save(f'{O}/tv_n{i}.png')
q = Image.new('RGB', (960, 720)); d = ImageDraw.Draw(q); C = ((200, 200, 200), (200, 200, 10), (10, 200, 200), (10, 200, 10), (200, 10, 200), (200, 10, 10), (10, 10, 200)); [d.rectangle([i * 960 / 7, 0, (i + 1) * 960 / 7, 520], fill=c) for i, c in enumerate(C)]; [d.rectangle([i * 960 / 7, 520, (i + 1) * 960 / 7, 720], fill=(C[6 - i] if i % 2 == 0 else (12, 12, 12))) for i in range(7)]; a_ = np.asarray(q).astype(float); a_[::4] *= .75; Image.fromarray(a_.astype('u1')).save(f'{O}/tv_pik.png')
def cvet(n):                                                        # снимок → цвета пустыни, море и Нил остаются синими
    a = np.asarray(Image.open(f'{B}/geo/{n}.jpg').convert('RGB')).astype('f4') / 255; l = a @ np.array([.35, .5, .15], 'f4'); R = np.array([(0, .05, .035, .03), (.28, .17, .11, .075), (.5, .36, .225, .145), (.72, .62, .43, .27), (1, .86, .67, .45)]); r = np.stack([np.interp(l, R[:, 0], R[:, i]) for i in (1, 2, 3)], -1); more = np.clip((a[..., 2] - a[..., 0] + .01) / .05, 0, 1)[..., None]; zel = np.clip((a[..., 1] - a[..., 0]) / .03, 0, 1)[..., None] * (1 - more) * np.clip((.5 - l[..., None]) / .2, 0, 1)
    o = r * .82 + a * .18 * .8; o = o * (1 - zel) + a * zel * 1.1; o = o * (1 - more) + (a * np.array([.55, .95, 1.15])) * more; Image.fromarray((np.clip(o, 0, 1) * 255).astype('u1')).save(f'{B}/geo/{n}_c.jpg', quality=93)
[cvet(n) for n in ('tri', 'afr')]
# флаг Хитона: синее поле, корона, звёзды
def zv(d, x, y, r, c): d.polygon([(x + (r if k % 2 == 0 else r * .4) * math.sin(k * math.pi / 5), y - (r if k % 2 == 0 else r * .4) * math.cos(k * math.pi / 5)) for k in range(10)], fill=c)
q = Image.new('RGB', (1200, 800), (16, 46, 128)); d = ImageDraw.Draw(q); z = (240, 190, 60); d.polygon([(430, 520), (390, 310), (500, 400), (600, 260), (700, 400), (810, 310), (770, 520)], fill=z); d.rectangle([430, 535, 770, 575], fill=z); [d.ellipse([x - 20, y - 20, x + 20, y + 20], fill=z) for x, y in ((390, 300), (600, 248), (810, 300))]; [zv(d, x, y, 58, 'white') for x, y in ((150, 140), (1050, 140), (150, 660), (1050, 660))]; q.save(f'{O}/flag.png')
# паспорт: обложка, разворот
Z = (226, 184, 92); W, H = 880, 1250; q = Image.new('RGB', (W, H), (22, 34, 66)); n = np.random.default_rng(1).normal(0, 7, (H, W, 1)); q = Image.fromarray(np.clip(np.asarray(q) + n, 0, 255).astype('u1')); d = ImageDraw.Draw(q); ct = lambda s, y, f, c=Z: d.text((W / 2, y), s, font=f, fill=c, anchor='mm')
ct('СВОЙ ГОРОД', 190, F(96, 900)); cx, cy = W / 2, 590
for k in range(24): a = k * math.pi / 12; d.line([(cx + 215 * math.cos(a), cy + 215 * math.sin(a)), (cx + (270 if k % 2 else 250) * math.cos(a), cy + (270 if k % 2 else 250) * math.sin(a))], fill=Z, width=9)
d.ellipse([cx - 195, cy - 195, cx + 195, cy + 195], outline=Z, width=9); d.rectangle([cx - 75, cy - 120, cx + 75, cy + 130], outline=Z, width=9); d.polygon([(cx - 75, cy - 120), (cx + 22, cy - 82), (cx + 22, cy + 168), (cx - 75, cy + 130)], fill=Z); d.ellipse([cx - 4, cy + 34, cx + 12, cy + 50], fill=(22, 34, 66)); ct('ПАСПОРТ', 1000, F(108, 900)); ct('гражданина', 1095, F(62, 600)); q.save(f'{O}/pas_obl.png')
q = Image.new('RGB', (W, H), (236, 228, 208)); d = ImageDraw.Draw(q)
for i in range(70): d.line([(x, 18 * i + 26 * math.sin(x / 70 + i * .5)) for x in range(0, W + 20, 20)], fill=(214, 204, 176) if i % 2 else (206, 214, 206), width=3)
T = (40, 46, 70); d.rounded_rectangle([60, 130, 400, 570], 18, fill=(190, 198, 208)); d.ellipse([165, 210, 295, 360], fill=(110, 122, 140)); d.pieslice([105, 380, 355, 760], 180, 360, fill=(110, 122, 140)); d.rectangle([60, 570, 400, 780], fill=(236, 228, 208)); ct('ГРАЖДАНИН', 70, F(64, 900), T)
for s, v, y in (('Имя', 'ВЫ', 160), ('Город', 'СВОЙ', 300), ('Номер', '000 001', 440)): d.text((440, y), s, font=F(38, 500), fill=(120, 120, 130)); d.text((440, y + 44), v, font=F(70, 800), fill=T)
d.text((60, 640), 'Двери открыты', font=F(56, 700), fill=T); d.text((60, 1120), 'P<GOROD<<VY<<<<<<<<<<<<<<', font=F(50, 500), fill=T); d.text((60, 1180), '000001<7<BIRTAWIL<<<<<<60', font=F(50, 500), fill=T); q.save(f'{O}/pas_str.png')
s = Image.new('RGBA', (600, 600), (0, 0, 0, 0)); d = ImageDraw.Draw(s); k = (190, 24, 30, 235); d.ellipse([20, 20, 580, 580], outline=k, width=22); d.ellipse([70, 70, 530, 530], outline=k, width=8); d.text((300, 300), 'ПРИНЯТ', font=F(112, 900), fill=k, anchor='mm'); d.text((300, 190), 'БИР-ТАВИЛЬ', font=F(54, 800), fill=k, anchor='mm'); d.text((300, 405), '2027', font=F(64, 800), fill=k, anchor='mm'); s.rotate(14, resample=Image.BICUBIC).save(f'{O}/shtamp.png')
# левая страница паспорта: права гражданина
q = Image.new('RGB', (W, H), (236, 228, 208)); d = ImageDraw.Draw(q)
for i in range(70): d.line([(x, 18 * i + 26 * math.sin(x / 70 + i * .5)) for x in range(0, W + 20, 20)], fill=(214, 204, 176) if i % 2 else (206, 214, 206), width=3)
d.text((W / 2, 150), 'ГРАЖДАНИН', font=F(92, 900), fill=T, anchor='mm'); d.text((W / 2, 245), 'ИМЕЕТ ПРАВО', font=F(92, 900), fill=T, anchor='mm')
for i, s in enumerate(('жить в городе', 'выбирать,', 'что украсть', 'следующим')): d.text((110, 380 + i * 130 - (60 if i == 2 else 120 if i == 3 else 0) + (0 if i < 2 else 20 * i)), ('1. ' if i == 0 else '2. ' if i == 1 else '    ') + s, font=F(84, 700), fill=T)
d.ellipse([W / 2 - 130, 880, W / 2 + 130, 1140], outline=(160, 130, 70), width=10); d.text((W / 2, 1010), 'СГ', font=F(130, 900), fill=(160, 130, 70), anchor='mm'); q.save(f'{O}/pas_lev.png')

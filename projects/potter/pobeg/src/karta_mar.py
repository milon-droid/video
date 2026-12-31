"""Карта беглецов в духе Карты Мародёров: пожелтевший лист, только чернила, стены из слов; весь мир и крупно Ла-Манш.
python3 karta_mar.py <папка с ne_50m_land.json, ne_10m_land.json> → assets/karta/mar_mir.jpg, mar_ang.jpg, mar_*.png, mar.json"""
import json, math, os, sys, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
H = os.path.dirname(os.path.abspath(__file__)); O = H + '/../assets/karta/'; FN = H + '/../../../../fonts/'; NE = sys.argv[1]; INK = (58, 27, 12); R = np.random.default_rng(3)
F = lambda n, s: ImageFont.truetype(FN + n + '.ttf', s); mer = lambda la: math.degrees(math.log(math.tan(math.pi / 4 + math.radians(la) / 2)))
def noise(h, w, s): return np.asarray(Image.fromarray((R.random((h // s + 3, w // s + 3)) * 255).astype('uint8')).resize((w, h), Image.BICUBIC), np.float32) / 255
def pergament(w, h):
    n = .5 * noise(h, w, 420) + .3 * noise(h, w, 130) + .2 * noise(h, w, 34); f = noise(h, w, 5) * .5 + noise(h, w, 2) * .5; y, x = np.mgrid[0:h, 0:w]; e = np.minimum(np.minimum(x, w - x), np.minimum(y, h - y)) / (h * .16); e = np.clip(e + .5 * (n - .5), 0, 1); a = np.array([.90, .79, .58]) * (.80 + .30 * n[..., None]) * (.95 + .08 * f[..., None]); a *= (np.array([.60, .47, .33]) + (1 - np.array([.60, .47, .33])) * e[..., None] ** .7)
    for _ in range(5): cx, cy, r = R.random() * w, R.random() * h, h * (.05 + .10 * R.random()); d = np.hypot(x - cx, y - cy) / r; a *= (1 - .13 * np.exp(-((d - 1) / .035) ** 2) - .05 * (d < 1))[..., None]
    return a
def polys(f, box):
    L = []
    for q in json.load(open(f'{NE}/{f}.json'))['features']:
        g = q['geometry']; C = g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]
        for p in C:
            P = p[0]; xs = [c[0] for c in P]; ys = [c[1] for c in P]
            if max(xs) > box[0] and min(xs) < box[2] and max(ys) > box[1] and min(ys) < box[3]: L.append(P)
    return L
def slova(D, A, B, t, f, fill=INK):                                                # стена из слов: строка вдоль отрезка
    L = math.dist(A, B); im = Image.new('L', (int(L), f.size + 14)); q = ImageDraw.Draw(im); s = ''; 
    while q.textlength(s, font=f) < L: s += t + '  ·  '
    q.text((0, 2), s, font=f, fill=255); ang = -math.degrees(math.atan2(B[1] - A[1], B[0] - A[0])); return im.rotate(ang, expand=True, resample=Image.BICUBIC), ang
class List:
    def __init__(s, w, h, box, f, k=1.): s.w, s.h, s.box, s.k = w, h, box, k; s.y0, s.y1 = mer(box[3]), mer(box[1]); s.ink = Image.new('L', (w, h)); s.D = ImageDraw.Draw(s.ink); s.sea(f)
    def p(s, lo, la): return ((lo - s.box[0]) / (s.box[2] - s.box[0]) * s.w, (s.y0 - mer(max(-84, min(84, la)))) / (s.y0 - s.y1) * s.h)
    def sea(s, f):
        m = Image.new('L', (s.w, s.h)); d = ImageDraw.Draw(m); PL = [[s.p(*c[:2]) for c in P] for P in polys(f, s.box)]; [d.polygon(P, fill=255) for P in PL if len(P) > 3]; s.land = m; k = s.k; a = np.asarray(m, np.float32) / 255
        for n, r, v in ((0, 7, 235), (1, 24, 130), (2, 46, 80), (3, 74, 48)):         # берег: толстая линия и три волны вдоль него
            b = np.asarray(m.filter(ImageFilter.GaussianBlur(max(1, r * k))), np.float32) / 255; g = np.exp(-((b - (.5 if n == 0 else .10)) / (.16 if n == 0 else .028)) ** 2) * (1 if n == 0 else a < .5); s.add(g * v)
        t = (np.sin(np.add.outer(np.arange(s.h), np.arange(s.w)) / (4.2 * k)) > .55); b = np.asarray(m.filter(ImageFilter.GaussianBlur(26 * k)), np.float32) / 255; s.add(t * (a > .5) * np.clip(1 - (b - .5) * 2.6, 0, 1) * 120); s.D = ImageDraw.Draw(s.ink)
        for _ in range(int(s.w * s.h / (15000 * k * k))):                             # волны в море, холмы и ёлки на суше
            x, y = R.random() * s.w, R.random() * s.h; L = a[int(y) % s.h, int(x) % s.w] > .5; q = k * (5 + 6 * R.random())
            if not L and R.random() < .30: [s.D.arc((x + i * q * 2, y, x + i * q * 2 + q * 2, y + q * 1.4), 190, 350, fill=120, width=max(1, int(2 * k))) for i in range(3)]
            elif L and R.random() < .34: s.D.line([(x - q, y + q), (x, y - q), (x + q, y + q)], fill=150, width=max(1, int(2 * k))); s.D.line([(x, y - q), (x + q * .3, y + q)], fill=110, width=max(1, int(2 * k)))
            elif L and R.random() < .25: s.D.line([(x, y + q), (x, y - q)], fill=140, width=max(1, int(2 * k))); [s.D.line([(x - q * e, y - q + 1.7 * q * e), (x, y - q + .9 * q * e), (x + q * e, y - q + 1.7 * q * e)], fill=140, width=max(1, int(2 * k))) for e in (.4, .7, 1)]
    def add(s, g): s.ink = Image.fromarray(np.maximum(np.asarray(s.ink), np.clip(g, 0, 255).astype('uint8'))); s.D = ImageDraw.Draw(s.ink)
    def chist(s, x0, y0, x1, y1, b=10): m = Image.new('L', (s.w, s.h), 255); ImageDraw.Draw(m).rounded_rectangle((x0, y0, x1, y1), 14, fill=0); s.ink = Image.fromarray((np.asarray(s.ink, np.float32) * np.asarray(m.filter(ImageFilter.GaussianBlur(b)), np.float32) / 255).astype('uint8')); s.D = ImageDraw.Draw(s.ink)
    def txt(s, xy, t, f, anc='mm', v=245, clean=True): b = s.D.textbbox(xy, t, font=f, anchor=anc); clean and s.chist(b[0] - 14, b[1] - 8, b[2] + 14, b[3] + 8); s.D.text(xy, t, font=f, fill=v, anchor=anc)
    def lenta(s, x, y, t, f):                                                       # свиток-лента с именем
        w = s.D.textlength(t, font=f) / 2 + f.size * .5; h = f.size * .74; s.chist(x - w - h * 1.3, y - h, x + w + h * 1.3, y + h * 1.25, 6); W = max(2, f.size // 18)
        for e in (-1, 1): P = [(x + e * (w - h * .4), y + h * .35), (x + e * (w + h * 1.2), y + h * .35), (x + e * (w + h * .7), y + h * .78), (x + e * (w + h * 1.2), y + h * 1.2), (x + e * (w - h * .4), y + h * 1.2)]; s.D.line(P + [P[0]], fill=230, width=W, joint='curve'); s.D.polygon([(x + e * (w - h * .4), y + h * .72), (x + e * w, y + h * .72), (x + e * (w - h * .4), y + h * 1.2)], fill=170)
        q = Image.new('L', (s.w, s.h), 0); s.D.rectangle((x - w, y - h, x + w, y + h * .72), fill=0, outline=245, width=W); s.D.rectangle((x - w + W * 2, y - h + W * 2, x + w - W * 2, y + h * .72 - W * 2), outline=110, width=1); s.D.text((x, y - h * .14), t, font=f, fill=250, anchor='mm')
    def ramka(s, t, f, m):                                                          # рамка: две линии, между ними слова
        for q in (m, m + f.size * 1.5): s.D.rectangle((q, q, s.w - q, s.h - q), outline=225, width=max(2, int(4 * s.k)))
        c = m + f.size * .75
        for A, B in (((c, c), (s.w - c, c)), ((c, s.h - c), (s.w - c, s.h - c)), ((c, c), (c, s.h - c)), ((s.w - c, c), (s.w - c, s.h - c))): im, _ = slova(s.D, A, B, t, f); x, y = (A[0] + B[0]) / 2 - im.width / 2, (A[1] + B[1]) / 2 - im.height / 2; s.ink.paste(255, (int(x), int(y)), im.point(lambda v: int(v * .85)))
        s.D = ImageDraw.Draw(s.ink)
    def out(s, f, folds):
        a = pergament(s.w, s.h); g = np.asarray(s.ink.filter(ImageFilter.GaussianBlur(.8)), np.float32) / 255; g *= .72 + .28 * noise(s.h, s.w, 40); ha = np.asarray(s.ink.filter(ImageFilter.GaussianBlur(5 * s.k)), np.float32) / 255 * .16; a = a * (1 - ha[..., None]); a = a * (1 - g[..., None]) + np.array(INK) / 255 * g[..., None]; y, x = np.mgrid[0:s.h, 0:s.w]
        for i in range(1, folds[0]): d = (x - s.w * i / folds[0]) / (7 * s.k); a *= (1 - .20 * np.exp(-d * d) + .08 * np.exp(-(d - 1.6) ** 2))[..., None]
        for i in range(1, folds[1]): d = (y - s.h * i / folds[1]) / (7 * s.k); a *= (1 - .20 * np.exp(-d * d) + .08 * np.exp(-(d - 1.6) ** 2))[..., None]
        Image.fromarray((np.clip(a, 0, 1) * 255).astype('uint8')).save(f, quality=93)
def dom(D, x, y, s, k, v=245):                                                     # рисунки укрытий пером
    W = max(3, int(s * .035)); l = lambda *P: D.line([(x + a * s, y + b * s) for a, b in P], fill=v, width=W, joint='curve')
    if k == 'otel': l((-1, 0), (-1, -.55), (-.8, -1.0), (.8, -1.0), (1, -.55), (1, 0), (-1, 0)); l((-1, -.55), (1, -.55)); [l((a, -.12), (a, -.40), (a + .22, -.40), (a + .22, -.12), (a, -.12)) for a in (-.78, -.38, .18, .56)]; l((-.06, 0), (-.06, -.34), (.10, -.34), (.10, 0)); [l((a, -1), (a, -1.28), (a + .16, -1.28), (a + .16, -1)) for a in (-.7, .5)]
    if k == 'izba': l((-.8, 0), (-.8, -.5), (.8, -.5), (.8, 0), (-.8, 0)); l((-1, -.42), (-.72, -1.05), (.72, -1.05), (1, -.42)); [l((-.72 + .13 * i, -1.02), (-.90 + .16 * i, -.52)) for i in range(12)]; l((-.1, 0), (-.1, -.34), (.12, -.34), (.12, 0)); l((-.55, -.14), (-.55, -.36), (-.33, -.36), (-.33, -.14), (-.55, -.14)); l((-1.05, .04), (-.5, -1.1)); l((1.05, .04), (.5, -1.1))
    if k == 'mayak': l((-1.2, .10), (-.9, -.18), (-.3, -.10), (.4, -.24), (1.1, .10)); l((-.9, -.18), (-.9, -.62), (-.5, -.86), (-.1, -.62), (-.1, -.12)); l((.05, -.18), (.12, -1.25), (.48, -1.25), (.56, -.2)); l((.10, -1.25), (.10, -1.5), (.30, -1.68), (.50, -1.5), (.50, -1.25)); [l((.30 + e * .34, -1.42), (.30 + e * 1.2, -1.42 + q)) for e in (-1, 1) for q in (-.28, 0, .28)]
    if k == 'dom4': l((-.7, 0), (-.7, -.6), (0, -1.1), (.7, -.6), (.7, 0), (-.7, 0)); l((-.12, 0), (-.12, -.4), (.14, -.4), (.14, 0)); l((-.5, -.2), (-.5, -.45), (-.26, -.45), (-.26, -.2), (-.5, -.2)); l((.28, -.2), (.28, -.45), (.52, -.45), (.52, -.2), (.28, -.2)); l((-.6, -.6), (.6, -.6))
T = dict(tis=(-.75, 51.36), dar=(-3.87, 50.61), kad=(-5.18, 49.985), tev=(-4.795, 48.07)); J = {}
M = List(5200, 3200, (-128, -46, 152, 76), 'ne_50m_land', .8); M.ramka('они бегут от письма', F('mark', 44), 40)
M.chist(1900, 2560, 3300, 2960, 20); M.lenta(2600, 2700, 'Карта беглецов', F('corm', 210)); M.txt((2600, 2920), 'торжественно клянёмся не открывать ни одного письма', F('mark', 74))
for lo, la, t, z in ((-100, 45, 'Северная Америка', 86), (-58, -12, 'Южная Америка', 86), (20, 8, 'Африка', 96), (92, 56, 'Азия', 110), (134, -25, 'Австралия', 80), (-38, 28, 'Атлантический океан', 76), (76, -22, 'Индийский океан', 76)): M.txt(M.p(lo, la), t, F('mark', z))
x, y = M.p(-2.5, 52); M.D.ellipse((x - 120, y - 120, x + 120, y + 120), outline=250, width=9); M.D.ellipse((x - 140, y - 140, x + 140, y + 140), outline=150, width=3); M.txt((x - 520, y - 90), 'Дурсли тут', F('mark', 90)); M.D.line([(x - 330, y - 70), (x - 148, y - 24)], fill=240, width=7); J['mir'] = dict(w=M.w, h=M.h, brit=[x / M.w, y / M.h]); M.out(O + 'mar_mir.jpg', (8, 2))
A = List(4600, 4400, (-8.2, 47.25, .9, 52.55), 'ne_10m_land', 1.5); A.ramka('письмо · письмо · письмо', F('mark', 66), 50)
for k, t, s, dx, dy, i in (('tis', 'Тисовая улица, 4', 105, 0, -40, 'dom4'), ('dar', 'Отель «Рейлвью»', 150, 0, -50, 'otel'), ('kad', 'Кэджвит', 120, -40, -70, 'izba'), ('tev', 'Маяк Тевеннек', 150, 0, -30, 'mayak')):
    x, y = A.p(*T[k]); A.chist(x - s * 1.25 + dx, y - s * 1.8 + dy, x + s * 1.25 + dx, y + 24 + dy, 14); dom(A.D, x + dx, y + dy, s, i); A.lenta(x + dx + (520 if k == 'kad' else 0) * 0, y + dy - s * (2.55 if i == 'mayak' else 1.85), t, F('corm', 92)); J[k] = [x / A.w, y / A.h]
for lo, la, t, z in ((-2.0, 51.95, 'Англия', 150), (-1.6, 48.0, 'Франция', 150), (-2.6, 49.75, 'Ла-Манш', 130), (-7.0, 48.95, 'Атлантика', 110)): A.txt(A.p(lo, la), t, F('mark', z))
J['ang'] = [A.w, A.h]; A.out(O + 'mar_ang.jpg', (6, 4))
def spr(f, w, h, fn): im = Image.new('L', (w, h)); fn(ImageDraw.Draw(im)); g = im.filter(ImageFilter.GaussianBlur(1)); q = Image.new('RGBA', (w, h), INK + (0,)); q.putalpha(g); q.save(O + f)
def mashina(D):                                                                    # машина сверху, носом вверх
    D.rounded_rectangle((60, 30, 240, 470), 62, outline=255, width=13); D.rounded_rectangle((82, 170, 218, 385), 26, outline=255, width=9); D.polygon([(92, 170), (208, 170), (192, 220), (108, 220)], outline=255, width=8); D.polygon([(98, 385), (202, 385), (188, 345), (112, 345)], outline=255, width=8); D.line([(150, 48), (150, 160)], fill=200, width=6); [D.rounded_rectangle(b, 8, fill=255) for b in ((36, 95, 62, 175), (238, 95, 264, 175), (36, 330, 62, 410), (238, 330, 264, 410))]; [D.ellipse(b, outline=255, width=8) for b in ((74, 34, 112, 72), (188, 34, 226, 72))]; [D.line([(110 + 12 * i, 235), (100 + 12 * i, 330)], fill=110, width=3) for i in range(8)]
def lodka(D): D.line([(150, 20), (225, 150), (232, 330), (200, 450), (100, 450), (68, 330), (75, 150), (150, 20)], fill=255, width=13, joint='curve'); D.line([(150, 70), (200, 170), (204, 325), (180, 420), (120, 420), (96, 325), (100, 170), (150, 70)], fill=170, width=6, joint='curve'); [D.line([(92, y), (208, y)], fill=255, width=10) for y in (190, 280, 370)]; [D.line([(150 + e * 60, 250), (150 + e * 145, 330)], fill=255, width=10) for e in (-1, 1)]
def imya(D): f = F('corm', 118); D.text((330, 72), 'Дурсли', font=f, fill=255, anchor='mm'); [D.line([(60, y), (600, y)], fill=255, width=7) for y in (12, 138)]; [D.line([(330 + e * 270, 12), (330 + e * 318, 40), (330 + e * 285, 75), (330 + e * 318, 110), (330 + e * 270, 138)], fill=255, width=7, joint='curve') for e in (-1, 1)]
spr('mar_mash.png', 300, 500, mashina); spr('mar_lodka.png', 300, 500, lodka); spr('mar_imya.png', 660, 150, imya); json.dump(J, open(O + 'mar.json', 'w'))

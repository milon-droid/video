#!/usr/bin/env python3
"""Сравнение наших кадров с эталонными (2026-12-12, просьба пользователя: «эталонные кадры — сравнивать перед сдачей»).
Эталоны — кадры, которые пользователь выбрал как «вот так хорошо»: knowledge/etalon/<сериал>/<тип>-<кратко>.jpg
(тип — класс, улица, крупный, двое, комната, …; описание — knowledge/etalon/<сериал>/README.md).
Наш кадр сам подбирается к самому похожему эталону (цвет + расположение), можно задать вручную.

  python3 tools/refcompare.py knowledge/etalon/blackout ролик.mp4 [--every 3] [--at 12.5:klass,30:ulica] [-o лист.jpg]
  python3 tools/refcompare.py knowledge/etalon/blackout кадр1.jpg кадр2.jpg …

Числа (у нас против эталона): яркость, контраст, насыщенность, тёплый/холодный свет, фактура (мелкие детали), глубина
(разница резкости/контраста верха и низа, переднего и дальнего плана), свет за героем (центр против краёв). Отклонение
сверх допуска — строка «что не так и куда двигать». Позы, жесты, эмоции — глазами по листу (пункты в конце листа).
Код 1 — хоть один кадр сильно ушёл от эталона."""
import sys, os, glob, argparse, subprocess, tempfile, textwrap
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ap = argparse.ArgumentParser(); ap.add_argument('ref'); ap.add_argument('ours', nargs='+'); ap.add_argument('--every', type=float, default=3)
ap.add_argument('--at', default=''); ap.add_argument('-o', default=None); a = ap.parse_args()
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fonts', 'Inter-Regular.otf'); FONT = FONT if os.path.exists(FONT) else None
font = lambda s: ImageFont.truetype(FONT, s) if FONT else ImageFont.load_default()

def load(p, w=360): im = Image.open(p).convert('RGB'); return im.resize((w, int(im.height * w / im.width)))
def frames_of(mp4):
    out = tempfile.mkdtemp(); at = {}
    if a.at:
        for x in a.at.split(','): t, k = x.split(':'); at[float(t)] = k
    else:
        dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4], capture_output=True, text=True).stdout)
        at = {round(t, 1): None for t in np.arange(1, dur - .5, a.every)}
    res = []
    for t, k in at.items():
        p = os.path.join(out, f'{t:.1f}.jpg'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', mp4, '-frames:v', '1', p])
        if os.path.exists(p): res.append((f'{t:.1f} с', p, k))
    return res

def metrics(im):
    A = np.asarray(im).astype(float) / 255; L = A @ [.2126, .7152, .0722]
    mx, mn = A.max(2), A.min(2); S = np.where(mx > 0, (mx - mn) / (mx + 1e-6), 0)
    g = np.asarray(im.convert('L').filter(ImageFilter.FIND_EDGES)).astype(float) / 255
    h, w = L.shape; c = L[h // 4:3 * h // 4, w // 4:3 * w // 4]; edge = np.concatenate([L[:h // 6].ravel(), L[-h // 6:].ravel(), L[:, :w // 8].ravel(), L[:, -w // 8:].ravel()])
    top, bot = g[:h // 3].mean(), g[2 * h // 3:].mean()
    return dict(яркость=L.mean(), контраст=L.std(), насыщенность=S.mean(), тепло=(A[..., 0] - A[..., 2]).mean(), фактура=(g > .12).mean(),
                глубина=abs(top - bot) + abs(L[:h // 3].std() - L[2 * h // 3:].std()), свет_в_центре=c.mean() - edge.mean())
def sig(im):  # для подбора эталона: уменьшенная картинка + гистограмма
    s = np.asarray(im.resize((12, 21))).astype(float).ravel() / 255; hst = np.histogram(np.asarray(im.convert('L')), 16, (0, 255))[0]; return np.concatenate([s, hst / hst.sum() * 6])

# допуски: (насколько можно отличаться, что сказать если меньше, если больше)
TOL = {'яркость': (.10, 'темнее эталона — свет на герое, светлее фон за ним', 'светлее эталона — пересвет, мало теней'),
       'контраст': (.05, 'плоско, мало контраста — тени гуще, свет пятнами', 'контраст жёстче эталона'),
       'насыщенность': (.10, 'бледнее эталона — цвета насыщеннее', 'кислотнее эталона — приглушить'),
       'тепло': (.06, 'холоднее эталона', 'теплее эталона'),
       'фактура': (.45, 'меньше деталей и фактуры (пол, стены, предметы, жизнь на фоне)', 'шумнее эталона — убрать лишнее'),
       'глубина': (.5, 'плоский кадр — нет переднего/дальнего плана', None),
       'свет_в_центре': (.06, 'герой не выделен светом (свет за героем / пятно на нём)', None)}
def verdict(m, r):
    out = []
    for k, (tol, lo, hi) in TOL.items():
        d = m[k] - r[k]; rel = k in ('фактура', 'глубина')
        if rel: d = (m[k] - r[k]) / (abs(r[k]) + 1e-6)
        if d < -tol and lo: out.append(lo)
        elif d > tol and hi: out.append(hi)
    return out

refs = sorted(p for p in glob.glob(os.path.join(a.ref, '*')) if p.lower().endswith(('.jpg', '.jpeg', '.png', '.webp')))
if not refs: print(f'нет эталонов в {a.ref} — попросить у пользователя 5–10 кадров (класс, улица, крупный план, двое в кадре…)'); sys.exit(2)
R = [(os.path.basename(p), load(p)) for p in refs]; RS = [sig(im) for _, im in R]; RM = [metrics(im) for _, im in R]
ours = []
for p in a.ours:
    if p.lower().endswith(('.mp4', '.mov', '.webm')): ours += frames_of(p)
    else: ours.append((os.path.basename(p), p, None))
rows, bad = [], 0
for name, p, want in ours:
    im = load(p); s = sig(im)
    j = next((i for i, (n, _) in enumerate(R) if want and n.startswith(want)), None)
    if j is None: j = int(np.argmin([np.abs(s - r).mean() for r in RS]))
    m = metrics(im); v = verdict(m, RM[j]); bad += len(v) >= 3
    rows.append((name, im, j, m, v))
    print(f'{name}: эталон {R[j][0]} — ' + ('похоже' if not v else '; '.join(v)))
# лист: наш | эталон | замечания
CW, TH = 360, 640; out = Image.new('RGB', (CW * 2 + 520, len(rows) * (TH + 20)), '#f4efe8'); dr = ImageDraw.Draw(out)
for i, (name, im, j, m, v) in enumerate(rows):
    y = i * (TH + 20); out.paste(im.crop((0, 0, CW, TH)), (0, y)); out.paste(R[j][1].crop((0, 0, CW, TH)), (CW, y))
    dr.text((8, y + 6), f'наш {name}', fill='#fff', font=font(22), stroke_width=2, stroke_fill='#000')
    dr.text((CW + 8, y + 6), f'эталон {R[j][0]}', fill='#fff', font=font(22), stroke_width=2, stroke_fill='#000')
    tx = CW * 2 + 16; dr.text((tx, y + 10), 'похоже' if not v else 'не так:', fill='#2a6a2a' if not v else '#9a2a1a', font=font(26))
    yy = y + 50
    for s in v:
        for k, line in enumerate(textwrap.wrap(s, 40)): dr.text((tx + (0 if k == 0 else 18), yy), ('• ' if k == 0 else '') + line, fill='#3a2a22', font=font(20)); yy += 27
        yy += 6
    for k, key in enumerate(TOL): dr.text((tx, y + 330 + k * 28), f'{key}: {m[key]:.2f} / {RM[j][key]:.2f}', fill='#6a5a50', font=font(18))
    dr.text((tx, y + TH - 60), 'глазами: позы разные, свет за героем,\nфактура пола/стен, 3 плана глубины', fill='#6a5a50', font=font(18))
o = a.o or os.path.join(tempfile.gettempdir(), 'refcompare.jpg'); out.save(o, quality=85); print('лист →', o)
sys.exit(1 if bad else 0)

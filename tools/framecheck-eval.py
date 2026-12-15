#!/usr/bin/env python3
"""Разбор логов framecheck (projects/*/remotion/scripts/framecheck.mjs): одинаковые позы, люди без тени, предмет за середину,
бледные титры. Вход — папка с log.json и кадрами f<номер>.jpg. Код 1 — есть ОШИБКИ.
  python3 tools/framecheck-eval.py <папка>"""
import sys, os, json, re
from collections import defaultdict, Counter
import numpy as np
from PIL import Image

D = sys.argv[1]; L = json.load(open(os.path.join(D, 'log.json'))); W, H, FPS = L['w'], L['h'], L['fps']
by = defaultdict(lambda: defaultdict(list))
for e in L['logs']: by[e['frame']][e['k']].append(e)
err, warn = [], []
tc = lambda f: f'{f / FPS:.1f} с'

def lum(c):
    c = np.asarray(c, float) / 255; c = np.where(c <= .03928, c / 12.92, ((c + .055) / 1.055) ** 2.4); return .2126 * c[..., 0] + .7152 * c[..., 1] + .0722 * c[..., 2]
def contrast(a, b): la, lb = lum(a), lum(b); return (max(la, lb) + .05) / (min(la, lb) + .05)
def rgb(s):
    m = re.match(r'rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)', s or ''); return [float(m[1]), float(m[2]), float(m[3])] if m else None

text_best = {}  # текст → (лучший контраст, кадр, размер)
op_max = {}
for f in sorted(by):
    P = [p for p in by[f]['person'] if p['op'] > .5 and p['r'][2] * p['r'][3] > W * H * .004 and p['r'][0] < W and p['r'][0] + p['r'][2] > 0]
    # 1) одинаковые позы
    sigs = Counter('|'.join(p['sig']) for p in P if p['body'] != 'rig' and p['shadow'] is not None)  # без тела (лица-эхо) — рук не видно
    for s, n in sigs.items():
        if n >= 3: err.append(f'{tc(f)}: {n} человека в одной позе рук ({s.replace("|", " / ")}) — у каждого своя поза по действию (char/motion.ts)')
    hips = [p['who'] for p in P if all(x.startswith('hip_rest') for x in p['sig'])]
    if len(hips) >= 2: err.append(f'{tc(f)}: «руки в боки» у {len(hips)} ({", ".join(hips)})')
    # пустые кисти у пояса возле середины тела — локти торчат, читается как «руки в боки» (разбор Диас v2 №9)
    waist = [p['who'] for p in P if not p.get('sit') and all(':waist' in x for x in p['sig'])]
    if waist: err.append(f'{tc(f)}: руки у пояса — выглядит как «руки в боки» ({", ".join(waist)}); опустить кисти (y≈560) или дать дело')
    # 1б) ПОРЯДОК СЛОЁВ (2026-12-15: «постоянно на слоях ошибки… на улице, где много слоёв»): дальний (заметно ниже ростом)
    #     нарисован ПОВЕРХ ближнего, и они перекрываются → дальний «вылез» вперёд. Рост сидящего ≈ 0,8 стоящего.
    L_ = [p for p in P if p.get('ord', -1) >= 0 and not p.get('bg') and p['shadow'] is not None]
    for a_ in L_:
        for b_ in L_:
            if b_['ord'] <= a_['ord'] or a_['who'] == b_['who']: continue
            ax, ay, aw, ah = a_['r']; bx, by_, bw, bh = b_['r']
            ox = max(0, min(ax + aw, bx + bw) - max(ax, bx)); oy = max(0, min(ay + ah, by_ + bh) - max(ay, by_))
            if ox * oy < .12 * min(aw * ah, bw * bh): continue
            ha = ah / (.8 if a_.get('sit') else 1); hb = bh / (.8 if b_.get('sit') else 1)
            if hb < ha * .72: err.append(f'{tc(f)}: СЛОЙ — дальний {b_["who"]} (рост {bh}px) нарисован поверх ближнего {a_["who"]} ({ah}px): поменять порядок отрисовки / слой')
    # 1в) СЛОИ ПРЕДМЕТОВ (2026-12-15, «на улице много слоёв — очень много где»): у предмета/человека точка на земле fy (метка Foot / низ ног).
    #     Кто стоит заметно ДАЛЬШЕ (fy выше на экране), но нарисован ПОЗЖЕ и перекрывает ближнего — вылез вперёд.
    for dp in by[f].get('depth', []):
        Ls = [q for q in dp['list'] if 0 < q['fy'] < H * 1.02]
        for a_ in Ls:
            for b_ in Ls:
                if b_['ord'] <= a_['ord'] or (a_['person'] and b_['person']): continue  # люди между собой — правило 1б
                ax, ay, aw, ah = a_['r']; bx, by_, bw, bh = b_['r']
                ox = max(0, min(ax + aw, bx + bw) - max(ax, bx)); oy = max(0, min(ay + ah, by_ + bh) - max(ay, by_))
                if ox * oy < .12 * min(aw * ah, bw * bh): continue
                if b_['fy'] < a_['fy'] - H * .025:
                    err.append(f'{tc(f)}: СЛОЙ — {b_["n"]} стоит дальше (земля y={b_["fy"]}), но нарисован поверх {a_["n"]} (земля y={a_["fy"]}): поменять порядок / слой')
    # 2) без тени: ноги в кадре, тени нет
    for p in P:
        x, y, w, h = p['r']
        if p['shadow'] is False and y + h < H - 4 and y + h > H * .15: err.append(f'{tc(f)}: {p["who"]} без тени у ног — «висит над полом» (rig.shadow / тень сцены)')
    # 3) предмет за середину
    for it in by[f]['item']:
        w, h = it['w'], it['h']; cx, cy = it['x'] + w / 2, it['y'] + h / 2
        if not it.get('vis', True): continue
        if max(w, h) > 30 and min(w, h) > 25 and abs(cx) < .3 * w and abs(cy) < .3 * h:  # плоский предмет (записка, лист, тарелка); ручку и мел держат за середину
            err.append(f'{tc(f)}: предмет в руке ({it["seed"]}) держат за середину — кисть «проваливается» в него; рисовать предмет от точки хвата (0,0 у края)')
    # 4) титры: контраст текста с фоном вокруг
    img = os.path.join(D, f'f{f}.jpg')
    if by[f]['text'] and os.path.exists(img):
        im = np.asarray(Image.open(img).convert('RGB')).astype(float); k = im.shape[1] / W
        for t in by[f]['text']:
            x, y, w, h = [v * k for v in t['r']]
            if t['op'] < .05 or t['r'][3] < H * .02 or w < 4 or h < 4 or x > im.shape[1] or y > im.shape[0] or x + w < 0 or y + h < 0: continue
            x0, y0, x1, y1 = [int(max(0, v)) for v in (x - 6, y - 6, min(im.shape[1], x + w + 6), min(im.shape[0], y + h + 6))]
            ring = np.concatenate([im[y0:y0 + 4, x0:x1].reshape(-1, 3), im[y1 - 4:y1, x0:x1].reshape(-1, 3), im[y0:y1, x0:x0 + 4].reshape(-1, 3), im[y0:y1, x1 - 4:x1].reshape(-1, 3)])
            if not len(ring): continue
            bg = np.median(ring, 0); fill = rgb(t['fill'])
            m = re.match(r'rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?', t.get('bgc') or '')
            if m and float(m[4] or 1) > .3: ba = float(m[4] or 1); bg = ba * np.array([float(m[1]), float(m[2]), float(m[3])]) + (1 - ba) * bg  # своя плашка у текста
            if not t.get('vis', True) and fill is not None:  # сверху другой слой: виден ли текст по пикселям (его цвет есть в рамке) или сливается с фоном
                inner = im[int(max(0, y)):int(y + h), int(max(0, x)):int(x + w)].reshape(-1, 3)
                near = (np.abs(inner - fill).max(1) < 28).mean() if len(inner) else 0
                if near < .02 and np.abs(np.array(fill) - bg).max() >= 30: continue  # закрыт предметом — не титр
            a = 1.0  # замысел цвета; прозрачность на появлении не в счёт (см. op ниже)
            if fill is None:  # градиент — по самому кадру: светлые/тёмные пиксели внутри рамки
                inner = im[int(max(0, y)):int(y + h), int(max(0, x)):int(x + w)].reshape(-1, 3)
                if not len(inner): continue
                L_ = lum(inner); c = contrast(inner[L_.argmax()], bg) if lum(bg) < .5 else contrast(inner[L_.argmin()], bg)
            else:
                shown = a * np.array(fill) + (1 - a) * bg; c = contrast(shown, bg)
                st = rgb(t['stroke'])
                if st is not None and t['sw'] >= 2: c = max(c, min(contrast(a * np.array(st) + (1 - a) * bg, bg), contrast(shown, a * np.array(st) + (1 - a) * bg) * 1.5))
            key = t['s']; fs = t['fs'] * k
            op_max[key] = max(op_max.get(key, 0), t['op'])
            if key not in text_best or c > text_best[key][0]: text_best[key] = (c, f, t['fs'])
for s, (c, f, fs) in text_best.items():
    lim = 3.0 if fs >= 40 else 4.5
    if c < lim and op_max.get(s, 1) < .9: warn.append(f'{tc(f)}: текст «{s[:40]}» попал в проверку только при появлении/исчезании (≤ {op_max[s]:.0%}), контраст {c:.1f}:1 — проверить шагом мельче')
    elif c < lim: (err if c < 2 else warn).append(f'{tc(f)}: бледный текст «{s[:40]}» — контраст {c:.1f}:1 (нужно ≥ {lim:g}:1): плашка, обводка или ярче цвет')
    elif op_max.get(s, 1) < .6: warn.append(f'{tc(f)}: текст «{s[:40]}» во всех проверенных кадрах полупрозрачный (≤ {op_max[s]:.0%}) — точно ли так задумано?')

frames = len(by); np_ = sum(len(v['person']) for v in by.values())
print(f'framecheck {L["id"]}: кадров {frames}, людей {np_}, текстов {len(text_best)}')
for m in dict.fromkeys(err): print('ОШИБКА', m)
for m in dict.fromkeys(warn): print('внимание', m)
sys.exit(1 if err else 0)

# Нарезка рисованных кистей пользователя (assets/hands/sheet1/2.webp) в спрайты для hand4.tsx.
# Рукав вырезается (его рисует риг цветом героя), остаются кожа, контур и предмет (телефон).
# Для каждой кисти: запястье (граница кожа/рукав), направление предплечья (рукав → запястье), ширина кисти.
# Запуск: python3 scripts/cut-hands.py  (из projects/blackout/remotion)
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = '../assets/hands/sheet%d.webp'
OUT = 'public/hands/'
# имя → (лист, ряд, номер в ряду) по разметке; без плед-рукава (его цвет похож на кожу)
PICK = {
  'relaxed': (2, 0, 1), 'relaxed_side': (2, 0, 11), 'hang_palm': (2, 0, 8),
  'presenting': (2, 1, 0), 'offer': (2, 1, 4), 'reach': (2, 1, 8),
  'c_wide': (2, 2, 0), 'c_mid': (2, 2, 2), 'c_close': (2, 2, 3), 'pinch': (2, 2, 7),
  'point_a': (2, 3, 0), 'point_b': (2, 3, 2), 'point_up': (2, 3, 3), 'point_flat': (1, 3, 6), 'point_maroon': (1, 0, 5),
  'peace': (2, 3, 4), 'stop': (2, 3, 6), 'open5': (2, 3, 7), 'ok': (2, 3, 8), 'thumbs_up': (2, 3, 9),
  'fist_front': (2, 4, 0), 'fist': (2, 4, 1), 'fist_side': (2, 4, 4), 'fist_side2': (2, 4, 6), 'fist_flat': (2, 4, 8),
  'phone_back': (1, 4, 0), 'phone_two': (1, 4, 1), 'phone_tap': (1, 4, 2), 'phone_cam': (1, 4, 3), 'phone_land': (1, 4, 4),
  'phone_tap2': (1, 4, 5), 'phone_ear': (1, 4, 6),
  'smooth': (1, 5, 3), 'flat': (1, 5, 4), 'cup_open': (1, 5, 5), 'fist_n': (1, 5, 6),
  'watch_fist': (1, 1, 0), 'watch_fist2': (1, 1, 2), 'watch_tap': (1, 1, 3), 'watch_reach': (1, 1, 8), 'watch_rest': (1, 1, 7),
  'wave': (2, 5, 10), 'wave2': (2, 5, 8), 'palm_up2': (2, 6, 7),
}
def boxes(a):
  fg = a[..., 3] > 20; lab, n = nd.label(nd.binary_dilation(fg, iterations=2)); sl = nd.find_objects(lab)
  big = [(k + 1, s) for k, s in enumerate(sl) if (lab[s] == k + 1).sum() > 1500]
  rows = []
  for k, s in sorted(big, key=lambda b: (b[1][0].start + b[1][0].stop) / 2):
    cy = (s[0].start + s[0].stop) / 2
    if rows and abs(rows[-1][0] - cy) < 70: rows[-1][1].append((k, s))
    else: rows.append([cy, [(k, s)]])
  return lab, [sorted(r, key=lambda b: b[1][1].start) for _, r in rows]
meta = {}
for sheet in (1, 2):
  a = np.array(Image.open(SRC % sheet).convert('RGBA')).astype(int); lab, rows = boxes(a)
  for name, (sh, r, c) in PICK.items():
    if sh != sheet: continue
    k, s = rows[r][c]; s = (slice(max(0, s[0].start - 4), s[0].stop + 4), slice(max(0, s[1].start - 4), s[1].stop + 4))
    im = a[s].copy(); im[lab[s] != k, 3] = 0
    R, G, B, A = [im[..., i] for i in range(4)]; V = im[..., :3].max(-1); op = A > 40
    ink = op & (V < 60)
    sleeve_px = op & ~ink & (((B - R > 9) & (V < 150)) | ((R - B > 25) & (R - G > 25) & (V < 160)))
    # области между линиями — голосование
    rl, n = nd.label(op & ~ink); kind = np.zeros(n + 1, int)  # 0 кожа/предмет, 1 рукав
    for i in range(1, n + 1):
      m = rl == i
      if sleeve_px[m].mean() > .5: kind[i] = 1
    sleeve = op & ~ink & (kind[rl] == 1)
    # контур отдаём ближайшей области
    _, (iy, ix) = nd.distance_transform_edt(~(op & ~ink), return_indices=True)
    near = kind[rl[iy, ix]]; sleeve_all = sleeve | (ink & (near == 1))
    skin = op & ~ink & (kind[rl] == 0) & (R > 180) & (R - B > 40)
    # запястье: кожа, касающаяся рукава
    sy, sx = np.argwhere(sleeve).mean(0); hy, hx = np.argwhere(skin).mean(0)
    ang = np.degrees(np.arctan2(hy - sy, hx - sx)); u = np.radians(ang)
    # запястье — край кожи со стороны рукава (по оси рукав → кисть)
    pts = np.argwhere(skin); al = (pts[:, 1] - sx) * np.cos(u) + (pts[:, 0] - sy) * np.sin(u)
    a0 = np.percentile(al, 1); band = pts[al < a0 + 14]; wy, wx = band.mean(0)
    # ширина кисти поперёк предплечья
    pts = np.argwhere(skin); u = np.radians(ang); perp = -(pts[:, 1] - wx) * np.sin(u) + (pts[:, 0] - wy) * np.cos(u)
    along = (pts[:, 1] - wx) * np.cos(u) + (pts[:, 0] - wy) * np.sin(u); keep = (along > 5) & (along < 60)
    width = np.percentile(perp[keep], 97) - np.percentile(perp[keep], 3) if keep.sum() > 50 else 60
    out = im.copy(); cut = nd.binary_dilation(sleeve_all, iterations=2) & ~skin & ~nd.binary_dilation(skin, iterations=1) | sleeve_all
    out[cut, 3] = 0
    # срез у запястья: контур манжеты убираем, кожу растворяем на 8 px — стык с предплечьем рига без шва
    dist = nd.distance_transform_edt(~sleeve_all); edge = dist < 5
    out[edge & ink, 3] = 0; out[edge & (V < 110), 3] = 0
    fa = np.clip((dist - 1) / 4, 0, 1); out[..., 3] = np.where(edge, out[..., 3] * fa, out[..., 3]).astype(int)
    # предмет (телефон, часы) — отдельный слой без перекраски; в слое кисти на его месте дырка
    obj = (out[..., 3] > 0) & ~ink & (kind[rl] == 0) & ~((R > 150) & (R - B > 30)) & ~nd.binary_dilation(skin, iterations=2)
    obj = nd.binary_opening(obj, iterations=2); has_obj = obj.sum() > 400
    # обрывки линий рукава: оставляем только куски, где есть кожа или предмет
    keepm = out[..., 3] > 0; cl, cn = nd.label(keepm, structure=np.ones((3, 3)))
    good = list(set(np.unique(cl[(skin | obj) & keepm])) - {0}); out[~np.isin(cl, good), 3] = 0
    if has_obj:
      o = out.copy(); o[~obj, 3] = 0; Image.fromarray(o.astype(np.uint8)).save(OUT + name + '.obj.png', optimize=True); out[obj, 3] = 0
    Image.fromarray(out.astype(np.uint8)).save(OUT + name + '.png', optimize=True)
    meta[name] = {'w': out.shape[1], 'h': out.shape[0], 'wrist': [round(float(wx), 1), round(float(wy), 1)], 'ang': round(float(ang), 1), 'width': round(float(width), 1),
                  'obj': bool(has_obj), 'skin': [int(v) for v in np.median(im[skin][:, :3], 0)], 'side': 1}
json.dump(meta, open('src/s1/handSprites.json', 'w'), indent=0)
print(len(meta), 'кистей')

# Лист 3 (assets/hands/sheet3.webp): кисти Алика (клетка), Беки (бордо), Диаса (синий).
# Реквизит в сериале свой, поэтому с рисунка берём только кожу и контур у кожи; нарисованные кружка/пульт/телефон/часы
# не берём, но запоминаем их центр и ось — туда hand4.tsx ставит предмет сериала.
# Запуск: python3 scripts/cut-hands3.py (из projects/blackout/remotion); дописывает в src/s1/handSprites.json
import json, numpy as np
from PIL import Image
from scipy import ndimage as nd
PICK = {'a_palm': (0, 0), 'a_point': (0, 1), 'a_hang': (0, 2), 'a_watch_fist': (0, 3), 'a_present': (0, 4),
  'a_point_up': (1, 0), 'a_point_down': (1, 1), 'a_stop': (1, 2), 'a_pinch': (1, 4),
  'b_mug': (2, 0), 'b_wave': (2, 1), 'b_hang': (2, 2), 'b_phone': (2, 4), 'b_remote': (3, 0), 'b_fist': (3, 1), 'b_palm_up': (3, 2),
  'b_relax_side': (3, 3), 'b_claw': (3, 4), 'd_present': (4, 0), 'd_smooth': (4, 1), 'd_phone_land': (4, 2), 'd_cup': (4, 3), 'd_point': (4, 4),
  'd_stop': (5, 0), 'd_hang': (5, 2), 'd_reach': (5, 4)}
a = np.array(Image.open('../assets/hands/sheet3.webp').convert('RGBA')).astype(int)
lab, n = nd.label(nd.binary_dilation(a[..., 3] > 20, iterations=2)); sl = nd.find_objects(lab)
big = [(k + 1, s) for k, s in enumerate(sl) if (lab[s] == k + 1).sum() > 1500]; rows = []
for k, s in sorted(big, key=lambda b: (b[1][0].start + b[1][0].stop) / 2):
  cy = (s[0].start + s[0].stop) / 2
  if rows and abs(rows[-1][0] - cy) < 70: rows[-1][1].append((k, s))
  else: rows.append([cy, [(k, s)]])
rows = [sorted(r, key=lambda b: b[1][1].start) for _, r in rows]
# листы 4–6 (Диас, Бека, Алик): кисть выбирается точкой на листе (x, y) — ближайший кусок
PICK2 = {4: {'d_smooth2': (370, 640), 'd_phone': (140, 850), 'd_flat': (150, 1030), 'd_offer': (370, 1040), 'd_point2': (540, 1010), 'd_fist': (1040, 1055)},
  5: {'b_phone_up': (140, 160), 'b_phone2': (380, 160), 'b_mug3': (770, 620), 'b_remote2': (110, 850), 'b_remote3': (350, 850), 'b_paper': (760, 830),
      'b_watch_look': (170, 1040), 'b_wave2': (575, 1030), 'b_hang2': (1035, 1090)},
  6: {'a_watch_look': (170, 140), 'a_tap': (520, 650), 'a_point_side2': (630, 345), 'a_point_diag': (820, 340), 'a_paper': (750, 1220), 'a_fist_up': (800, 800)}}
meta = json.load(open('src/s1/handSprites.json'))
JOBS = [(name, a, lab, rows[r][c]) for name, (r, c) in PICK.items()]
for sh, picks in PICK2.items():
  a2 = np.array(Image.open('../assets/hands/sheet%d.webp' % sh).convert('RGBA')).astype(int)
  lab2, _ = nd.label(nd.binary_dilation(a2[..., 3] > 20, iterations=2)); sl2 = nd.find_objects(lab2)
  _, (iy, ix) = nd.distance_transform_edt(lab2 == 0, return_indices=True)
  for name, (x, y) in picks.items():
    k = int(lab2[iy[y, x], ix[y, x]]); JOBS.append((name, a2, lab2, (k, sl2[k - 1])))
for name, a, lab, (k, s) in JOBS:
  s = (slice(max(0, s[0].start - 4), s[0].stop + 4), slice(max(0, s[1].start - 4), s[1].stop + 4))
  im = a[s].copy(); im[lab[s] != k, 3] = 0
  R, G, B, A = [im[..., i] for i in range(4)]; V = im[..., :3].max(-1); op = A > 40
  skin = op & (R > 200) & (G > .72 * R) & (B > .55 * R) & (R - B > 35)
  skin = nd.binary_opening(skin, iterations=1)
  ink = op & ~skin & (V < 135) & (R - G < 40) & (B - R < 20)
  sleeve = op & ~skin & ~ink & (((R - G > 40) & (V < 225)) | (B - R > 15)) & (V > 40)
  sleeve = nd.binary_opening(sleeve, iterations=2)
  # рукав — самый большой кусок «рукавного» цвета (блики экрана телефона — мелкие)
  if not sleeve.any(): print('нет рукава:', name, s); continue
  sl_, sn = nd.label(sleeve); sizes = nd.sum(sleeve, sl_, range(1, sn + 1)); sleeve = sl_ == (1 + int(np.argmax(sizes)))
  # кожа: только связная с главным куском (без бликов на предметах)
  kl, kn = nd.label(skin); ks = nd.sum(skin, kl, range(1, kn + 1)); skin = np.isin(kl, [i + 1 for i, v in enumerate(ks) if v > ks.max() * .04])
  keep = skin | (op & ~sleeve & (V < 200) & nd.binary_dilation(skin, iterations=3))
  sy, sx = np.argwhere(sleeve).mean(0); hy, hx = np.argwhere(skin).mean(0)
  ang = np.degrees(np.arctan2(hy - sy, hx - sx)); u = np.radians(ang)
  pts = np.argwhere(skin); al = (pts[:, 1] - sx) * np.cos(u) + (pts[:, 0] - sy) * np.sin(u)
  band = pts[al < np.percentile(al, 1) + 12]; wy, wx = band.mean(0)
  # предмет на рисунке: всё непрозрачное, что не кожа, не рукав и не контур у кожи
  prop = op & ~keep & ~nd.binary_dilation(sleeve, iterations=3) & ~nd.binary_dilation(skin, iterations=2)
  pl, pn = nd.label(prop); pr = None
  if pn:
    ps = nd.sum(prop, pl, range(1, pn + 1)); i = int(np.argmax(ps)) + 1
    if ps[i - 1] > 900:
      P = np.argwhere(pl == i).astype(float); cy, cx = P.mean(0); ev, evec = np.linalg.eigh(np.cov((P - [cy, cx]).T))
      vy, vx = evec[:, 1]; d = [vx, vy] if (cx - wx) * vx + (cy - wy) * vy >= 0 else [-vx, -vy]
      L = 4 * np.sqrt(ev[1]); pr = {'c': [round(cx, 1), round(cy, 1)], 'ax': round(float(np.degrees(np.arctan2(d[1], d[0]))), 1), 'len': round(float(L), 1)}
  out = im.copy(); out[~keep, 3] = 0
  dist = nd.distance_transform_edt(~sleeve); edge = dist < 5; out[edge & ink, 3] = 0
  out[..., 3] = np.where(edge, out[..., 3] * np.clip((dist - 1) / 4, 0, 1), out[..., 3]).astype(int)
  Image.fromarray(out.astype(np.uint8)).save('public/hands/' + name + '.png', optimize=True)
  meta[name] = {'w': out.shape[1], 'h': out.shape[0], 'wrist': [round(float(wx), 1), round(float(wy), 1)], 'ang': round(float(ang), 1), 'width': 0,
                'tip': [int(v) for v in pts[int(np.argmax(np.hypot(pts[:, 0] - wy, pts[:, 1] - wx)))][::-1]], 'obj': False, 'skin': [int(v) for v in np.median(im[skin][:, :3], 0)], 'prop': pr}
json.dump(meta, open('src/s1/handSprites.json', 'w'), indent=0)
print(len(PICK), 'кистей листа 3')

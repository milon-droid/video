#!/usr/bin/env python3
"""Автопроверка: что лежит под полосой субтитров (кадры без субтитров от scripts/cap-cover.mjs).
Мера — плотность резких контуров (текст, таблички, лица) в полосе против среднего по кадру. Выводит подозрительные кадры —
их посмотреть глазами и при нужде сдвинуть содержимое или субтитр. Код возврата 1, если есть подозрительные.
  python3 tools/cap-cover.py <папка с cap-cover.json> [--k 1.6]"""
import json, sys, argparse, numpy as np
from PIL import Image
ap = argparse.ArgumentParser(); ap.add_argument("dir"); ap.add_argument("--k", type=float, default=1.6); a = ap.parse_args()
items = json.load(open(f"{a.dir}/cap-cover.json")); bad = []
for it in items:
    g = np.asarray(Image.open(it["file"]).convert("L"), dtype=np.float32); H, W = g.shape; sc = H / 1920
    e = np.hypot(np.diff(g, axis=1)[:-1], np.diff(g, axis=0)[:, :-1]) > 40
    y0, y1 = int(it["top"] * sc), int((it["top"] + it["h"]) * sc); x0, x1 = int(80 * sc), int(1000 * sc)
    band, full = e[y0:y1, x0:x1].mean(), e.mean() + 1e-6
    r = band / full
    if r > a.k: bad.append((r, it))
# лист 8 кадров с наибольшей плотностью деталей под полосой (красная рамка) — смотреть глазами всегда: мера грубая
from PIL import ImageDraw
allr = []
for it in items:
    g = np.asarray(Image.open(it["file"]).convert("L"), dtype=np.float32); H = g.shape[0]; sc = H / 1920
    e = np.hypot(np.diff(g, axis=1)[:-1], np.diff(g, axis=0)[:, :-1]) > 40
    allr.append((e[int(it["top"] * sc):int((it["top"] + it["h"]) * sc), int(80 * sc):int(1000 * sc)].mean() / (e.mean() + 1e-6), it))
tiles = []
for r, it in sorted(allr, key=lambda q: -q[0])[:8]:
    im = Image.open(it["file"]).convert("RGB"); sc = im.height / 1920; ImageDraw.Draw(im).rectangle([80 * sc, it["top"] * sc, 1000 * sc, (it["top"] + it["h"]) * sc], outline=(255, 0, 0), width=3); tiles.append(im.resize((270, 480)))
sheet = Image.new("RGB", (270 * len(tiles), 480)); [sheet.paste(tl, (i * 270, 0)) for i, tl in enumerate(tiles)]; sheet.save(f"{a.dir}/top.jpg"); print(f"лист: {a.dir}/top.jpg")
for r, it in sorted(bad, key=lambda q: -q[0]): print(f"{it['t']:7.2f} с  {it['shot']:<9} деталей под субтитром ×{r:.1f}  «{it['text']}»  {it['file']}")
print(f"проверено {len(items)}, подозрительных {len(bad)}"); sys.exit(1 if bad else 0)

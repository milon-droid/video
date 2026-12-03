#!/usr/bin/env python3
"""Ускорить темп готовой озвучки без пересинтеза: паузы внутри реплик ужимаются до --gap, края — до --edge.
Длинные паузы «убивают динамику» (ПОПАЛ с.1 v13, отзыв 2026-12-01).
  python3 tools/vo-tighten.py <папка с wav> -o <новая папка> [--gap .22] [--edge .04] [--only g1,i2] [--keep m4:0.4]
--keep id:сек — свой предел паузы для отдельной реплики (драматическая пауза, которую надо оставить).
Пишет report.txt: длина до/после. Затем — заново длительности, слова и рот (post-vo скрипт серии)."""
import argparse, wave, numpy as np
from pathlib import Path

ap = argparse.ArgumentParser()
ap.add_argument("src"); ap.add_argument("-o", "--out", required=True)
ap.add_argument("--gap", type=float, default=.22); ap.add_argument("--edge", type=float, default=.04)
ap.add_argument("--db", type=float, default=-52); ap.add_argument("--only", default="")
ap.add_argument("--keep", default="", help="id:сек,id:сек")
ap.add_argument("--check", type=float, default=0, help="только отчёт: реплики с паузой внутри длиннее N с (автопроверка «паузы убивают динамику»)")
a = ap.parse_args()
keep = {k: float(v) for k, v in (x.split(":") for x in a.keep.split(",") if x)}
only = set(filter(None, a.only.split(",")))
out = Path(a.out); (a.check or out.mkdir(parents=True, exist_ok=True)); rep = []

for f in sorted(Path(a.src).glob("*.wav")):
    w = wave.open(str(f)); sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth()
    x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32); w.close()
    if ch > 1: x = x.reshape(-1, ch).mean(1)
    if only and f.stem not in only:
        y = x
    else:
        hop = int(sr * .01); n = len(x) // hop
        rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, 1) + 1e-9)
        loud = 20 * np.log10(rms / 32768) > a.db
        if not loud.any(): continue
        if a.check:
            idx0 = np.flatnonzero(loud); gaps, j = [], idx0[0]
            while j <= idx0[-1]:
                if not loud[j]:
                    k = j
                    while k <= idx0[-1] and not loud[k]: k += 1
                    if (k - j) * .01 > a.check: gaps.append(float(round((k - j) * .01, 2)))
                    j = k
                else: j += 1
            if gaps: rep.append(f"{f.stem}: паузы {gaps} с — ужать (vo-tighten.py)")
            continue
        gap = keep.get(f.stem, a.gap); fade = int(sr * .015)
        # тишина = подряд тихие кадры; из каждой тишины длиннее gap вырезается середина (края слов не трогаем).
        # (прежняя версия резала по -40 дБ и без запаса — съедала тихие согласные, 2026-12-01)
        idx = np.flatnonzero(loud); first, last = idx[0], idx[-1]
        cut = []  # отрезки [a, b) в сэмплах, которые удалить
        lead = first * hop - int(sr * a.edge)
        if lead > 0: cut.append((0, lead))
        j = first
        while j <= last:
            if not loud[j]:
                k = j
                while k <= last and not loud[k]: k += 1
                sil = (k - j) * .01
                if sil > gap:
                    h = int(sr * gap / 2); cut.append((j * hop + h, k * hop - h))
                j = k
            else: j += 1
        tail = (last + 1) * hop + int(sr * .25)
        if tail < len(x): cut.append((tail, len(x)))
        pieces, pos = [], 0
        for c0, c1 in cut:
            seg = x[pos:c0].copy()
            if len(seg) > 2 * fade and pos > 0: seg[:fade] *= np.linspace(0, 1, fade)
            if len(seg) > 2 * fade: seg[-fade:] *= np.linspace(1, 0, fade)
            pieces.append(seg); pos = c1
        pieces.append(x[pos:])
        y = np.concatenate(pieces)
    o = wave.open(str(out / f.name), "wb"); o.setnchannels(1); o.setsampwidth(2); o.setframerate(sr)
    o.writeframes(np.clip(y, -32768, 32767).astype(np.int16).tobytes()); o.close()
    rep.append(f"{f.stem}: {len(x) / sr:.2f} → {len(y) / sr:.2f} с")
if a.check: print("\n".join(rep) or f"пауз длиннее {a.check} с нет"); raise SystemExit(1 if rep else 0)
(out / "report.txt").write_text("\n".join(rep) + "\n"); print("\n".join(rep))

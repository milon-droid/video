#!/usr/bin/env python3
"""Промежуточные кадры RIFE не разъехались: python3 tools/rifecheck.py <исходные> <после RIFE (вдвое больше)>
Каждый новый кадр сравнивается со средним двух соседних исходных. RIFE-ncnn на CPU рвёт кадр полосами, если ширина не кратна 32 (540 px, 2026-12-29)."""
import sys, glob, numpy as np
from PIL import Image
g = lambda f: np.asarray(Image.open(f).convert('L').resize((54, 96), 1), float)
A = [g(f) for f in sorted(glob.glob(sys.argv[1] + '/*.png'))]; B = [g(f) for f in sorted(glob.glob(sys.argv[2] + '/*.png'))]; bad = []
for i, b in enumerate(B):
    p, q = A[min(i // 2, len(A) - 1)], A[min((i + 1) // 2, len(A) - 1)]; d = min(abs(b - x).mean() for x in (p, q, (p + q) / 2)); lim = 6 + 1.0 * abs(p - q).mean()
    if d > lim: bad.append((i, round(d, 1), round(lim, 1)))
print('✗ RIFE порвал кадры:' if bad else '✓ RIFE', sys.argv[2], bad[:5]); sys.exit(bool(bad))

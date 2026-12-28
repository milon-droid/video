"""Стена пыльной бури с прозрачностью: python3 burya.py <вывод.png>. Тысячи мягких клубов, свет сбоку сверху."""
import sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, zoom
W, Hh = 2400, 800; rs = np.random.RandomState(5); N = 192
yy, xx = np.mgrid[-1:1:N * 1j, -1:1:N * 1j]; rr = np.sqrt(xx ** 2 + yy ** 2)
def noise(seed, o=5): r = np.random.RandomState(seed); n = sum(zoom(r.rand(4 * 2 ** k, 4 * 2 ** k), N / (4 * 2 ** k), order=3)[:N, :N] * .55 ** k for k in range(o)); return (n - n.mean()) / n.std()
def sprite(s):                                    # один клуб: шар с рваным мягким краем
    n = noise(s); d = rr + .13 * n; a = np.clip((1 - d) / .55, 0, 1); a = a * a * (3 - 2 * a) * np.clip((1 - rr) / .12, 0, 1); h = np.sqrt(np.clip(1 - np.clip(d, 0, 1) ** 2, 0, 1)) + .055 * n; h = gf(h, 2.2)
    gy, gx = np.gradient(h, 2 / N); L = (.62 * gx + .85 * gy + .62) / np.sqrt(1 + gx ** 2 + gy ** 2); return a.astype('float32'), np.clip(L * .42 + .40, 0, 1).astype('float32')
S = [sprite(i) for i in range(14)]; L, A = np.zeros((Hh, W), 'float32'), np.zeros((Hh, W), 'float32')
t = np.linspace(0, 1, W); prof = .70 + .13 * np.sin(t * 9 + 1) * np.sin(t * 4.1) + .07 * np.sin(t * 23) + .04 * np.sin(t * 51)
P = []
for i in range(3800):
    x = rs.rand(); d = rs.rand(); top = prof[int(x * (W - 1))] * (1.0 - .38 * d); z = top * rs.rand() ** .62; edge = 1 - z / max(top, .01); P.append((d, x, z, (30 + 95 * rs.rand() ** 2.2) * (1.15 - .25 * d) * (.75 + .5 * min(edge * 2, 1)), edge))
P.sort()
for d, x, z, r, edge in P:
    a, l = S[rs.randint(14)]; n = max(int(2 * r), 8)
    if rs.rand() < .5: a, l = a, l
    k = n / N; a, l = zoom(a, k, order=1), zoom(l, k, order=1); n = a.shape[0]; X, Y = int(x * W - n / 2), int((1 - z) * Hh - n / 2); x0, y0, x1, y1 = max(X, 0), max(Y, 0), min(X + n, W), min(Y + n, Hh)
    if x1 <= x0 or y1 <= y0: continue
    a, l = a[y0 - Y:y1 - Y, x0 - X:x1 - X] * (.50 + .2 * d), l[y0 - Y:y1 - Y, x0 - X:x1 - X]; v = l * (.42 + .62 * np.exp(-edge * 2.6)) + .10 * (1 - d)
    q = (slice(y0, y1), slice(x0, x1)); L[q] = L[q] * (1 - a) + v * a; A[q] = A[q] + a * (1 - A[q])
L = L / np.maximum(A, .02); y = np.linspace(1, 0, Hh)[:, None]; g = np.clip(1 - y / .22, 0, 1) ** 1.4 * .8; L = L * (1 - g) + .60 * g; A = np.maximum(A, np.clip(1 - y / .10, 0, 1))
L = np.clip((L - .12) / .78, 0, 1)[..., None]; lo, mi, hi = np.array([.20, .115, .07]), np.array([.58, .37, .225]), np.array([.97, .77, .56]); C = np.where(L < .5, lo + (mi - lo) * L * 2, mi + (hi - mi) * (L * 2 - 1))
Image.fromarray((np.dstack([C, np.clip(A, 0, 1)]) * 255).astype('uint8')).save(sys.argv[1])

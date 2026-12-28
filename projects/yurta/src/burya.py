"""Объёмная буря: сетка плотности (клубы из растянутого шума), свет считается сквозь пыль. python3 burya.py <папка> <кадр...>
Каждый кадр — PNG с прозрачностью 1440x640; клубы вскипают вверх и вперёд (time)."""
import sys, os
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, zoom, gaussian_filter
N = 128
def worley(n, seed):                              # тайловый шум-ячейки 128^3: 1 - расстояние до ближайшей точки
    r = np.random.RandomState(seed); p = r.rand(n, n, n, 3); g = (np.arange(N) + .5) / N * n; o = np.full((N, N, N), 9., 'f4'); I = np.floor(g).astype(int)
    X, Y, Z = np.meshgrid(g, g, g, indexing='ij'); a, b, c = np.meshgrid(I, I, I, indexing='ij')
    for i in (-1, 0, 1):
        for j in (-1, 0, 1):
            for k in (-1, 0, 1): q = p[(a + i) % n, (b + j) % n, (c + k) % n]; o = np.minimum(o, (a + i + q[..., 0] - X) ** 2 + (b + j + q[..., 1] - Y) ** 2 + (c + k + q[..., 2] - Z) ** 2)
    return (1 - np.sqrt(o)).astype('f4')
def noises(f='/tmp/burya_noise.npy'):
    if not os.path.exists(f): a = worley(4, 1) * .62 + worley(8, 2) * .26 + worley(16, 3) * .12; b = worley(12, 4) * .6 + worley(24, 5) * .4; np.save(f, np.stack([a, b]))
    return np.load(f)
NX, NY, NZ = 900, 90, 400                         # ширина, глубина, высота
def samp(v, x, y, z): return map_coordinates(v, [np.mod(x, 1) * N, np.mod(y, 1) * N, np.mod(z, 1) * N], order=1, mode='grid-wrap').astype('f4')
def frame(t):
    A, B = noises(); x = np.linspace(0, 2.25, NX, dtype='f4')[:, None, None]; y = np.linspace(0, .42, NY, dtype='f4')[None, :, None]; z = np.linspace(0, 1, NZ, dtype='f4')[None, None, :]; sh = (NX, NY, NZ)
    zb, xb, yb = np.broadcast_to(z, sh), np.broadcast_to(x, sh), np.broadcast_to(y, sh)
    big = samp(A, xb * .42 + .13, yb * .5 + t * .010, zb * .36 - t * .012); mid = samp(A, xb * 1.35, yb * 1.35 + t * .03, zb * 1.35 - t * .035); det = samp(B, xb * 2.6 + .4 * mid, yb * 2.6, zb * 2.6 - t * .07)
    ed = .70 + .16 * np.sin(xb * 2.6 + .8) + .07 * np.sin(xb * 6.1 + 2) + .52 * (big - .42)          # высота фронта
    front = .16 + .20 * zb + .30 * (.45 - big)                                                       # верх отстаёт
    e = np.minimum((ed - zb) * 2.1, (yb - front) * 3.0); d = e + .62 * (mid - .52) + .20 * (det - .5); d = np.clip(d * 9, 0, 1)
    k = 21. / NZ; s = d * k
    up = np.cumsum(s[:, :, ::-1], 2)[:, :, ::-1] - s                                                  # свет сверху-слева-спереди: сдвиг и сумма
    sd = np.zeros_like(s); acc = np.zeros((NX, NZ), 'f4')
    for j in range(NY): sd[:, j] = acc; acc = np.roll(np.roll(acc + s[:, j], 2, 0), -1, 1)
    lx = np.cumsum(s, 0) - s; L = np.exp(-(.55 * up + .75 * sd) * 1.0) * .85 + .30 * np.exp(-(.55 * up + .75 * sd) * .22); amb = np.exp(-up * .10) * .5 + .12
    T = np.exp(-np.cumsum(s, 1) * 2.4); Tp = np.concatenate([np.ones((NX, 1, NZ), 'f4'), T[:, :-1]], 1); w = Tp - T; a = w.sum(1); LL, AA = (w * L).sum(1), (w * amb).sum(1)
    h = np.linspace(0, 1, NZ)[None, :]; sun, sky = np.array([1.12, .78, .50]), np.array([.36, .26, .20]); c = LL[..., None] * sun * .95 + AA[..., None] * sky * 1.05; g = np.clip(1 - h / .16, 0, 1)[..., None] ** 1.5 * .7; c = c / np.maximum(a, .02)[..., None]; c = c * (1 - g) + np.array([.55, .36, .22]) * g; a = np.maximum(a, np.clip(1 - h / .07, 0, 1))
    im = np.dstack([np.clip(c, 0, 1.4) / 1.4, a]).transpose(1, 0, 2)[::-1]; im[..., :3] = np.clip(im[..., :3] * 1.25, 0, 1) ** .8
    return Image.fromarray((np.clip(im, 0, 1) * 255).astype('uint8')).resize((1440, 640), Image.BICUBIC)
if __name__ == '__main__':
    o = sys.argv[1]; os.makedirs(o, exist_ok=True)
    for n in sys.argv[2:]: frame(float(n) * .4).save(f'{o}/{int(n):03d}.png')

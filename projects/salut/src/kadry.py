"""Основа ролика: 3D + огонь или съёмка авторов → кадры ролика 720×1280. python3 kadry.py <папка 3D> <папка съёмки> <выход> [--t 1.2,3] [--n 4 --i 0]
Пишет NNNNN.jpg, m/NNNNN.png (что впереди слова) и pt/NNNNN.json (точки плана на экране)."""
import argparse, json, os, sys, math, numpy as np, cv2, ogni, nebo
from functools import lru_cache
ap = argparse.ArgumentParser(); ap.add_argument('d3'); ap.add_argument('vid'); ap.add_argument('out'); ap.add_argument('--t'); ap.add_argument('--n', type=int, default=1); ap.add_argument('--i', type=int, default=0); ap.add_argument('--a', type=float, default=0); ap.add_argument('--b', type=float, default=1e9); A = ap.parse_args(); cv2.setNumThreads(1)
H_ = os.path.dirname(os.path.abspath(__file__)); TL = json.load(open(H_ + '/timeline.json')); PL = json.load(open(H_ + '/plany.json')); K = TL['cuts']; W, H = 720, 1280; os.makedirs(A.out + '/m', exist_ok=True); os.makedirs(A.out + '/pt', exist_ok=True)
rd = lambda f: cv2.imread(f)[:, :, ::-1].astype('f4') / 255
@lru_cache(None)
def spis(d): return sorted(f for f in os.listdir(d) if f[0].isdigit() and f.endswith(('.jpg', '.png')))
@lru_cache(None)
def cj(k): return json.load(open(f'{A.d3}/{k}/cam.json'))
@lru_cache(8)
def kadr(f): im = rd(f); return im if im.shape[0] == H else cv2.resize(im, (W, H), interpolation=cv2.INTER_LANCZOS4 if im.shape[0] < H else cv2.INTER_AREA)
@lru_cache(8)
def msk(f): return cv2.resize(cv2.imread(f, -1)[:, :, 3], (W, H)).astype('f4') / 255
def svet(im):                                                                              # ночь видна и на телефоне: поднять тени, светлое не трогать
    y = (im @ np.float32([.3, .59, .11]))[..., None]; return np.clip(im * (1 + 1.05 * np.exp(-y * 4.2) * np.clip(y / .03, .35, 1)), 0, 1)
@lru_cache(None)
def staroe(k):                                                                             # новое время плана → время, в которое он снят (метки совпадают, камера чуть быстрее или медленнее)
    J = cj(k); D0, M0, D1, M1 = J['D'], J['M'], PL[k]['D'], PL[k]['M']; P = sorted((M1[n], M0[n]) for n in M1 if n in M0 and abs(M1[n]) < 90 and 0 <= M0[n] <= D0); Q = []
    if not P or P[0][0] > .1: Q.append((0., max(0., P[0][1] - P[0][0] * 1.35) if P else 0.))
    for x in P: (not Q or (x[0] > Q[-1][0] + .05 and x[1] > Q[-1][1])) and Q.append(x)
    x, y = Q[-1]; D1 > x + .05 and Q.append((D1, min(D0, y + (D1 - x) * 1.35))); return [q[0] for q in Q], [q[1] for q in Q]
def maska_neba(k, t, J):
    r = f'{A.d3}/om_{k}'; d = f'{A.d3}/{k}/m'
    if os.path.isdir(r) and len(os.listdir(r)) > 2: L = spis(r); return cv2.resize(cv2.imread(f'{r}/{L[min(len(L) - 1, max(0, round(t * 30)))]}', 0), (W, H)).astype('f4') / 255
    if not os.path.isdir(d): return None
    L = spis(d); i = t * J['fps']; return msk(f'{d}/' + min(L, key=lambda x: abs(int(x[:-4]) - i)))
def tri(k, tn):                                                                            # кадр 3D в момент tn плана: 30 к/с после RIFE или один неподвижный
    d = f'{A.d3}/{k}'; r = f'{A.d3}/o_{k}'; J = cj(k); t = float(np.interp(tn, *staroe(k)))
    if os.path.isdir(r) and len(os.listdir(r)) > 2: L = spis(r); f = f'{r}/{L[min(len(L) - 1, max(0, round(t * 30)))]}'
    else: L = spis(d); i = t * J['fps']; f = f'{d}/' + min(L, key=lambda x: abs(int(x[:-4]) - i))
    im = np.clip(kadr(f), 0, 1); im = svet(im) if k not in ('rez', 'truba', 'rekord') else im; D, M = PL[k]['D'], dict(PL[k]['M']); m = maska_neba(k, t, J); s, p, cam = ogni.sloy(k, tn, D, M, J, t)
    if m is not None and k in nebo.N: im = nebo.nebo(k, im, m, cam, tn, D, J)
    g = ogni.sved(im, s); return g, m, {n: [round(x / W * 1080, 1), round(y / H * 1920, 1)] for n, (x, y) in p.items()}
def syom(n, t):                                                                            # съёмка: заранее вырезана syomka.sh в 30 к/с
    d = f'{A.vid}/{n:02d}'; L = spis(d); return kadr(f'{d}/{L[min(len(L) - 1, max(0, int(t * 30 + .5)))]}'), None, {}
NAEZD = dict(duga=(.55, .66, .11), sravn=(.45, .6, .05), groza=(.5, .75, .14), fin=(.5, .5, .10), nebo=(.5, .6, .06), shkola=(.5, .6, .06))
def kusok(n, T):
    q = K[n]
    if q['src'][:3] == '3d:':
        P = q['src'][3:]; f, m, p = tri(P, T - PL[P]['a'])
        if P in NAEZD:                                                                       # фон из одного кадра: медленный наезд, точки указателей едут вместе
            x, y, a = NAEZD[P]; s = 1 + a * min(1, max(0, (T - PL[P]['a']) / PL[P]['D'])); x *= W; y *= H; f = cv2.warpAffine(f.astype('f4'), np.float32([[s, 0, x * (1 - s)], [0, s, y * (1 - s)]]), (W, H), flags=cv2.INTER_CUBIC); f = np.clip(f, 0, 1); p = {n: [round((u - x / W * 1080) * s + x / W * 1080, 1), round((v - y / H * 1920) * s + y / H * 1920, 1)] for n, (u, v) in p.items()}
        return f, m, p
    f, m, p = syom(n, T - q['a']); z = q.get('z')
    if z: u = min(1, max(0, (T - q['a']) / (q['b'] - q['a']))); s = z[0] + (z[1] - z[0]) * u; x, y = z[2] * W, z[3] * H; f = np.clip(cv2.warpAffine(f, np.float32([[s, 0, min(0, max(W - W * s, W / 2 - x * s))], [0, s, min(0, max(H - H * s, H / 2 - y * s))]]), (W, H), flags=cv2.INTER_CUBIC), 0, 1)
    return f, m, p
def naezd(im, s): return im if s < 1.001 else cv2.warpAffine(im, np.float32([[s, 0, W / 2 * (1 - s)], [0, s, H / 2 * (1 - s)]]), (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def film(T):
    n = max([j for j, q in enumerate(K) if q['a'] <= T + 1e-4] or [0]); q = K[n]; f, m, p = kusok(n, T); u = (T - q['a']) / q.get('f', .32)
    if n and q['tr'] == 'fade' and u < 1: e = u * u * (3 - 2 * u); g, _, _ = kusok(n - 1, T); f = naezd(g, 1 + .05 * e) * (1 - e) + naezd(f, 1 + .05 * (1 - e)) * e
    return f, m, p
N = round(TL['dur'] * 30); G = [round(float(x) * 30) for x in A.t.split(',')] if A.t else [i for i in range(N) if A.a <= i / 30 < A.b and (i // 8) % A.n == A.i]
for i in G:
    f, m, p = film(i / 30); cv2.imwrite(f'{A.out}/{i:05d}.jpg', (np.clip(f, 0, 1)[:, :, ::-1] * 255 + .5).astype(np.uint8), [1, 96]); json.dump(p, open(f'{A.out}/pt/{i:05d}.json', 'w'))
    if m is not None: a = (np.clip(m, 0, 1) * 255).astype(np.uint8); g = (np.clip(f, 0, 1)[:, :, ::-1] * 255).astype(np.uint8); cv2.imwrite(f'{A.out}/m/{i:05d}.webp', np.dstack([g, a]), [cv2.IMWRITE_WEBP_QUALITY, 92])
print('ОСНОВА', A.i, len(G), flush=True)

"""Новые места киношных кадров: python3 mesta.py <имя…> → ../../../remotion/public/al/k5/<имя>_<слой>.webp. Ничего из ЭМИ и серий не берётся."""
import sys, os, time, numpy as np; from priroda import *
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../remotion/public/al/k5/'); os.makedirs(OUT, exist_ok=True); F32 = np.float32
sv = lambda n, a: save(a, f'{OUT}{n}.webp', 90)
yy, xx = np.mgrid[0:H, 0:W].astype(F32)
def nebo(g, seed=1, zv=0, mlech=0, ob=None, hor=1300, L=(.5, .6), th=.56, pol=(.25, .95), sx=520, sy=130):
    """небо: градиент, звёзды, рукав Галактики, слоистые облака с объёмом (нормаль по толщине облака)"""
    n = noise(W, H, 700, 260, seed, 4); u = np.clip(yy / (hor + 80) + (n - .5) * .10, 0, 1); C = pal(g, ton(u, 9, .28)); rng = np.random.default_rng(seed)
    if mlech:
        d = ((xx - W / 2) * .62 + (yy - 720) * .78) ; w = noise(W, H, 300, 300, seed + 2, 6, .6); b = np.exp(-((d + (w - .5) * 420) / 230) ** 2); dk = step(noise(W, H, 210, 210, seed + 4, 6, .62), .47, .66) * np.exp(-((d + (w - .5) * 300) / 110) ** 2)
        a = b * (.35 + 1.0 * step(w, .3, .75)) * (1 - .8 * dk) * mlech; C = 1 - (1 - C) * (1 - np.clip(pal(['#2a3a8a', '#6a5ab8', '#d8a0c0', '#ffe8d0'], a) * (a[..., None] * .75), 0, 1)); m = 9000
        p = rng.normal(0, 150, m); q = rng.uniform(-1500, 1500, m); X = W / 2 + p * .62 + q * .78; Y = 720 + p * .78 - q * .62; k = (X > 0) & (X < W) & (Y > 0) & (Y < hor); C[Y[k].astype(int), X[k].astype(int)] += rng.uniform(.1, .6, k.sum())[:, None].astype(F32)
    if zv:
        S = np.zeros((H, W), F32); X, Y = rng.integers(3, W - 3, zv), (rng.random(zv) ** 1.3 * hor * .95 + 3).astype(int); A = rng.random(zv) ** 4
        for x, y, a in zip(X, Y, A): cv2.circle(S, (int(x), int(y)), 1 + int(a * 2.4), float(.35 + .65 * a) * (1 - y / hor * .6), -1, cv2.LINE_AA)
        S = S + cv2.GaussianBlur(S, (0, 0), 5) * 1.6; C = C + S[..., None] * np.array([1, .96, .9], F32)
    o = np.dstack([np.clip(C, 0, 1), np.ones((H, W), F32)])
    if ob: over(o, oblaka(ob, seed + 11, L, th, pol, sx, sy, hor))
    return o
def oblaka(cols, seed, L=(.5, .6), th=.56, pol=(.25, .95), sx=520, sy=130, hor=1300, k=1.):
    n = noise(W, H, sx, sy, seed, 7, .56); w = noise(W, H, 90, 60, seed + 1, 4); t = n + (w - .5) * .10; m = step(yy / hor, pol[0], pol[0] + .15) * (1 - step(yy / hor, pol[1] - .15, pol[1])); a = step(t, th - .02, th + .035) * m
    h = np.clip((t - th) * 6, 0, 1) ** .6; h = cv2.GaussianBlur(h, (0, 0), 3) * 60; gx, gy = cv2.Sobel(h, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(h, cv2.CV_32F, 0, 1) / 8; v = .42 - (gx * L[0] * -1 + gy * L[1] * -1) * .85 - (h / 60) * .16; v = ton(mazok(v, .1, 18, seed, .10), 6, .5); return np.dstack([pal(cols, v), a * k]).astype(F32)
def tuman(y0, y1, col, a, seed, sx=600, sy=90): n = noise(W, H, sx, sy, seed, 6, .55); m = np.exp(-((yy - (y0 + y1) / 2) / ((y1 - y0) / 2)) ** 2 * 1.4); return np.dstack([np.broadcast_to(hx(col), (H, W, 3)), np.clip(m * (.35 + 1.3 * step(n, .3, .72)) * a, 0, 1)]).astype(F32)
def luna(r, seed=8, c=('#1a2040', '#5a6690', '#a8b4d8', '#e8eeff', '#ffffff'), ug=(-.62, -.28, .72), lon=0, kr=1.0):
    """Луна: настоящая карта NASA LRO (public domain, nasa/moon.jpg + рельеф ldem.jpg) на шаре, свет сбоку, мазок и ступени тона"""
    D = os.path.dirname(os.path.abspath(__file__)) + '/nasa/'; A = cv2.imread(D + 'moon.jpg', 0).astype(F32) / 255; B = cv2.GaussianBlur(cv2.imread(D + 'ldem.jpg', 0).astype(F32), (0, 0), .7) / 255; n = int(r * 2 + 8); y, x = (np.mgrid[0:n, 0:n].astype(F32) - n / 2) / r; z = np.sqrt(np.clip(1 - x * x - y * y, 0, 1)); la, lo = np.arcsin(np.clip(-y, -1, 1)), np.arctan2(x, z) + lon
    sm = lambda T, i=cv2.INTER_CUBIC: cv2.remap(T, ((lo / 6.2832 + .5) * T.shape[1] % T.shape[1]).astype(F32), ((.5 - la / 3.1416) * T.shape[0]).astype(F32), i, borderMode=cv2.BORDER_WRAP); gx, gy = cv2.Sobel(B, cv2.CV_32F, 1, 0) / 8 * 90, cv2.Sobel(B, cv2.CV_32F, 0, 1) / 8 * 90; N = np.stack([x - sm(gx) * .8 * kr, y - sm(gy) * .8 * kr, z + .06], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); l = np.array(ug, F32); l /= np.linalg.norm(l); alb = sm(A); alb = np.clip((alb - .28) / .42, 0, 1.15)
    v = np.clip(N @ l, 0, 1) ** .62 * (.42 + .62 * alb); v = ton(mazok(v, .7, 9, seed, .06), 9, .35); C = pal(c, v); a = np.clip((1 - np.sqrt(x * x + y * y)) * r * .8, 0, 1); return np.dstack([C, a]).astype(F32)
def stavit(dst, s, x, y):
    h, w = s.shape[:2]; X, Y = int(x - w / 2), int(y - h / 2); x0, y0, x1, y1 = max(0, X), max(0, Y), min(W, X + w), min(H, Y + h); d = dst[y0:y1, x0:x1]; q = s[y0 - Y:y1 - Y, x0 - X:x1 - X]; a = q[..., 3:]; d[..., :3] = d[..., :3] * (1 - a) + q[..., :3] * a; return dst
def hreb(n, S, seed, sharp=2.0, amp=1.0, sx=.42, it=26):
    """альпийский хребет: гребни из складчатого шума + водная эрозия"""
    q = n * sx; r = 0; a = 1; w = 1
    wp = noise(n, n, n * .3, n * .3, seed + 90, 5) * n * .16; YY, XX = np.mgrid[0:n, 0:n].astype(F32); WX, WY = np.clip(XX + wp - n * .08, 0, n - 1), np.clip(YY + np.roll(wp, n // 3, 0) - n * .08, 0, n - 1)
    for k in range(7): m = 1 - np.clip(np.abs(cv2.remap(noise(n, n, q, q, seed + k, 1), WX, WY, cv2.INTER_LINEAR) * 2 - 1) * 1.5, 0, 1); m = np.clip(m, 0, 1) ** sharp * w; r = r + m * a; w = np.clip(m * 1.8, 0, 1); a *= .5; q *= .5
    return eroz((r - r.min()) / (r.max() - r.min()) * amp, it, .28, seed)
def kryshi(img): return img
def gora(name, k=1.55, flip=1):
    """реальные горы (dem.py): высоты в км, растянуты в k раз"""
    Z = np.load(os.path.dirname(os.path.abspath(__file__)) + f'/dem/{name}.npy').astype(F32) / 1000; Z = Z[:, ::-1].copy() if flip else Z; return cv2.GaussianBlur(Z, (0, 0), .8) * k
S = {}
def mesto(f): S[f.__name__] = f; return f

ZOL = ['#120a1c', '#2c1a34', '#5e3448', '#a85a4c', '#f0a066']
@mesto
def tonga():
    n, SS = 1000, 9.0; y, x = np.mgrid[0:n, 0:n].astype(F32) / n * SS; dx, dy = x - SS / 2, y - 5.0; r = np.hypot(dx, dy); a = np.arctan2(dy, dx); w = noise(n, n, 300, 300, 4, 5); g = np.zeros_like(r)
    for k, (f, q) in enumerate([(11, 1), (23, .55), (47, .3)]): g += q * np.abs(np.sin(a * f / 2 + (w - .5) * 9 + k))
    r2 = r * (1 + .5 * (w - .5)); Z = 1.75 * np.exp(-r2 / 1.55) - .16 * g * np.exp(-((r2 - 1.5) / 1.1) ** 2) * 1.2; Z = np.where(r2 < .55, np.minimum(Z, 1.22 + .22 * w + .10 * np.sin(a * 3)), Z) - .8 * np.exp(-(r / .40) ** 4) + .16 * noise(n, n, 110, 110, 9, 6, .6) * np.exp(-r2 / 4) - .10; Z = eroz(Z.astype(F32), 40, .34, 4)
    hor = 1130; sv('tonga_0', nebo(['#0e1236', '#2a2060', '#7a2e70', '#d84a5a', '#ff8a4a', '#ffc070'], 21, 260, ob=['#3a1e52', '#8a3260', '#e0604e', '#ffb060'], hor=hor + 60, L=(.2, 1), th=.55, pol=(.42, 1.02), sx=680, sy=80))
    def zel(z, U, V, q, C, N, v): t = noise(W, H, 26, 14, 5, 4); s = (1 - step(z, .10, .42)) * step(t, .38, .6); G = pal(['#0c1420', '#1c2c30', '#3e5038', '#8a7a40', '#e0b060'], v * .9 + t * .12); lv = np.exp(-((z - 1.0) / .5) ** 2) * 0; return C * (1 - s[..., None]) + G * s[..., None]
    cam = (SS / 2, -3.1, .36, 2050, hor, 3, 14); R, q = relief(Z, SS, W, H, ZOL, cam, L=(-.75, -.2, .42), fog=('#c8485e', 8.4, 15, .42), seed=2, gl=.07, extra=zel); e = np.where(R[..., 3].max(1) > .5)[0].min(); kx = np.where(R[e + 30, :, 3] > .5)[0].mean(); print('кратер', kx, e)
    sv('tonga_2', R); sea = more(W, H, hor + 26, ['#0c0c26', '#1e1c48', '#46306a', '#a84a68', '#ff8a58', '#ffd090'], sun=(kx, 100, .85), hi='#ffb060', seed=6); over(sea, tuman(hor - 10, hor + 90, '#ff9a70', .35, 5)); sea[:hor + 26, :, 3] = 0; sv('tonga_3', sea)
def dym_tonga(t, kx=700, ky=985, rez=1.0):
    """столб пепла в момент t: клубы поднимаются и раздуваются"""
    rng = np.random.default_rng(5); P = []; N = 150
    for i in range(N): u = ((i + rng.random()) / N + t * .035) % 1; s = 84 + 240 * u ** 1.1; A = rng.random(5); P.append([kx + 46 * np.sin(u * 5 + 1) + 150 * u * u + (A[0] - .5) * s * 1.5, ky - u * 1040 + (A[1] - .5) * 40, (A[2] - .5) * s * 1.2, s * (.40 + .32 * A[3]) * (.7 + .35 * u) * np.clip(u * 9, .62, 1)])
    for i in range(110): u = rng.uniform(-1, 1); A = rng.random(4); P.append([kx + 120 + u * (820 + 14 * t), 120 - 150 * A[0] + 190 * abs(u) ** 1.7 + 6 * np.sin(t + i), (A[1] - .5) * 160, (100 + 95 * A[2]) * (1 - .25 * abs(u))])
    fl = max(0, np.sin(t * 9) * np.sin(t * 23 + 1)) ** 2 if t else .7
    K, D = kluby(np.array(P, F32), W, H, ['#0c0814', '#1e1424', '#40293a', '#7a4648', '#c87a58', '#ffc480'], L=(-.80, .10, .32), seed=3, kids=((15, .42), (11, .42)), amb=.07, bump=1.1, iw=3, heat=[(kx, ky + 30, 300, 1.5, '#ff6a1e'), (kx - 60, ky - 470, 230, .25 + 1.1 * fl, '#b0a0ff'), (kx + 260, ky - 760, 260, .15 + .8 * fl, '#a898ff')]); return K
@mesto
def tonga_dym(): sv('tonga_1', dym_tonga(0))
@mesto
def dym_kadry():
    """столб в движении: 42 рисунка через кадр → public/al/k5d (не в git)"""
    D = OUT + '../k5d/'; os.makedirs(D, exist_ok=True); a, b = int(os.environ.get('A', 0)), int(os.environ.get('B', 42))
    for i in range(a, b, 1): k = dym_tonga(i / 15 + .001); save(k, f'{D}{i}.webp', 82)
@mesto
def orbita():
    """вулкан из космоса: зонтик пепла и ударная волна над океаном"""
    o = np.zeros((H, W, 4), F32); o[..., 3] = 1; o[..., :3] = nebo(['#04050e', '#070a1c', '#0c1230'], 5, 900, hor=2080, mlech=.5)[..., :3]; R0 = 2300; cx, cy = 700, 2900; d = np.hypot(xx - cx, yy - cy); el = np.clip(1 - (d / R0) ** 2, 0, 1); Zs = np.sqrt(el); M = np.clip((R0 - d) * .7, 0, 1); lat = np.arcsin(np.clip((yy - cy) / R0, -1, 1)); N = np.stack([(xx - cx) / R0, (yy - cy) / R0, Zs], -1); l = np.array([-.55, -.62, .55], F32); lam = np.clip(N @ (l / np.linalg.norm(l)), 0, 1)
    X, Y = (xx - cx) / (Zs * .5 + .35), (yy - cy) / (Zs * .5 + .35); big = noise(4200, 4200, 700, 420, 3, 8, .58); sm = lambda A, k: cv2.remap(A, np.clip(X * k + 2100, 0, 4198).astype(F32), np.clip(Y * k + 4100, 0, 4198).astype(F32), cv2.INTER_LINEAR); c = sm(big, .5); v = .18 + lam * .62 + (noise(W, H, 60, 24, 4, 5) - .5) * .16; C = pal(['#061028', '#0c2656', '#1a5a96', '#3aa0c0', '#a0e8e0'], ton(mazok(v, .2, 14, 2, .06), 6, .4)); vx, vy = 700, 1190; dx, dy = (xx - vx) / 1.0, (yy - vy) / .62; rd = np.hypot(dx, dy)
    for k, (rr, w, a) in enumerate([(430, 10, .5), (560, 8, .38), (720, 7, .26), (900, 6, .16)]): C = 1 - (1 - C) * (1 - (np.exp(-((rd - rr) / w) ** 2) * a)[..., None] * hx('#d8f0ff'))
    sh = step(c, .52, .60); C = C * (1 - .35 * np.roll(sh, (14, 10), (0, 1))[..., None]); cg = cv2.GaussianBlur(c, (0, 0), 2) * 420; cv_ = .30 + lam * .42 - (cv2.Sobel(cg, cv2.CV_32F, 1, 0) + cv2.Sobel(cg, cv2.CV_32F, 0, 1)) / 8 * -.16 + (noise(W, H, 40, 30, 9, 4) - .5) * .5; cl = pal(['#3a4a78', '#7a94c0', '#c8d8ea', '#ffffff'], ton(cv_, 6, .4)); C = C * (1 - sh[..., None] * .92) + cl * sh[..., None] * .92; o[..., :3] = o[..., :3] * (1 - M[..., None]) + C * M[..., None]; atm = np.exp(-(np.maximum(d - R0, 0) / 60)) * (d > R0) * .8 + np.exp(-((R0 - d) / 90)) * (d <= R0) * .7; screen(o, '#5ab8ff', atm); sv('orbita_0', o)
    u = rd / 372; an = np.arctan2(dy, dx); pn = noise(2048, 1024, 34, 330, 3, 6, .6); st = cv2.remap(pn, ((an / 6.2832 + .5) * 2040).astype(F32), np.clip(u * 700 + 60, 0, 1020).astype(F32), cv2.INTER_LINEAR); cl_ = noise(W, H, 34, 24, 12, 6, .62); rn = u + (st - .5) * .16; hh = 60 * np.sqrt(np.clip(1.04 - rn * rn, 0, 1)) + 10 * np.cos(rn * 30) * np.exp(-((u - .55) / .38) ** 2) + 62 * (cl_ - .5) * (.35 + u) + 30 * (st - .5) * u + 74 * np.exp(-(u / .17) ** 2.4) * (.8 + .5 * cl_)
    hh = cv2.GaussianBlur(hh.astype(F32), (0, 0), 5.5); gx, gy = cv2.Sobel(hh, cv2.CV_32F, 1, 0) / 8, cv2.Sobel(hh, cv2.CV_32F, 0, 1) / 8; vv = .56 + (gx * .62 + gy * .78) * .20 + .10 * (cl_ - .5) - .20 * np.exp(-((u - .24) / .07) ** 2); vv = ton(mazok(vv, .3, 10, 4, .07), 7, .45); K = np.dstack([pal(['#241c30', '#54465a', '#947e88', '#d4bcac', '#fff8ec'], vv), np.ones((H, W), F32)]).astype(F32); K[..., :3] = 1 - (1 - K[..., :3]) * (1 - np.exp(-(u / .11) ** 2)[..., None] * hx('#ff8a4a') * .55)
    rv = noise(W, H, 70, 46, 6, 5); K[..., 3] *= step(1.10 - rd / 372 + (rv - .5) * .5 + (st - .5) * .4, .02, .14); hz = np.exp(-((rd - 400) / 90) ** 2) * (.25 + rv) * .75; T = np.zeros((H, W, 4), F32); T[..., :3] = hx('#f4e8dc'); T[..., 3] = hz; sh_ = cv2.GaussianBlur(np.roll(K[..., 3], (46, 40), (0, 1)), (0, 0), 18) * .55; o2 = np.zeros((H, W, 4), F32)
    for c_, a_ in ((np.broadcast_to(hx('#04102a'), (H, W, 3)), sh_), (T[..., :3], hz), (K[..., :3], K[..., 3])): a_ = a_[..., None]; A_ = a_ + o2[..., 3:] * (1 - a_); o2[..., :3] = (c_ * a_ + o2[..., :3] * o2[..., 3:] * (1 - a_)) / np.maximum(A_, 1e-4); o2[..., 3:] = A_
    sv('orbita_1', o2)
@mesto
def dno():
    """дно океана: дюны ила, лавина, лучи сверху"""
    hor = 900; g = nebo(['#7ae0e0', '#2a9ab8', '#125e90', '#0a3464', '#061c40'], 6, 0, hor=1500); 
    ry = np.zeros((H, W), F32); rng = np.random.default_rng(3)
    for i in range(16): a = rng.uniform(-.34, .34); x0 = 700 + a * 900; w = rng.uniform(16, 70); c = x0 + (yy + 200) * a; ry += np.exp(-((xx - c) / (w * (1 + yy / 700))) ** 2) * rng.uniform(.1, .32)
    screen(g, '#b0fff0', ry * np.exp(-yy / 900)); sv('dno_0', g); n, SS = 900, 9.0
    Z = .9 * hreb(n, SS, 12, 1.6, 1.0, .5, 16) * step(np.mgrid[0:n, 0:n][0].astype(F32) / n, .42, .8) + .10 * noise(n, n, 200, 60, 3, 5) + .035 * np.sin(np.mgrid[0:n, 0:n][0] * .22 + noise(n, n, 160, 160, 5, 4) * 16).astype(F32); R, q = relief(Z.astype(F32), SS, W, H, ['#04142e', '#0a2c50', '#1a5674', '#4a9898', '#b0e8c8'], (4.5, .05, .62, 1100, hor, .5, 9), L=(-.3, .35, .8), fog=('#0e4c7c', 2.2, 7.5, .92), seed=3, gl=.05); sv('dno_1', R)
    P = np.array([[rng.uniform(560, 1500), 1290 + rng.normal() * 40 - 150 * rng.random() ** 2, rng.normal() * 60, rng.uniform(40, 110)] for _ in range(120)], F32); P[:, 1] -= np.clip((P[:, 0] - 700) * .35, 0, 300); K, _ = kluby(P, W, H, ['#0a1e36', '#1c4258', '#4a7070', '#8aa088', '#d0d8a8'], L=(-.3, -.7, .5), seed=6, bump=1, amb=.12); m = cv2.GaussianBlur(K[..., 3], (0, 0), 26); K[..., 3] = np.clip((m - .30) * 1.7, 0, 1) * (.55 + .5 * noise(W, H, 90, 70, 4, 4)); K[..., :3] = np.where(K[..., 3:] > 0, K[..., :3], hx('#2a5a68')); sv('dno_2', K)
@mesto
def pepel():
    """берег под пеплом: серое небо клубами, серое море"""
    hor = 1010; g = nebo(['#1c1a24', '#38323c', '#6a5a5c', '#a88a78', '#e0bc94'], 9, 0, hor=hor + 60); rng = np.random.default_rng(8); P = np.array([[rng.uniform(-50, 1450), 60 + 620 * rng.random() ** 1.2, -300 * rng.random(), rng.uniform(90, 210)] for _ in range(130)], F32); P[:, 3] *= 1 - .55 * P[:, 1] / 700; K, _ = kluby(P, W, H, ['#17141c', '#332c36', '#5c4e54', '#8e7870', '#ccaa8c'], L=(.15, .9, .22), seed=8, bump=1.1, amb=.05); f = 1 - step(yy, 420, 860); K[..., 3] *= f; over(g, K); sv('pepel_0', g)
    s = more(W, H, hor, ['#1a1c26', '#343644', '#5e5c66', '#94887e', '#d8bc98', '#f0dcb8'], sun=(860, 200, .5), hi='#ffe6c0', seed=9); n, SS = 800, 6.0; sv('pepel_1', s); Z = .16 * noise(n, n, 260, 160, 2, 6) + .10 * noise(n, n, 60, 60, 3, 4) * 0 + .05 * noise(n, n, 40, 30, 5, 4); Y = np.mgrid[0:n, 0:n][0].astype(F32) / n; Z -= .5 * step(Y, .30, .52); R, q = relief(Z.astype(F32), SS, W, H, ['#2a2630', '#4e464e', '#7e7070', '#ac988a', '#e0c8ac'], (3, .02, .62, 1050, hor - 40, .35, 5), L=(.35, .5, .55), seed=4, gl=.10, fog=('#a08878', 2, 4, .4)); sv('pepel_2', R)
@mesto
def kavkaz():
    hor = 1060; sv('kavkaz_0', nebo(['#2a4a86', '#5a7ab0', '#a8a0c0', '#f0b8a0', '#ffdca8'], 14, 0, ob=['#8a7aa8', '#d8a0a8', '#ffd0a8', '#fff4d8'], hor=hor + 80, th=.52, pol=(.10, .9), sx=560, sy=170, L=(-.5, .5)))
    n, SS = 1100, 12.; Z = gora('kazbek', 1.6, 0); Y = np.mgrid[0:1200, 0:1200][0].astype(F32) / 1200; Z = 1.7 + (Z - 1.7) * step(Y, .02, .42); R, q = relief(Z, 34., W, H, ['#1e2244', '#3e3a68', '#7a5a80', '#c8807a', '#ffc090'], (18, -9., 2.4, 1750, hor + 20, 9, 42), L=(-.8, -.05, .42), fog=('#d8a8b0', 16, 42, .45), snow=(4.7, ['#4a5488', '#8a90c0', '#f0c8c0', '#fff6e8']), seed=5, gl=.05, n=1800); sv('kavkaz_1', R)
    Z = .55 * noise(n, n, 420, 420, 3, 6) + .10 * hreb(n, SS, 8, 1.4, 1, .3, 8)
    def les(z, U, V, q, C, N, v): t = noise(W, H, 15, 11, 6, 3) + (noise(W, H, 200, 80, 2, 4) - .5) * .9; s = step(t, .50, .56) * step(q, 1.6, 2.3); c = pal(['#141c22', '#26382c', '#4a5c34', '#a08a3a'], v * .9 + (t - .5) * .7); return C * (1 - s[..., None]) + c * s[..., None]
    R, q = relief(Z.astype(F32), SS, W, H, ['#2a2a26', '#4c4c2c', '#80742e', '#c49a3e', '#ffd070'], (6, .1, 1.06, 1150, hor - 60, .8, 7), L=(-.7, .0, .5), fog=('#e0a890', 3.0, 7.2, .6), seed=6, gl=.12, extra=les); sv('kavkaz_2', R)
@mesto
def alatau():
    """Алматы зимней ночью: хребет под Луной"""
    hor = 1120; g = nebo(['#04060f', '#0a1228', '#182448', '#2c3a68', '#4a5080'], 3, 800, mlech=.45, hor=hor + 60); lx, ly = 860, 520; screen(g, '#8aa4e8', glow((H, W), lx, ly, 560, 1.1) * .62); stavit(g, luna(118), lx, ly); o = oblaka(['#0c142c', '#2a3a66', '#6a80b8', '#d0dcff'], 27, L=(.4, -1), th=.55, pol=(.20, .72), sx=620, sy=110, hor=hor); over(g, o); sv('alatau_0', g)
    Z = gora('alatau', 1.75); R, q = relief(Z, 44., W, H, ['#070b1a', '#141d3c', '#2c3a66', '#5c70a4', '#a8bce8'], (23, -3., 1.9, 2300, hor + 70, 7, 46), L=(.62, .10, .5), fog=('#33436e', 16, 46, .42), snow=(2.6, ['#142046', '#36497e', '#8ca4d8', '#eef4ff']), seed=5, gl=.05, n=1800); sv('alatau_1', R)
    T = tuman(1080, 1420, '#8a9ac8', .75, 4); sv('alatau_t', T)
@mesto
def zima():
    """зимняя степь: заструги, огромная Луна у горизонта"""
    hor = 1150; g = nebo(['#070a1c', '#141a3e', '#2e2c60', '#6a4878', '#c07a80', '#f0b090'], 13, 500, hor=hor + 40); screen(g, '#ffd8b8', glow((H, W), 640, 830, 680, 1.2) * .5); stavit(g, luna(330, 12, ('#5a3a5e', '#a8707a', '#e8b090', '#ffe0b0', '#fffae6'), (-.35, -.45, .82)), 640, 830); over(g, oblaka(['#2a2450', '#6a4a78', '#c88a88', '#ffdcb4'], 33, L=(0, -1), th=.60, pol=(.45, 1.0), sx=900, sy=46, hor=hor)); sv('zima_0', g)
    n, SS = 1000, 10.; y, x = np.mgrid[0:n, 0:n].astype(F32) / n; w = noise(n, n, 260, 110, 3, 6); Z = .30 * noise(n, n, 420, 200, 7, 4) + .085 * np.abs(np.sin((y * 34 + w * 7 + x * 5))) ** .7 * noise(n, n, 160, 60, 9, 3) + .25 * step(y, .55, .95) * noise(n, n, 380, 380, 8, 4)
    R, q = relief(Z.astype(F32), SS, W, H, ['#1c2048', '#3a3e78', '#6c6ca8', '#c49cb0', '#ffe0c4'], (5, .1, .66, 1100, hor - 20, .45, 9), L=(-.25, .8, .26), fog=('#b07a90', 3.5, 9, .55), seed=7, gl=.05); sv('zima_1', R)
@mesto
def yurta():
    hor = 1210; g = nebo(['#03040c', '#080d22', '#121a3c', '#24305e', '#3e4470'], 17, 1500, mlech=1.0, hor=hor + 40); sv('yurta_0', g); Z = gora('hantengri', 1.35); Y = np.mgrid[0:1200, 0:1200][0].astype(F32) / 1200; Z = 4.3 + (Z - 4.3) * step(Y, .02, .42); R, q = relief(Z, 34., W, H, ['#060916', '#101833', '#223056', '#4a5e90', '#90a8d8'], (17, -8., 5.0, 2000, hor - 110, 8, 42), L=(.6, .12, .5), fog=('#1c2850', 14, 38, .5), snow=(4.9, ['#142046', '#33467a', '#8ea4dc', '#eef4ff']), seed=7, gl=.05, n=1800); R[1320:, :, 3] = 0; sv('yurta_1', R)
    n, SS = 900, 6.; y, x = np.mgrid[0:n, 0:n].astype(F32) / n; Z = .26 * noise(n, n, 380, 300, 4, 6) + .05 * noise(n, n, 60, 40, 5, 4) + .22 * step(y, .4, .9) * noise(n, n, 300, 300, 6, 4); R, q = relief(Z.astype(F32), SS, W, H, ['#0a1024', '#1a2448', '#34467a', '#6a80b8', '#c8d8ff'], (3, .05, .52, 1000, hor - 60, .4, 5.4), L=(.6, .2, .4), fog=('#2a3a6a', 2.4, 5.4, .5), seed=8, gl=.06); sv('yurta_2', R)
@mesto
def kanyon():
    """каньон: слоистые стены, костёр внизу"""
    hor = 760; g = nebo(['#0a0e2a', '#241c4e', '#5c2e66', '#b84a5e', '#ff8a58'], 41, 420, ob=['#38225a', '#8a3a66', '#e06a58', '#ffb878'], hor=hor + 160, L=(.3, 1), th=.55, pol=(.15, .98), sx=700, sy=90); sv('kanyon_0', g); n, SS = 1300, 9.; y, x = np.mgrid[0:n, 0:n].astype(F32) / n * SS; w = noise(n, n, 330, 330, 5, 6, .55); c = x - 4.5 - .75 * np.sin(y * .95 + .4) - (w - .5) * 1.5; a = np.abs(c); h = step(a, .42, 1.95); sp = noise(n, n, 90, 90, 8, 4); h = h * (.75 + .5 * w) + (sp - .5) * .28 * step(a, .6, 1.4); t = h * 9; h = (np.floor(t) + step(t - np.floor(t), .55, .95)) / 9 * .8 + h * .2; Z = eroz((h * 1.75).astype(F32), 7, .22, 3) + .02 * noise(n, n, 30, 30, 2, 3)
    def sloi(z, U, V, q, C, N, v): b = np.sin(z * 58 + noise(W, H, 220, 40, 3, 3) * 5); s = step(b, .1, .5) * step(1 - N[..., 2], .10, .45) * .55; return C * (1 - s[..., None]) + pal(['#2a0e22', '#5a2030', '#a83e36', '#f0885a', '#ffd098'], v * 1.1)  * s[..., None]
    R, q = relief(Z, SS, W, H, ['#1c0e26', '#46203a', '#8a3a40', '#d06a4a', '#ffb470'], (4.5 + .75 * np.sin(.4) - .1, .15, .95, 900, hor, .35, 8.6), L=(.75, .35, .5), fog=('#c0506a', 2.6, 8, .62), seed=7, gl=.06, extra=sloi); sv('kanyon_1', R)
@mesto
def nadoblak():
    """над облаками на рассвете — для самолёта"""
    hor = 980; g = nebo(['#1a2e74', '#3c5cac', '#8a90c8', '#f0a8a8', '#ffd098', '#fff0c0'], 51, 90, hor=hor + 40); screen(g, '#fff0b0', glow((H, W), 930, hor - 40, 420, 1.0) * .95); sv('nadoblak_0', g); rng = np.random.default_rng(4); A = []
    for i in range(420): q = rng.random() ** 1.7; yv = hor + 30 + 1080 * q ** 1.25; s = 20 + 210 * q ** 1.0; A.append([rng.uniform(-150, W + 150), yv + s * .4, -1600 + yv * 1.5 + rng.normal() * s * .2, s * rng.uniform(.6, 1.15)])
    A = np.array(A, F32); K, _ = kluby(A, W, H, ['#5a5aa0', '#8c80bc', '#d8a4bc', '#ffd0b0', '#fffae0'], L=(.55, -.62, .30), seed=5, bump=.8, amb=.10, ink='#3a2c5e', iw=2.4); f = (1 - step(yy, hor, hor + 420))[..., None] * .55; K[..., :3] = K[..., :3] * (1 - f) + hx('#ffc8a8') * f; sv('nadoblak_1', K)
@mesto
def tor():
    """Торонто с озера: сиреневый вечер, вода с отражением огней"""
    hor = 1255; sv('tor_0', nebo(['#121238', '#2e2a68', '#6e4490', '#c8648a', '#ff9a78', '#ffd09a'], 61, 260, ob=['#4a3476', '#9a5490', '#f08a80', '#ffd0a0'], hor=hor + 60, L=(-.3, .9), th=.54, pol=(.08, .85), sx=760, sy=120)); s = more(W, H, hor, ['#0c0c2c', '#1e1e50', '#46387a', '#94588e', '#f08a7e', '#ffc89a'], seed=14, hi='#ffd080'); sv('tor_3', s)
    rng = np.random.default_rng(3); A = np.zeros((H, W), F32)
    for i in range(130): x = rng.normal(740, 330); w = rng.uniform(3, 11); A += np.exp(-((xx - x) / (w * (1 + np.maximum(yy - hor, 0) / 260))) ** 2) * rng.uniform(.3, 1) * np.exp(-np.maximum(yy - hor, 0) / rng.uniform(120, 420))
    rv = noise(W, H, 60, 9, 5, 3); A *= (yy > hor) * step(rv, .40, .62); sv('tor_4', np.dstack([np.broadcast_to(hx('#ffc870'), (H, W, 3)), np.clip(A, 0, .85)]).astype(F32))
@mesto
def korabl():
    hor = 1130; g = nebo(['#24407c', '#4a70a8', '#8aa4c4', '#e0c0b4', '#ffe0b0'], 71, 0, ob=['#6a7aa8', '#b09cb4', '#ffc8a8', '#fff2d8'], hor=hor + 60, L=(-.5, .6), th=.50, pol=(.05, .9), sx=560, sy=210); screen(g, '#ffe8b0', glow((H, W), 330, hor - 60, 300, 1.1) * .8); sv('korabl_0', g); s = more(W, H, hor, ['#0e2440', '#1c4666', '#3e7a92', '#88a8ac', '#e8c8a8', '#fff0d0'], sun=(330, 130, .8), seed=16, wv=1.25); sv('korabl_1', s)
if __name__ == '__main__':
    for n in sys.argv[1:] or [k for k in S if k != 'dym_kadry']: t = time.time(); S[n](); print(n, round(time.time() - t, 1))

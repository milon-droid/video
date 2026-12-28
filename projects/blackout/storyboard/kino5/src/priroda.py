"""Рисованная природа с объёмом (28.12, отзыв «горы плоские, частицы вулкана — позор»): рельеф, море, клубы дыма.
Всё считается как объём (высота, глубина, нормаль, свет, тень), потом красится палитрой мазком и обводится тушью — манера ролика про ЭМИ.
Холст 1400×2080, начало кадра (160,80), как у kist.js. Картинки — float RGBA (0…1), прямая альфа."""
import numpy as np, cv2
from numba import njit, prange
W, H = 1400, 2080
hx = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)], np.float32)
def pal(cols, v):
    C = np.stack([hx(c) for c in cols]); v = np.clip(v, 0, 1) * (len(cols) - 1); i = np.minimum(v.astype(int), len(cols) - 2); f = (v - i)[..., None]; return (C[i] * (1 - f) + C[i + 1] * f).astype(np.float32)
def noise(w, h, sx, sy, seed, oct=5, g=.5):
    r = np.random.default_rng(seed); o = np.zeros((h, w), np.float32); a = 1; s = 0
    for k in range(oct):
        nx, ny = max(2, int(w / sx * 2 ** k) + 3), max(2, int(h / sy * 2 ** k) + 3)
        if nx > w or ny > h: break
        o += a * cv2.resize(r.random((ny, nx), np.float32), (w, h), interpolation=cv2.INTER_CUBIC); s += a; a *= g
    return o / s
def step(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def over(dst, src, a=None):
    a = src[..., 3:] if a is None else a[..., None]; dst[..., :3] = dst[..., :3] * (1 - a) + src[..., :3] * a; return dst
def screen(dst, col, a): c = hx(col) if isinstance(col, str) else col; dst[..., :3] = 1 - (1 - dst[..., :3]) * (1 - np.clip(c * a[..., None], 0, 1)); return dst
def glow(shape, x, y, r, p=2.0):
    yy, xx = np.mgrid[0:shape[0], 0:shape[1]].astype(np.float32); return np.exp(-(((xx - x) ** 2 + (yy - y) ** 2) / r ** 2) ** (p / 2) * 2.2)
def mazok(v, ang, L=26, seed=3, k=.16):
    """щетина: шум, вытянутый вдоль направления, сдвигает тон — край тона рвётся мазком"""
    n = np.random.default_rng(seed).random(v.shape, np.float32); K = np.zeros((L * 2 + 1, L * 2 + 1), np.float32); c, s = np.cos(ang), np.sin(ang)
    cv2.line(K, (int(L - c * L), int(L - s * L)), (int(L + c * L), int(L + s * L)), 1, 2); K /= K.sum(); m = cv2.filter2D(n, -1, K); m = (m - m.mean()) / (m.std() + 1e-6); return v + m * k * .5
def ton(v, n=5, m=.55):
    """ступени тона с мягким краем: живопись, а не гладкий 3D-градиент"""
    q = v * n; f = q - np.floor(q); return (1 - m) * v + m * (np.floor(q) + step(f, .32, .68)) / n

# ── клубы ──
@njit(parallel=True, fastmath=True, cache=True)
def _shar(P, D, I, w, h):
    B = 24; bh = h // B + 1
    for b in prange(bh):
        y0, y1 = b * B, min(h, b * B + B)
        for k in range(P.shape[0]):
            x, y, z, r = P[k, 0], P[k, 1], P[k, 2], P[k, 3]
            if y + r < y0 or y - r >= y1: continue
            for j in range(max(y0, int(y - r)), min(y1, int(y + r) + 1)):
                dy = j - y; q = r * r - dy * dy
                if q <= 0: continue
                s = np.sqrt(q)
                for i in range(max(0, int(x - s)), min(w, int(x + s) + 1)):
                    d = q - (i - x) ** 2
                    if d > 0:
                        v = z + np.sqrt(d)
                        if v > D[j, i]: D[j, i] = v; I[j, i] = k
def deti(P, n, kr, rng, up=.25):
    """на каждый клуб — клубы поменьше по поверхности к зрителю"""
    m = len(P); u = rng.random((m, n)); a = rng.random((m, n)) * 2 * np.pi; ct = u ** .7; st = np.sqrt(1 - ct ** 2); R = P[:, 3:4]
    rr = R * kr * rng.uniform(.55, 1.25, (m, n)); k = .84
    return np.stack([P[:, 0:1] + R * k * st * np.cos(a), P[:, 1:2] + R * k * st * np.sin(a) - R * up * .3, P[:, 2:3] + R * k * ct * .9, rr], -1).reshape(-1, 4)
def kluby(P, w, h, cols, L=(-.5, -.55, .55), seed=1, iw=3.2, ink='#120c18', heat=None, hc='#ff7a2a', kids=((15, .42), (9, .4)), amb=.12, rez=1.0, bump=.5, mg=0):
    """P: [x,y,z,r]. heat: список (x,y,радиус,сила,цвет) — свет изнутри (лава, молния)."""
    rng = np.random.default_rng(seed); A = [P]; q = P
    for n, k in kids: q = deti(q, n, k, rng); A.append(q)
    A = np.concatenate(A).astype(np.float32); D = np.full((h, w), -1e6, np.float32); I = np.full((h, w), -1, np.int32); _shar(A, D, I, w, h); M = I >= 0
    s = float(np.median(P[:, 3])); base = np.where(M, D, 0); m = M.astype(np.float32)
    bl = lambda k: cv2.GaussianBlur(base, (0, 0), k) / np.maximum(cv2.GaussianBlur(m, (0, 0), k), 1e-3)
    nz = noise(w, h, 46 * rez, 46 * rez, seed + 5, 4); D1 = np.where(M, bl(1.4 * rez) + nz * s * .05 * bump, 0); D2 = np.where(M, bl(max(2, s * .13)), 0)
    def nor(d, k): gx = cv2.Sobel(d, cv2.CV_32F, 1, 0, ksize=3) / 8 * k; gy = cv2.Sobel(d, cv2.CV_32F, 0, 1, ksize=3) / 8 * k; n = np.stack([-gx, -gy, np.ones_like(gx)], -1); return n / np.linalg.norm(n, axis=-1, keepdims=True)
    n1, n2 = nor(D1, .8), nor(D2, .95); l = np.array(L, np.float32); l /= np.linalg.norm(l); lam = np.clip(.42 * (n1 @ l) + .58 * (n2 @ l), -1, 1)
    ao = np.clip((np.where(M, bl(s * .30), 0) - D1) / (s * .55), 0, 1); v = amb + .80 * np.clip(lam * .5 + .5, 0, 1) ** 1.55 * 1.12 - .34 * ao; v = mazok(v, -.6, 9, seed, .07); v = ton(v, 6, .45)
    C = pal(cols, v)
    if heat is not None:
        yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
        for x, y, r, a, c in heat:
            dx, dy = x - xx, y - yy; d = np.sqrt(dx * dx + dy * dy) + 1; f = np.clip((n1[..., 0] * dx + n1[..., 1] * dy) / d * .8 + .35, 0, 1) * np.exp(-(d / r) ** 1.4) * a * (1 - .5 * ao); C = 1 - (1 - C) * (1 - np.clip(hx(c) * f[..., None], 0, 1)); C = C + (hx('#fff2c0') * np.clip(f - .75, 0, 1)[..., None] * .9)
    # тушь: перепад глубины между клубами + край
    er = cv2.dilate(D * m + (1 - m) * (-1e4), np.ones((3, 3))) - np.where(M, D, -1e4); e = np.where(M, step(er, s * .16, s * .42), 0).astype(np.float32); e = cv2.GaussianBlur(e, (0, 0), iw * .32) * 1.5; wv = noise(w, h, 60, 60, seed + 9, 3); e = np.clip(e * step(wv, .3, .62) * 1.2, 0, .8)
    C = C * (1 - e[..., None]) + hx(ink) * e[..., None]; al = cv2.GaussianBlur(m, (0, 0), 1.1 * rez); al = np.clip(al * 1.6 - .3, 0, 1); return np.dstack([np.clip(C, 0, 1), al]).astype(np.float32), np.where(M, D, -1e6)

# ── рельеф: камера смотрит на карту высот ──
@njit(parallel=True, fastmath=True, cache=True)
def _rel(Z, S, w, h, cx, cy, cz, f, hor, near, far, n, sx):
    out = np.full((h, w), -1.0, np.float32); U = np.zeros((h, w), np.float32); V = np.zeros((h, w), np.float32); m = Z.shape[0]
    for i in prange(w):
        top = float(h); q = near
        for k in range(n):
            q = near * (far / near) ** (k / n); X = cx + (i - w / 2) * q / f; Y = cy + q; u = X / S * m; v = Y / S * m
            if u < 1 or v < 1 or u >= m - 2 or v >= m - 2: continue
            a, b = int(u), int(v); p, r = u - a, v - b; z = (Z[b, a] * (1 - p) + Z[b, a + 1] * p) * (1 - r) + (Z[b + 1, a] * (1 - p) + Z[b + 1, a + 1] * p) * r
            y = hor - (z - cz) * f / q
            if y < top:
                for j in range(max(0, int(y)), int(min(top, h))): out[j, i] = q; U[j, i] = u; V[j, i] = v
                top = max(y, 0.0)
    return out, U, V
def eroz(Z, it=60, k=.22, seed=1):
    """простая водная эрозия: сток по уклону режет промоины"""
    Z = Z.copy(); n = Z.shape[0]; rng = np.random.default_rng(seed)
    return _ero(Z.astype(np.float32), n, it * n * n // 60, rng.integers(1 << 30), k)
@njit(fastmath=True, cache=True)
def _ero(Z, n, drops, seed, k):
    np.random.seed(seed)
    for _ in range(drops):
        x, y = np.random.random() * (n - 3) + 1, np.random.random() * (n - 3) + 1; dx = dy = 0.0; sed = 0.0; v = 1.0; wa = 1.0
        for s in range(46):
            i, j = int(x), int(y); fx, fy = x - i, y - j; a, b, c, d = Z[j, i], Z[j, i + 1], Z[j + 1, i], Z[j + 1, i + 1]; gx = (b - a) * (1 - fy) + (d - c) * fy; gy = (c - a) * (1 - fx) + (d - b) * fx; h0 = (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
            dx = dx * .3 - gx; dy = dy * .3 - gy; l = np.sqrt(dx * dx + dy * dy)
            if l < 1e-9: break
            dx /= l; dy /= l; x += dx; y += dy
            if x < 1 or y < 1 or x >= n - 2 or y >= n - 2: break
            I, J = int(x), int(y); gX, gY = x - I, y - J; h1 = (Z[J, I] * (1 - gX) + Z[J, I + 1] * gX) * (1 - gY) + (Z[J + 1, I] * (1 - gX) + Z[J + 1, I + 1] * gX) * gY; dh = h1 - h0; cap = max(-dh, .0004) * v * wa * 5
            if sed > cap or dh > 0: q = min(dh, sed) if dh > 0 else (sed - cap) * .3; sed -= q
            else: q = -min((cap - sed) * k, -dh)
            if q > 0 or q < 0:
                Z[j, i] += q * (1 - fx) * (1 - fy); Z[j, i + 1] += q * fx * (1 - fy); Z[j + 1, i] += q * (1 - fx) * fy; Z[j + 1, i + 1] += q * fx * fy
                if q < 0: sed -= q
            v = np.sqrt(max(0.0, v * v - dh * 4)); wa *= .985
    return Z
def relief(Z, S, w, h, cols, cam, L=(-.6, .25, .5), fog=None, snow=None, tint=None, seed=1, iw=3., ink='#120c18', kz=1.0, n=1500, extra=None, gl=.16):
    """cam: (cx, cy, cz, f, hor, near, far); Y растёт от камеры. fog: (цвет, даль0, даль1, сила). snow: (высота, палитра). extra(Zs,U,V,depth,C)->C"""
    cx, cy, cz, f, hor, near, far = cam; q, U, V = _rel(Z.astype(np.float32), S, w, h, cx, cy, cz, f, hor, near, far, n, 0.); M = (q > 0) & (V > 3) & (U > 3) & (U < Z.shape[0] - 5); px = S / Z.shape[0]
    gx = cv2.Sobel(Z, cv2.CV_32F, 1, 0, ksize=3) / 8 / px * kz; gy = cv2.Sobel(Z, cv2.CV_32F, 0, 1, ksize=3) / 8 / px * kz; g = lambda A: cv2.remap(A.astype(np.float32), U, V, cv2.INTER_LINEAR)
    N = np.stack([-g(gx), -g(gy), np.ones((h, w), np.float32)], -1); N /= np.linalg.norm(N, axis=-1, keepdims=True); l = np.array(L, np.float32); l /= np.linalg.norm(l)
    # тень рельефа от солнца
    sh = np.ones_like(Z); lh = np.hypot(l[0], l[1]) + 1e-6; mx = Z.copy(); st = 2
    for k in range(1, 60): d = k * st; sh_ = np.roll(np.roll(Z, int(round(-l[1] / lh * d)), 0), int(round(-l[0] / lh * d)), 1) - d * px * l[2] / lh; mx = np.maximum(mx, sh_)
    sh = 1 - step(mx - Z, 0, .03 * S * .1); cav = Z - cv2.GaussianBlur(Z, (0, 0), 9); cav = np.clip(cav / (cav.std() + 1e-6), -2, 2)
    v = .14 + .80 * np.clip(N @ l, 0, 1) * (.35 + .65 * g(sh)) + .055 * g(cav); v = mazok(v, 1.2, 14, seed, gl); v = ton(v, 5, .5); C = pal(cols, v); zz = g(Z)
    if snow: s = step(zz + .10 * snow[0] * g(cav) * .35 + (N[..., 2] - .7) * .5 * snow[0], snow[0] * .96, snow[0] * 1.06); C = C * (1 - s[..., None]) + pal(snow[1], v * 1.08) * s[..., None]
    if extra: C = extra(zz, U, V, q, C, N, v)
    lq = np.log(np.where(M, q, far * 3)); e = lq - cv2.erode(lq, np.ones((3, 3))); e = step(e, .03, .10).astype(np.float32); e = np.clip(cv2.GaussianBlur(e, (0, 0), iw * .34) * 1.7, 0, .85)
    if fog: a = step(q, fog[1], fog[2]) * fog[3]; C = C * (1 - a[..., None]) + hx(fog[0]) * a[..., None]; e *= (1 - a * .75)
    C = C * (1 - e[..., None]) + hx(ink) * e[..., None]; m = np.clip(cv2.GaussianBlur(M.astype(np.float32), (0, 0), .9) * 1.5 - .25, 0, 1); return np.dstack([np.clip(C, 0, 1), m]).astype(np.float32), q

def more(w, h, hor, cols, sun=None, t=0., seed=3, f=900, hi='#ffe9b0', wv=1.0, k=1.0):
    """море в перспективе: волны, гребни, дорожка света. sun=(x, ширина, сила)"""
    y = np.arange(h, dtype=np.float32)[:, None]; d = 260. / np.maximum(y - hor, .6); X = (np.arange(w, dtype=np.float32)[None] - w / 2) * d / f * 3; Z = np.broadcast_to(d, (h, w)); X = np.broadcast_to(X, (h, w)); nm = 2048; rr = noise(nm, nm, 256, 64, seed, 6, .55); r2 = noise(nm, nm, 200, 90, seed + 7, 6, .6)
    zk = lambda q: np.abs((q + 700) % (2 * nm - 4) - (nm - 2)).astype(np.float32)  # зеркалом — без шва
    s = lambda A, a, b, ox, oy: cv2.remap(A, zk(X * a + ox), zk(Z * b + oy), cv2.INTER_LINEAR)
    H1 = s(rr, 150, 420, t * 16, t * 22 + 40) + .6 * s(r2, 330, 900, -t * 24, t * 40) + .22 * s(r2, 900, 2600, t * 50, -t * 60) * np.clip((y - hor) / (h - hor), 0, 1) - .1 ; H2 = np.roll(H1, -2, 0); sl = (H1 - H2) * wv * np.clip((y - hor) / 160, .25, 3); far_ = np.clip((y - hor) / (h - hor), 0, 1); v = .62 - .42 * far_ ** .55 + sl * 2.4 + (H1 - .8) * .5; v = ton(mazok(v, 0, 16, seed, .10), 6, .55); C = pal(cols, v * k)
    if sun: x0, sw, a = sun; wd = sw * (.35 + 1.5 * far_); g = np.exp(-((np.arange(w)[None] - x0) / wd) ** 2) * step(sl * 3 + (H1 - .8) + .12 * (1 - far_), .02, .16) * a; C = C * (1 - g[..., None]) + hx(hi) * g[..., None]
    cr = step(H1, 1.02, 1.12) * step(sl, .0, .05) * np.clip(far_ * 2.4, 0, 1) * .55; C = C * (1 - cr[..., None]) + hx(cols[-1]) * cr[..., None]; m = (y >= hor).astype(np.float32) * np.ones((1, w), np.float32); return np.dstack([np.clip(C, 0, 1), m]).astype(np.float32)
def load(p, w=W, h=H):
    from PIL import Image; a = np.asarray(Image.open(p).convert('RGBA').resize((w, h), Image.LANCZOS), np.float32) / 255; return a.copy()
def save(a, p, q=90):
    from PIL import Image; b = (np.clip(a, 0, 1) * 255 + .5).astype(np.uint8); Image.fromarray(b[..., :3] if a.shape[2] == 3 else b).save(p, quality=q)

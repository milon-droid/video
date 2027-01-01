"""Огонь, искры, раскрытия, дым, волна звука поверх 3D. Всё считается от времени t, поэтому любой кадр можно взять отдельно.
Сцена рисует в Sloy (свет + дым), sved() накладывает на кадр. Точки мира проходят через камеру Blender (cam.json)."""
import math, numpy as np, cv2
W, H = 720, 1280; G = 9.8
cl = lambda x, a=0., b=1.: min(b, max(a, x)); ss = lambda t, a, b: (lambda u: u * u * (3 - 2 * u))(cl((t - a) / max(b - a, 1e-6)))
KR, ZE, SI, ZO, BE = (1, .07, .06), (.10, 1, .22), (.13, .32, 1), (1, .55, .14), (1, .93, .80)      # цвета — RGB 0..1
def fib(n, seed=0):
    r = np.random.RandomState(seed); i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = math.pi * (1 + 5 ** .5) * i; p = np.stack([np.cos(th) * np.sin(ph), np.sin(th) * np.sin(ph), np.cos(ph)], 1) + r.normal(0, .05, (n, 3)); return p * r.uniform(.90, 1.05, (n, 1))
class Cam:
    def __init__(s, m, f): s.m = np.array(m, float); s.f = f
    def __call__(s, P):
        P = np.atleast_2d(np.asarray(P, float)); q = P @ s.m[:3, :3].T + s.m[:3, 3]; z = np.maximum(-q[:, 2], 1e-3); return np.stack([W / 2 + s.f * q[:, 0] / z, H / 2 - s.f * q[:, 1] / z], 1), np.where(-q[:, 2] > 1e-2, z, -1)
    def px(s, P, r): q, z = s(P); return q[0], s.f * r / max(z[0], 1e-3)                            # точка и размер r (в единицах мира) в пикселях
_K = {}
def ker(r):
    r = max(2, int(r)); 
    if r not in _K: a = np.arange(-r, r + 1) / r; d = a[None] ** 2 + a[:, None] ** 2; _K[r] = (np.exp(-d * 3.2) * np.clip(1 - d, 0, 1)).astype('f4')
    return _K[r]
class Sloy:
    def __init__(s): s.seg = []; s.fl = np.zeros((H // 2, W // 2, 3), 'f4'); s.sm = np.zeros((H // 2, W // 2), 'f4'); s.sc = np.zeros((H // 2, W // 2, 3), 'f4'); s.white = 0.
    def lines(s, A, B, col, br, w=1.6):                                                          # отрезки: массивы точек n×2, цвет, яркость n
        br = np.broadcast_to(br, (len(A),)); ok = (br > .02) & np.isfinite(A).all(1) & np.isfinite(B).all(1) & (np.abs(A - 400) < 3000).all(1) & (np.abs(B - 400) < 3000).all(1)
        col = np.broadcast_to(np.asarray(col, 'f4'), (len(A), 3)); w = np.broadcast_to(w, (len(A),))
        for i in np.where(ok)[0]: s.seg.append((float(br[i]), A[i], B[i], col[i], float(w[i])))
    def path(s, P, col, br=1., w=3.): P = np.asarray(P, float); s.lines(P[:-1], P[1:], col, br, w)
    def _add(s, buf, x, y, r, v):
        x, y, r = x / 2, y / 2, r / 2
        if not (-r < x < W / 2 + r and -r < y < H / 2 + r) or r > 900: return
        k = ker(r); R = (len(k) - 1) // 2; x0, y0 = int(round(x)) - R, int(round(y)) - R; a, b = max(0, x0), max(0, y0); c, d = min(W // 2, x0 + 2 * R + 1), min(H // 2, y0 + 2 * R + 1)
        if c > a and d > b: q = k[b - y0:d - y0, a - x0:c - x0]; buf[b:d, a:c] += q[..., None] * np.asarray(v, 'f4') if buf.ndim == 3 else q * v
    def glow(s, p, r, col, I=1.): s._add(s.fl, p[0], p[1], r, np.asarray(col) * I)
    def smoke(s, p, r, a, col=(.35, .36, .42)):
        s._add(s.sm, p[0], p[1], r, a); s._add(s.sc, p[0], p[1], r, np.asarray(col) * a)
    def flame(s, p, d, L, wd, t, I=1., n=90, seed=0, dym=.0, rate=None):                          # факел: p — пиксель сопла, d — направление, L длина, wd ширина у сопла (px)
        r = np.random.RandomState(seed); life = r.uniform(.5, 1, n); ph = (t * 5.5 / life + r.uniform(0, 1, n)) % 1; cyc = np.floor(t * 5.5 / life + r.uniform(0, 1, n)); j = np.sin(cyc * 12.9898 + np.arange(n) * 78.233) * 43758.5; j = (j - np.floor(j)) * 2 - 1; d = np.asarray(d, float); d = d / (np.hypot(*d) + 1e-9); nrm = np.array([-d[1], d[0]])
        for a, q, lf in zip(ph, j, life):
            x = np.asarray(p) + d * L * a * lf + nrm * q * wd * (.35 + .9 * a) + nrm * math.sin(a * 9 + t * 21) * wd * .16 * a; c = np.array([1.0, .80 - .55 * a, .42 - .42 * a]) * (1 - a) ** 1.15; s._add(s.fl, x[0], x[1], wd * (.9 + 1.3 * a * (1 - .5 * a)), c * .55 * I)
            if dym and a > .5: s.smoke(x + d * L * .6 * (a - .4), wd * 2.6 * a, dym * (1 - a), (.30, .24, .22))
        s._add(s.fl, p[0] + d[0] * L * .14, p[1] + d[1] * L * .14, wd * 1.5, np.array((1, .92, .7)) * 1.1 * I); s._add(s.fl, *(np.asarray(p) + d * L * .3), L * 1.1, np.array((1, .42, .10)) * .22 * I)
    def sparks(s, p, d, L, t, n=40, seed=1, I=1., spread=.5, g=.5, col=ZO, w=1.5, T=.55):        # искры из точки: n летят, каждая рождается заново
        r = np.random.RandomState(seed); pr = r.uniform(.6, 1, n) * T; f0 = r.uniform(0, 1, n); a = (t / pr + f0) % 1; cy = np.floor(t / pr + f0); R = lambda k: (lambda v: v - np.floor(v))(np.sin(cy * 17.17 + np.arange(n) * 3.77 + k * 9.1) * 43758.5)
        an = math.atan2(d[1], d[0]) + (R(1) - .5) * 2 * spread * math.pi; v = L * (.35 + .8 * R(2)); q = lambda u: np.stack([p[0] + np.cos(an) * v * u, p[1] + np.sin(an) * v * u + g * L * u * u], 1); s.lines(q(np.maximum(a - .09, 0)), q(a), col, I * (1 - a) ** .8, w)
def zalp(s, cam, c, R, t, col, n=260, seed=0, g=.10, T=2.6, ch=.42, hvost=7, w=2., zol=False, I=1.):  # раскрытие шара: c — центр в мире, R — радиус, t — время от взрыва
    if t < 0 or t > T * 1.25: return
    D = fib(n, seed); r = np.random.RandomState(seed + 5); life = T * r.uniform(.75, 1.05, n); rad = lambda u: R * (1 - np.exp(-np.maximum(u, 0) * 3.0)); pos = lambda u: np.asarray(c, float) + D * rad(u) - np.array([0, 0, 1]) * R * g * np.maximum(u, 0) ** 2
    br = np.clip((life - t) / (.35 * T), 0, 1) ** .8 * I; tw = np.where(r.uniform(size=n) < .35, .55 + .45 * np.sin(t * 40 + r.uniform(0, 6, n)), 1) if t > T * .5 else 1; br = br * tw; col = np.asarray(col, 'f4'); CC = np.broadcast_to(col, (n, 3)) if col.ndim == 1 else col[np.arange(n) % len(col)]
    k = ch * min(1, .25 + t); Q = [cam(pos(t - k * j / hvost)) for j in range(hvost + 1)]
    for j in range(hvost):
        (a, za), (b, zb) = Q[j], Q[j + 1]; ok = (za > 0) & (zb > 0); s.lines(b[ok], a[ok], CC[ok] * (1 - .25 * j / hvost), (br * (1 - j / hvost) ** 1.5 * (1. if j == 0 else .75))[ok], w * (1.35 - j / hvost))
    a = Q[0][0]; s.lines(a - .01, a + .01, CC * .82 + .18, br, w * 2.1)
    p, pr = cam.px(c, R); f = math.exp(-t * 7); s.glow(p, pr * 1.9, CC[0] * .6 + .1, .9 * f * I); s.glow(p, pr * .5, BE, 1.6 * f * I); s.glow(p, pr * 2.2, CC[0], .20 * math.exp(-t * .9) * (1 - ss(t, T * .7, T)) * I)
    q = np.random.RandomState(seed + 9)
    for _ in range(10): z = q.normal(0, .28, 3); pp, _r = cam.px(np.asarray(c) + z * R * (1 - math.exp(-t * 1.5)), 1); s.smoke(pp, pr * .55, .05 * ss(t, .1, .7) * (1 - ss(t, T * .6, T * 1.2)), np.array((.10, .10, .13)) + np.asarray(CC[0]) * .12 * math.exp(-t))
def hvost(s, cam, fn, t, t0=0., L=1.2, col=ZO, n=34, w=3.4, I=1., dym=.10, isk=True, seed=3):        # след летящего: fn(t) → точка мира
    T = np.linspace(max(t0, t - L), t, n); q, z = cam(np.array([fn(x) for x in T]))
    if len(q) < 2 or t <= t0: return
    a = np.linspace(0, 1, n)[1:]; s.lines(q[:-1], q[1:], col, a ** 1.8 * I, 1 + w * a); p = q[-1]; s.glow(p, 46, (1, .55, .2), .9 * I); s.glow(p, 13, BE, 1.6 * I)
    if dym:
        for i in range(0, n, 2): u = 1 - i / n; s.smoke(q[i] + np.array([14 * u * math.sin(i * 1.7), -10 * u]), 10 + 34 * u, dym * (1 - u) ** .6)
    if isk: d = q[-2] - q[-1]; s.sparks(p, d if np.hypot(*d) > .2 else (0, 1), 90, t, 26, seed, .8 * I, .28, .5)
def sved(f, s, bl=1., gam=1.):                                                                    # f — кадр RGB 0..1, 720×1280
    lin = np.zeros((H, W, 3), np.uint8)
    for b, a, c, col, w in sorted(s.seg, key=lambda q: q[0]): cv2.line(lin, tuple(int(round(v * 16)) for v in a), tuple(int(round(v * 16)) for v in c), tuple(float(v) for v in np.clip(col * b + .10 * max(b - .6, 0), 0, 1) * 255), max(1, int(round(w))), cv2.LINE_AA, 4)
    L = lin.astype('f4') / 255; fl = cv2.resize(s.fl, (W, H), interpolation=cv2.INTER_LINEAR); sm = np.clip(cv2.resize(s.sm, (W, H)), 0, .92)[..., None]; sc = cv2.resize(s.sc, (W, H)) / np.maximum(cv2.resize(s.sm, (W, H)), 1e-4)[..., None]; f = f * (1 - sm) + sc * sm
    hot = np.clip(f - .80, 0, 1) * 1.6 + L * 1.15 + fl * .25; q = cv2.resize(hot, (W // 4, H // 4), interpolation=cv2.INTER_AREA); B = sum(cv2.GaussianBlur(q, (0, 0), g) * k for g, k in ((1.6, .42), (6, .30), (20, .24))); B = cv2.resize(B, (W, H), interpolation=cv2.INTER_CUBIC) * bl
    e = np.maximum(L * 1.15 + fl + np.maximum(B, 0), 0); e = e + np.clip(e.max(2, keepdims=True) - 1.25, 0, 1.2) * .40; out = 1 - (1 - np.clip(f, 0, 1)) * np.exp(-e * 1.35); return np.clip(out + s.white * (1 - out), 0, 1) ** gam
# ---------- что горит в каждом плане. f(s, cam, p, t, D, M): p — точки плана в пикселях
def _v(a, b): return np.asarray(b, float) - np.asarray(a, float)
def rez(s, cam, p, t, D, M):
    if t > M['fit'] + .3: q = ss(t, M['fit'] + .3, D); x = cam((0, -.075, -1.0 + .95 * q))[0][0]; s.sparks(x, (0, -1), 70, t, 26, 2, .9, .9, .7)
def truba(s, cam, p, t, D, M):
    a, v = M['podzh'], M['vylet']; d = p['dulo']; dn = p['dno']
    if a < t < v: q = ss(t, a, v); x = np.array(d) * (1 - q) + np.array(dn) * q + np.array([-26, 0]); s.path([np.array(d) + [-26, 0], x], (1, .4, .1), .5, 2); s.sparks(x, (0, -1), 80, t, 34, 2, 1., .5, .4); s.glow(x, 44, (1, .55, .2), 1.1)
    u = t - v
    if -.05 < u < 1.6:
        k = math.exp(-max(u, 0) * 3.2); s.flame(np.array(d) + [0, 20], (0, -1), 620 * k + 60, 120 * k + 20, t, 1.5 * k, 130, 4); s.glow(d, 620, (1, .5, .15), 1.1 * k); s.sparks(d, (0, -1), 760, max(u, 0), 90, 8, 1.1 * math.exp(-max(u, 0) * 1.3), .22, .55, ZO, 2.4, 1.1)
        if u < .28: s.flame(dn, (0, -1), 420, 78, t, 1.2 * (1 - u / .28), 70, 6)
        for i in range(16): r = np.random.RandomState(i); s.smoke((d[0] + r.normal(0, 60) * (1 + u), d[1] - 60 - 420 * r.uniform(.1, 1) * (1 - math.exp(-max(u, 0) * 3))), 80 + 130 * u, .12 * ss(u, .1, .5), (.34, .25, .21))
        s.white = .5 * math.exp(-max(u, 0) * 16)
def polet(s, cam, p, t, D, M):
    x = p['iskra']; s.sparks(x, (0, 1), 130, t, 40, 2, 1., .35, .5); tb = M['bah']; c = np.array(p['shar'])
    r = np.random.RandomState(3)                                                                # воздух несётся вниз: видно, что шар летит
    for i in range(26): a = (t * r.uniform(1.6, 2.6) + r.uniform()) % 1; xx = r.uniform(0, W); L = r.uniform(60, 190); y = -L + (H + 2 * L) * a; s.lines(np.array([[xx, y]]), np.array([[xx, y + L]]), (.5, .65, 1), .16 if abs(xx - c[0]) < 250 else .30, 1)
    s.glow(c, 900, (1, .62, .25), 1.6 * ss(t, tb - .14, tb)); s.white = ss(t, tb - .08, tb + .02) * .96
def nebo(s, cam, p, t, D, M):                                                                    # a5: золото, потом красный, зелёный, синий на своё слово
    s.white = .9 * math.exp(-t * 9); zalp(s, cam, p3['n0'], 175, t, ZO, 300, 1, T=2.3, w=2.2)
    for k, c, n, sd in (('kr', KR, 'n1', 2), ('ze', ZE, 'n2', 3), ('si', SI, 'n3', 4)): podyom(s, cam, p3[n], t, M[k]); zalp(s, cam, p3[n], 190, t - M[k], c, 340, sd, T=3.0, w=2.4)
def podyom(s, cam, c, t, tb, d=.7):                                                              # искра взлетает к точке раскрытия
    if tb - d < t < tb: u = (t - tb + d) / d; hvost(s, cam, lambda x: np.array(c) - [0, 0, 420 * (1 - cl((x - tb + d) / d)) ** 1.6], t, tb - d, .35, ZO, 14, 2.4, .8, 0, False)
def shkola(s, cam, p, t, D, M):                                                                  # b2: формула 640 м против настоящих 366 м
    fn = lambda x: np.array([0, 700, 640 * (1 - (1 - cl((x - .25) / 1.5)) ** 2)]); a = M['delo']
    s.glow(p['kam'], 120, (1, .5, .2), 1.2 * math.exp(-max(0, t - .25) * 5) * (t > .25)); tr = [fn(x) for x in np.linspace(.25, max(.26, min(t, 1.75)), 30)]; q, _ = cam(tr); k = 1 - .62 * ss(t, a, a + .4); s.lines(q[:-1:2], q[1::2], (.6, .75, 1), k, 3); 
    if t < 1.9: s.glow(q[-1], 40, (.7, .8, 1), 1.1)
    if t > a:
        f2 = lambda x: np.array([0, 700, 366 * (1 - (1 - cl((x - a) / .95)) ** 2)]); q2, _ = cam([f2(x) for x in np.linspace(a, min(t, a + .95), 24)]); s.path(q2, ZO, .95, 4); zalp(s, cam, (0, 700, 366), 192, t - a - .95, KR, 320, 7, T=3.2, w=2.3)
        if t < a + .95: hvost(s, cam, f2, t, a, .5, ZO, 16, 3, 1, .05)
def bashnya(s, cam, p, t, D, M): podyom(s, cam, (0, 420, 192), t, M['bah'], .6); zalp(s, cam, (0, 420, 192), 192, t - M['bah'], KR, 620, 11, g=.06, T=4.6, ch=.5, w=2.6); s.white = .55 * math.exp(-max(t - M['bah'], 0) * 9) * (t >= M['bah'])
def motor(s, cam, p, t, D, M):
    u = ss(t, M['pusk'], M['pusk'] + .2); x = np.array(p['soplo'])
    if u > 0: s.flame(x + [0, 6], (-.10, 1), 560 * u, 46, t, 1.25 * u, 140, 3, .05); s.sparks(x, (-.1, 1), 560, t, 60, 5, .9 * u, .09, .1, ZO, 2, .5)
def palka(s, cam, p, t, D, M):
    for k, t0, uu in (('a', M['pusk'], 'ua'), ('b', M['bez'], 'ub')):
        if t > t0 and -200 < p[k][1] < H + 200: d = _v(p[k], p[uu]); L = np.hypot(*d) + 1e-3; s.flame(p[k], d, 190, 15, t, 1.1, 60, 3); s.sparks(p[k], d, 260, t, 40, 7, .9, .16, .3)
    pass
def telefon(s, cam, p, t, D, M):
    c = p3['vsp']; u = t - M['vsp']; zalp(s, cam, c, 118, u, [KR, KR, ZE], 260, 21, T=3.4, w=1.8); s.white = .35 * math.exp(-max(u, 0) * 8) * (u >= 0)
    if 0 < u:                                                                                    # волна звука: сфера растёт, обод виден как круг
        w = u / (M['zv'] - M['vsp']); q, z = cam(c)
        for j in range(4):
            v = w - .075 * j
            if 0 < v < 1.04: R = 840 * v; th = np.linspace(0, 2 * math.pi, 90); zc = max(z[0] - R * .985, 2.); rp = cam.f * R / math.sqrt(max(z[0] ** 2 - (R * .97) ** 2, 30)); P = np.stack([q[0][0] + rp * np.cos(th), q[0][1] + rp * np.sin(th)], 1); s.path(P, (.55, .80, 1), (.75 - .17 * j) * (1 - ss(v, .8, 1.02)), 3)
def signal2(s, cam, p, t, D, M):                                                                # волна от взрыва за домами докатывается до машины
    tb = M['volna'] - 1.3; c = p3['sal']; zalp(s, cam, c, 46, t - tb, KR, 260, 51, T=2.6, w=1.8); zalp(s, cam, c + np.array([-45, 0, -14]), 30, t - .25, ZO, 220, 52, T=2.2, w=1.6); u = (t - tb) / 1.3
    for j in range(4):
        v = u - .10 * j
        if 0 < v < 1.5: q, z = cam(c); d = math.dist(c, cam_pos(cam)); R = d * .97 * v; rp = cam.f * R / math.sqrt(max(z[0] ** 2 - (R * .97) ** 2, 40)); th = np.linspace(0, 2 * math.pi, 90); s.path(np.stack([q[0][0] + rp * np.cos(th), q[0][1] + rp * np.sin(th)], 1), (.55, .80, 1), (.8 - .17 * j) * (1 - ss(v, .95, 1.3)), 3)
def signal(s, cam, p, t, D, M): pass
signal3 = signal
def cam_pos(cam): m = cam.m; return -m[:3, :3].T @ m[:3, 3]
def burj(s, cam, p, t, D, M):
    a, b = np.array(p['kam']), np.array(p['vsp']); n = 30; x = np.linspace(0, 1, 2 * n)[:, None]; P = a + (b - a) * x; s.lines(P[::2], P[1::2], (.75, .88, 1), .75, 2); zalp(s, cam, p3['vsp'], 105, t + .9, [KR, KR, ZE], 220, 21, T=6., w=1.8); s.glow(a, 30, (1, .7, .3), .8)
def rekord(s, cam, p, t, D, M): pass
def stup(s, cam, p, t, D, M):
    k = ss(t, M['otval'] - .1, M['otval'] + .2)
    if k > 0: L = cam.f * 1.6 / cam(p3['ogon_'] if 'ogon_' in p3 else (0, 0, 5))[1][0]; s.flame(p['ogon'], (0, 1), 3.0 * L * k, .28 * L, t, 1.15, 120, 3, .04); s.sparks(p['ogon'], (0, 1), 3.4 * L, t, 50, 5, .9 * k, .12, .2)
def vbok(s, cam, p, t, D, M):
    k = (1 - ss(t, M['gas'] - .1, M['gas'] + .05)) + ss(t, M['vkl'], M['vkl'] + .15)
    d = np.array(p['og2']) - np.array(p['ogon']); L = np.linalg.norm(d); d = d / max(L, 1)
    if k > .02: s.flame(p['ogon'], tuple(d), 2.1 * L * k, .24 * L, t, 1.2, 130, 3, .04); s.sparks(p['ogon'], tuple(d), 2.2 * L, t, 55, 5, .9 * k, .12, .2)
DG = np.array([(0, 8), (8, 75), (34, 138), (84, 166), (150, 158), (232, 130), (316, 92), (398, 46), (470, 6)], float)          # дуга восьмиступенчатой: сдвиг от столба, высота — схема
def duga_xy(u):
    from scipy.interpolate import CubicSpline
    global _CS
    try: _CS
    except NameError: _CS = CubicSpline(np.linspace(0, 1, len(DG)), DG)
    x, z = _CS(cl(u)); z = 8 + (z - 8) * 1.3; z += 5 * math.sin(u * 8 * 2 * math.pi) * (u > .1); return np.array([-260 + x, 700, max(z, 4)])
def duga(s, cam, p, t, D, M):
    a, b = M['vzlet'], M['hlop']; u = cl((t - a) / (b - a)); N = 8
    if t > a:
        U = np.linspace(0, u, max(3, int(160 * u))); q, _ = cam([duga_xy(x) for x in U]); fz = (U[1:] * N) % 1; s.lines(q[:-1], q[1:], ZO, np.where(fz < .68, .95, .22), np.where(fz < .68, 4, 2))
        if u < 1: on = (u * N) % 1 < .68; s.glow(q[-1], 60 if on else 24, (1, .55, .2), 1.3); s.glow(q[-1], 18, BE, 1.5); d = q[-3] - q[-1]; on and s.sparks(q[-1], d, 110, t, 40, 5, 1, .25, .4)
    zalp(s, cam, p3['fin'], 60, t - b, [ZO, ZE], 130, 31, g=.05, T=2.4, w=1.8)
    if 0 < t - b < 4.2 and 'sravn' not in M:                                                     # звук хлопка идёт к камере
        q, z = cam(p3['fin'])
        for j in range(4):
            v = (t - b) / 1.63 - .12 * j
            if 0 < v < 2.4: rp = 620 * v; th = np.linspace(0, 2 * math.pi, 90); s.path(np.stack([q[0][0] + rp * np.cos(th), q[0][1] + rp * np.sin(th)], 1), (.55, .80, 1), (.7 - .15 * j) * (1 - ss(v, 1.1, 2.2)), 3)
    c = M.get('sravn', 1e9)                                                                      # e1: рядом ракета с палкой
    if t > c:
        e = np.array([-260 + 908 * math.cos(math.radians(58)), 700, 908 * math.sin(math.radians(58))]); f = lambda x: np.array([-260, 700, 8]) + (e - [-260, 700, 8]) * ss(x, c, c + 1.1); q, _ = cam([f(x) for x in np.linspace(c, min(t, c + 1.1), 24)]); s.path(q, (1, .30, .25), .95, 4); t < c + 1.1 and hvost(s, cam, f, t, c, .5, KR, 16, 3, 1, 0); zalp(s, cam, e, 105, t - c - 1.1, [KR, KR, ZE], 260, 21, T=4, w=2)
def sravn(s, cam, p, t, D, M): duga(s, cam, p, t, D, {**M, 'vzlet': -50, 'hlop': -40})
def groza(s, cam, p, t, D, M):                                                                   # e2: молния на своё слово
    for j, (t0, sd, x0) in enumerate(((M['moln'], 3, .60), (M['moln'] + 2.4, 8, .32))):
        u = t - t0
        if not 0 <= u < .9: continue
        k = max(math.exp(-u * 5), .9 * (.14 < u < .2), .7 * (.3 < u < .36)); r = np.random.RandomState(sd); P = [np.array([W * x0, -20.])]
        while P[-1][1] < p['niz'][1] - 10: P.append(P[-1] + [r.normal(0, 24), r.uniform(18, 42)])
        s.path(P, (.80, .86, 1), min(1, 1.1 * k), 5)
        for i in range(4, len(P) - 4, 5):
            B = [P[i]]; dx = r.choice([-1, 1])
            for _ in range(r.randint(4, 9)): B.append(B[-1] + [dx * r.uniform(4, 32), r.uniform(8, 28)])
            s.path(B, (.65, .75, 1), .6 * k, 2)
        for q in P[::3]: s.glow(q, 190, (.45, .55, 1), .16 * k)
        s.white = .28 * k
def fin(s, cam, p, t, D, M):
    for j, (c, x, y, h) in enumerate(((ZO, -210, 0, 470), (KR, 190, 0, 560), (SI, -60, 0, 380), (ZE, 230, 0, 420), (ZO, -160, 0, 600), (KR, 60, 0, 440), (SI, 200, 0, 520))): podyom(s, cam, np.array(p3['n0']) * [1, 1, 0] + [x, y, h], t, .1 + .8 * j); zalp(s, cam, np.array(p3['n0']) * [1, 1, 0] + [x, y, h], 130, t - .1 - .8 * j, c, 240, 40 + j, T=2.4, w=2., I=.85)
def stol(s, cam, p, t, D, M): pass
lunadisk = stol
p3 = {}                                                                                          # точки плана в мире (из cam.json)
def sloy(plan, t, D, M, J, tk=None):                                                      # tk — время камеры, если план ускорен
    i = min(len(J['cam']) - 1, max(0, int(round((t if tk is None else tk) * 30)))); q = J['cam'][i]; cam = Cam(q['m'], q['f']); p3.clear(); p3.update({k: np.array(v) for k, v in J.get('p3', {}).items()}); p = {k: (v[0] * W, v[1] * H) for k, v in q['p'].items()}; p.update({k: tuple(float(x) for x in cam(v)[0][0]) for k, v in p3.items() if k in p}); s = Sloy(); globals()[plan](s, cam, p, t, D, M); return s, p, cam

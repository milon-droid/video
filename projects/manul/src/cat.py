"""Манул: форма (SDF -> сетка), шерсть (кривые numpy), поза на кадр. Кот смотрит в -Y, Z вверх."""
import numpy as np
from skimage.measure import marching_cubes

rng = np.random.default_rng(7)
K = 6                                  # точек на волос


def norm(v):
    return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)


def ell(p, c, r):
    r = np.array(r, 'f8')
    q = (p - np.array(c)) / r
    k = np.linalg.norm(q, axis=-1)
    return (k - 1) * r.min()


def cap(p, a, b, r):
    a, b = np.array(a, 'f8'), np.array(b, 'f8')
    t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[..., None]
    return np.linalg.norm(p - a - t * (b - a), axis=-1) - r


def su(k, *d):
    o = d[0]
    for x in d[1:]:
        h = np.clip(.5 + .5 * (x - o) / k, 0, 1)
        o = x * (1 - h) + o * h - k * h * (1 - h)
    return o


def sm(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


EYE = np.array([.128, -.232, .028])
ER = .066


def head(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0])
    d = su(.09, ell(q, (0, .04, .02), (.345, .27, .205)), ell(q, (.19, -.05, -.07), (.17, .17, .15)))
    d = su(.05, d, ell(q, (0, -.2, .0), (.065, .12, .07)))
    d = su(.035, d, ell(q, (.058, -.268, -.085), (.086, .08, .064)))
    d = su(.03, d, ell(q, (0, -.235, -.155), (.06, .06, .038)))
    d = su(.05, d, ell(q, (.13, -.2, .115), (.1, .06, .035)))
    e = np.linalg.norm(q - EYE, axis=-1) - (ER + .004)
    h = np.clip(.5 - .5 * (d + e) / .02, 0, 1)
    return d * (1 - h) - e * h + .02 * h * (1 - h)


def ear(p):
    d = ell(p, (0, 0, .045), (.088, .034, .088))
    c = ell(p, (0, -.035, .05), (.06, .03, .062))
    return np.maximum(d, -c)


def body(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0])
    return su(.12, ell(q, (0, .02, .52), (.29, .27, .36)), ell(q, (0, .2, .33), (.4, .42, .32)),
              ell(q, (.27, .1, .2), (.17, .32, .2)), ell(q, (0, -.02, .8), (.25, .23, .2)),
              ell(q, (.3, -.10, .06), (.085, .16, .055)))


def leg(p):                            # начало координат — стопа на земле
    d = cap(p, (0, .16, .46), (0, .05, .09), .078)
    d = su(.06, d, ell(p, (0, -.02, .058), (.09, .115, .055)))
    for x, y in ((-.062, -.095), (-.022, -.12), (.022, -.12), (.062, -.095)):
        d = su(.014, d, ell(p, (x, y, .043), (.026, .042, .036)))
    return d


def mesh(f, lo, hi, h):
    ax = [np.arange(a, b, h) for a, b in zip(lo, hi)]
    g = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    v, t, _, _ = marching_cubes(f(g), 0, spacing=(h, h, h))
    return v + np.array(lo), t[:, ::-1]


def sample(f, v, t, n):
    a, b, c = v[t[:, 0]], v[t[:, 1]], v[t[:, 2]]
    ar = np.linalg.norm(np.cross(b - a, c - a), axis=1)
    i = rng.choice(len(t), n, p=ar / ar.sum())
    u, w = rng.random((2, n, 1)); s = np.sqrt(u)
    p = a[i] * (1 - s) + b[i] * s * (1 - w) + c[i] * s * w
    e = 1e-3
    N = norm(np.stack([f(p + e * d) - f(p - e * d) for d in np.eye(3)], -1))
    return p, N


def grow(p, N, flow, L, lift, droop=.0, clump=.35, cell=.03, jit=.18):
    """Волос: от нормали уходит в поток (flow); пряди — волосы стягиваются к общему центру."""
    n = len(p)
    F = norm(flow - (flow * N).sum(-1, keepdims=True) * N)
    d = norm(F + N * lift[:, None] + rng.normal(0, jit, (n, 3)))
    L = L * rng.uniform(.72, 1.12, n)
    t = np.linspace(0, 1, K)[None, :, None]
    P = p[:, None] + (d[:, None] * t + N[:, None] * .22 * t * (1 - t)) * L[:, None, None]
    P[..., 2] -= droop * L[:, None] * t[..., 0] ** 2
    # пряди
    key = np.floor(p / cell + rng.uniform(-.25, .25, (n, 3))).astype(int)
    _, inv = np.unique(key, axis=0, return_inverse=True); inv = inv.ravel()
    m = np.bincount(inv).astype('f8')
    tip = np.stack([np.bincount(inv, P[:, -1, k]) / m for k in range(3)], -1)[inv]
    P += (tip - P[:, -1])[:, None] * clump * t ** 1.6 * rng.uniform(.4, 1.2, (n, 1, 1))
    return P, inv


SAND = np.array([.39, .295, .20]); GREY = np.array([.33, .305, .275]); DARK = np.array([.030, .024, .020])
WHITE = np.array([.80, .755, .69]); ORNG = np.array([.50, .27, .12]); UNDER = np.array([.17, .13, .10])


def mix(a, b, t):
    return a * (1 - t[..., None]) + b * t[..., None]


def shade(base, inv, root=.5, frost=0.):
    n = len(base)
    t = np.linspace(0, 1, K)[None, :, None]
    v = rng.normal(1, .13, n) * rng.normal(1, .09, inv.max() + 1)[inv]
    c = base * np.clip(v, .5, 1.5)[:, None]
    C = c[:, None] * (root + (1 - root) * t ** .7)
    fr = np.broadcast_to(np.asarray(frost, 'f8'), n)[:, None, None] * t ** 3 * rng.uniform(.2, 1, (n, 1, 1))
    return C * (1 - fr) + np.array([.86, .86, .88]) * fr


def seg(x, z, a, b, w):
    """мягкая полоса на лице по (x,z)"""
    p = np.stack([x, z], -1); a = np.array(a); b = np.array(b)
    t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)[..., None]
    return 1 - sm(w * .55, w, np.linalg.norm(p - a - t * (b - a), axis=-1))


def fur_head(v, t, n):
    p, N = sample(head, v, t, n)
    ax = np.abs(p[:, 0]); x, y, z = p.T
    de = np.linalg.norm(np.stack([ax, y, z], -1) - EYE, axis=-1)
    dn = np.linalg.norm(p - (0, -.335, -.04), axis=-1)
    keep = (de > ER + .012) & (dn > .034) & ~((y > .2) & (z < -.05))
    p, N, ax, x, y, z, de, dn = (q[keep] for q in (p, N, ax, x, y, z, de, dn))
    S = np.sign(x)
    flow = norm(p - np.array([0, -.42, -.03])) + np.stack([S * .15, 0 * x + .25, -.25 * sm(.1, .3, ax)], -1)
    eo = np.stack([x - S * EYE[0], y * 0, z - EYE[2]], -1)
    flow = norm(flow) + norm(eo) * (1 - sm(.07, .12, de))[:, None] * 1.1
    cheek = sm(.17, .30, ax) * sm(.12, -.06, z)
    L = .022 + .045 * sm(.06, .3, dn) + .12 * cheek + .03 * sm(-.02, .2, y)
    L *= .4 + .6 * sm(.075, .14, de)
    L = np.where(dn < .12, np.minimum(L, .02 + .1 * np.maximum(dn - .05, 0)), L)
    lift = .32 + .1 * cheek
    P, inv = grow(p, N, flow, L, lift, .16, .32, .018)
    c = mix(GREY, SAND, sm(-.1, .15, z) * .7)
    c = mix(c, WHITE, sm(.10, .055, np.hypot(x / 1.25, z + .115)))                      # морда
    c = mix(c, WHITE, sm(.112, .085, de) * .9)                                             # вокруг глаз
    c = mix(c, WHITE, .75 * cheek)
    c = mix(c, WHITE, .7 * sm(-.12, -.2, z))
    c = mix(c, ORNG, .5 * sm(.055, .02, ax) * sm(-.05, 0, z) * sm(.12, .02, z))           # переносица
    c = mix(c, DARK, .95 * seg(ax, z, (.19, .0), (.36, -.075), .017))
    c = mix(c, DARK, .95 * seg(ax, z, (.165, -.05), (.33, -.16), .016))
    c = mix(c, DARK, .9 * sm(.0835, .077, de))                                             # подводка
    c = mix(c, DARK, .8 * seg(ax, z, (.085, .0), (.052, -.045), .012))                    # слёзная линия
    dots = np.zeros(len(x))
    for dx, dz in ((.02, .15), (.06, .165), (.1, .185), (.04, .195), (0, .175), (.08, .215), (.02, .225), (.13, .2), (.14, .165)):
        dots = np.maximum(dots, 1 - sm(.008, .014, np.hypot(ax - dx, z - dz)))
    c = mix(c, DARK, .9 * dots * (y < .08))
    front = y < -.2
    mouth = np.maximum(seg(ax, z, (0, -.06), (0, -.118), .006), seg(ax, z, (0, -.118), (.05, -.132), .007))
    mouth = np.maximum(mouth, seg(ax, z, (.05, -.132), (.088, -.158), .007))
    c = mix(c, DARK, mouth * front)
    wd = np.zeros(len(x))
    for i in range(3):
        for j in range(4):
            wd = np.maximum(wd, 1 - sm(.003, .006, np.hypot(ax - .045 - j * .019, z + .075 + i * .017)))
    c = mix(c, DARK, .7 * wd * front)
    top = sm(.35, .8, N[:, 2])
    return p, N, P, shade(c, inv, .62, .10 + .45 * top)


def fur_ear(v, t, n):
    p, N = sample(ear, v, t, n)
    inner = (N[:, 1] < -.1) & (np.hypot(p[:, 0], p[:, 2] - .05) < .06)
    flow = np.stack([p[:, 0] * 2, 0 * p[:, 0], p[:, 2] * 0 + 1.], -1)
    L = np.where(inner, .05, .026)
    P, inv = grow(p, N, flow, L, np.where(inner, .5, .3), 0, .4, .016)
    c = np.where(inner[:, None], WHITE * .9, mix(ORNG, GREY, sm(.03, .1, p[:, 2]) * .8))
    rim = sm(.108, .128, p[:, 2])
    return p, N, P, shade(mix(c, DARK, rim * .75), inv, .5, .15)


def fur_body(v, t, n):
    p, N = sample(body, v, t, n)
    k = (p[:, 2] > .015) & ~((p[:, 2] > .88))
    p, N = p[k], N[k]
    x, y, z = p.T
    flow = np.stack([x * .5, y * .35 + .05, -np.ones(len(x))], -1)
    foot = sm(.12, .06, z) * sm(-.12, -.2, y)
    flow = mix(flow, np.array([0, -1., -.1]), foot)
    chest = sm(-.05, -.2, y) * sm(.3, .5, z)
    L = (.125 + .05 * chest + .03 * sm(.35, .1, z)) * (1 - .75 * foot)
    P, inv = grow(p, N, flow, L, .42 + 0 * x, .22, .34, .032, .15)
    c = mix(SAND, GREY, .45 + .35 * np.sin(x * 9 + z * 5))
    c = mix(c, WHITE, .5 * chest)
    st = sm(.72, .9, np.sin(z * 26 + np.abs(x) * 5 + y * 3)) * sm(.0, .2, y) * sm(.12, .3, z)
    c = mix(c, DARK, .6 * st)
    c = mix(c, UNDER, .3 * sm(.2, .05, z))
    top = sm(.2, .7, N[:, 2])
    return p, N, P, shade(c, inv, .34, .24 + .3 * top)


def fur_leg(v, t, n):
    p, N = sample(leg, v, t, n)
    k = (p[:, 2] > .01) & (p[:, 2] < .5)
    p, N = p[k], N[k]
    x, y, z = p.T
    paw = sm(.16, .09, z)
    flow = mix(np.stack([x * 0, y * 0, -np.ones(len(x))], -1), np.array([0, -1., -.45]), paw)
    L = .026 + .06 * sm(.12, .4, z)
    P, inv = grow(p, N, flow, L, .3 + 0 * x, .1, .4, .02)
    c = mix(SAND, WHITE, .35 + .3 * paw)
    c = mix(c, DARK, .4 * sm(.8, .95, np.sin(z * 42 + x * 6)) * sm(.14, .18, z) * sm(.32, .26, z))
    gap = np.zeros(len(x))
    for gx in (-.042, 0, .042):
        gap = np.maximum(gap, (1 - sm(.002, .007, np.abs(x - gx * (1 + 0 * y)))) * sm(-.06, -.09, y))
    c = mix(c, UNDER, .8 * gap)
    return p, N, P, shade(c, inv, .6, .12)


TR = .078


def fur_tail(n):
    """Хвост в координатах (s вдоль 0..1, угол); в мир — через сплайн каждого кадра."""
    s = rng.random(n); a = rng.random(n) * 2 * np.pi
    ring = sm(.35, .75, np.sin(s * 2 * np.pi * 7 + .6))
    c = mix(mix(np.broadcast_to(GREY, (n, 3)), WHITE, np.full(n, .3)), DARK, ring * .93)
    c = mix(c, DARK, .97 * sm(.90, .93, s))
    key = np.floor(s * 55).astype(int) * 40 + np.floor(a * 3.5).astype(int)
    _, inv = np.unique(key, return_inverse=True)
    L = .085 * rng.uniform(.75, 1.15, n)
    j = rng.normal(0, .2, (n, 2)); cj = rng.normal(0, .25, (inv.max() + 1, 2))[inv]
    return dict(s=s, a=a, L=L, j=j * .6 + cj, C=shade(c, inv, .5, .22))


def tail_frame(ctrl, m=200):
    """Catmull-Rom по контрольным точкам -> точки, касательные, рамка."""
    c = np.vstack([2 * ctrl[0] - ctrl[1], ctrl, 2 * ctrl[-1] - ctrl[-2]])
    u = np.linspace(0, len(ctrl) - 1 - 1e-6, m); i = u.astype(int); f = (u - i)[:, None]
    a, b, d, e = c[i], c[i + 1], c[i + 2], c[i + 3]
    P = .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f ** 2 + (3 * b - a - 3 * d + e) * f ** 3)
    l = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    w = np.linspace(0, l[-1], m)
    P = np.stack([np.interp(w, l, P[:, k]) for k in range(3)], -1)
    T = norm(np.gradient(P, axis=0))
    S = norm(np.cross(T, [0, 0, 1.])); U = np.cross(S, T)
    return P, T, S, U


def tail_r(s):
    return TR * (.95 + .12 * np.sin(np.pi * s)) * np.sqrt(np.clip((1.0 - s) / .07, 0.02, 1))


def tail_hair(d, fr, squash=None):
    P, T, S, U = fr
    m = len(P) - 1
    x = d['s'] * m; i = np.minimum(x.astype(int), m - 1); f = (x - i)[:, None]
    g = lambda A: A[i] * (1 - f) + A[i + 1] * f
    c, tt, ss, uu = map(g, (P, T, S, U))
    n = ss * np.cos(d['a'])[:, None] + uu * np.sin(d['a'])[:, None]
    root = c + n * tail_r(d['s'])[:, None]
    side = np.cross(tt, n)
    dr = norm(tt * (1.0 + d['j'][:, :1]) + n * .55 + side * d['j'][:, 1:])
    t = np.linspace(0, 1, K)[None, :, None]
    H = root[:, None] + (dr[:, None] * t + n[:, None] * .3 * t * (1 - t)) * d['L'][:, None, None]
    if squash is not None:
        H = squash(H)
    H[..., 2] = np.maximum(H[..., 2], .006)
    return H, n


def tail_mesh(fr, k=24):
    P, T, S, U = fr; m = len(P)
    a = np.linspace(0, 2 * np.pi, k, endpoint=False)
    n = S[:, None] * np.cos(a)[None, :, None] + U[:, None] * np.sin(a)[None, :, None]
    return (P[:, None] + n * (tail_r(np.linspace(0, 1, m)) * .97)[:, None, None]).reshape(-1, 3)


def tail_faces(m=200, k=24):
    i, j = np.meshgrid(np.arange(m - 1), np.arange(k), indexing='ij'); i, j = i.ravel(), j.ravel(); q = (j + 1) % k
    a, b, c, d = i * k + j, i * k + q, (i + 1) * k + q, (i + 1) * k + j
    return np.vstack([np.c_[a, c, b], np.c_[a, d, c]])


def rot(rx=0, ry=0, rz=0):
    cx, sx, cy, sy, cz, sz = np.cos(rx), np.sin(rx), np.cos(ry), np.sin(ry), np.cos(rz), np.sin(rz)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
            @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]))

"""Замок Химэдзи кодом: каменное основание веером, ярусы с белыми стенами и решётчатыми окнами, черепица с валиками, щипцы, рыбы-обереги. Метры, z=0 — двор."""
def mm(n, f):
    if n not in MT: MT[n] = f()
    return MT[n]
BEL = lambda: mm('bel', lambda: img('bel', 'white_plaster_02' if os.path.isdir(f'{B}/ph/white_plaster_02') else 'plastered_wall_04', .25, (1.12, 1.10, 1.05), .05, bump=.15, rough=.85))
def mats():
    mm('bel', lambda: _mat('bel', .85, (.80, .785, .75))[0]); mm('cher', lambda: _mat('cher', .55, (.135, .145, .155))[0]); mm('val', lambda: _mat('val', .6, (.30, .31, .32))[0]); mm('shov', lambda: _mat('shov', .8, (.62, .62, .60))[0])
    mm('kam', lambda: img('kam', 'japanese_stone_wall', 1 / 5.2, (1.55, 1.36, 1.08), .22, bump=1.0)); mm('ugl', lambda: img('ugl', 'japanese_stone_wall', .28, (1.5, 1.32, 1.06), .1, obj=False, bump=.6)); mm('temno', lambda: _mat('temno', .9, (.018, .016, .015))[0]); mm('derevo', lambda: img('derevo', 'dark_wooden_planks', .5, (1.0, .8, .62), .15, bump=.5)); mm('sosna', lambda: img('sosna', 'japanese_cedar_planks', .4, (.80, .92, 1.02), .12, bump=.4)); mm('zhel', lambda: _mat('zhel', .5, (.05, .05, .055), .8)[0]); mm('zol', lambda: _mat('zol', .35, (.75, .50, .16), 1)[0])
class MB2(MB):
    def done(s, pre='t'): return [mesh(f'{pre}_{m}', V, F, MT[m], m in ('val',), uv=U) for m, (V, F, U) in s.d.items()]
    def tubo(s, m, P, r, seg=5, a0=0, a1=pi):                                      # валик: полукруг вдоль ломаной
        P = [Vector(p) for p in P]; R = []
        for i, p in enumerate(P):
            d = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized(); sd = d.cross(Vector((0, 0, 1))); sd = sd.normalized() if sd.length > 1e-4 else Vector((1, 0, 0)); up = sd.cross(d); R.append([tuple(p + sd * r * math.cos(a0 + (a1 - a0) * j / seg) + up * r * math.sin(a0 + (a1 - a0) * j / seg)) for j in range(seg + 1)])
        for A_, B_ in zip(R, R[1:]):
            for j in range(seg): s.q(m, [A_[j], A_[j + 1], B_[j + 1], B_[j]], [(0, 0), (1, 0), (1, 1), (0, 1)])
        s.q(m, R[0], [(0, 0)] * len(R[0])) if len(R[0]) > 2 else 0
SD = ((0, -1), (1, 0), (0, 1), (-1, 0))                                            # стороны: юг, восток, север, запад (нормаль наружу)
def sys_(k, cx, cy):                                                               # система стороны: (вдоль, наружу, z) → мир
    nx, ny = SD[k]; tx, ty = -ny, nx; return lambda a, o, z: (cx + tx * a + nx * o, cy + ty * a + ny * o, z)
def skat(k, W, D, w, d, z, rise, up=.55, over=0):                                  # поверхность ската: f(a, v) — a вдоль стороны, v от карниза к стене
    L, O, l, o = (W, D, w, d) if k % 2 == 0 else (D, W, d, w)
    hl = lambda v: L / 2 + (l - L) / 2 * v
    def f(a, v): s = min(abs(a) / max(hl(v), .01), 1); return a, O / 2 + (o - O) / 2 * v, z + rise * (.62 * v + .38 * v * v) + up * s ** 5 * (1 - v) ** 2
    return f, hl, L, l
def krysha(b, cx, cy, W, D, w, d, z, rise, up=.55, st=.42, r=.085, sides=(0, 1, 2, 3)):
    NV = 6
    for k in sides:
        T = sys_(k, cx, cy); f, hl, L, l = skat(k, W, D, w, d, z, rise, up); n = 26
        for j in range(NV):
            v0, v1 = j / NV, (j + 1) / NV
            for i in range(n):
                P = [T(*f(hl(v) * (2 * q - 1), v)) for q, v in ((i / n, v0), ((i + 1) / n, v0), ((i + 1) / n, v1), (i / n, v1))]; b.q('cher', P, [(p[0], p[1]) for p in P])
        for i in range(n):                                                         # белый свес: торец и подшивка
            A, B_ = [hl(0) * (2 * q - 1) for q in (i / n, (i + 1) / n)]; p, q = T(*f(A, 0)), T(*f(B_, 0)); lo = lambda t, h: (t[0], t[1], t[2] - h); b.q('cher', [lo(p, .10), lo(q, .10), q, p], [(0, 0)] * 4); ins = lambda a, e, h: (lambda a_, o_, z_: T(a_ * (1 - .02 * e), o_ - e, z_ - h))(*f(a, 0))
            b.q('bel', [ins(A, .12, .34), ins(B_, .12, .34), ins(B_, .12, .10), ins(A, .12, .10)], [(0, 0)] * 4); go = (W - w) / 2 + .1; kk = l / L; g = lambda a: T(a * kk, f(a, 0)[1] - go, z + .02); b.q('bel', [g(A), g(B_), ins(B_, .12, .34), ins(A, .12, .34)], [(0, 0)] * 4)
        m = int(L / .9)
        for i in range(m + 1):                                                     # стропила под свесом
            a = (i / m - .5) * (L - 1); q = f(a, 0); go = (W - w) / 2; kk = l / L
            if abs(a) < l / 2: P = [T(a, q[1] - .2, q[2] - .42), T(a, q[1] - go, z - .22)]; b.tubo('bel', P, .10, 3, pi, 2 * pi)
        m = int(L / st)
        for i in range(m + 1):                                                     # валики черепицы, белый шов по краю
            a = (i / m - .5) * L * .985; vm = 1 if abs(a) <= l / 2 else (L / 2 - abs(a)) / max((L - l) / 2, .01)
            if vm < .06: continue
            P = [T(*[c + e for c, e in zip(f(a, vm * j / 5), (0, 0, .02))]) for j in range(6)]; b.tubo('val', P, r, 4)
            q = T(*f(a, 0)); b.tubo('shov', [(q[0], q[1], q[2] + .02), (P[1][0] * .12 + q[0] * .88, P[1][1] * .12 + q[1] * .88, P[1][2] * .12 + q[2] * .88 + .02)], r * 1.25, 4)
    for sx, sy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):                            # рёбра по углам
        k = 0 if sy < 0 else 2; T = sys_(k, cx, cy); f, hl, L, l = skat(k, W, D, w, d, z, rise, up); sg = sx if k == 0 else -sx; P = [T(*[c + e for c, e in zip(f(sg * hl(j / 7), j / 7), (0, 0, .08))]) for j in range(8)]; b.tubo('shov', P, .24, 5); b.tubo('val', [(p[0], p[1], p[2] + .16) for p in P], .16, 5)
        p = P[0]; b.box('val', (p[0], p[1], p[2] + .22), (.42, .42, .55), pi / 4)
def hafu(b, k, cx, cy, a0, z, gw, gh, o1, o0, kind='chi', st=.42):                 # щипец: k сторона, a0 место, o1 вынос, o0 глубина
    T = sys_(k, cx, cy); n = 24; ov = .10
    pr = (lambda u: gh * (1 - abs(u)) ** 1.0 - gh * .16 * math.sin(pi * abs(u)) + .10 * gh * abs(u) ** 6) if kind == 'chi' else (lambda u: gh * (.5 + .5 * math.cos(pi * min(abs(u) * 1.12, 1))) + .14 * gh * abs(u) ** 5)
    U = [2 * i / n - 1 for i in range(n + 1)]; p = lambda u, o, dz=0: T(a0 + u * gw / 2, o, z + pr(u) + dz)
    for u0, u1 in zip(U, U[1:]):
        b.q('cher', [p(u0, o1), p(u1, o1), p(u1, o0), p(u0, o0)], [(0, 0)] * 4); b.q('cher', [p(u0, o1, -.12), p(u1, o1, -.12), p(u1, o1), p(u0, o1)], [(0, 0)] * 4)
        b.q('bel', [p(u0, o1 - .08, -.62 if kind == 'chi' else -.45), p(u1, o1 - .08, -.62 if kind == 'chi' else -.45), p(u1, o1 - .08, -.10), p(u0, o1 - .08, -.10)], [(0, 0)] * 4); b.q('bel', [p(u0, o1 - .9, -.3), p(u1, o1 - .9, -.3), p(u1, o1 - .08, -.5), p(u0, o1 - .08, -.5)], [(0, 0)] * 4)
        lo = T(a0 + u0 * gw / 2, o1 - .9, z - .3); hi = T(a0 + u1 * gw / 2, o1 - .9, z - .3); b.q('bel', [lo, hi, p(u1, o1 - .9), p(u0, o1 - .9)], [(0, 0)] * 4)
    m = max(int((o1 - o0) / st), 1)
    for i in range(m + 1):                                                         # валики поперёк конька
        o = o1 - .18 - i * st; o > o0 and (b.tubo('val', [p(u, o, .02) for u in U[:n // 2 + 1:2]], .085, 4), b.tubo('val', [p(u, o, .02) for u in U[n // 2::2]], .085, 4))
    b.tubo('shov', [p(u, o1 - .12, .03) for u in U], .14, 5); b.tubo('shov', [p(0, o1, .10), p(0, o0, .10)], .24, 5); b.tubo('val', [p(0, o1 + .05, .3), p(0, o0, .3)], .17, 5); b.box('val', p(0, o1 + .02, .42), (.5, .5, .8), 0)
    if kind == 'chi' and gh > 2.4: b.box('derevo', T(a0, o1 - .06, z + gh - 1.25), (.42, .42, .9)); [b.box('temno', T(a0 + q * .42, o1 - .885, z + gh * .22), (.2 if k % 2 == 0 else .1, .1 if k % 2 == 0 else .2, gh * .18)) for q in (-2, -1, 0, 1, 2)]
def okna(b, k, cx, cy, L, O, z, h, n, w=1.5, skip=()):                             # окна с белой решёткой
    T = sys_(k, cx, cy); al = k % 2 == 0
    for i in range(n):
        if i in skip: continue
        a = ((i + .5) / n - .5) * (L - 1.2); sz = lambda x, y, zz: (x, y, zz) if al else (y, x, zz); b.box('temno', T(a, O / 2 + .012, z), sz(w, .03, h)); m = int(w / .3)
        for j in range(m): b.box('bel', T(a + ((j + .5) / m - .5) * w, O / 2 + .06, z), sz(.15, .12, h))
        b.box('bel', T(a, O / 2 + .09, z - h / 2 - .07), sz(w + .35, .2, .14)); b.box('bel', T(a, O / 2 + .09, z + h / 2 + .07), sz(w + .35, .2, .14))
def osnova(b, cx, cy, w, d, z0, H_, bat=4.2, seed=1, m='kam', upto=1.):            # каменное основание «веером»
    R = random.Random(seed); N = 14; off = lambda t: bat * (1 - t) ** 1.75
    for k in range(4):
        T = sys_(k, cx, cy); L, O = (w, d) if k % 2 == 0 else (d, w); n = 20
        for j in range(N):
            t0, t1 = j / N * upto, (j + 1) / N * upto
            for i in range(n):
                P = [];
                for q, t in ((i / n, t0), ((i + 1) / n, t0), ((i + 1) / n, t1), (i / n, t1)): P.append((2 * q - 1, t))
                X = [T((L / 2 + off(t)) * s, O / 2 + off(t) + .10 * noise.noise(Vector((s * L * .5 + k * 9, t * H_ * .6, seed))), z0 + H_ * t) for s, t in P]; b.q(m, X, [((L / 2 + off(t)) * s + k * 7.3, z0 + H_ * t * 1.05) for s, t in P])
    nq = int(H_ / .62)
    for sx, sy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):                            # угловые камни вперевязку
        for j in range(nq):
            t = (j + .5) / nq
            if t > upto: break
            o = off(t); lx, ly = (2.3, 1.1) if j % 2 else (1.1, 2.3); x = cx + sx * (w / 2 + o - lx / 2 + .03); y = cy + sy * (d / 2 + o - ly / 2 + .03); e = (off(max(t - .5 / nq, 0)) - off(t)); b.box('ugl', (x + sx * e * .3, y + sy * e * .3, z0 + H_ * t), (lx + R.uniform(-.1, .1), ly + R.uniform(-.1, .1), H_ / nq - .05), 0, uv=1)
def shachi(x, y, z, s=1., d=1):                                                    # рыба-оберег: голова на коньке, хвост вверх
    V, F = [], []; n, m = 16, 10
    for i in range(n + 1):
        u = i / n; a = u * 2.05; px = d * (.55 * math.cos(a) - .1); pz = 1.75 * u ** .85 + .1; r = .52 * (1 - u) ** .7 * (1 if u > .1 else .72) * (1 + .07 * math.sin(u * 60)) + .06
        for j in range(m): q = 2 * pi * j / m; V.append((x + s * (px + r * math.cos(q) * .9), y + s * r * .62 * math.sin(q), z + s * (pz + .18 * r * math.cos(q))))
    F += [tuple(range(m))[::-1]] + [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n) for j in range(m)]; mesh('sh', V, F, MT['cher'])
    fx, fz = x + s * d * (.55 * math.cos(2.05) - .1), z + s * 1.82
    for q in (-.7, -.2, .3, .8): mesh('hv', [(fx, y - .04 * s, fz), (fx + s * .75 * math.sin(q) * d, y, fz + s * .75 * math.cos(q)), (fx + s * .5 * math.sin(q + .4) * d, y + .05 * s, fz + s * .5 * math.cos(q + .4))], [(0, 1, 2)], MT['cher'], False)
    for i in range(5): u = .15 + i * .15; a = u * 2.05; px = d * (.55 * math.cos(a) - .1) + d * .36 * (1 - u) ** .75; pz = 1.75 * u ** .85 + .1; mesh('pl', [(x + s * px, y, z + s * (pz - .1)), (x + s * (px + d * .26), y, z + s * (pz + .16)), (x + s * px, y, z + s * (pz + .2))], [(0, 1, 2)], MT['cher'], False)
def irimoya(b, cx, cy, W, D, z, h1, h2, up=.6, ax=0, fish=1.25):                     # верхняя крыша: четыре ската + двускатный верх
    q = .52; w2, d2 = (W * .74, D * q) if ax == 0 else (W * q, D * .74); krysha(b, cx, cy, W, D, w2, d2, z, h1, up); L = w2 if ax == 0 else d2; S = d2 if ax == 0 else w2; n = 10
    P = (lambda a, s, zz: (cx + a, cy + s, zz)) if ax == 0 else (lambda a, s, zz: (cx + s, cy + a, zz)); pr = lambda t: z + h1 + h2 * (t - .16 * math.sin(pi * t)); e = L / 2 + .7
    for sg in (1, -1):
        for j in range(n):
            t0, t1 = j / n, (j + 1) / n; y0, y1 = (S / 2 + .05) * (1 - t0) * sg, (S / 2 + .05) * (1 - t1) * sg; b.q('cher', [P(-e, y0, pr(t0)), P(e, y0, pr(t0)), P(e, y1, pr(t1)), P(-e, y1, pr(t1))], [(0, 0)] * 4)
            for ee in (-1, 1): b.q('bel', [P(ee * (e - .08), y0, pr(t0) - .55), P(ee * (e - .08), y1, pr(t1) - .55), P(ee * (e - .08), y1, pr(t1) - .03), P(ee * (e - .08), y0, pr(t0) - .03)], [(0, 0)] * 4); b.q('bel', [P(ee * (e - .8), y0, z + h1 - .2), P(ee * (e - .8), y1, z + h1 - .2), P(ee * (e - .8), y1, pr(t1)), P(ee * (e - .8), y0, pr(t0))], [(0, 0)] * 4)
        m = int(2 * e / .42)
        for i in range(m + 1): a = (i / m * 2 - 1) * (e - .1); b.tubo('val', [P(a, (S / 2 + .05) * (1 - j / 5) * sg, pr(j / 5) + .02) for j in range(6)], .085, 4)
        for ee in (-1, 1): b.tubo('shov', [P(ee * (e - .1), (S / 2 + .05) * (1 - j / 6) * sg, pr(j / 6) + .06) for j in range(7)], .15, 5)
    zt = pr(1); b.box('shov', P(0, 0, zt + .22), (2 * e, .42, .55) if ax == 0 else (.42, 2 * e, .55)); b.tubo('val', [P(-e - .1, 0, zt + .5), P(e + .1, 0, zt + .5)], .24, 6); fish and [shachi(*P(ee * (e - .6), 0, zt + .55), fish, -ee) for ee in (-1, 1)] if ax == 0 else None
    return zt
# ярусы большой башни: стена (ширина, глубина, низ, верх), карниз: (z, подъём, свес)
BT = [(26, 20, 0, 4.5, 4.2, 1.7, 2.1), (24.4, 18.4, 5.7, 9.6, 9.2, 2.7, 2.2), (19.4, 14.2, 11.6, 15.2, 14.8, 2.1, 2.0), (16.2, 11.4, 16.6, 20.3, 19.9, 1.9, 1.9), (13.2, 9.4, 21.5, 25.9, 25.5, 0, 2.0)]
def bashnya(x=0, y=0, z=0, yar=5, kr=None, okn=True, base=1., chasti=False):                     # yar — сколько ярусов готово, kr — сколько крыш
    mats(); kr = yar if kr is None else kr; b = MB2(); HB = 14.9; osnova(b, x, y, 26.2, 20.2, z, HB, upto=base); Z = z + HB; CH = []
    for i, (w, d, a, c, e, rs, sv) in enumerate(BT[:yar]):
        if chasti: CH.append(b.done('bt')); b = MB2(); b0_ = set(sc.objects)
        b.box('bel', (x, y, Z + (a - .6 + c) / 2), (w, d, c - a + .6 + (.6 if i == 4 else 0)))
        if okn:
            for k, n in ((0, (8, 7, 5, 4, 5)[i]), (2, (8, 7, 5, 4, 5)[i]), (1, (6, 5, 4, 3, 3)[i]), (3, (6, 5, 4, 3, 3)[i])): L, O = (w, d) if k % 2 == 0 else (d, w); okna(b, k, x, y, L, O, Z + a + (c - a) * .46, 1.45 if i < 4 else 1.7, n, 1.5)
        if i < kr:
            if i < 4:
                w2, d2 = BT[i + 1][:2]; krysha(b, x, y, w + 2 * sv, d + 2 * sv, w2, d2, Z + e, rs)
                if i == 1: [hafu(b, k, x, y, 0, Z + e + .25, 13.5, 6.0, w / 2 + 1.35, BT[2][0] / 2 - 2, 'chi') for k in (1, 3)]; [hafu(b, k, x, y, 0, Z + e - .05, 9.0, 1.9, d / 2 + 2.25, d2 / 2 - .3, 'kara') for k in (0, 2)]
                if i == 2: [hafu(b, k, x, y, a0, Z + e + .3, 7.4, 3.5, d / 2 + 1.2, d2 / 2 - .3, 'chi') for k in (0, 2) for a0 in (-5.1, 5.1)]
                if i == 3: [hafu(b, k, x, y, 0, Z + e, 5.2, 1.4, w / 2 + 1.95, w2 / 2 - .3, 'kara') for k in (1, 3)]
            else: irimoya(b, x, y, w + 2 * sv, d + 2 * sv, Z + e, 1.3, 3.7); [hafu(b, k, x, y, 0, Z + e - .02, 5.6, 1.35, d / 2 + 2.05, 1.8, 'kara') for k in (0, 2)]
    if chasti: CH.append([*b.done('bt'), *[o for o in set(sc.objects) - b0_ if o.name.startswith(('sh', 'hv', 'pl'))]]); return CH          # [основание, ярус 1 … ярус 5]
    return b.done('bt')
def malaya(x, y, z, w=9.5, d=8.5, HB=9., ax=0, top=1):                             # малая башня: три крыши
    b = MB2(); osnova(b, x, y, w + .2, d + .2, z, HB, 2.4, 3); Z = z + HB; T_ = ((w, d, 0, 5.6, 1.1), (w - .8, d - .8, 6.2, 9.6, 1.5), (w - 3, d - 3, 10.6, 13.6, 0))
    for i, (a, c, z0, z1, rs) in enumerate(T_):
        b.box('bel', (x, y, Z + (z0 - .5 + z1) / 2), (a, c, z1 - z0 + .5)); [okna(b, k, x, y, a if k % 2 == 0 else c, c if k % 2 == 0 else a, Z + z0 + (z1 - z0) * .5, 1.2, 3, 1.1) for k in range(4)]
        if i < 2: krysha(b, x, y, a + 2.8, c + 2.8, T_[i + 1][0], T_[i + 1][1], Z + z1 - .3, rs, .4)
        else: irimoya(b, x, y, a + 2.8, c + 2.8, Z + z1 - .3, .9, 2.2, .4, ax, .55 if ax == 0 else 0)
        if i == 1: [hafu(b, k, x, y, 0, Z + z1 - .2, 4.6, 1.9, (c if k % 2 == 0 else a) / 2 + .9, (c if k % 2 == 0 else a) / 2 - 1.8) for k in range(4)]
    return b.done('mt')
def koridor(x0, y0, x1, y1, z, w=6., HB=8., h=5.8):                                # соединительная галерея между башнями
    b = MB2(); cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; ax = 0 if abs(x1 - x0) > abs(y1 - y0) else 1; L = max(abs(x1 - x0), abs(y1 - y0)); W, D = (L, w) if ax == 0 else (w, L); osnova(b, cx, cy, W, D, z, HB, 2.2, 5); Z = z + HB; b.box('bel', (cx, cy, Z + h / 2 - .2), (W, D, h + .4)); [okna(b, k, cx, cy, W if k % 2 == 0 else D, D if k % 2 == 0 else W, Z + 3.4, 1.2, max(int((W if k % 2 == 0 else D) / 3), 1), 1.1) for k in range(4)]
    irimoya(b, cx, cy, W + (2.4 if ax else 0), D + (0 if ax else 2.4), Z + h - .2, .9, 1.9, .3, ax, 0); return b.done('kr')
def zamok(**k):
    o = bashnya(**k); o += malaya(-27, -2, -3, 10, 9, 10.5); o += malaya(-29, 19, -3, 11, 10, 12, 1); o += malaya(13, 21, 2, 9, 8, 9); o += koridor(-22, -1, -13, -1, 0, 6, 8.5); o += koridor(-28, 3, -28, 14, -3, 6.5, 11); o += koridor(-23, 20, 8.5, 20, 0, 6.5, 9); o += koridor(13, 10, 13, 17, 2, 6, 8); return o

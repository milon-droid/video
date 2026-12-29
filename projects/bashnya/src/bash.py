# Башня из балок. Профиль снят с чертежа: база 125 м, этажи 57,6 / 115,7 / 276,1 м, шпиль 330 м.
_z = np.array([0, 28, 57.6, 85, 115.7, 150, 186, 230, 276]); _w = np.array([62.4, 46.5, 33.4, 25.2, 18.7, 13.7, 10.3, 7.3, 5.2]); _pf = np.polyfit(_z / 276, np.log(_w), 5)
W = lambda z: float(np.exp(np.polyval(_pf, z / 276))); LW = lambda z: min(W(z), float(np.interp(z, [0, 57.6, 115.7, 188], [25.5, 15.2, 10.8, 10.2])))
class Bars:                                                          # много балок одной сеткой
    def __init__(s): s.b = []
    def add(s, a, b, w, d=None): s.b.append((*a, *b, w, d or w))
    def lat(s, a, b, h, n, t, q=1.15):                               # решётчатый раскос: две полки и зигзаг
        a, b = Vector(a), Vector(b); L = (b - a).length; p = (b - a).cross(n).normalized() * h / 2; s.add(a + p, b + p, t); s.add(a - p, b - p, t); k = max(2, int(L / (h * q)))
        for i in range(k): u, v = a.lerp(b, i / k), a.lerp(b, (i + 1) / k); g = 1 if i % 2 else -1; s.add(u + p * g, v - p * g, t * .62)
    def mesh(s, n, m):
        A_ = np.array(s.b); a, b, w, d = A_[:, :3], A_[:, 3:6], A_[:, 6:7], A_[:, 7:8]; k = b - a; k /= np.maximum(np.linalg.norm(k, axis=1, keepdims=True), 1e-6); up = np.where(np.abs(k[:, 2:3]) > .95, [[1., 0, 0]], [[0, 0, 1.]]); u = np.cross(k, up); u /= np.linalg.norm(u, axis=1, keepdims=True); v = np.cross(k, u); V = []
        for e in (a, b):
            for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)): V.append(e + u * w * i / 2 + v * d * j / 2)
        V = np.stack(V, 1).reshape(-1, 3); o = np.arange(len(A_))[:, None] * 8; F = np.concatenate([o + np.array(f) for f in ((0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (3, 2, 1, 0), (4, 5, 6, 7))]); me = bpy.data.meshes.new(n); me.from_pydata(V.tolist(), [], F.tolist()); me.materials.append(m); return link(bpy.data.objects.new(n, me))
Z1 = [3.5, 14, 25, 36, 47, 57]; Z2 = [61, 74, 87.5, 101, 114.5]; Z3 = [119, 130, 141, 151, 161, 171, 180, 189]; Z4 = list(np.linspace(189, 274, 14))
SGN = ((-1, -1), (1, -1), (1, 1), (-1, 1))
def corners(z, q): w, l = W(z), LW(z); sx, sy = SGN[q]; return [Vector((sx * x, sy * y, z)) for x, y in ((w, w), (w - l, w), (w - l, w - l), (w, w - l))]
def zhelezo(n='zhel', col=(.235, .155, .085)): m = mt(n, col, .5, 0, .25, .25, 2.2, .04); return m
_PART = {}
def seg(key, m):                                                     # одна сборочная часть: (этаж, ярус, нога)
    if key in _PART: o = link(bpy.data.objects.new('S', _PART[key].data)); return o
    f, i, q = key; b = Bars()
    if f in (1, 2, 3):
        Z = (Z1, Z2, Z3)[f - 1]; z0, z1 = Z[i], Z[i + 1]; c0, c1 = corners(z0, q), corners(z1, q); T = (.95, .75, .6)[f - 1]; h = (1.7, 1.25, .85)[f - 1]; t = (.36, .29, .23)[f - 1]
        for j in range(4):
            a, a1, d, d1 = c0[j], c1[j], c0[(j + 1) % 4], c1[(j + 1) % 4]; n = (a1 - a).cross(d - a).normalized(); b.add(a, a1, T)
            if (a - d).length < .5: continue
            b.lat(a1, d1, h * .8, n, t); b.lat(a, d1, h, n, t); b.lat(d, a1, h, n, t); mi = (a + d1 + d + a1) / 4; r = h * .75; [b.add(mi + Vector(p1) , mi + Vector(p2), t * 1.5) for p1, p2 in (((-r * .5, 0, 0), (r * .5, 0, 0)),)]
            b.add((a + a1) / 2, (d + d1) / 2, t * 1.3); e = (a - d) * .012; b.add(a.lerp(d, .33), a1.lerp(d1, .33), t * .9); b.add(a.lerp(d, .67), a1.lerp(d1, .67), t * .9)
    if f == 4:
        z0, z1 = Z4[i], Z4[i + 1]; w0, w1 = W(z0), W(z1)
        for j in range(4):
            a, d = Vector((*[w0 * x for x in SGN[j]], z0)), Vector((*[w0 * x for x in SGN[(j + 1) % 4]], z0)); a1, d1 = Vector((*[w1 * x for x in SGN[j]], z1)), Vector((*[w1 * x for x in SGN[(j + 1) % 4]], z1)); n = (a1 - a).cross(d - a).normalized(); b.add(a, a1, .62); b.lat(a1, d1, .55, n, .13)
            g = .30 if z0 < 235 else .36
            for u, v in ((0, .5 - .5 * g), (.5 + .5 * g, 1)): p, q_, p1, q1 = a.lerp(d, u), a.lerp(d, v), a1.lerp(d1, u), a1.lerp(d1, v); b.add(q_, q1, .3); b.add(p, p1, .3); b.lat(p, q1, .5, n, .13); b.lat(q_, p1, .5, n, .13)
    o = b.mesh('S', m); _PART[key] = o; return o
def ring(half, hole, z, th, m):
    c = (half + hole) / 2; w = half - hole; return [cu((0, s * c, z), (half * 2, w, th), m) for s in (-1, 1)] + [cu((s * c, 0, z), (w, hole * 2, th), m) for s in (-1, 1)]
def etazh(n, m):                                                     # площадка: ферма, фриз, кронштейны, аркада, перила
    z, hf, hole, gz, sp = {1: (57.6, 35.4, 13, 6.4, 3.35), 2: (115.7, 20.8, 5, 4.2, 2.2), 3: (276.1, 9.2, 2, 2.6, 1.5)}[n]; b = Bars(); R4 = [Matrix.Rotation(pi / 2 * k, 3, 'Z') for k in range(4)]; hi = W(z) + .4; k = max(6, round(2 * hf / sp))
    for r in R4:
        q = lambda x, y, zz: r @ Vector((x, y, zz)); b.add(q(-hi, -hi, z - gz), q(hi, -hi, z - gz), .55); b.add(q(-hi, -hi, z - .9), q(hi, -hi, z - .9), .55)
        for i in range(k):
            x0, x1 = -hi + 2 * hi * i / k, -hi + 2 * hi * (i + 1) / k; b.add(q(x0, -hi, z - gz), q(x0, -hi, z - .8), .24); b.add(q(x0, -hi, z - gz), q(x1, -hi, z - .9), .18); b.add(q(x1, -hi, z - gz), q(x0, -hi, z - .9), .18)
            X = -hf + 2 * hf * i / k; b.add(q(x0, -hi, z - 2.6), q(X, -hf + .2, z - .5), .22)
        h = {1: 4.6, 2: 3.6, 3: 2.8}[n]; g = {1: 1.68, 2: 1.35, 3: 1.}[n]; kk = round(2 * hf / g)
        for i in range(kk + 1):
            X = -hf + 2 * hf * i / kk; b.add(q(X, -hf, z), q(X, -hf, z + h), .14 if i % 2 else .22)
            if i < kk: X1 = -hf + 2 * hf * (i + 1) / kk; mx = (X + X1) / 2; pr = [q(X, -hf, z + h - .8), q(X + (mx - X) * .4, -hf, z + h - .3), q(mx, -hf, z + h - .1), q(X1 - (mx - X) * .4, -hf, z + h - .3), q(X1, -hf, z + h - .8)]; [b.add(pr[j], pr[j + 1], .11) for j in range(4)]
        for zz, t in ((z + h, .34), (z + 1.15, .12), (z + .6, .07), (z + .3, .07)): b.add(q(-hf, -hf, zz), q(hf, -hf, zz), t)
    o = [b.mesh('E', m)] + ring(hf, hole, z - .1, .5, m) + [cu(tuple(r @ Vector((0, -hf - .1, z - .55))), (2 * hf + .3, .35, 1.3), m, 0, 0, pi / 2 * j) for j, r in enumerate(R4)]
    gl = mt('steklo', (.10, .13, .15), .12, 0, .6); rd = mt('pav', (.24, .085, .05), .5)
    if n == 1:
        for j, r in enumerate(R4): o += [cu(tuple(r @ Vector((0, -22.5, z + 3))), (30, 9, 5.6), rd, 0, 0, pi / 2 * j), cu(tuple(r @ Vector((0, -27.05, z + 3))), (28.5, .15, 4.2), gl, 0, 0, pi / 2 * j), cu(tuple(r @ Vector((0, -22.5, z + 6))), (31, 10, .4), m, 0, 0, pi / 2 * j)]
    if n == 2: o += ring(16.5, 5, z + 5.4, .35, m) + [cu((0, 0, z + 2.6), (18, 18, 4.6), rd), cu((0, 0, z + 2.6), (18.2, 14, 3), gl)]
    if n == 3:
        o += [cu((0, 0, z + 1.6), (13.6, 13.6, 3.2), gl), cu((0, 0, z + 3.5), (17, 17, .5), m), cu((0, 0, z + 5.6), (9, 9, 4), m)]; b = Bars()
        for i in range(24): a = 2 * pi * i / 24; b.add((8 * math.cos(a), 8 * math.sin(a), z + 3.6), (7.2 * math.cos(a), 7.2 * math.sin(a), z + 6.6), .1)
        for j in range(4):
            a = pi / 4 + pi / 2 * j; P = [Vector((r_ * math.cos(a), r_ * math.sin(a), zz)) for r_, zz in ((6, z + 7.6), (5.6, z + 11), (4, z + 14), (1.6, z + 16))]; [b.add(P[i], P[i + 1], .5) for i in range(3)]
        o += [b.mesh('E', m), ball((0, 0, z + 16.5), (2.6, 2.6, 2.2), m), tube([(0, 0, z + 18), (0, 0, z + 36)], .9, m), tube([(0, 0, z + 36), (0, 0, z + 53.9)], .35, m)] + [cu((0, 0, z + zz), (3.4, 3.4, .25), m) for zz in (22, 27, 32)]
    return o
def arka(m, j):                                                      # декоративная арка между ногами
    b = Bars(); r = Matrix.Rotation(pi / 2 * j, 3, 'Z'); q = lambda R_, a: r @ Vector((R_ * math.cos(a), -W(max(7 + R_ * math.sin(a), 0)) - .5, 7 + R_ * math.sin(a))); N = 64
    for i in range(N):
        a, a1 = pi * i / N, pi * (i + 1) / N; [b.add(q(R_, a), q(R_, a1), t) for R_, t in ((37, .55), (38.4, .25), (41.6, .5))]; b.add(q(37, a), q(41.6, a), .2); b.add(q(38.4, a), q(41.6, a1), .15); b.add(q(38.4, a1), q(41.6, a), .15); p = q(41.6, a)
        if 14 < i < 50: x = 41.6 * math.cos(a); b.add(p, r @ Vector((x, -W(50.8) - .4, 51.2)), .22)
    return [b.mesh('A', m)]
def cokol(q, st):                                                    # каменные опоры под ногой
    o = []
    for c in corners(0, q): x, y = c.x, c.y; V = [(x + a * (4.3 if k == 0 else 3.4 if k == 1 else 2.2), y + b_ * (4.3 if k == 0 else 3.4 if k == 1 else 2.2), (0, 2.2, 4.4)[k]) for k in range(3) for a, b_ in SGN]; o.append(poly(V, [(k * 4 + i, k * 4 + (i + 1) % 4, k * 4 + 4 + (i + 1) % 4, k * 4 + 4 + i) for k in range(2) for i in range(4)] + [(8, 9, 10, 11)], st))
    return o
def bashnya(m, top=400, nogi=(0, 1, 2, 3), nado=None):               # nado(f, i, q) -> ставить ли часть
    st = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); e = link(bpy.data.objects.new('BASH', None)); b0 = set(sc.objects)
    for f, Z in ((1, Z1), (2, Z2), (3, Z3), (4, Z4)):
        for i in range(len(Z) - 1):
            for q in (nogi if f < 4 else (0,)):
                if Z[i + 1] <= top + .1 and (nado is None or nado(f, i, q)): seg((f, i, q), m)
    for n, z in ((1, 57.6), (2, 115.7), (3, 276.1)): top >= z and etazh(n, m)
    [cokol(q, st) for q in nogi]; top >= 50 and [arka(m, j) for j in range(4) if j in nogi and (j + 1) % 4 in nogi]
    for o in set(sc.objects) - b0:
        if o.parent is None and o != e: o.parent = e
    return e

# Недостающие сцены: карта с поездом, дуги вокзала, топка, труба, сверло, опалубка, свод
import json as _js
GB = _js.load(open(_ek + '/../assets/karta/gb.json')); _H = None
def kg(q): return Vector(((q[0] - .5) * KW, (.5 - q[1]) * KH, 0))
def put_g(n, u): a, m, b = GB['M'][str(n)]; a, m, b = kg(GB['P'][a]), kg(m), kg(GB['P'][b]); return a * (1 - u) ** 2 + m * 2 * u * (1 - u) + b * u * u
def vys_g(x, y):                                                                   # высота рельефа на столе
    global _H
    if _H is None: im = bpy.data.images.load(_ek + '/../assets/karta/gb_h.png'); im.colorspace_settings.name = 'Non-Color'; w, h = im.size; _H = np.array(im.pixels[:], np.float32).reshape(h, w, 4)[..., 0]
    h, w = _H.shape; i, j = min(max((x / KW + .5) * w - .5, 0), w - 1.01), min(max((y / KH + .5) * h - .5, 0), h - 1.01); a, b = int(j), int(i); u, v = j - a, i - b; return .012 + .034 * float((_H[a, b] * (1 - v) + _H[a, b + 1] * v) * (1 - u) + (_H[a + 1, b] * (1 - v) + _H[a + 1, b + 1] * v) * u) + .05 * max(0, abs(x) / (KW / 2) - .90) ** 1.3 * 2
def stol_g(kar='gb.jpg'):
    globals()['HZ'] = (.02, .014, .010); sky('mud_road_puresky', .012, 60, 2); m = mm('stl', lambda: img('stl', 'dark_wood', 1.1, (.50, .38, .28), .5, bump=.7)); mesh('stl', [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [(0, 1, 2, 3)], m, False, uv=[(-3, -3), (3, -3), (3, 3), (-3, 3)])
    k, T, b = _mat('kar', .72); q = T.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(_ek + '/../assets/karta/' + kar); T.links.new(q.outputs[0], b.inputs['Base Color']); n = 220; X = np.linspace(-KW / 2, KW / 2, n); Y = np.linspace(-KH / 2, KH / 2, n)
    mesh('kar', [(x, y, vys_g(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], k, True, uv=[(x / KW + .5, y / KH + .5) for y in Y for x in X])
    s = [plamyaS(.86, .52, .30), plamyaS(-.84, .10, .20), plamyaS(.84, -.50, .24)]; lamp((-1.2, -1.4, 1.5), 9, (.45, .60, 1), .5); return s
def ezda_g(n, t0, t1):                                                             # игрушечный экспресс едет по линии n
    sv = stol_g('gb_bez.jpg' if n == 2 else 'gb.jpg'); K_ = .0062; L = Lok('kras'); g = [(L.g, 0.), (tender()[0], 9.4)] + [(vagon(1.2)[0], 23.2 + 20.1 * i) for i in range(3)]; [setattr(q, 'scale', (K_,) * 3) for q, _ in g]; D_ = Par(34, (.93, .92, .90), .95, .016, 1.6, 3, .6); f = lamp((0, 0, 0), .10, (1, .8, .5), .004); L_ = sum((put_g(n, (i + 1) / 60) - put_g(n, i / 60)).length for i in range(60))
    def step(t):
        u = t0 + (t1 - t0) * ss(t, .02, .98); T0 = t * 5
        for q, d in g:
            v = u - d * K_ / L_; e = .0025 if d < 10 else .009; a, b = put_g(n, v + e), put_g(n, v - e); c = put_g(n, v); r = a - b; za, zb = vys_g(a.x, a.y), vys_g(b.x, b.y); q.location = (c.x, c.y, max(vys_g(c.x, c.y), (za + zb) / 2) + .0015); q.rotation_euler = (-math.atan2(za - zb, r.length), 0, math.atan2(r.x, -r.y))
        L.kat(T0 * 6); d = (put_g(n, u + .01) - put_g(n, u - .01)).normalized(); p = put_g(n, u); h = vys_g(p.x, p.y); f.location = p + d * .05 + Vector((0, 0, h + .012))
        for i, l in enumerate(sv): l.data.energy = 5.2 * (1 + .10 * math.sin(T0 * 7 + i * 2))
        s_ = Vector((-d.y, d.x, 0)); s_ = s_ if s_.x > 0 else -s_; cam(p + s_ * (.40 - .06 * t) + d * (.20 - .30 * t) + Vector((0, 0, h + .20 + .06 * t)), p - d * .035 + Vector((0, 0, h)), 34, f=2.8); D_.na(T0, lambda q: (lambda w_: (lambda c: c + Vector((0, 0, vys_g(c.x, c.y) + .026)))(put_g(n, t0 + (t1 - t0) * ss(w_, .02, .98)) + d * .021))(max(q, 0) / 5), (-d.x * .02, -d.y * .02, .022))
    return step
@shot
def kg0():                                                                         # вся дорога на карте при свечах
    import sys; sv = stol_g('gb_bez2.jpg' if any(q.startswith('kg0@b') for q in sys.argv) else 'gb.jpg'); g = Lok('kras').g; g.scale = (.011,) * 3; p = put_g(1, .04); g.location = (p.x, p.y, vys_g(p.x, p.y) + .002); d = put_g(1, .06) - put_g(1, .02); g.rotation_euler = (0, 0, math.atan2(d.x, -d.y))
    def step(t): u = ss(t); cam((.10 - .16 * u, -1.75 + .70 * u, 1.75 - .50 * u), (0, .0 + .05 * u, 0), 33, f=4); [setattr(l.data, 'energy', 5.2 * (1 + .1 * math.sin(t * 35 + i * 2))) for i, l in enumerate(sv)]
    return step, 2.2
@shot
def kg1(): return ezda_g(1, .10, .98), 2.3
@shot
def kg2(): return ezda_g(2, .12, .98), 2.3
# ---------- крыша Сент-Панкраса: 73 м без столбов
DW, DH = 36.5, 30.
def dpt(a): x = DW * math.cos(a) * (1 - .06 * math.sin(a)); return Vector((x, 0, 1.2 + DH * (math.sin(a) ** .82) + 1.6 * max(0, 1 - abs(x) / 7)))
def duga(y, m, k=1.):                                                              # одна железная дуга: два пояса и решётка
    n = 34; O = [dpt(pi * i / n) for i in range(n + 1)]; c = Vector((0, 0, 4)); I_ = [p + (c - p).normalized() * (1.9 if 0 < i < n else 1.2) for i, p in enumerate(O)]; V, F = [], []
    def br(a, b, w, h):
        d = (b - a).normalized(); s = Vector((0, 1, 0)); q = d.cross(s); b0 = len(V); V.extend(tuple(p + s * u * w + q * v * h) for p in (a, b) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))); F.extend([(b0 + i, b0 + (i + 1) % 4, b0 + 4 + (i + 1) % 4, b0 + 4 + i) for i in range(4)] + [(b0, b0 + 1, b0 + 2, b0 + 3), (b0 + 7, b0 + 6, b0 + 5, b0 + 4)])
    for i in range(n): br(O[i], O[i + 1], .30, .14); br(I_[i], I_[i + 1], .26, .12); br(O[i], I_[i + 1] if i % 2 else I_[i], .07, .07); br(I_[i], O[i + 1], .06, .06)
    o = mesh('duga', V, F, m, False); o.location.y = y; return o
def zal_(N=16, sh=8.9, steklo=True):
    globals()['HZ'] = (.45, .52, .60); sky('kloofendal_48d_partly_cloudy_puresky', .85, 60, 6); sun(-120, 44, 9, (1, .82, .58)); MT['krz'] = mm('krz', lambda: img('krz', 'red_brick_03', .30, (.95, .62, .50), .3, bump=1.)); MT['plz'] = mm('plz', lambda: img('plz', 'concrete_wall_004', .16, (.62, .58, .54), .35, rough=.5)); MT['bel'] = mm('kmz', lambda: _mat('kmz', .8, (.62, .55, .44))[0]); b = MB2(); L_ = N * sh
    b.box('plz', (0, L_ / 2 - 10, -.35), (90, L_ + 40, .3))
    for s in (-1, 1):
        b.box('krz', (s * 38.2, L_ / 2 - 4, 3.6), (1.6, L_ + 8, 8)); b.box('bel', (s * 38.0, L_ / 2 - 4, 7.8), (2.2, L_ + 8, .5))
        for i in range(N): b.box('bel', (s * 37.2, i * sh, 1.7), (1.9, 1.5, 4.0))
    for x, w in ((-27, 9), (-6, 8), (15, 9)): b.box('plz', (x, L_ / 2, .30), (w, L_ + 6, .9)); [b.box('bel', (x + s * w / 2, L_ / 2, .74), (.4, L_ + 6, .1)) for s in (-1, 1)]
    b.done('zal'); fer = mm('fern', lambda: krm('fern', (.10, .17, .22), .42, .2)); D = [duga(i * sh, fer) for i in range(N)]; P_ = []
    if steklo:
        m, T, bs = _mat('stz', .25, (.75, .85, .90)); bs.inputs['Alpha'].default_value = .16
        for i in range(N - 1):
            A = [dpt(pi * j / 34) for j in range(3, 32)]; V = [(p.x, y, p.z + .2) for y in (i * sh, (i + 1) * sh) for p in A]; n = len(A); P_.append([mesh('stz', V, [(j, j + 1, n + j + 1, n + j) for j in range(n - 1)], m, True)] + [rod((A[j].x, i * sh, A[j].z), (A[j].x, (i + 1) * sh, A[j].z), .07, fer) for j in range(0, n, 3)])
    return D, P_, sh, N
@shot
def dugi():                                                                        # железные дуги встают одна за другой, внутри ни столба
    D, P_, sh, N = zal_(); M_ = brig([('sto', -5.4, 6, .75, 2.6), ('idi', -8.0, 10, .75, 2.8), ('kir', 13, 12, .75, 1.8), ('sto', 15, 9, .75, -2.), ('idi', 17, 22, .75, 3.), ('mol', -25, 14, .75, 1.)], 6)
    def step(t):
        M_(t); cam((3.5 - 5 * t, -17 + 15 * t, 2.7 + 2.2 * t), (0, 40, 14.5 - 1.5 * t), 20)
        for i, o in enumerate(D): u = ss(t, .03 + .042 * i, .15 + .042 * i); o.hide_render = u <= 0; o.location.z = 26 * (1 - u) ** 2
        for i, L in enumerate(P_): vid(L, t > .16 + .042 * (i + 1))
    return step, .35
@shot
def zalz():                                                                        # готовый зал: поезда, люди, свет через стекло
    D, P_, sh, N = zal_(); relsy(lambda s: (-14.5, s, 0, pi / 2), -6, 130, .72, False); relsy(lambda s: (4.5, s, 0, pi / 2), -6, 130, .72, False); l = Lok('kras'); l.g.location = (-14.5, 15, .05); tender()[0].location = (-14.5, 24.4, .05); [setattr(vagon(1.5)[0], 'location', (-14.5, 38 + 20 * i, .05)) for i in range(3)]; [setattr(vagon(1.5)[0], 'location', (4.5, 26 + 20 * i, .05)) for i in range(3)]; D_ = Par(46, (.95, .94, .92), .9, 1.0, 3.6); L = lyudi_perron(3, 14); R = random.Random(5); [setattr(q.g if hasattr(q, 'g') else q.o, 'location', (R.uniform(-9, -3), R.uniform(2, 60), .75)) for q in L if hasattr(q, 'g') or hasattr(q, 'o')]
    def step(t): cam((-8.6 + 1.2 * t, -1.5 + 6 * t, 2.0 + 1.6 * t), (-11.5 + 3 * t, 26, 6.6 + 2.4 * t), 19); D_.na(t * 5, lambda q: (-14.5, 11.5, 4.1), (.3, .6, 1.7))
    return step, .35
@shot
def tetiva():                                                                      # дугу распирает, стяжка в полу держит, как тетива
    globals()['HZ'] = (.35, .40, .46); sky('overcast_soil_puresky', .55, 60, 6); sun(-105, 34, 7, (1, .84, .62)); MT['plz'] = mm('plz', lambda: img('plz', 'concrete_wall_004', .16, (.55, .52, .49), .35, rough=.6)); MT['krz'] = mm('krz', lambda: img('krz', 'red_brick_03', .30, (.90, .60, .48), .3, bump=1.)); b = MB2(); b.box('plz', (0, 40, -8.2), (700, 700, .4)); b.box('plz', (0, 4, -.6), (80, 9, .5)); [b.box('krz', (s * 39.0, 4, -4.4), (3.4, 9, 7.6)) for s in (-1, 1)]; [b.box('krz', (x, 4, -4.4), (1., 8, 7.2)) for x in range(-32, 33, 8)]; b.done('tt'); fer = mm('fern', lambda: krm('fern', (.10, .17, .22), .42, .2)); D = [duga(y, fer) for y in (0, 8)]; og, T, bs = _mat('nak', .4, (.35, .10, .02)); bs.inputs['Emission Color'].default_value = (1, .30, .05, 1); st = [rod((-37, y - .3, -.9), (37, y - .3, -.9), .24, og) for y in (0,)]; kr = emi('strl', (1, .55, .15), 5)
    def strl(s): return group(lambda: [bxx((s * 2.2, 0, 0), (4.4, .3, .55), kr), (lambda c: c)(mesh('kon', [(s * 4.4, 0, 1.0), (s * 4.4, 0, -1.0), (s * 6.4, 0, 0)], [(0, 1, 2)], kr, False))])
    A = [strl(1), strl(-1)]
    def step(t):
        u = ss(t, .05, .35) * (1 - ss(t, .48, .60)); w = u * .035 + .006 * math.sin(t * 60) * u; [setattr(o, 'scale', (1 + w, 1, 1 - w * .8)) for o in D]; k = ss(t, .42, .58); bs.inputs['Emission Strength'].default_value = 7 * k; [setattr(o, 'hide_render', t < .42) for o in st]; st[0].scale.x = st[0].scale.x
        for s, g in zip((1, -1), A): g.location = (s * (39 + 2.5 * u), -.8, 2.0); g.hide_render = False; [setattr(c, 'hide_render', not .06 < t < .56) for c in g.children_recursive]
        cam((24 - 30 * t, -74 + 12 * t, 6 + 6 * t), (0, 0, 9.0), 21)
    return step, .4

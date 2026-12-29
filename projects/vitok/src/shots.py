"""Планы ролика «Крепость „Виток“». SHOTS=.../shots.py python3 ../yurta/src/film.py <план> <папка> <кадров>"""
SH = {}
def shot(f): SH[f.__name__] = f; return f
exec(open(os.path.dirname(os.environ['SHOTS']) + '/krep.py').read())
def day(k=.7): sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5); sun(-128, 32, 4.6, (1, .84, .64))
def dusk(): sky('belfast_sunset_puresky', .42, 128, 8, (.80, .82, 1.0)); sun(-140, 11, 3.4, (1, .50, .22), .02)
def army(n=26, w=5):                                                               # колонна: плащи, факелы, флаги
    E, R = [], random.Random(3)
    for i in range(n):
        for j in range(w):
            q = _d * (14 + i * 2.3 + R.uniform(-.4, .4)) + _n * ((j - (w - 1) / 2) * 1.7 + R.uniform(-.3, .3)); x, y = GX + q.x, GY + q.y; e = hood(x, y, Hk(x, y), 1.05, math.atan2(-_d.y, -_d.x)); E.append((e, R.uniform(0, 6), i))
            b = set(sc.objects)
            if (i + j) % 4 == 0: rod((.3, .3, .8), (.42, .34, 2.35), .03, M('wood')); ball_((.43, .34, 2.5), (.08, .08, .17), 'fire')
            elif (i * 3 + j) % 9 == 0: rod((.25, .3, .1), (.25, .3, 4.2), .035, M('wood')); mesh('fl', [(.25, .3, 4.1), (.25, 1.5, 3.95), (.25, 1.2, 3.5), (.25, 1.5, 3.0), (.25, .3, 2.9)], [(0, 1, 2, 3, 4)], M('ban'), False)
            for o in set(sc.objects) - b: o.parent = e
        if i % 5 == 0: q = _d * (14 + i * 2.3); lamp((GX + q.x, GY + q.y, 3.4), 900, (1, .48, .16), .4)
    return E
def march(E, k, sgn=1):
    for e, ph, i in E:
        if 'p0' not in e: e['p0'] = tuple(e.location); e['r0'] = e.rotation_euler.z
        x, y, z = e['p0']; x -= _d.x * k * sgn; y -= _d.y * k * sgn; e.location = (x, y, Hk(x, y) + .06 * abs(math.sin(k * 3.1 + ph))); e.rotation_euler = (.05 * math.sin(k * 3.1 + ph), 0, e['r0'] + (pi if sgn < 0 else 0))
def V3(a, b=0, z=0): q = Vector((GX, GY, 0)) + _d * a + _n * b; return (q.x, q.y, z)
@shot
def h1():                                                                          # армия идёт к открытым воротам
    dusk(); fort(lit=.6); around(500); E = army(); c0 = V3(76, 9); land(c0, 1500, look=V3(0), far=40, clear=lambda x, y: abs((Vector((x - GX, y - GY, 0))).dot(_n)) < 5)
    def step(t): march(E, 5 * t); cam(add(mix(V3(78, 11, 5.5), V3(62, 8, 7.5), ss(t)), hand(t)), mix(V3(0, 0, 11), V3(0, 0, 12), t), 30)
    return step, .1
def grow(front, w=.05): return lambda u: HW * ss((front - u) / w)
def rebuild(per):                                                                  # стена, которую пересобираем по кадрам
    r = Re(); return lambda f: r(f)
@shot
def h2():                                                                          # отмотка: крепость разбирается до пустого поля
    day(); land(n=0); around(); W_ = Re(); T_ = [(u, group(lambda u=u: drum(*sp(u), 4.4 if u < 1 else 5.4, HW + 5))) for u in TW]; c = group(lambda: city(0))
    def step(t):
        q = 1.08 * (1 - ss(t, .12, .92)); W_(lambda: wall(grow(q), n=420))
        for u, e in T_: e.location.z = -36 * (1 - ss((q - u) / .06))
        c.location.z = -48 * ss(t, .7, .95); a = -1.9 + .5 * t; cam((150 * math.cos(a), 150 * math.sin(a), 215), (0, 0, 0), 27)
    return step, .1
def trench(k):                                                                     # ров: k 0..1 глубина, дно — скала
    d = 3.4 * k; w = 2.6; V, F = [], []; n = 60
    for i in range(n + 1):
        y = -9 + 30 * i / n; j = lambda q: .25 * noise.noise(Vector((q, y * .9, k)))
        V += [(-9, y, .1), (-w - .5 + j(1), y, .12), (-w + j(2) + .1, y, -d * .5), (-w + .5 + j(3), y, -d), (w - .5 + j(4), y, -d), (w + j(5) - .1, y, -d * .5), (w + .5 + j(6), y, .12), (9, y, .1)]
    F = [(i * 8 + j, i * 8 + j + 1, (i + 1) * 8 + j + 1, (i + 1) * 8 + j) for i in range(n) for j in range(7)]; o = mesh('tr', V, F, M('soil'), False, uv=[(v[0] / 3 + v[2] / 3, v[1] / 3) for v in V]); o.data.materials.append(M('rock')); [setattr(p, 'material_index', 1) for i, p in enumerate(o.data.polygons) if i % 7 == 3 and k > .8]; mesh('te', [(-w - .5, 21, .12), (w + .5, 21, .12), (w - .5, 21, -d), (-w + .5, 21, -d)], [(0, 1, 2, 3)], M('soil'), False)
def site(seed=2, grass_=True):                                                     # стройка вокруг: брёвна, камни, вёдра, корзины
    LB.H = globals()['H'] = lambda x, y: .1; R = random.Random(seed)
    m = MT['ground'] = img('ground', 'brown_mud_dry', .5, (.92, .90, .50), .45); hazy(m, (.50, .56, .68), 150, 1100, .8); xs = sorted({*np.linspace(-900, -60, 40), *np.linspace(-50, -9, 12), *np.linspace(9, 50, 12), *np.linspace(60, 900, 40)}); ys = sorted({*np.linspace(-300, -20, 8), *np.linspace(-15, 21, 8), *np.linspace(30, 900, 70)}); n = len(xs); Z = lambda x, y: .1 + max(Hk(x, y + 60) - .2, 0) * (1 if math.hypot(x, y + 60) > 130 else 0)
    mesh('land', [(x, y, Z(x, y)) for y in ys for x in xs], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1) if not (xs[i] >= -9.01 and xs[i + 1] <= 9.01 and ys[j + 1] <= 21.01)], m, True, uv=[(x / 5, y / 5) for y in ys for x in xs])
    G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, ((4.6, 3.6, 1.3), (3.0, 2.8, .9))); T_ = trees_()
    for i in range(1300):
        x, y = R.choice((-1, 1)) * R.uniform(4.6, 26), R.uniform(-3, 45); o = link(bpy.data.objects.new('g', R.choice(G))); q = R.uniform(.8, 1.7); o.location = (x, y, .09); o.scale = (q,) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6))
    for i in range(170): x, y = R.uniform(-90, 90), R.uniform(48, 150); me = R.choice(T_); q = R.uniform(5, 9) / max(max(abs(v) for v in me.vertices[j].co) for j in range(0, len(me.vertices), 40)); o = link(bpy.data.objects.new('g', me)); o.location = (x, y, Z(x, y) - .2); o.scale = (q,) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6))
    for i in range(16): stone_((R.uniform(4.4, 7.5), R.uniform(-2, 15), .32), (R.uniform(.7, 1.1), R.uniform(.5, .7), .45), R.uniform(0, 3))
    for i in range(5): stone_((5.6 + .1 * i, 3 + i * .02, .34 + .46 * (i // 2)), (1, .6, .45), .1 * i)
    for i in range(5): rod((-6.8 - .32 * i, 0, .26), (-6.6 - .32 * i, 7, .26), .15, M('wood'))
    prop('wooden_bucket_01', 3.9, .2, .45, .3); prop('wicker_basket_01', 4.0, 1.6, .5, 1); prop('wine_barrel_01', -4.6, 2.2, 1.0, 0); prop('rusted_spade_01', 3.75, -1.2, 1.1, .3)
@shot
def s1():                                                                          # ров углубляется до скалы
    day(); site(); lamp((0, -1, 2.6), 700, (1, .86, .68), 1.5); T_ = Re(); hoods = [hood(1.0, 3.2, 0, 1, 2.6, tool=1), hood(-1.0, 6.4, 0, 1, .2, tool=1), hood(4.4, 6, .1, 1, 3, tool=1)]; H0 = [heap(-4.3, y, 2.4) for y in (5, 9, 13)]
    def step(t):
        k = .12 + .88 * ss(t, .05, .8); T_(lambda: trench(k))
        for i, e in enumerate(hoods[:2]): e.location.z = -3.4 * k; e.rotation_euler.y = .22 + .28 * math.sin(t * 26 + i * 2)
        for h in H0: h.scale = (1, 1, .25 + .75 * k)
        cam(add(mix((2.4, -7.2, 4.6), (1.0, -5.0, 3.0), ss(t)), hand(t)), mix((0, 4, .2), (0, 5, -2.4), ss(t)), 27)
    return step, .9
def heap(x, y, s):
    V = [(0, 0, s * .55)] + [(q * s * math.cos(a), q * s * math.sin(a), s * .55 * (1 - q) + .1 * noise.noise(Vector((a, q * 3, x)))) for q in (.35, .7, 1) for a in [2 * pi * i / 24 for i in range(24)]]; F = [(0, 1 + i, 1 + (i + 1) % 24) for i in range(24)] + [(1 + 24 * j + i, 25 + 24 * j + i, 25 + 24 * j + (i + 1) % 24, 1 + 24 * j + (i + 1) % 24) for j in range(2) for i in range(24)]
    o = mesh('hp', V, F, M('soil'), True); o.location = (x, y, .08); return o
def sandwich(rows=9):                                                              # кусок стены в разрезе: корка — забутовка — корка
    S_, R = [], random.Random(4); h = .52; L0, L1 = 0, 13
    for r in range(rows):
        for sd in (-1, 1):
            y = L0 + (0 if r % 2 else -.0); first = True
            while y < L1:
                w = R.uniform(.8, 1.3) * (.55 if first and r % 2 else 1); S_.append((r + .55 * (y / L1) + (.12 if sd > 0 else 0), stone_((sd * 1.25, y + w / 2, .1 + h * (r + .5)), (.52, w - .035, h - .03), 0, j=.008, R=R))); y += w; first = False
        for i in range(150): x, y = R.uniform(-.9, .9), L0 + .1 + (L1 - .3) * R.random() ** 1.8; s = R.uniform(.16, .40); S_.append((r + .35 + .55 * (y / L1) + .1 * R.random(), stone_((x, y, .1 + h * (r + R.uniform(.1, .9))), (s * 1.2, s, s * .8), R.uniform(0, 3), 'rub', .5, R)))
        o = cu_((0, (L0 + L1) / 2 + .16, .1 + h * (r + .42)), (2.0, L1 - L0 - .1, h * .84), 'lime'); S_.append((r + .75, o))
        for sd in (-1, 1): S_.append((r + .3, cu_((sd * 1.25, (L0 + L1) / 2 + .06, .1 + h * (r + .5)), (.46, L1 - L0 - .06, h), 'lime')))
    return S_
def cu_(c, e, m): k = MB(); k.box(m, c, e); return k.done()[0]
def lay(S_, q, drop=1.6):                                                          # что уже положено к моменту q
    for w, o in S_:
        if 'z0' not in o: o['z0'] = o.location.z
        k = min(max((q - w) / .35, 0), 1); o.hide_render = k <= 0; o.location.z = o['z0'] + (drop * (1 - k) ** 2 if o.name.startswith('st') else 0)
@shot
def s2():                                                                          # растёт стена-бутерброд
    day(); site(); flat(); S_ = sandwich(); hood(-3.4, 3.4, .1, 1, -.3); hood(3.4, 7, .1, 1, 2.8)
    def step(t): lay(S_, .4 + 6.0 * ss(t, 0, .95)); cam(add(mix((3.4, -5.6, 3.4), (1.5, -5.2, 4.4), ss(t)), hand(t)), mix((0, 2, .9), (0, 1.6, 1.9), ss(t)), 27)
    return step, .1
def flat(): mesh('fl', [(-9, -200, .1), (9, -200, .1), (9, 21, .1), (-9, 21, .1)], [(0, 1, 2, 3)], M('ground'), False, uv=[(-2, -40), (2, -40), (2, 4), (-2, 4)])
@shot
def s3():                                                                          # готовый разрез, отъезд, ширина 3 м
    day(); site(); flat(); S_ = sandwich(); lay(S_, 99); hood(-2.7, -.6, .1, 1, 1.6)
    def step(t): cam(add(mix((.5, -4.4, 2.6), (-.3, -8.0, 2.4), ss(t)), hand(t)), (0, 0, 2.3), 27)
    return step, .1
def treadwheel(x, y, z, R_=2.2, w=1.3):                                            # колесо: два обода, спицы, ступени
    e = link(bpy.data.objects.new('wh', None)); b = set(sc.objects); n = 28; P = lambda i, r, q: (r * math.cos(2 * pi * i / n), q, r * math.sin(2 * pi * i / n))
    for q in (-w / 2, w / 2):
        for i in range(n): rod(P(i, R_, q), P(i + 1, R_, q), .085, M('wood')); rod(P(i, R_ - .28, q), P(i + 1, R_ - .28, q), .05, M('wood'))
        for i in range(0, n, 7): rod(P(i, .1, q), P(i, R_, q), .07, M('wood'))
    for i in range(n): rod(P(i, R_ - .12, -w / 2), P(i, R_ - .12, w / 2), .06, M('wood'))
    rod((0, -w / 2 - .7, 0), (0, w / 2 + 1.6, 0), .16, M('wood'))
    for o in set(sc.objects) - b: o.parent = e
    e.location = (x, y, z); return e
@shot
def k1():                                                                          # кран: двое в колесе, камень едет вверх
    day(); site(5); flat(); S_ = sandwich(9); lay(S_, 99); [setattr(o, 'location', (o.location.x + 3.3, o.location.y + 5, o.location.z)) for _, o in S_]; y0 = 1.6; cx, cz = -1.6, 2.65; wh = treadwheel(cx, y0, cz)
    for q in (-1.15, 1.15):
        [rod((cx + s * (1.7 if q > 0 else 2.75), y0 + q * 1.1, .1), (cx, y0 + q * 1.1, cz + .1), .11, M('wood')) for s in (-1, 1)]
        rod((cx - 2.4, y0 + q, .2), (cx + 2.4, y0 + q, .2), .13, M('wood'))
    rod((cx + .9, y0 + 1.7, .1), (cx + .9, y0 + 1.7, 7.4), .17, M('wood')); tip = (2.6, y0 + 1.7, 8.8); rod((cx - .8, y0 + 1.7, 6.6), tip, .14, M('wood')); rod((cx + .9, y0 + 1.7, 5.0), (1.2, y0 + 1.7, 7.9), .09, M('wood'))
    lamp((cx, y0 - 3.5, 2.0), 120, (1, .85, .65), .8); A_ = [hood(cx - .15, y0 - .34, cz - 2.02, 1.0, 0), hood(cx + .55, y0 + .30, cz - 1.98, 1.0, 0)]; b = stone_((0, 0, 0), (1.0, .7, .62)); RP = Re(); hood(3.4, 6.2, .1 + .52 * 9, 1, -pi / 2)
    def step(t):
        z = 1.0 + 5.2 * ss(t, .02, .98); wh.rotation_euler.y = 9 * t; b.location = (tip[0] + .05 * math.sin(t * 8), tip[1], z); b.rotation_euler.z = .5 * math.sin(t * 5)
        RP(lambda: [rod((tip[0], tip[1], tip[2]), (b.location.x, tip[1], z + .3), .03, M('rope')), rod((cx, y0 + 1.7, 7.0), tip, .03, M('rope')), rod((cx, y0 + 1.55, cz), (cx, y0 + 1.6, 7.0), .03, M('rope'))])
        for i, e in enumerate(A_): e.location.z = cz - 2.0 + .05 * abs(math.sin(t * 24 + i * 1.6)); e.rotation_euler = (.05 * math.sin(t * 24 + i * 1.6), .14, 0)
        cam(add(mix((-.8, -8.4, 2.4), (.2, -10.2, 3.2), ss(t)), hand(t)), mix((-.6, 1.6, 2.9), (.6, 1.6, 4.3), ss(t)), 25)
    return step, .1
@shot
def v1():                                                                          # спираль растёт с высоты
    day(); land(n=0); around(); W_ = Re(); T_ = [(u, group(lambda u=u: drum(*sp(u), 4.4 if u < 1 else 5.4, HW + 5))) for u in TW]
    def step(t):
        q = .02 + 1.06 * ss(t, .08, .96); W_(lambda: wall(grow(q, .04), n=420))
        for u, e in T_: e.location.z = -36 * (1 - ss((q - u - .02) / .05))
        a = -1.2 - .5 * t; cam((135 * math.cos(a), 135 * math.sin(a), 225), (0, 0, 0), 27)
    return step, .1
def inside(u, off=-STEP / 2, z=0): x, y = sp(u, off); return (x, y, z)
@shot
def v2():                                                                          # пролёт по коридору между стенами
    day(.8); fort(); u0, u1 = .985, .80; land(inside(.93), 1500, far=45, look=inside(.88), clear=lambda x, y: onwall(x, y, .3)); [stone_(inside(u, -STEP / 2 + o, .3), (1, .7, .6), u * 40) for u, o in ((.95, 4), (.93, -5), (.90, 6), (.87, -4), (.85, 5), (.82, -6))]
    def step(t): u = u0 + (u1 - u0) * (.25 * t + .75 * ss(t)); cam(add(inside(u, -STEP / 2 + 2 * math.sin(t * 3), 3.0 + .8 * t), hand(t, 2)), inside(u - .035, -STEP / 2, 5.5), 22)
    return step, .3
def skew():                                                                        # прямой участок стены со скосом, камень поштучно
    R = random.Random(6); h = .62
    for r in range(17):
        z = .1 + h * (r + .5); x = -2.3 * max(1 - z / 4.6, 0); y = -6
        while y < 13: w = R.uniform(.9, 1.5); stone_((x + .5, y + w / 2, z), (1.0, w - .04, h - .03), 0, j=.01, R=R); y += w
    cu_((1.6, 3.5, 5.3), (2.2, 19, 10.4), 'lime'); y = -6
    while y < 13: stone_((.3, y + .8, 11.5), (.9, 1.6, 1.7), 0, j=.01, R=R); y += 2.7
@shot
def t1():                                                                          # камень падает на скос и летит вбок
    day(); site(9); flat(); skew(); b = stone_((0, 0, 0), (.95, .9, .85)); D_ = [stone_((0, 0, -9), (s, s, s * .8), i, 'rub') for i, s in enumerate((.18, .12, .2, .1, .15, .13, .22, .1))]; [prop('kite_shield', -3.4 - .5 * i, .6 + 1.5 * i, 1.2, .4 * i) for i in range(3)]
    hit = .52
    def step(t):
        q = t - hit
        if q < 0: k = min(max((t - .22) / (hit - .22), 0), 1); b.location = (-.72 - .75 * k, 2.4, 11.6 - 9.1 * k * k); b.rotation_euler = (k * 2, k * 3, 0)
        else: b.location = (-1.47 - 9.5 * q, 2.4 - 1.0 * q, max(2.5 + 5.5 * q - 26 * q * q, .4)); b.rotation_euler = (2 + q * 9, 3 - q * 22, 0)
        for i, o in enumerate(D_): o.location = (-1.6 - (3 + i * 1.3) * q, 2.4 + (i - 3.5) * 1.2 * q, max(2.4 + (3 + i % 3 * 2) * q - 20 * q * q, .12)) if q > 0 else (0, 0, -9)
        sh = .05 * math.exp(-max(q, 0) * 14) * math.sin(q * 160) if q > 0 else 0; cam(add(mix((-6.6, -5.2, 2.2), (-6.0, -4.6, 1.7), ss(t)), (0, 0, sh)), mix((-1.0, 3.0, 6.4), (-2.4, 2.4, 2.6), ss(t, .2, .6)), 24)
    return step, .1
@shot
def z1():                                                                          # боевой ход: зубцы, стрелы, вид на поле
    day(); fort(); around(700); land(n=0); u = .80; W = 2 * pi * TURNS * sr(u); g = lambda d, off: sp(u - d / W, off); E = [hood(*g(1.35 + 2.7 * i, .35), HW, 1, math.atan2(*reversed(g(1.35 + 2.7 * i, 0)))) for i in range(6)]
    S1 = [group(lambda: (rod((0, 0, 0), (.9, 0, 0), .016, M('wood')), rod((.84, 0, 0), (.98, 0, 0), .035, M('iron')))) for _ in range(6)]
    def step(t):
        for i, a in enumerate(S1):
            o_ = Vector((*g(1.35 + 2.7 * i, 0), 0)).normalized(); q = (t - .55 - .06 * i) * 70; p = Vector((*g(1.35 + 2.7 * i, 1.0), HW + 1.45)) + o_ * max(q, 0); p.z -= .003 * max(q, 0) ** 2; a.location = p if q > 0 else (0, 0, -30); a.rotation_euler = (0, .006 * max(q, 0), math.atan2(o_.y, o_.x))
        for i, e in enumerate(E): e.location = (*g(2.7 * i + 1.35 * ss(t, .25 + .03 * i, .5 + .03 * i), .30), HW)
        cam(add((*g(-4.6 + 1.2 * t, -1.0), HW + 2.0 + .4 * t), hand(t)), (*g(7, 2.2), HW + 1.0), 22)
    return step, .15
@shot
def c1():                                                                          # город: колодец, склады, крыши
    day(.8); fort(lit=0); land((0, -8), 0); prop('wine_barrel_01', 4.3, -8.4, 1.0, 0); prop('wine_barrel_01', 5.1, -7.7, 1.0, 1); prop('wicker_basket_01', .6, -9.3, .5, 1); prop('wooden_bucket_01', 1.0, -10.0, .42, 0); hood(.7, -6.4, .1, 1, -1.2); hood(-2.6, -5.0, .1, 1, -.3); hood(-1.7, -5.1, .1, .95, 2.9)
    def step(t): q = ss(t, .35, 1); cam(add((1.2 + 13 * q, -13.2 - 7 * q, 1.9 + 24 * ss(t, .1, .95)), hand(t)), mix((1.6, -4, 2.3), (0, 2, 5), ss(t, .1, 1)), 24)
    return step, .3
@shot
def e1():                                                                          # армия уходит
    dusk(); fort(lit=.8); around(500); E = army(18, 5); c0 = V3(76, 9); land(c0, 1500, look=V3(0), far=40, clear=lambda x, y: abs((Vector((x - GX, y - GY, 0))).dot(_n)) < 5)
    def step(t): march(E, 7 * t, -1); cam(add(mix(V3(70, 9, 3.4), V3(80, 12, 5), ss(t)), hand(t)), V3(0, 0, 10), 30)
    return step, .1
@shot
def q1():                                                                          # вся крепость с высоты на закате
    dusk(); fort(lit=.9); land(n=0); around()
    def step(t): a = -2.2 + .55 * t; r = 238 - 18 * t; cam((r * math.cos(a), r * math.sin(a), 138 + 20 * t), (0, 0, 2), 30)
    return step, .15

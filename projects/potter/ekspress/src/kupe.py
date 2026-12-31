"""Вагон изнутри: купе Гарри (сладости, чемоданы, холмы за окном) и то же купе ночью, когда входит дементор."""
def _kupe(noch=False):
    W = MT['pnl'] = img('pnl', 'dark_wood', .9, (.95, .80, .58), .12, bump=.5); MT['brh'] = mm('brh', lambda: img('brh', 'velour_velvet', .45, (.62, .10, .07), .75, bump=.5)); kr = mm('krem', lambda: _mat('krem', .7, (.62, .54, .40))[0]); lt = ZOLO(); D = MT['pnl']
    for s in (-1, 1):
        bxx((s * 1.12, 1.0, 1.15), (.06, 2.3, 2.5), D); bxx((s * .80, 1.0, .26), (.62, 2.0, .34), D); u = bxx((s * .78, 1.0, .46), (.66, 1.96, .16), MT['brh']); q = bxx((s * 1.03, 1.0, .92), (.14, 1.96, .80), MT['brh'])
        for o in (u, q): b = o.modifiers.new('b', 'BEVEL'); b.width = .05; b.segments = 4
        [bxx((s * .985, .06 + .47 * i, .92), (.09, .035, .74), MT['brh']) for i in range(1, 5)]; bxx((s * 1.06, 1.0, 1.36), (.06, 2.0, .05), lt)
        [rod((s * (.62 + .09 * i), .05, 1.86), (s * (.62 + .09 * i), 1.95, 1.86), .010, lt) for i in range(6)]; [rod((s * 1.08, y, 1.72), (s * .60, y, 1.87), .014, lt) for y in (.15, 1.0, 1.85)]
        for y in (.55, 1.45): bxx((s * 1.085, y, 1.60), (.02, .50, .22), lt); bxx((s * 1.072, y, 1.60), (.02, .44, .17), kr)
    bxx((0, 1.0, -.03), (2.3, 2.3, .06), D); bxx((0, 1.0, .004), (.86, 2.0, .012), MT['brh']); bxx((0, 1.0, 2.42), (2.3, 2.3, .06), kr); [bxx((0, y, 2.37), (2.2, .06, .06), D) for y in (.1, 1.0, 1.95)]
    [bxx((x, 2.12, z), sz, D) for x, z, sz in ((0, .42, (2.3, .08, .90)), (0, 2.18, (2.3, .08, .42)), (-.92, 1.4, (.42, .08, 1.3)), (.92, 1.4, (.42, .08, 1.3)))]; [bxx((x, 2.08, z), sz, lt) for x, z, sz in ((0, .90, (1.46, .05, .04)), (0, 1.94, (1.46, .05, .04)), (-.71, 1.42, (.04, .05, 1.06)), (.71, 1.42, (.04, .05, 1.06)), (0, 1.70, (1.4, .03, .025)))]
    [bxx((s * .80, 2.0, 1.42), (.16, .05, 1.14), MT['brh']) for s in (-1, 1)]; bxx((0, 1.86, .78), (.60, .44, .035), D); rod((0, 1.95, .1), (0, 1.90, .77), .025, lt)
    [bxx((s * .78, -.12, 1.15), (.66, .07, 2.5), D) for s in (-1, 1)]; bxx((0, -.12, 2.24), (.92, .07, .34), D); [bxx((s * .455, -.12, 1.03), (.035, .09, 2.08), lt) for s in (-1, 1)]
    bxx((0, -.75, -.03), (2.6, 1.2, .06), D); bxx((0, -.75, 2.42), (2.6, 1.2, .06), kr)
    for n, x, y, h, rz, z in (('vintage_suitcase', -.84, .55, .34, 1.5, 1.88), ('vintage_suitcase', .84, 1.35, .32, 1.7, 1.88), ('wicker_basket_01', -.84, 1.45, .28, .3, 1.88)): _pr(n, x, y, h, rz, z)
    MT['lampk'] = emi('lampk', (1, .70, .36), .25 if noch else 5); [ball_((s * .98, 1.0, 1.52), (.05, .05, .07), 'lampk') for s in (-1, 1)]
    return lt
def _dement(H_=2.0):                                                                  # дементор: рваный плащ складками, пустой капюшон, костлявая рука
    m = mm('dmp', lambda: _mat('dmp', .97, (.020, .023, .030))[0]); tm = mm('dmt', lambda: _mat('dmt', 1., (.0008, .0008, .001))[0]); k_ = mm('dmk', lambda: _mat('dmk', .75, (.17, .18, .17))[0]); n, R = 96, random.Random(5); rv = [R.uniform(0, .30) for _ in range(n)]
    Z = [(1.97, .015, -.02), (1.96, .07, -.02), (1.92, .125, -.01), (1.84, .155, .0), (1.74, .16, .0), (1.64, .155, .0), (1.56, .19, .0), (1.49, .28, .0), (1.40, .335, .0), (1.15, .345, .02), (.85, .37, .05), (.55, .42, .09), (.25, .50, .15)]; V = []; F = []
    for j, (z, rr, dy) in enumerate(Z):
        for i in range(n): a = 2 * pi * i / n; sk = min(1, max(0, (1.5 - z) / .7)); q = rr * (1 + sk * (.13 * math.sin(a * 9 + z * 2) + .07 * math.sin(a * 17 - z * 5))); V.append((q * math.cos(a) * (1.06 if z < 1.6 else 1), q * math.sin(a) * .72 - dy, z - (rv[i] if j == len(Z) - 1 else 0)))
    lic = lambda i, j: j in (2, 3, 4) and abs(((i + .5) / n * 2 * pi - pi / 2 + pi) % (2 * pi) - pi) < .72                                                  # проём капюшона смотрит в +y
    F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(Z) - 1) for i in range(n) if not lic(i, j) and not (j == len(Z) - 2 and i % 7 == 0)]
    o = mesh('dm', V, F, m, True); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .012; g = link(bpy.data.objects.new('dg', None)); o.parent = g; c = ball_((0, -.01, 1.76), (.125, .085, .15), 'lampk'); c.data = c.data.copy(); c.data.materials.clear(); c.data.materials.append(tm); c.parent = g; B = [Vector(v) for v in V]
    def ruka():
        rod((0, 0, 0), (0, .46, .03), .022, k_)
        for i in range(4): a = (-.045 + .03 * i, .50, .03); b_ = (-.075 + .05 * i, .60, .045); rod((-.02 + .013 * i, .45, .03), a, .010, k_); rod(a, b_, .008, k_); rod(b_, (b_[0] * 1.15, .69, .005), .006, k_)
        rukv = []; N = 40; [rukv.append(((.055 + .075 * (1 - j / 5)) * math.cos(6.2832 * i / N) * (1 + .15 * math.sin(i * 1.9)), .40 * j / 5, (.055 + .075 * (1 - j / 5)) * math.sin(6.2832 * i / N) - .10 * (j / 5) * (math.sin(6.2832 * i / N) < 0))) for j in range(6) for i in range(N)]; mesh('rk', rukv, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(5) for i in range(N)], m, True)
    rk = group(ruka); rk.parent = g; rk.location = (-.27, .02, 1.34)
    def go(t, y, u):
        g.location = (0, y, .10 + .02 * math.sin(t * 9)); g.rotation_euler = (-.10 * u, 0, .05 * math.sin(t * 5)); rk.rotation_euler = (-1.1 + 1.25 * u, 0, -.25)
        for i, v in enumerate(o.data.vertices): b = B[i]; k = max(0, (1.3 - b.z) / 1.3) ** 1.5; v.co = b + Vector((.07 * k * math.sin(t * 16 + b.z * 5 + b.x * 6), .06 * k * math.sin(t * 13 + b.z * 4 + b.x * 9), 0))
    return go
def _sladosti():                                                                   # гора сладостей с тележки: коробки, лягушки, пакеты, леденцы
    R = random.Random(8); C = [(.42, .05, .30), (.05, .12, .42), (.70, .42, .04), (.52, .05, .04), (.05, .32, .16), (.70, .62, .50)]; K = [mm(f'sl{i}', lambda c=c: _mat(f'sl{i}', .35, c)[0]) for i, c in enumerate(C)]; z_ = ZOLO()
    def lyag(x, y, z, a, k):                                                       # пятиугольная коробочка шоколадной лягушки
        V = [(.075 * math.cos(2 * pi * i / 5), .075 * math.sin(2 * pi * i / 5), h) for h in (0, .045) for i in range(5)]; F = [tuple(range(5))[::-1], tuple(range(5, 10))] + [(i, (i + 1) % 5, 5 + (i + 1) % 5, 5 + i) for i in range(5)]; o = mesh('lg', V, F, k, False); o.location = (x, y, z); o.rotation_euler = (a * .25, a * .18, a); p = mesh('lz', [(v[0] * .62, v[1] * .62, .047) for v in V[5:]], [tuple(range(5))], z_, False); p.parent = o
    for i in range(60):
        r = R.random() ** .7; a = R.uniform(0, 6.28); x, y = -.74 + .21 * r * math.cos(a), .95 + .55 * r * math.sin(a); z = .55 + .24 * (1 - r) * R.random(); k = R.choice(K); q = i % 4
        if q == 0: lyag(x, y, z, a, k)
        elif q == 1: o = bxx((x, y, z + .05), (.10, .07, .16), k); o.rotation_euler = (R.uniform(-.9, .9), R.uniform(-.7, .7), a); w = bxx((0, 0, .02), (.104, .074, .035), z_); w.parent = o
        elif q == 2: o = ball_((x, y, z + .03), (.045,) * 3, 'lampk'); o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(k)
        else: o = bxx((x, y, z + .02), (.15, .055, .025), k); o.rotation_euler = (R.uniform(-.5, .5), R.uniform(-.5, .5), a)
    for i in range(7): lyag(R.uniform(-.22, .22), R.uniform(1.74, 1.98), .80 + .046 * (i % 2), i, K[i % 6])
@shot
def kupe():                                                                        # входим из коридора: Гарри у окна, сиденье завалено сладостями, холмы бегут
    globals()['HZ'] = (0, 0, 0); sky(NEBO, .9, 60, 2); lt = _kupe(); _sladosti(); h = Man('garri', .74, 1.35, -.13, -pi / 2, (1, 1, 1), .84); tr = [mm(f'hol{i}', lambda c=c: _mat(f'hol{i}', .95, c)[0]) for i, c in enumerate([(.10, .13, .035), (.16, .15, .05), (.08, .11, .05)])]; H = []
    for j, (y, z, r) in enumerate(((60, -9, 13), (110, -10, 25), (190, -18, 48))):
        for i in range(9): o = ball_((-200 + 50 * i + 17 * j, y, z), (r * 1.9, r, r), 'pnl'); o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(tr[j]); H.append((o, o.location.x, 1 / (j + 1)))
    bxx((0, 90, -6), (500, 170, .2), tr[1]); lamp((0, .9, 2.2), 26, (1, .76, .50), .25); lamp((0, -.9, 2.1), 16, (1, .72, .45), .2); a = lamp((0, 2.6, 1.6), 70, (.86, .93, 1), .5); a.data.shadow_soft_size = .6
    def step(t):
        for o, x, k in H: o.location.x = (x + 200 - 75 * t * k) % 450 - 200
        kc = .006 * math.sin(t * 60); h.pose(hip=(1.45, 1.45), knee=(1.5, 1.5), sh=(.75 + .10 * math.sin(t * 9), .35), el=(1.1, .8), lean=.02 + kc); p = [(-.05, -1.55, 1.55), (.08, -.55, 1.42), (-.04, -.10, 1.42)]; q = [(0, 1.6, 1.2), (.05, 1.4, 1.05), (.03, 1.40, .84)]; u = ss(t) * 2; i = min(int(u), 1); c = mix(p[i], p[i + 1], u - i); cam((c[0], c[1], c[2] + kc), mix(q[i], q[i + 1], u - i), 19)
    return step, .8
@shot
def kupd():                                                                        # ночь: дверь отъезжает, в проёме плащ дементора; камера у окна смотрит на дверь
    globals()['HZ'] = (0, 0, 0); sky(NEBO, .05, 60, 2); lt = _kupe(True); d = _dement(); h = Man('garri', .74, 1.10, -.13, -pi / 2, (1, 1, 1), .84)
    dv = group(lambda: ([bxx((x, -.05, z), s, MT['pnl']) for x, z, s in ((0, .45, (.90, .05, .92)), (0, 1.98, (.90, .05, .22)), (-.41, 1.4, (.09, .05, 1.0)), (.41, 1.4, (.09, .05, 1.0)))], bxx((.36, .0, 1.02), (.03, .05, .16), lt)))
    bxx((0, -1.38, 1.2), (3.4, .06, 2.6), MT['pnl']); bxx((0, -1.33, 1.55), (1.5, .03, .9), emi('okk', (.12, .24, .50), .30)); [bxx((q, -1.30, 1.55), (.04, .03, .94), lt) for q in (-.76, 0, .76)]; lamp((-.75, -.7, 2.2), 24, (.42, .64, 1), .25); lamp((.75, -.7, .5), 12, (.42, .64, 1), .25); lamp((.3, 1.9, 1.9), 9, (.55, .70, 1), .5); lamp((-.6, 1.2, 2.2), 5, (1, .7, .42), .3); P_ = Par(26, (.62, .72, .84), .7, .22, 2.2, 3, .35)
    def step(t):
        dv.location = (-.86 * ss(t, .10, .55), 0, 0); u = ss(t, .35, 1); d(t, -1.02 + .74 * u, u); h.pose(hip=(1.45, 1.45), knee=(1.5, 1.5), sh=(.7, .6), el=(1.2, 1.2), lean=-.12 * u); cam((-.34 + .12 * t, 1.98 - .22 * t, 1.28 + .05 * t), (.12, -.3, 1.32 + .14 * t), 18, roll=.04 * t); P_.na(t * 4 + 3, lambda T: (.2 * math.sin(T * 3), -.6, .25), (0, .15, .22))
    return step, .8

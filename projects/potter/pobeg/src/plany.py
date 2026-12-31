"""Планы «Побега» (см. ../../plan.md). Скала вытянута вдоль x, маяк слева на макушке, море вокруг."""
KAM_ = (0, 0, 33, 17); MT['brus'] = img('brus', 'medieval_wood', .8, (1.0, .82, .62), obj=True, bump=.6)
def ostrov(sila, seed=3, dom=True, pena=.05, **k):
    tick, vys, lodka = more(sila, seed, kamen=KAM_, pena=pena); ROVNO[0] = int(dom); skala(); rify(); S_ = mayak(**k) if dom else []; return tick, vys, lodka, S_
def korabl(ogni=True):                                                            # военный парусник 56 м (Poly Haven), нос по −y группы; фонари на корме
    e = prop('dutch_ship_large_01', 0, 0, 46, 0, z=0); g = link(bpy.data.objects.new('kor', None)); e.parent = g; return g, e
def sidit(x, y, z, rz, k=1., tint=0, kind='robe', **p): return Man(kind, x, y, z, rz, tint, k, **{**dict(hip=(1.45, 1.45), knee=(1.4, 1.4), sh=(.5, .5), el=(.8, .8), dz=-.42), **p})
@shot
def h1():                                                                          # ночь, шторм, корабль летит на скалу
    bl = grom(.085, e=1.0); tick, vys, lodka, S_ = ostrov(.95, 5, dom=False); g, e = korabl()
    def step(t): x = 64 - 22 * t; cam((94 - 14 * t, -66, 7 + 2 * t), (26, -8, 12), 24); tick(6 + 4 * t); lodka(g, x, -18, -pi / 2, 50, .7, -4.5); bl(MOLN(t, ((.18, 1), (.24, .6), (.72, .8))))
    return step, .55
@shot
def t4():                                                                          # удар о скалу
    bl = grom(.085, e=1.0); tick, vys, lodka, S_ = ostrov(.95, 5, dom=False); g, e = korabl(); b1 = Bryzgi((27, -13, 0), 11, 17, 15000, 4, 44, vx=2, vy=-2)
    def step(t): u = ss(t, 0, .30); x = 62 - 9 * u; cam((8 + 3 * t, -52, 8), (38, -12, 13), 24, roll=.03 * math.sin(40 * t) * math.exp(-max(t - .3, 0) * 9) * (t > .3)); tick(20 + 4 * t); lodka(g, x, -13, -pi / 2, 50, .5, -4.5); g.rotation_euler.y += .20 * ss(t, .30, .8); g.rotation_euler.x -= .07 * ss(t, .28, .42); b1.at((t - .28) / .8); bl(MOLN(t, ((.29, 1.1), (.36, .5))))
    return step, .6
@shot
def t1():                                                                          # Дурсли в лодке, вокруг волны
    bl = grom(.15); tick, vys, lodka = more(.62, 9, pena=.06); L = model('yalik', 2.6, 0, 0, 0); g = link(bpy.data.objects.new('l', None)); L.parent = g; L.location = (0, 0, 0)
    for q in (sidit(0, .9, .55, 0, 1.02, 1, sh=(1.0, 1.0), el=(.3, .3)), sidit(-.35, -.5, .50, pi, .95, 3), sidit(.42, -.5, .45, pi, .74, 4), sidit(.05, -1.55, .55, pi, .74, 6)): q.o.parent = g
    fo = prop('Lantern_01', 0, -2.2, .55, 0, z=.95); fo.parent = g; lm = lamp((0, -2.2, 1.35), 130, (1, .58, .22), .12); lm.parent = g
    def step(t): y = -6 * t; tick(4 + 5 * t); lodka(g, 0, y, 0, 5, 1., -.25); cam((6.6 - 1.2 * t, y - 9.5 + t, 3.6), (0, y + .3, 1.6 + .3 * math.sin(3 * t)), 24, roll=.05 * math.sin(4 * t)); bl(MOLN(t, ((.40, .9), (.46, .5))))
    return step, .75
@shot
def t5():                                                                          # чёрная лодка: сама смерть приплывает за душами
    globals()['HZ'] = (.03, .05, .06); sky('mud_road_puresky', .055, 40, 4, (.60, .92, 1.0)); sun(80, 30, .5, (.6, .9, 1), .2); tick, vys, lodka, S_ = ostrov(.22, 7, dom=False); g = link(bpy.data.objects.new('l', None)); L = model('lodka2', 1.5, 0, 0, 0, 0); L.parent = g; q = model('smert', 2.5, 0, .3, .35, 0); q.parent = g; ch = _mat('chl', .55, (.012, .012, .016))[0]
    for o in L.children_recursive:
        if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(ch)
    fo = prop('Lantern_01', 0, -1.5, .5, 0, z=.75); fo.parent = g; lm = lamp((0, -1.6, 1.1), 90, (.45, 1, .80), .15); lm.parent = g; P = [voda_puff() for _ in range(26)]; R = random.Random(2); Q = [(R.uniform(-26, 26), R.uniform(-60, -22), R.uniform(5, 11), R.random()) for _ in P]
    def step(t):
        x, y = 4 + 1.5 * t, -40 - 7 * t; cam((8.5 - t, -58, 2.1), (3.4, -34, 3.4), 27); tick(2 + 3 * t); lodka(g, x, y, .25, 4, .8, -.12)
        for o, (a, b_, s, p) in zip(P, Q): o.location = (a + 5 * t, b_, 1.2 + s * .2); o.scale = (s, s * .42, s); o.rotation_euler = CAM[0].rotation_euler; o.color = (1, 1, 1, .10 + .10 * p)
    return step, .8
@shot
def t6():                                                                          # голая скала на рассвете
    sky('drackenstein_quarry_puresky', .8, 150, 8); sun(-20, 9, 3.2, (1, .62, .36), .03); tick, vys, lodka, S_ = ostrov(.38, 4, dom=False)
    def step(t): tick(2 + 4 * t); cam(polar(-1.35 - .16 * t, 74 - 8 * t, 11), (-3, 0, 6), 26)
    return step, .3
@shot
def m7():                                                                          # маяк днём, один
    day(.8, -60, 34); tick, vys, lodka, S_ = ostrov(.45); krest()
    def step(t): tick(3 + 4 * t); cam(polar(-1.9 + .22 * t, 62 - 6 * t, 9), (-3, 0, 9), 26)
    return step, .3
@shot
def m3():                                                                          # шторм: волна бьёт в крышу
    bl = grom(.075, e=.8); tick, vys, lodka, S_ = ostrov(1., okna=5, ogon=.8); b1 = Bryzgi((-8, -14, -3), 13, 25, 16000, 1, 60, vx=1, vy=5); b2 = Bryzgi((10, -12, 0), 9, 11, 8000, 2, 26, vy=3)
    def step(t): cam(polar(-1.75 + .10 * t, 50 - 4 * t, 5), (-4, 0, 12), 26); tick(10 + 4 * t); b1.at((t - .12) / .8); b2.at((t + .25) / .7); bl(MOLN(t, ((.30, 1), (.36, .6))))
    return step, .55
@shot
def m4():                                                                          # маяк зажёгся: тихая ночь, луч идёт по кругу
    sky('qwantani_night_puresky', .30, 128, 8, (.7, .85, 1.25)); sun(-150, 30, .55, (.55, .70, 1), .02); tick, vys, lodka, S_ = ostrov(.35, okna=6, ogon=1.3); lu = bpy.data.materials.new('lc'); lu.use_nodes = True; T = lu.node_tree; o = next(q for q in T.nodes if q.type == 'OUTPUT_MATERIAL'); tc = T.nodes.new('ShaderNodeTexCoord'); s = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(tc.outputs['Object'], s.inputs[0]); r = T.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = 0, 60, .10, 0; T.links.new(s.outputs[0], r.inputs[0]); em = T.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .82, .52, 1); em.inputs[1].default_value = 1.0; lw = T.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .5; iv = T.nodes.new('ShaderNodeMath'); iv.operation = 'MULTIPLY_ADD'; iv.inputs[1].default_value = -1; iv.inputs[2].default_value = 1; T.links.new(lw.outputs[1], iv.inputs[0]); ml = T.nodes.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; T.links.new(iv.outputs[0], ml.inputs[0]); T.links.new(r.outputs[0], ml.inputs[1]); tr = T.nodes.new('ShaderNodeBsdfTransparent'); mx = T.nodes.new('ShaderNodeMixShader'); T.links.new(ml.outputs[0], mx.inputs[0]); T.links.new(tr.outputs[0], mx.inputs[1]); T.links.new(em.outputs[0], mx.inputs[2]); T.links.new(mx.outputs[0], o.inputs[0])
    n = 20; V = [(d, (.35 + d * .055) * math.cos(2 * pi * i / n), (.35 + d * .055) * math.sin(2 * pi * i / n)) for d in (.5, 60) for i in range(n)]; L = mesh('luc', V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], lu, True); L.visible_shadow = False; L.location = (-6 - 5.85, 0, H0 + 11.95)
    def step(t): cam(polar(-2.0 + .2 * t, 66 - 6 * t, 10), (-4, 0, 11), 26); tick(3 + 4 * t); L.rotation_euler = (0, .02, -2.7 + 2.3 * t)
    return step, .9

def brig(P, seed=1, T0=4.):                                                       # строители в суконных куртках: kir — кирка, mol — молот, sto — стоит, idi — идёт
    R = random.Random(seed); E = []
    for i, (d, x, y, z, rz) in enumerate(P): m = Man('robe', x, y, z, rz, i + seed); d == 'kir' and m.hold(pick(), 1); d == 'mol' and m.hold(molot(), 1); E.append((m, d, x, y, z, rz, R.random()))
    def go(t):
        for m, d, x, y, z, rz, p in E:
            u = t * T0 * .8 + p
            if d == 'idi': m.pose(**walkp(u, .5)); s = t * T0 * 1.2; m.at(x + math.sin(rz) * s, y - math.cos(rz) * s, z)
            elif d == 'beg': m.pose(**{**walkp(u * 2.1, .95), 'lean': .28}); s = t * T0 * 3.4; m.at(x + math.sin(rz) * s, y - math.cos(rz) * s, z)
            else: m.pose(**(digp(u) if d == 'kir' else karp(u) if d == 'mol' else dict(sh=(.2, .5), el=(.5, 1.0), lean=.03 * math.sin(u * 4))))
    go.E = E; return go
def bolh(x, y): return 1.5 * noise.noise(Vector((x * .035, y * .035, 4))) * min(1, max(abs(x) / 14, abs(y) / 11) ** 2) + .16 * noise.noise(Vector((x * .5, y * .5, 1))) + 14 * ss(y, 60, 260) * (.6 + .5 * noise.noise(Vector((x * .008, y * .008, 8))))
def bolota(noch=False):                                                           # пустоши Дартмура: бурая трава, валуны, холмы вдали
    m = mm('bol', lambda: img('bol', 'leafy_grass', .22, (.62, .74, .46), .55, bump=.9)); X = np.concatenate([np.arange(-240, -40, 7.), np.arange(-40, 40, .8), np.arange(40, 241, 7.)]); Y = np.concatenate([np.arange(-60, 40, .8), np.arange(40, 300, 7.)]); n = len(X); mesh('zem', [(x, y, bolh(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True)
    R = random.Random(4); K = lib_('rock_moss_set_01', lambda s: 'LOD' not in s or s.endswith('LOD0')); G = lib_('grass_medium_01', lambda s: True); D = lambda me: max(max(abs(v.co[i]) for i in range(3)) for v in list(me.vertices))
    for me, k, a, b_, nn in ((K, .95, .3, 1.1, 60), (G, 1, .35, .8, 9000)):
        Q = [(q, D(q)) for q in me[:6]]
        for _ in range(nn):
            x, y = R.uniform(-30, 30), R.uniform(-30, 22)
            if abs(x) < 9 and -6 < y < 6: continue
            q, d = R.choice(Q); s = R.uniform(a, b_); o = link(bpy.data.objects.new('kt', q)); o.location = (x, y, bolh(x, y) - (.1 * s if me is K else .02)); o.scale = (s / d,) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6.3))
def traktir(x=0, y=0, svet=7):                                                            # гранитный трактир 15×6,4 м; слои стройки
    MT['gr_'] = GRM(); MT['kam_'] = mm('kam_', lambda: img('kam_', 'old_stone_wall', .42, (.95, .98, 1.0), .06, bump=1.)); SLAN(); MT['bel_'] = BELm(); MT['okn'] = emi('okn', (1, .55, .20), svet); MT['dv'] = img('dv', 'dark_wood', .8, (.8, .6, .45), obj=True); S_ = []; L_, W_, ST, KN = 15., 6.4, 2.7, 5.5; P = lambda a, b, c: (x + a, y + b, c)
    def sl(nm, f): b = MB2(); f(b); S_.append((nm, b.done('tr')))
    n = 6; hs = ST / n; PR = [(-5.2, 1.0, .8, 1.9), (-2.4, 1.0, .8, 1.9), (0, 1.15, 0, 2.1), (2.6, 1.0, .8, 1.9), (5.4, 1.0, .8, 1.9)]
    def ochag(b): b.box('kam_', P(L_ / 2 - .9, 0, 1.4), (1.3, 3.2, 2.8)); b.box('okn', P(L_ / 2 - 1.56, 0, .55), (.02, 1.7, .9)); b.box('kam_', P(-L_ / 2 + .9, 0, 1.4), (1.2, 2.2, 2.8))
    sl('ochag', ochag)
    for i in range(n):
        def f(b, i=i):
            z0, z1 = i * hs, (i + 1) * hs; zc = (z0 + z1) / 2; D = [(q, w) for q, w, a, c in PR if a < zc < c]
            for s in (-1, 1):
                X_ = [-L_ / 2] + ([v for q, w in D for v in (q - w / 2, q + w / 2)] if s < 0 else []) + [L_ / 2]; [b.box('kam_', P((a + c) / 2, s * (W_ / 2 - .35), zc), (c - a, .7, hs)) for a, c in zip(X_[::2], X_[1::2])]; b.box('kam_', P(s * (L_ / 2 - .35), 0, zc), (.7, W_ - 1.4, hs))
                [b.box('gr_', P(s * (L_ / 2 - .3), u * (W_ / 2 - .3), zc), (.72 if i % 2 else .95, .95 if i % 2 else .72, hs * .93)) for u in (-1, 1)]
        sl(f's{i}', f)
    def ok(b):
        for q, w, a, c in PR:
            h = c - a; b.box('okn' if a else 'dv', P(q, -W_ / 2 + .32, (a + c) / 2), (w, .05, h)); b.box('gr_', P(q, -W_ / 2 - .02, c + .14), (w + .5, .24, .28)); a and (b.box('gr_', P(q, -W_ / 2 - .04, a - .08), (w + .3, .26, .16)), [b.box('bel_', P(q + u, -W_ / 2 + .26, (a + c) / 2), (.05, .05, h)) for u in (-.48, 0, .48)], [b.box('bel_', P(q, -W_ / 2 + .26, a + v), (w, .05, .05)) for v in (.03, .55, 1.07)])
    sl('ok', ok)
    def bal(b):
        for i in range(12): q = -L_ / 2 + .5 + i * (L_ - 1) / 11; [b.q('brus', [P(q - .08, s * (W_ / 2 + .2), ST - .05), P(q + .08, s * (W_ / 2 + .2), ST - .05), P(q + .08, 0, KN - .12), P(q - .08, 0, KN - .12)][::s]) for s in (-1, 1)]; b.box('brus', P(q, 0, ST), (.14, W_, .16))
    sl('bal', bal)
    def kr(b):
        for s in (-1, 1): e = W_ / 2 + .4; b.q('slan', [P(-L_ / 2 - .2, s * e, ST - .1), P(L_ / 2 + .2, s * e, ST - .1), P(L_ / 2 + .2, 0, KN), P(-L_ / 2 - .2, 0, KN)][::s], [(0, 0), (15, 0), (15, 4), (0, 4)][::s])
        for a in (-L_ / 2 + .02, L_ / 2 - .02): sg = 1 if a > 0 else -1; b.q('kam_', [P(a, -W_ / 2, ST - .02), P(a, W_ / 2, ST - .02), P(a, .04, KN - .05), P(a, -.04, KN - .05)][::sg], [(-W_ / 2, ST), (W_ / 2, ST), (.04, KN), (-.04, KN)][::sg])  # торец одной гранью и без двойной точки: иначе камень чёрный
        for a in (-L_ / 2 + .7, L_ / 2 - .8): b.box('kam_', P(a, 0, KN + .4), (1.1, 1.3, 1.9)); b.box('gr_', P(a, 0, KN + 1.36), (1.3, 1.5, .16)); [b.box('terr2', P(a, s * .3, KN + 1.65), (.3, .3, .5)) for s in (-1, 1)]
    MT['terr2'] = _mat('terr2', .8, (.42, .15, .07))[0]; sl('kr', kr); return S_
def sloi(S_, a=.02, b=.86):                                                       # слои садятся по очереди сверху
    n = len(S_); B0 = [[(o, o.location.copy()) for o in q if o.parent not in q] for _, q in S_]
    def go(t):
        for i, ((nm, q), l) in enumerate(zip(S_, B0)):
            on, dz = upal(t, a + (b - a) * i / n)
            vid(q, on); [setattr(o, 'location', c + Vector((0, 0, dz * .5))) for o, c in l]
    return go
@shot
def w3():                                                                          # стройка трактира
    day(.7, -55, 30); bolota(); S_ = traktir(svet=1.2); sl = sloi(S_); g = brig([('mol', -4.5, -4.6, 0, pi), ('kir', 3.4, -5.6, 0, 2.6), ('sto', 6.6, -4.8, 0, -2.4), ('mol', 8.6, -1.5, 0, -pi / 2), ('idi', -10, -6.4, 0, pi / 2)], 2)
    def step(t): cam((-9 + 5 * t, -21 + 1.5 * t, 4.6), (0, 0, 2.3), 21); sl(t); g(t)
    return step, .3
@shot
def w4():                                                                          # хозяин бежит в болота, шахтёры с кружками на пороге
    day(.45, -100, 14); bolota(); traktir(svet=2.5); g = brig([('beg', .4, -5.5, 0, .18), ('sto', -1.4, -4.2, 0, .1), ('sto', 1.5, -4.3, 0, -.2), ('sto', -3.2, -4.4, 0, .4), ('sto', 3.6, -4.6, 0, -.4)], 5)
    for m, d, *_ in g.E[1:]: m.hold(prop('brass_goblets', 0, 0, .16, 0, z=0) if False else _kru(), 1)
    def step(t): g(t); cam((3.4 + .5 * t, -25.5, 1.7), (.9, -6, 2.1), 25)
    return step, .3
def _kru(): m = mm('kru', lambda: _mat('kru', .35, (.45, .42, .38), .8)[0]); e = link(bpy.data.objects.new('kr', None)); rod((0, 0, -.02), (0, 0, .13), .05, m, e); return e
@shot
def w5():                                                                          # угли на лопате несут через дорогу ночью
    globals()['HZ'] = (.02, .025, .04); sky('qwantani_night_puresky', .22, 90, 6, (.7, .85, 1.25)); sun(-150, 30, .35, (.55, .70, 1), .02); bolota(); traktir(3, 13); m = Man('robe', 0, 0, 0, 0, 3, sh=(1.0, .8), el=(.55, .8)); g = link(bpy.data.objects.new('g', None)); L = model('lopata', 1.35, 0, 0, 0, 0, -1.40); L.parent = g; L.location = (0, -1.08, -.05); R = random.Random(3); ug = emi('ugl0', (1, .22, .03), 9); uk = _mat('ugk', .9, (.03, .02, .02))[0]; MT['u0'], MT['u1'] = ug, uk
    for i in range(120): a, q = R.uniform(0, 6.3), R.uniform(0, 1) ** .5; o = ball_((math.cos(a) * q * .13, -.95 + math.sin(a) * q * .15, .06 + .09 * (1 - q) + R.uniform(0, .02)), (R.uniform(.010, .021),) * 3, 'u0' if i % 3 else 'u1'); o.parent = g
    lm = lamp((0, -.95, .32), 26, (1, .36, .08), .08); lm.parent = g; IS = [ball_((0, 0, -50), (.006,) * 3, 'u0') for _ in range(40)]; Q = [(R.uniform(-.14, .14), R.uniform(-.15, .15), R.random(), R.uniform(.3, .8)) for _ in IS]
    def step(t):
        y = -3.2 * t; m.pose(**{**walkp(t * 3.4, .4), 'sh': (1.05, .75), 'el': (.45, .75)}); m.at(0, y, 0); b = .03 * math.sin(t * 21); g.location = (.06, y - .42, 1.12 + b); g.rotation_euler = (.05 + b, 0, 0); lm.data.energy = 26 + 6 * math.sin(t * 40) + 4 * math.sin(t * 73)
        for o, (a, b_, p, v) in zip(IS, Q): u = (t * 2.6 * v + p) % 1; o.location = (.06 + a + .06 * math.sin(u * 9 + p * 6), y - 1.37 + b_ + .5 * u, 1.2 + u * .9); o.scale = (.007 * (1 - u),) * 3
        cam((1.25, y - 3.5, 1.55), (.05, y - .7, 1.18), 30)
    return step, 1.0
@shot
def k3():                                                                          # спасательные шлюпки на вёслах, ночь, волны
    bl = grom(.17); tick, vys, lodka = more(.55, 12, pena=.08); E = []
    for j, (x, y) in enumerate(((0, 0), (9, 15), (-9, 24), (3, 38))):
        g = link(bpy.data.objects.new('l', None)); L = model('skif', 1.1, 0, 0, 0); L.parent = g; W = [sidit(.12 * (-1) ** i, -1.9 + 1.15 * i, .32, pi, .95, i + j * 5) for i in range(4)] + [sidit(0, 2.55, .45, 0, 1., j + 9)]
        for q in W: q.o.parent = g
        fo = prop('Lantern_01', 0, -2.35, .42, 0, z=.55); fo.parent = g; lm = lamp((0, -2.35, 1.15), 110, (1, .58, .22), .12); lm.parent = g; E.append((g, x, y, W, j * .3))
    def step(t):
        tick(7 + 5 * t); cam((6.8 - t, -11.5 - 3 * t, 3.0), (.6, 3 - 3 * t, 1.5), 25, roll=.03 * math.sin(4 * t))
        for g, x, y, W, p in E:
            lodka(g, x, y - 4.5 * t, 0, 6.5, 1., -.2); u = math.sin((t * 2.6 + p) * 2 * pi)
            for m in W[:4]: m.pose(hip=(1.45, 1.45), knee=(1.3 - .3 * u,) * 2, sh=(1.0 + .25 * u,) * 2, el=(.7 - .5 * u,) * 2, lean=.30 * u + .05, dz=-.42)
    return step, .85
@shot
def m1():                                                                          # инструменты сами меняют место
    globals()['HZ'] = (.05, .06, .08); sky('mud_road_puresky', .34, 40, 5, (.75, .92, 1.1)); sun(-60, 38, 1.8, (.65, .8, 1), .08); tick, vys, lodka, S_ = ostrov(.4, 6); [vid(q, False) for nm, q in S_ if nm != 'terr' and nm not in ('dom0', 'dom1', 'bash0', 'bash1', 'bash2')]; g = brig([('sto', -2.6, -5.3, H0 + .1, -1.5), ('sto', -1.9, -4.3, H0 + .1, -1.7), ('sto', -.7, -4.9, H0 + .1, -1.5)], 3); A_ = [(pick(), -8.2, 0.), (model('lopata', 1.3, 0, 0, 0), -7.0, .9), (molot(), -9.2, 2.), (pick(), -5.6, 3.)]
    lm = prop('Lantern_01', -6.3, -5.5, .45, 0, z=H0 + .1); lamp((-6.4, -5.4, H0 + .7), 90, (1, .6, .25), .1)
    def step(t):
        tick(2 + 3 * t); g(t); cam((-12.4 + .6 * t, -5.0, H0 + 1.75), (-3, -4.75, H0 + 1.3), 24)
        for i, (e, x, p) in enumerate(A_): u = ss(t, .08 + .06 * i, .5 + .06 * i); e.location = (x + 1.1 * ss(t, .5, .95) * (-1) ** i, -5.15 + .3 * i, H0 + .35 + u * (1.0 + .35 * math.sin(p + 5 * t))); e.rotation_euler = (.5 * math.sin(p + 3 * t) * u, 1.2 * (1 - u) + .4 * math.sin(p + 4 * t), p + 2.2 * t * u)
    return step, .75
@shot
def m2():                                                                          # стройка маяка слой за слоем
    day(.8, -60, 30); tick, vys, lodka, S_ = ostrov(.4, 6); sl = sloi(S_, .01, .92); g = brig([('kir', 3.0, -4.6, H0 + .1, 1.2), ('mol', -5.0, -4.9, H0 + .1, pi), ('sto', -9.5, -5.0, H0 + .1, 2.6), ('mol', -1.8, -4.8, H0 + .1, pi)], 4)
    def step(t): tick(2 + 4 * t); sl(t); g(t); cam(polar(-1.95 + .5 * t, 40 + 5 * t, 13.5 + 2 * t, (-6, 0)), (-6.5, 0, 14 + 1.5 * t), 25)
    return step, .3
@shot
def m6():                                                                          # семья смотрителя и корова на террасе
    day(.8, -70, 32); tick, vys, lodka, S_ = ostrov(.3, 8); k = model('korova', 1.45, -2.0, -4.9, H0 + .1, 1.9); L = [Man('robe', -4.0, -4.9, H0 + .1, .9, 2, .98, sh=(.2, .9), el=(.3, .6)), Man('robe', -.2, -4.5, H0 + .1, -1.1, 6, .66, sh=(.3, 1.6), el=(.2, .2)), Man('robe', .5, -4.9, H0 + .1, -1.4, 8, .52, sh=(.4, .3), el=(.3, .2))]
    def step(t): tick(2 + 3 * t); L[1].pose(sh=(.2, 1.7 + .4 * math.sin(t * 16)), el=(.2, .3)); L[2].pose(**walkp(t * 5, .3)); k.rotation_euler.y = .02 * math.sin(t * 6); cam((-7.0 + 1.6 * t, -16.8, H0 + 5.0), (-2.6, -3.9, H0 + 1.5), 33)
    return step, .3
@shot
def g1():                                                                          # разрез скалы: сквозная щель, в неё бьёт волна
    day(.75, -75, 40); ROVNO[0] = 1; mayak(y=6.15); m = skmat(); MT['sk'] = m; zc = lambda x: -.6 + 1.1 * math.sin(x * .16 + 1) + .5 * math.sin(x * .5); hc = lambda x: 1.7 + .6 * math.sin(x * .33) + .25 * math.sin(x * 1.9) + 1.6 * math.exp(-((x + 6) / 5) ** 2) * 1.6; X = np.arange(-34, 32.1, .3); top = [max(skh(x, 0), -7.5) for x in X]; V, F = [], []
    def lenta(P, Q, mt, nm):
        n = len(P); V = [p for p in P] + [q for q in Q]; return mesh(nm, V, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], mt, False)
    kr = skmat(); kr.name = 'srez'; rp = next(n for n in kr.node_tree.nodes if n.type == 'VALTORGB'); [setattr(e, 'color', (.40, .39, .39, 1)) for e in rp.color_ramp.elements]; rr = [n for n in kr.node_tree.nodes if n.type == 'MAP_RANGE']; [n.inputs[3].__setattr__('default_value', .9) for n in rr[-1:]]; K = 14
    NT = kr.node_tree; smes = next(n for n in NT.nodes if n.type == 'MIX' and n.blend_type != 'MULTIPLY'); [NT.links.remove(l) for l in list(smes.inputs[0].links)]; nzz = next(n for n in NT.nodes if n.type == 'TEX_NOISE'); rng = NT.nodes.new('ShaderNodeMapRange'); rng.inputs[1].default_value, rng.inputs[2].default_value = .25, .75; NT.links.new(nzz.outputs[0], rng.inputs[0]); NT.links.new(rng.outputs[0], smes.inputs[0]); [setattr(n.inputs['Scale'], 'default_value', (v,) * 3) or setattr(n.inputs['Rotation'], 'default_value', (.2, v * 9, .3)) for n, v in zip([n for n in NT.nodes if n.type == 'MAPPING'], (.055, .083))]; osn = next(n for n in NT.nodes if n.type == 'BSDF_PRINCIPLED'); g_ = NT.nodes.new('ShaderNodeNewGeometry'); wv = NT.nodes.new('ShaderNodeTexWave'); wv.bands_direction = 'Z'; mp_ = NT.nodes.new('ShaderNodeMapping'); mp_.inputs['Rotation'].default_value = (0, .16, 0); NT.links.new(g_.outputs['Position'], mp_.inputs[0]); NT.links.new(mp_.outputs[0], wv.inputs['Vector']); [wv.inputs[k].__setattr__('default_value', v) for k, v in (('Scale', .13), ('Distortion', 5), ('Detail', 5), ('Detail Scale', .5))]; mm_ = NT.nodes.new('ShaderNodeMix'); mm_.data_type = 'RGBA'; mm_.blend_type = 'MULTIPLY'; q = [i for i in mm_.inputs if i.type == 'RGBA']; mm_.inputs[0].default_value = .10; cv = osn.inputs['Base Color'].links[0].from_socket; NT.links.new(cv, q[0]); NT.links.new(wv.outputs['Color'], q[1]); NT.links.new(mm_.outputs[2], osn.inputs['Base Color'])      # срез: пласты вместо пятен
    hs_ = NT.nodes.new('ShaderNodeHueSaturation'); hs_.inputs['Saturation'].default_value = .22; hs_.inputs['Value'].default_value = 1.25; NT.links.new(mm_.outputs[2], hs_.inputs['Color']); NT.links.new(hs_.outputs[0], osn.inputs['Base Color'])      # серый гранит
    from mathutils import noise as nz_, Vector as Vz
    def ry(x, z): return -1.5 * (abs(nz_.noise(Vz((x * .22, 3, z * .30)))) * 1.5 + abs(nz_.noise(Vz((x * .6, 9, z * .75)))) * .7 + nz_.noise(Vz((x * 1.9, 5, z * 2.1))) * .22)      # сколы и рёбра на срезе
    def stena(lo, hi, n):                                                          # рельефный срез: n рядов от lo до hi по столбцам X
        for (x0, a0, b0), (x1, a1, b1) in zip([(x, lo(x, q), hi(x, q)) for x, q in zip(X, top)][:-1], [(x, lo(x, q), hi(x, q)) for x, q in zip(X, top)][1:]):
            if b0 - a0 < .1 or b1 - a1 < .1: continue
            for k in range(n):
                P_ = [(x0, a0 + (b0 - a0) * k / n), (x1, a1 + (b1 - a1) * k / n), (x1, a1 + (b1 - a1) * (k + 1) / n), (x0, a0 + (b0 - a0) * (k + 1) / n)]; b_ = len(V); V.extend((x, ry(x, z), z) for x, z in P_); F.append((b_, b_ + 1, b_ + 2, b_ + 3))
    stena(lambda x, q: zc(x) + hc(x), lambda x, q: q, 34); stena(lambda x, q: -34, lambda x, q: min(zc(x) - hc(x), max(q, -8.9)), 70); mesh('srez', V, F, kr, False)
    for a in range(0):
        f = lambda x, tp, q: (zc(x) + hc(x)) + (tp - zc(x) - hc(x)) * q
        lenta([(x, 0, f(x, tp, a / K)) for x, tp in zip(X, top) if tp > zc(x) + hc(x) + .1], [(x, 0, f(x, tp, (a + 1) / K)) for x, tp in zip(X, top) if tp > zc(x) + hc(x) + .1], kr, 'sr')
    lenta([(x, 0, zc(x) + hc(x)) for x in X[8:-8]], [(x, 6, zc(x) + hc(x) * .7) for x in X[8:-8]], kr, 'pt'); lenta([(x, 0, zc(x) - hc(x)) for x in X[8:-8]], [(x, 6, zc(x) - hc(x) * .7) for x in X[8:-8]], kr, 'pl'); tm = _mat('tmn', .9, (.035, .045, .055))[0]; lenta([(x, 6, zc(x) - 3) for x in X[8:-8]], [(x, 6, zc(x) + 3) for x in X[8:-8]], tm, 'zd')
    Y = np.arange(0, 19, .42); XX = np.arange(-38, 36, .42); n = len(XX); mesh('sk', [(x, y, skh(x, y)) for y in Y for x in XX], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True)
    vd = _mat('vd', .12, (.008, .07, .11))[0]; pn = _mat('pn', .6, (.85, .92, .95))[0]; mesh('mor', [(-600, 1, 0), (600, 1, 0), (600, 900, 0), (-600, 900, 0)], [(0, 1, 2, 3)], vd, False); [mesh('mf', [(a, .5, -40), (b_, .5, -40), (b_, .5, 0), (a, .5, 0)], [(0, 1, 2, 3)], vd, False) for a, b_ in ((-90, -29), (27, 90))]; W = Re(); br = Bryzgi((-30, .2, 0), 6, 9, 5000, 6, 14, vx=5); br2 = Bryzgi((27, .2, 0), 5, 10, 5000, 7, 14, vx=3)
    def voln(t):
        fr = -30 + 62 * ss(t, .12, .62); P = [(x, .12, zc(x) - hc(x) + .02) for x in X[8:-8] if x < fr]
        if len(P) > 2: lenta(P, [(x, .12, zc(x) - hc(x) + 2 * hc(x) * min(1, (fr - x) / 4) ** .6 * min(.96, .55 + .5 * math.exp(-((x - fr) / 4) ** 2) + .08 * math.sin(x * 1.3 - t * 30))) for x, _, _ in P], vd, 'vv'); lenta([(x, .10, zc(x) - hc(x) + 2 * hc(x) * min(1, (fr - x) / 4) ** .6 * min(.99, .55 + .5 * math.exp(-((x - fr) / 4) ** 2) + .08 * math.sin(x * 1.3 - t * 30))) for x, _, _ in P], [(x, .10, zc(x) - hc(x) + 2 * hc(x) * min(1, (fr - x) / 4) ** .6 * min(.97, .53 + .47 * math.exp(-((x - fr) / 4) ** 2) + .08 * math.sin(x * 1.3 - t * 30))) for x, _, _ in P], pn, 'pp')
    def step(t): W(lambda: voln(t)); br.at((t - .02) / .5); br2.at((t - .58) / .5); x = -17 + 24 * ss(t, .05, .8); cam((x + 3, -33, 5), (x, 0, 4.4), 25)
    return step, .3
@shot
def g2():                                                                          # полночь, молния, стук в дверь
    globals()['HZ'] = (.01, .012, .02); sky(NEBO, .05, 60, 6, (.6, .8, 1.1)); MT['stn'] = mm('stv', lambda: img('stv', 'white_plaster_rough_01', .5, (1.0, .95, .86), .12, bump=.6)); MT['pol'] = img('pol', 'dark_wooden_planks', .5, (.8, .65, .5), bump=.5); b = MB2(); [b.box('stn', p, s) for p, s in (((-2.0, .2, 2.6), (2.9, .5, 5.4)), ((2.0, .2, 2.6), (2.9, .5, 5.4)), ((0, .2, 3.7), (1.12, .5, 3.2)))]; b.box('pol', (0, -3, -.05), (8, 7, .1)); [b.box('brus', p, s) for p, s in (((-.62, -.1, 1.05), (.16, .2, 2.2)), ((.62, -.1, 1.05), (.16, .2, 2.2)), ((0, -.1, 2.18), (1.5, .22, .18)))]; b.done('st'); MT['dr'] = img('dr', 'dark_wood', .9, (.95, .70, .50), obj=True, bump=.6); MT['zh_'] = _mat('zh_', .5, (.05, .05, .055), .8)[0]; b = MB2(); [b.box('dr', (-.44 + .22 * i, 0, 1.04), (.212, .07, 2.06)) for i in range(5)]; [b.box('zh_', (0, -.045, h), (1.06, .02, .09)) for h in (.35, 1.05, 1.75)]; [b.box('zh_', (-.42 + .21 * i, -.06, h), (.03, .02, .03)) for h in (.35, 1.05, 1.75) for i in range(5)]; b.box('zh_', (.38, -.07, 1.22), (.05, .06, .22)); d = link(bpy.data.objects.new('d', None)); [setattr(o, 'parent', d) for o in b.done('dv')]; z = lamp((0, 2.2, 1.6), 0, (.6, .75, 1), .15); prop('wine_barrel_01', 1.45, -.7, .95, .3, z=0); prop('wooden_stool_01', -1.5, -.8, .5, .5, z=0); prop('Lantern_01', -1.5, -.8, .40, 0, z=.5); lm = lamp((-1.4, -1.25, .95), 80, (1, .55, .2), .1); s = sun(12, 25, 0, (.6, .75, 1), .03)
    U = (.22, .60); P = [voda_puff() for _ in range(10)]; R = random.Random(1); Q = [(R.uniform(-.6, .6), R.uniform(.1, 2.1), R.uniform(.12, .3)) for _ in P]
    def step(t):
        k = max([0] + [math.exp(-(t - u) * 16) * (t >= u) for u in U]); d.rotation_euler.z = d.rotation_euler.z * 0 + .035 * k * math.sin(t * 220); d.location.y = -.05 * k; z.data.energy = 900 * MOLN(t, ((.06, 1), (.10, .5), (.80, 1.))); lm.data.energy = 80 + 9 * math.sin(t * 45) - 30 * k
        for o, (x, h, r) in zip(P, Q): a = max([0] + [math.exp(-(t - u) * 5) * (t >= u) for u in U]); o.location = (x, -.25 - .5 * (1 - a), h - .3 * (1 - a)); o.scale = (r * (1.7 - a),) * 3; o.rotation_euler = CAM[0].rotation_euler if CAM[0] else (0, 0, 0); o.color = (1, 1, 1, .22 * a)
        cam((.35, -4.6 + .9 * t, 1.45), (0, 0, 1.35), 33, roll=.012 * k * math.sin(t * 150))
    return step, .9

"""v2 (отзыв №24): третья стройка — рыбацкая деревня Кэджвит, дорога с новых точек, пролёты камеры над отелем, деревней и маяком."""
_bolh = bolh
def kh(x, y):                                                                      # бухта: галечный пляж, долина вверх, зелёные склоны, у моря обрывы
    n = noise.noise(Vector((x * .06, y * .06, 2))); b = -4 + 4 * ss(y, -34, -15) + 1.9 * ss(y, -16, 1) + .105 * max(0, y - 1); s = 17 * ss(abs(x + 1.5) + 5 * n, 9, 40) * ss(y + 9 * n, -27, -13)
    return b + s + .5 * n * ss(y, -12, 4) + .10 * noise.noise(Vector((x * .5, y * .5, 1))) * ss(y, -16, 0)
SOL = lambda: mm('sol', lambda: img('sol', 'tatami_mat', .9, (.56, .53, .47), .30, bump=1.3))                # солома
def cep_(P, m, r=.055, par=None):                                                 # цепь по ломаной: звенья через одно повёрнуты
    if 'zven' not in bpy.data.meshes:
        V, F = [], []; n, k = 10, 6
        for i in range(n):
            a = 2 * pi * i / n; cx, cy = 1.45 * math.cos(a), .85 * math.sin(a); d = Vector((math.cos(a), math.sin(a), 0))
            for j in range(k): b = 2 * pi * j / k; q = Vector((cx, cy, 0)) + d * .30 * math.cos(b) + Vector((0, 0, .30 * math.sin(b))); V.append(tuple(q))
        for i in range(n):
            for j in range(k): F.append((i * k + j, ((i + 1) % n) * k + j, ((i + 1) % n) * k + (j + 1) % k, i * k + (j + 1) % k))
        me = bpy.data.meshes.new('zven'); me.from_pydata(V, [], F); me.materials.append(m); [setattr(p, 'use_smooth', True) for p in me.polygons]
    me = bpy.data.meshes['zven']; O = []; st = 1.95 * r; acc = 0; i = 0
    for a, b in zip(P, P[1:]):
        a, b = Vector(a), Vector(b); L_ = (b - a).length; d = (b - a) / max(L_, 1e-6)
        while acc < L_: o = link(bpy.data.objects.new('zv', me)); o.location = a + d * acc; q = d.to_track_quat('X', 'Z').to_euler(); q.rotate_axis('X', pi / 2 * (i % 2)); o.rotation_euler = q; o.scale = (r,) * 3; o.parent = par; O.append(o); acc += st; i += 1
        acc -= L_
    return O
def dom(x, y, rz=0, L_=8.5, W_=5.2, ST=2.9, sol=True, svet=.0, cepi=False, trub=1, seed=1, z=None):              # белый домик: камень, глина, побелка, солома, цепи
    R = random.Random(seed); g = link(bpy.data.objects.new('dm', None)); g.location = (x, y, (kh(x, y) if z is None else z) - .1); g.rotation_euler = (0, 0, rz); S_ = []; MT['srp'] = mm('srp', lambda: img('srp', 'old_stone_wall', .45, (.62, .72, .66), .08, bump=1.1)); MT['glin'] = mm('glin', lambda: img('glin', 'brown_mud_dry', .5, (1.25, .98, .70), .10, bump=.8)); MT['bel_'] = BELm(); MT['okd'] = emi('okd', (1, .60, .26), svet) if svet else mm('stk', lambda: _mat('stk', .12, (.03, .045, .06))[0]); MT['rama'] = mm('rama', lambda: _mat('rama', .5, (.70, .72, .72))[0]); MT['dvs'] = mm(f'dvs{seed % 3}', lambda: _mat('dvs', .5, ((.02, .10, .20), (.03, .13, .09), (.22, .03, .03))[seed % 3])[0]); SLAN(); MT['terr3'] = mm('terr3', lambda: _mat('terr3', .8, (.42, .15, .07))[0])
    KN = ST + W_ * .60
    def sl(nm, f):
        b = MB2(); f(b); q = b.done('dm')
        for o in q: o.parent = g
        S_.append((nm, q))
    PR = [(-L_ * .30, .95, .9, 2.0), (0, 1.0, 0, 2.1), (L_ * .30, .95, .9, 2.0)]; n = 5; hs = ST / n
    sl('cok', lambda b: b.box('srp', (0, 0, .0), (L_ + .3, W_ + .3, .9)))
    def ryad(b, i, m):
        z0 = i * hs; zc = z0 + hs / 2; D = [(q, w) for q, w, a, c in PR if a < zc < c]
        for s in (-1, 1):
            X_ = [-L_ / 2] + ([v for q, w in D for v in (q - w / 2, q + w / 2)] if s < 0 else []) + [L_ / 2]; [b.box(m, ((a + c) / 2, s * (W_ / 2 - .3), zc), (c - a, .6, hs)) for a, c in zip(X_[::2], X_[1::2])]; b.box(m, (s * (L_ / 2 - .3), 0, zc), (.6, W_ - 1.2, hs))
    for i in range(n): sl(f's{i}', lambda b, i=i: ryad(b, i, 'srp' if i < 2 else 'glin'))
    def torec(b, m, d=0):
        for a in (-1, 1): X = a * (L_ / 2 + d); b.q(m, [(X, -W_ / 2, ST - .02), (X, W_ / 2, ST - .02), (X, .05, KN - .1), (X, -.05, KN - .1)][::a], [(0, 0), (W_, 0), (W_ / 2, 3), (W_ / 2, 3)][::a])
    sl('tor', lambda b: torec(b, 'glin'))
    def bal(b):
        for i in range(9): q = -L_ / 2 + .4 + i * (L_ - .8) / 8; [b.q('brus', [(q - .07, s * (W_ / 2 + .2), ST - .05), (q + .07, s * (W_ / 2 + .2), ST - .05), (q + .07, 0, KN - .1), (q - .07, 0, KN - .1)][::s]) for s in (-1, 1)]; b.box('brus', (q, 0, ST), (.12, W_, .14))
    sl('bal', bal)
    def bel(b):                                                                    # побелка поверх глины
        e = .03
        for q0, q1, za, zb in [(-L_ / 2 - e, PR[0][0] - .475, .42, ST), (PR[0][0] + .475, -.5, .42, ST), (.5, PR[2][0] - .475, .42, ST), (PR[2][0] + .475, L_ / 2 + e, .42, ST), (PR[0][0] - .475, PR[0][0] + .475, .42, .9), (PR[2][0] - .475, PR[2][0] + .475, .42, .9), (PR[0][0] - .475, PR[0][0] + .475, 2.0, ST), (PR[2][0] - .475, PR[2][0] + .475, 2.0, ST), (-.5, .5, 2.1, ST)]: b.box('bel_', ((q0 + q1) / 2, -W_ / 2 - e, (za + zb) / 2), (q1 - q0, .06, zb - za))
        b.box('bel_', (0, W_ / 2 + e, (ST + .42) / 2), (L_ + .1, .06, ST - .42)); [b.box('bel_', (s * (L_ / 2 + e), 0, (ST + .42) / 2), (.06, W_ + .1, ST - .42)) for s in (-1, 1)]; torec(b, 'bel_', .065)
        for q, w, a, c in PR:
            h = c - a; b.box('okd' if a else 'dvs', (q, -W_ / 2 + .22, (a + c) / 2), (w, .05, h))
            if a: [b.box('rama', (q + u, -W_ / 2 + .16, (a + c) / 2), (.05, .06, h)) for u in (-.45, 0, .45)]; [b.box('rama', (q, -W_ / 2 + .16, a + v), (w, .06, .05)) for v in (.03, h / 2, h - .03)]; b.box('srp', (q, -W_ / 2 - .08, a - .06), (w + .3, .26, .12))
    sl('bel', bel)
    e = .55; th = .42; m = 26; k = 30; pr = lambda v: (v * (W_ / 2 + e), KN + .25 - (KN - ST + .55) * (abs(v) ** 1.25))         # скруглённый профиль соломенной крыши
    if sol:
        V = []; UV = []
        for i in range(k + 1):
            u = i / k; X = (u - .5) * (L_ + 1.0)
            for j in range(m + 1):
                v = j / m * 2 - 1; yy, zz = pr(v); w = .09 * noise.noise(Vector((X * 1.3, yy * .9, seed))) + .035 * noise.noise(Vector((X * 6, yy * 2, seed))); br = .30 * sum(math.exp(-((X - q) / .75) ** 2) for q, _, a, _ in PR if a) * max(0, -v) ** 6
                V.append((X, yy, zz + w + br - .10 * abs(2 * u - 1) ** 8)); UV.append((X * .9, v * 2.2))
        top = len(V); V += [(a * .985, b * .93, c - th * (.9 if abs(b) > .5 else 1)) for a, b, c in V]; F = [(i * (m + 1) + j, (i + 1) * (m + 1) + j, (i + 1) * (m + 1) + j + 1, i * (m + 1) + j + 1) for i in range(k) for j in range(m)]; F += [tuple(top + q for q in f[::-1]) for f in F]
        F += [(i * (m + 1) + j, (i + 1) * (m + 1) + j, top + (i + 1) * (m + 1) + j, top + i * (m + 1) + j) for i in range(k) for j in (0, m)] + [(i * (m + 1) + j, i * (m + 1) + j + 1, top + i * (m + 1) + j + 1, top + i * (m + 1) + j) for j in range(m) for i in (0, k)]
        o = mesh('sol', V, F, SOL(), True, uv=UV + UV); o.parent = g; Q = [o]; V2 = []; F2 = []; MT['sol2'] = mm('sol2', lambda: img('sol2', 'tatami_mat', 1.6, (.44, .40, .34), .25, bump=1.4))
        for i in range(k + 1):
            X = (i / k - .5) * (L_ + 1.05)
            for j in range(9): v = (j / 8 * 2 - 1) * .23; yy, zz = pr(v); V2.append((X, yy, zz + .10 + .06 * noise.noise(Vector((X * 1.3, yy, 3)))))
        o = mesh('kon', V2, [(i * 9 + j, (i + 1) * 9 + j, (i + 1) * 9 + j + 1, i * 9 + j + 1) for i in range(k) for j in range(8)], MT['sol2'], True, uv=[(a[0], a[1] * 2) for a in V2]); o.parent = g; Q.append(o); S_.append(('sol', Q))
    else: sl('kr', lambda b: [b.q('slan', [(-L_ / 2 - .2, s * (W_ / 2 + .3), ST - .1), (L_ / 2 + .2, s * (W_ / 2 + .3), ST - .1), (L_ / 2 + .2, 0, KN), (-L_ / 2 - .2, 0, KN)][::s], [(0, 0), (8, 0), (8, 3), (0, 3)][::s]) for s in (-1, 1)])
    def tr(b):
        for a in (-L_ / 2 + .5, L_ / 2 - .5)[:trub]: b.box('bel_', (a, 0, KN + .4), (.9, .9, 1.7)); b.box('srp', (a, 0, KN + 1.28), (1.05, 1.05, .14)); b.box('terr3', (a, 0, KN + 1.6), (.32, .32, .55))
    sl('tr', tr)
    if cepi:
        zh = mm('zhel', lambda: _mat('zhel', .45, (.05, .048, .045), .9)[0]); Q = []; KM = [q for q in lib_('namaqualand_boulder_03', lambda s: 'LOD' not in s or s.endswith('LOD0'))][:3]
        for a in (-.40, -.13, .13, .40):
            X = a * L_; P = [(X, pr(v)[0], pr(v)[1] + .16) for v in np.linspace(-1, 1, 25)]; P = [(X, P[0][1] - .06, P[0][2] - .75)] + P + [(X, P[-1][1] + .06, P[-1][2] - .75)]; Q += cep_(P, zh, .062, g)
            for s in (-1, 1): me = KM[R.randrange(len(KM))]; d = max(max(abs(c) for c in v.co) for v in list(me.vertices)[::7]); o = link(bpy.data.objects.new('gir', me)); o.scale = (.30 / d,) * 3; o.location = (X, s * (W_ / 2 + e + .06), P[0][2] - .25); o.parent = g; Q.append(o)
        S_.append(('cep', Q))
    return S_, g
DOMA = [(-14.5, 5, .45, 8.5, 5.2, True, 1, 2), (13.5, 3.5, -.5, 9, 5.4, True, 2, 3), (17.5, 15, -.35, 8, 5, False, 1, 4), (-19, 17, .55, 9, 5.2, True, 1, 5), (6.5, 19.5, -.15, 8.5, 5, True, 1, 6), (-6.5, 23, .2, 8, 5, False, 2, 7), (15, 30, -.4, 8.5, 5.2, True, 1, 8), (-15, 32, .4, 8, 5, True, 1, 9), (2, 36, 0, 9, 5.4, False, 1, 10), (25, 24, -.6, 8, 5, True, 1, 11), (-28, 29, .7, 8, 5, False, 1, 12)]
def derevnya(svet=0., geroi=True, lyudi=False, volna=.16):                         # вся бухта; герой-дом у самого пляжа
    global bolh; bolh = globals()['bolh'] = kh; bolota(); zemlya_(.50, .72); hs = [(a, b) for a, b, *_ in DOMA] + [(-1.5, 6.5)]; ubrat(lambda x, y: kh(x, y) < 2.6 + .5 * noise.noise(Vector((x, y, 3))) or any(math.hypot(x - a, y - b) < 5.6 for a, b in hs) or y < -14)
    MT['gal'] = mm('gal', lambda: img('gal', 'rock_face_03', .55, (.60, .68, .74), .14, bump=1.0)); X, Y = np.arange(-34, 34.1, .5), np.arange(-32, 5.1, .5); n = len(X); mesh('plj', [(x, y, kh(x, y) + (.07 if kh(x, y) < 2.5 + .4 * noise.noise(Vector((x * .3, y * .3, 7))) else -.4)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], MT['gal'], True)
    R = random.Random(8); trava([(x, y) for x, y in ((R.uniform(-34, 34), R.uniform(-6, 40)) for _ in range(9000)) if kh(x, y) > 2.7 and all(math.hypot(x - a, y - b) > 5 for a, b in hs)], 3, .25, .6)
    m = skmat(); K = [q for a in ('namaqualand_boulder_02', 'coast_rocks_01', 'coast_rocks_03') for q in lib_(a, lambda s: 'LOD' not in s or s.endswith('LOD0'))][:6]; D = [max(max(abs(c) for c in v.co) for v in list(q.vertices)[::9]) for q in K]
    for i in range(150):                                                            # скалы у воды по бокам бухты
        s_ = -1 if i % 2 else 1; x, y = s_ * R.uniform(15, 40), R.uniform(-27, -8); j = i % len(K); s = R.uniform(1.2, 4.2); o = link(bpy.data.objects.new('skb', K[j])); o.location = (x, y, kh(x, y) - .1 * s); o.scale = (s / D[j],) * 3; o.rotation_euler = (R.uniform(0, 1), R.uniform(0, 1), R.uniform(0, 6))
    for i in range(260): x, y = R.uniform(-15, 15), R.uniform(-15, 3); j = i % len(K); s = R.uniform(.08, .34); o = link(bpy.data.objects.new('glk', K[j])); o.location = (x, y, kh(x, y) + .05); o.scale = (s / D[j],) * 3; o.rotation_euler = (R.uniform(0, 6), R.uniform(0, 6), 0)
    for a, b, r, l, w, so, tr, sd in DOMA: dom(a, b, r, l, w, 2.9, so, svet, False, tr, sd)
    for me in trees_():                                                             # листва без кислотной зелени
        for mt in me.materials:
            if not mt or mt.get('tih'): continue
            mt['tih'] = 1; T = mt.node_tree
            for b in [n for n in T.nodes if n.type in ('BSDF_PRINCIPLED', 'BSDF_TRANSLUCENT', 'BSDF_DIFFUSE')]:
                i = b.inputs[0]; h = T.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = .62; h.inputs['Value'].default_value = .42
                if i.is_linked: f = i.links[0].from_socket; T.links.new(f, h.inputs['Color'])
                else: h.inputs['Color'].default_value = i.default_value
                T.links.new(h.outputs[0], i)
    for _ in range(1500):                                                           # деревья и кусты по склонам долины
        x, y = R.uniform(-75, 75), R.uniform(-8, 120); z = kh(x, y); near = min(math.hypot(x - a_, y - b_) for a_, b_ in hs)
        if z < 3.4 or near < 7.5 or abs(x) < 5 and y < 30 or noise.noise(Vector((x * .07, y * .07, 4))) < .02 + .004 * max(0, z - 12): continue
        derevo(x, y, z - .4, R.uniform(1.6, 3.6) if R.random() < .75 else R.uniform(4.5, 7), False, R)
    CV_ = ((.05, .16, .30), (.42, .05, .04), (.06, .24, .20), (.55, .52, .44)); L = []
    for i, (x, y, r) in enumerate(((-9.5, -7.5, .3), (-5.6, -8.6, .1), (5.0, -8.0, -.2), (9.2, -6.6, -.35), (-12.5, -3.8, .6), (11.8, -2.2, -.7))):
        e = model('yalik', 1.75, x, y, kh(x, y) + .32, r + pi); L.append(e)
        for o in e.children_recursive:
            if o.type == 'MESH': [o.data.materials.__setitem__(q, mm(f'lod{i % 4}', lambda: _mat('lod', .45, CV_[i % 4])[0])) for q in range(min(1, len(o.data.materials)))]
    return more(volna, 4, pena=.03, cy=-150) if volna else None
@shot
def kb():                                                                          # стройка домика: камень, глина, побелка, солома, цепи; камера облетает
    day(.75, -40, 36); M_ = derevnya(geroi=False); S_, g_ = dom(-1.5, 6.5, 0, 9.5, 5.6, 2.9, True, 0, True, 1, 1); sl = sloi(S_, .0, .84); z = lambda x, y: kh(x, y) + .02
    P = [('mol', -4.9, 2.4, z(-4.9, 2.4), pi), ('kir', 3.0, .2, z(3, .2), 2.6), ('sto', 5.6, 2.6, z(5.6, 2.6), -2.3), ('mol', -8.2, 6.2, z(-8.2, 6.2), pi / 2), ('idi', -11, -.6, z(-9, -.6), pi / 2)]; go = brig(P, 3)
    def step(t): e = ss(t); M_[0](2 + 4 * t); cam((-14.5 + 19 * e, -10.5 + 1.2 * math.sin(pi * e), 4.4 + 4.0 * e), (-1.6, 6.0, 4.6 - .1 * e), 25, roll=.05 * math.sin(pi * e)); sl(t); go(t)
    return step, .35
@shot
def kp():                                                                          # пролёт: с моря над лодками, над крышами вверх по долине
    day(.75, -40, 36); M_ = derevnya(); dom(-1.5, 6.5, 0, 9.5, 5.6, 2.9, True, 0, True, 1, 1); z = lambda x, y: kh(x, y) + .02; E = [Ch(i, x, y, z(x, y), r) for i, (x, y, r) in enumerate(((-3.2, -6.4, .6), (2.2, -4.4, -1.0), (3.1, -5.0, 1.7), (7.6, -4.6, -.4)))]
    def step(t):
        M_[0](1 + 3 * t); e = .35 * t + .65 * ss(t); y = -46 + 45 * e; cam((3.5 - 7 * e, y, 3.2 + 10.5 * e), (-1.5 + 3 * e, y + 22, 4.0 + 5.2 * e), 23, roll=-.10 * math.sin(pi * t))
        for i, q in enumerate(E): u = math.sin(t * 8 + i * 2); q.pose(sh=(.4 + .3 * u, .7 + .3 * u), el=(.9, .7), lean=.15 + .1 * u, turn=.2 * u)
    return step, .3
@shot
def kc():                                                                          # цепь на соломе вплотную: ветер рвёт солому, камень-груз качается
    day(.7, -55, 30); M_ = derevnya(); S_, g_ = dom(-1.5, 6.5, 0, 9.5, 5.6, 2.9, True, 0, True, 1, 1); G = [o for o in S_[-1][1] if o.name.startswith('gir')]; b0 = [o.location.copy() for o in G]; z = kh(-1.5, 6.5)
    R = random.Random(3); st = _mat('stb', .8, (.55, .42, .20))[0]; W_ = []
    for i in range(70): o = rod((0, 0, 0), (.32, 0, 0), .010, st); W_.append((o, R.random(), R.uniform(-2, 2.5), R.uniform(-1, 1), R.uniform(0, 6)))
    def step(t):
        e = ss(t); cam((-8.2 + 5.6 * e, -1.8 + .9 * e, z + 3.9 + 1.9 * e), (-3.0 + 2.6 * e, 4.8, z + 3.3 + 1.1 * e), 30, roll=.05 * math.sin(3 * t))
        for i, (o, l) in enumerate(zip(G, b0)): o.location = l + Vector((.10 * math.sin(t * 9 + i), .05 * math.sin(t * 11 + i), 0))
        for o, p, y, v, q in W_: u = (p + t * 1.5) % 1; o.location = (-12 + 20 * u, 2.6 + y, z + 4.4 + v + .5 * math.sin(u * 9 + q)); o.rotation_euler = (q + t * 9, t * 14 * v, q)
    return step, .3
@shot
def kn():                                                                          # та же деревня вечером, эпоха Гарри: огни, буря, письма летят над крышами
    globals()['HZ'] = (.06, .09, .14); sky('mud_road_puresky', .24, 40, 4, (.50, .78, 1.35)); sun(-120, 40, .6, (.5, .7, 1), .3); M_ = derevnya(6., volna=.40); dom(-1.5, 6.5, 0, 9.5, 5.6, 2.9, True, 6., True, 1, 1); W_ = pisma(170, 6)
    for x, y in ((-6, 1), (6, 2), (-10, 12), (9, 13), (1, 14)): lamp((x, y, kh(x, y) + 3.2), 110, (1, .62, .30), .12)
    def step(t):
        M_[0](1 + 4 * t); e = .3 * t + .7 * ss(t); a = -2.1 + .75 * e; cam((-1.5 + 27 * math.cos(a), 6 + 27 * math.sin(a), 13 - 4.5 * e), (-1.5, 6.5, 4.4), 25, roll=.06 * math.sin(3 * t))
        for o, p, u, v, q, s in W_: w = (p + .55 * t) % 1; o.location = (-1.5 + (3 + 13 * w) * math.cos(q + 5 * w), 6 + (3 + 13 * w) * math.sin(q + 5 * w), 5 + 9 * abs(u) + .5 * math.sin(t * 13 + q)); o.scale = (.42 * s,) * 3; o.rotation_euler = (q + t * 13 * v, u * 2 + t * 9, q * 2 + t * 6)
    return step, .7
_yd = lambda t: 26 - 46 * t
dubl('d2', 'dor', lambda t: cam((XR(_yd(t) - 8) + 1.6 - 2.4 * t, _yd(t) - 9.5 + 1.5 * t, bolh(XR(_yd(t) - 8), _yd(t) - 8) + 1.15 + .5 * t), (XR(_yd(t)) - 1.0, _yd(t), bolh(XR(_yd(t)), _yd(t)) + 1.5), 27, roll=.06 * math.sin(5 * t)))     # перед машиной: фары в лицо, письма следом
dubl('d3', 'dor', lambda t: cam((XR(_yd(t)) - 15 + 9 * t, _yd(t) + 13 - 20 * t, 4.5 + 9 * t), (XR(_yd(t)) - .5, _yd(t) + 2.5, 1.2), 26, roll=-.12 * math.sin(3 * t)))      # сбоку и вверх: облёт на ходу
dubl('w1f', 'w1b', lambda t: cam((-34 + 24 * ss(t), -42 + 25 * ss(t), 19 - 15.5 * ss(t)), (0, -1, 2.4), 25, roll=.12 * (1 - ss(t))))       # дрон снижается к отелю
dubl('mf', 'm7', lambda t: cam(polar(-2.75 + 1.5 * t, 58 - 9 * t, 4 + 21 * ss(t)), (-4, 0, 9 + 1.5 * t), 25, roll=.05 * math.sin(3 * t)))      # облёт маяка от воды вверх
dubl('mn', 'g2n', lambda t: cam(polar(-1.15 - .7 * t, 60 - 14 * t, 15 - 9 * ss(t)), (-4, 0, 10), 25, roll=-.05 * math.sin(3 * t)))        # ночной облёт к светящимся окнам

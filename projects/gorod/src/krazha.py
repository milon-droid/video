# Стройка города и всё, что вокруг башни
_at0 = Puffs.at
def _at1(s, *a, **k):
    if CAM[0] is None: cam((0, -10, 2), (0, 0, 2), 20)
    return _at0(s, *a, **k)
Puffs.at = _at1
def znak_bt(x, y, rz):
    si = mt('zsin', (.01, .07, .30), .4); be = mt('zbel', (.85, .85, .85), .5); se = mt('zser', (.35, .36, .38), .4, 0, .7); z = _hol(x, y)
    e = novoe(lambda: ([cu((s * 1.3, 0, 1.6), (.12, .12, 3.6), se) for s in (-1, 1)], cu((0, 0, 2.95), (3.7, .07, 1.5), be), cu((0, -.02, 2.95), (3.56, .07, 1.36), si), nomer('LE HAVRE', (-.35, -.07, 3.23), .58, (pi / 2, 0, 0), be), nomer('200 km', (-.35, -.07, 2.62), .50, (pi / 2, 0, 0), be), poly([(1.05, -.07, 2.75), (1.25, -.07, 2.75), (1.25, -.07, 3.05), (1.45, -.07, 3.05), (1.15, -.07, 3.45), (.85, -.07, 3.05), (1.05, -.07, 3.05)], [tuple(range(7))], be))); e.location = (x, y, z); e.rotation_euler = (0, 0, rz)
znak = znak_bt
def prop_(n, *a, **k): return prop(n, *a, **k)
# ---------- город с нуля
def zhizn_(c, look, n=150, far=260, ver=0, side=9., seed=4, der=14):           # сухие деревья, кусты, глыбы, верблюды вдоль пути камеры; середина свободна
    R = RND(seed); a = math.atan2(look[1] - c[1], look[0] - c[0]); D_ = [lib_(f, LOD0) for f in ('quiver_tree_01', 'quiver_tree_02')]; K_ = lib_('namaqualand_boulder_05', LOD0) + lib_('namaqualand_boulder_02', LOD0); S_ = lib_('searsia_burchellii', LOD0)
    def put(G, x, y, h, rz): o = link(bpy.data.objects.new('zh', R.choice(G))); q = np.array(o.bound_box); s = h / max(np.ptp(q[:, 2]), .01); o.scale = (s,) * 3; o.location = (x, y, zz(x, y) - q[:, 2].min() * s - .05 * h); o.rotation_euler = (0, 0, rz); return o
    for i in range(n + der):
        d = (18 if i < der else 6) + far * R.random() ** 1.7; u = R.choice((-1, 1)) * (side + R.random() * (10 + d * .55)); x, y = c[0] + d * math.cos(a) - u * math.sin(a), c[1] + d * math.sin(a) + u * math.cos(a); q = R.random()
        put(R.choice(D_), x, y, R.uniform(3.2, 6.5), R.uniform(0, 6)) if i < der else put(K_, x, y, R.uniform(.5, 2.6), R.uniform(0, 6)) if q < .4 else put(S_, x, y, R.uniform(.6, 1.7), R.uniform(0, 6))
    for i in range(ver): d, u = 24 + i * 5.5, 7 + 2.5 * math.sin(i * 2.1); x, y = c[0] + d * math.cos(a) - u * math.sin(a), c[1] + d * math.sin(a) + u * math.cos(a); glb1('verblud', x, y, 2.5 * R.uniform(.85, 1.1), a + R.uniform(-.4, .4), zz(x, y))
def trava_(x, y, lx, ly, n=2600):                                              # живая трава на газонах у камеры: только там, где газон
    def ok(a, b): r, f = math.hypot(a - CEN[0], b - CEN[1] - 4), math.atan2(b - CEN[1] - 4, a - CEN[0]) % (pi / 3); return 17.3 < r < 41.7 and .11 < f < pi / 3 - .11
    trava(n, (x, y), (lx, ly), ok, .12, (.30, .62))
@shot
def g_kontur():                                                                # пустое место, над песком вспыхивают контуры будущих домов
    mir_(28, -150, 1.); kamni((CEN[0] - 20, CEN[1] - 110), 60, 260, 4, .8); p = prizrak('prd', (1, .62, .16), .14, 1.5); g = em('kol_', (1, .66, .16), 2.4); E = []
    zhizn_((CEN[0] - 60, CEN[1] - 185), (CEN[0] - 10, CEN[1]), 90, 120, 0, 12); [fura(CEN[0] - 46 + i * 15, CEN[1] - 78, pi / 2 - .5, .1, 2, zhelezo()) for i in range(0)]; [glb1('ekskav', CEN[0] + x, CEN[1] + y, 5.2, r, .05) for x, y, r in ((-30, -92, .4), (14, -84, 2.2), (-4, -50, 1.2))]
    for i in range(5):
        b0 = set(sc.objects); cu((0, 0, 17), (50, 14, 34), p); [tube([(sx * 25, sy * 7, 0), (sx * 25, sy * 7, 34)], .14, g) for sx, sy in SGN]; [tube([(x * 25, y * 7, z) for x, y in (*SGN, SGN[0])], .14, g) for z in (.3, 11.3, 22.6, 34)]; e = empt(set(sc.objects) - b0, 'PRD'); e['a'] = math.radians(DUG[i][0]); e.rotation_euler = (0, 0, e['a'] - pi / 2); stav(e, 88); E.append(e)
    def st(t):
        for i, e in enumerate(E): q = ss(t, .08 + .11 * i, .30 + .11 * i); e.scale = (1, 1, max(q, .001)); [setattr(o, 'hide_render', q <= 0) for o in e.children]
        u = ss(t); cam((CEN[0] - lin(44, 26, u), CEN[1] - lin(132, 118, u), lin(5, 17, u)), (CEN[0], CEN[1] + 30, lin(15, 12, u)), 21)
    return st, .35
def kmat(n, f, r=.5, al=False):
    m, T, b = _mat(n, r); i = T.nodes.new('ShaderNodeTexImage'); i.image = tex(f'{KAR}/{f}.png', True); T.links.new(i.outputs[0], b.inputs['Base Color']); al and T.links.new(i.outputs[1], b.inputs['Alpha']); return m
def list_(w, h, m, z=0, x0=0.): return mesh('ls', [(x0, -h / 2, z), (x0 + w, -h / 2, z), (x0 + w, h / 2, z), (x0, h / 2, z)], [(0, 1, 2, 3)], m, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
@shot
def g_pasport():                                                               # паспорт падает на ящик, раскрывается, штамп
    svet_pu(38, -125, .75); zemlya(dune=.4); X, Y = CEN[0], CEN[1] - 60; br = worn('brus2', (.24, .15, .085), rnd=.25); [cu((X, Y + (i - 2.5) * .125, .60), (1.1, .118, .03), br) for i in range(6)]; cu((X, Y, .29), (1.0, .68, .58), br); kamni((X, Y + 8), 12, 60, 3, .6, ok=lambda x, y: y > Y + 1.2); k = 3.2; w, h = .088 * k, .125 * k; ob = mt('obl', (.13, .016, .008), .55, 0, 0, .3, 260, .0006); bu = mt('bum', (.72, .62, .42), .8)
    b0 = set(sc.objects); cu((w / 2, 0, .004), (w, h, .006), ob); cu((w / 2 - .002, 0, .012), (w * .965, h * .965, .012), bu); list_(w * .965, h * .965, kmat('pst', 'pas_str', .7), .0185); sh = list_(.125, .125, kmat('sht', 'shtamp', .6, True), .0192, .105); sh.location.x = .205; sh.location.y = -.048; e = empt(set(sc.objects) - b0, 'PAS'); b0 = set(sc.objects); cu((w / 2, 0, .003), (w, h, .006), ob); list_(w, h, kmat('pob', 'pas_obl', .42), .0064); l_ = list_(w * .965, h * .965, kmat('pls', 'pas_lev', .7), 0.); l_.rotation_euler = (0, pi, 0); l_.location = (w * .98, 0, -.0012); kr_ = empt(set(sc.objects) - b0, 'KRY'); kr_.parent = e; kr_.location = (0, 0, .0195); mo_ = mt('mon', (.72, .45, .12), .3, 0, .9); [ball((X + a, Y + b, .618 + .006 * c), (.021, .021, .003), mo_) for a, b, c in ((.36, -.16, 0), (.362, -.158, 1), (.40, -.10, 0), (.31, -.24, 0), (-.40, -.12, 0))]; PF = Puffs(7, (.70, .55, .38), .4, 3); o_ = slo('g_pasport', 'der', .52)
    b0 = set(sc.objects); cu((0, 0, .045), (.17, .17, .03), worn('shd', (.30, .17, .08), rnd=.1)); tube([(0, 0, .05), (0, 0, .15)], .022, worn('shd', (.30, .17, .08), rnd=.1)); ball((0, 0, .17), .042, mt('shk', (.45, .04, .03), .35)); S = empt(set(sc.objects) - b0, 'SHT')
    def st(t):
        u = min(t / .16, 1); z = .616 + .9 * (1 - u * u) + .03 * abs(math.sin(min(max(t - .16, 0) / .08, 1) * pi)); e.location = (X - w / 2 + .185 * ss(t, o_, o_ + .2), Y, z); e.rotation_euler = (.5 * (1 - u), -.4 * (1 - u), .10 + .5 * (1 - u)); q = ss(t, o_ - .06, o_ + .16); kr_.rotation_euler = (0, -q * 3.02, 0); kr_.location.z = .0195 - .012 * q
        sh.hide_render = t < o_ + .30; d = min(abs(t - o_ - .30) / .11, 1); M_ = e.matrix_world if 0 else None; S.location = (e.location.x + .19 * math.cos(.1) + .048 * math.sin(.1), Y - .048 * math.cos(.1) + .19 * math.sin(.1), z + .018 + .34 * d ** 1.5); [setattr(c_, 'hide_render', abs(t - o_ - .30) > .11) for c_ in S.children]; PF.at((X, Y, .62), (t - .16) * 2.5, .16, .8)
        v = ss(t); cam((X + lin(-.26, .05, v), Y - lin(.92, .40, v), lin(1.16, 1.44, v)), (X + lin(.0, .012, v), Y - .01, .62), lin(29, 28, v), 9)
    return st, .25
@shot
def g_bur():                                                                   # буровая: из-под бура летит песок
    mir_(30, -140, .8); X, Y = CEN[0], CEN[1] - 30; kamni((X, Y + 10), 40, 220, 6, .8, ok=lambda x, y: math.hypot(x - X, y - Y) > 9); glb1('burovaya', X, Y, 21, BRZ); zhizn_((X - 14, Y - 26), (X, Y + 20), 70, 110, 3, 13, 9); tr_ = mt('truba', (.45, .46, .47), .5, 0, .5); [tube([(X + 9 + (i % 4) * .7, Y - 4, .4 + (i // 4) * .62), (X + 9 + (i % 4) * .7, Y + 6, .4 + (i // 4) * .62)], .3, tr_) for i in range(10)]; glb1('ekskav', X - 15, Y + 12, 5, 2.4, .05); PF = [Puffs(11, (.74, .56, .38), .75, s) for s in (2, 5, 8)]; R = RND(4); pe = mt('pes', (.62, .43, .25), .95, 0, 0, .5, 30, .01); K = [(ball((0, 0, 0), R.uniform(.05, .17), pe), R.uniform(0, 6.3), R.uniform(1.6, 4.6), R.uniform(4, 9), R.random()) for _ in range(70)]; bx, by = X + BDX, Y + BDY; q = ball((bx, by, -.3), (2.6, 2.6, 1.3), pe)
    def st(t):
        for o, a, v, vz, f in K: T_ = ((t * 2.6 / 1.3 + f) % 1) * 1.3; o.location = (bx + v * T_ * math.cos(a), by + v * T_ * math.sin(a), .2 + vz * T_ - 4.9 * T_ * T_); o.hide_render = o.location.z < 0
        [p.at((bx, by, .2), (t * 1.7 + i / 3) % 1, 2.6, 3.4) for i, p in enumerate(PF)]; j = .03 * math.sin(t * 90); u = ss(t); cam((X + lin(-15, -9, u) + j, Y - lin(23, 19, u), lin(1.5, 2.6, u) + j), (X + lin(1, .5, u), Y, lin(8.5, 6.6, u)), 20, roll=.02)
    return st, .35
BRZ, BDX, BDY = 0., 0., -5.
@shot
def g_kolodec():                                                               # вниз по колодцу до воды
    svet_pu(62, -100, .8); n = 72; R_ = 1.5; D = 46.; m, T, b = _mat('sten', .9); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .5; ns.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], ns.inputs['Vector']); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = -1 / D; L.new(s.outputs[2], q.inputs[0]); q2 = N.new('ShaderNodeMath'); q2.operation = 'MULTIPLY_ADD'; q2.inputs[1].default_value = .12; q2.inputs[2].default_value = -.06; L.new(ns.outputs[0], q2.inputs[0]); L.new(q2.outputs[0], q.inputs[2]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color = (.62, .42, .24, 1); e[1].position = 1; e[1].color = (.13, .085, .06, 1)
    for p, c_ in ((.16, (.60, .38, .20)), (.19, (.36, .17, .085)), (.36, (.48, .27, .14)), (.40, (.66, .50, .33)), (.56, (.30, .15, .09)), (.74, (.44, .28, .18)), (.78, (.20, .12, .08))): z_ = e.new(p); z_.color = (*c_, 1)
    L.new(q.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = 3.; n2.inputs['Detail'].default_value = 9; L.new(g.outputs['Position'], n2.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .12; L.new(n2.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    Zs = np.linspace(0, -D, 240); V = [((R_ + .10 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z * .9)))) * math.cos(a), (R_ + .10 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z * .9)))) * math.sin(a), z) for z in Zs for a in np.linspace(0, 2 * pi, n + 1)[:-1]]; mesh('kol', V, [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for k in range(len(Zs) - 1) for i in range(n)], m, True)
    st_ = mt('kolc', (.46, .42, .37), .85, 0, 0, .5, 3, .04); krug(0, 0, R_ - .04, R_ + .45, st_, .5); [krug(0, 0, R_ + .44, 400, pesok_mat('pz', None), .0)]; vo, T, b = _mat('voda', .03, (.02, .10, .13)); b.inputs['Metallic'].default_value = .0; b.inputs['Emission Color'].default_value = (.03, .22, .28, 1); b.inputs['Emission Strength'].default_value = .5; ns = T.nodes.new('ShaderNodeTexNoise'); ns.noise_dimensions = '4D'; ns.inputs['Scale'].default_value = 3.5; bp = T.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .08; ge = T.nodes.new('ShaderNodeNewGeometry'); T.links.new(ge.outputs['Position'], ns.inputs['Vector']); T.links.new(ns.outputs[0], bp.inputs['Height']); T.links.new(bp.outputs[0], b.inputs['Normal']); w = krug(0, 0, .001, R_ + .15, vo, -D + 3); tr = tube([(.25, 0, 2), (.25, 0, -D + 1)], .016, mt('tros', (.05, .05, .05), .5, 0, .6)); V_ = prop('wooden_bucket_01', .25, 0, .36, 0, z=0); L_ = [lamp((0, 0, -10), 900, (1, .86, .66), .5), lamp((.3, .3, -D + 9), 500, (.55, .9, 1), .5)]
    def st(t): u = ss(t, -.15, 1.); z = lin(5, -D + 8.4, u ** 1.25); cam((-.35, -.35, z), (.12, .1, z - 10), 15, roll=.9 * u); L_[0].location.z = z + 1.2; V_.location.z = z - 5.2; V_.rotation_euler = (.1 * math.sin(t * 9), .1 * math.cos(t * 8), t * 3); ns.inputs['W'].default_value = t * 3
    return st, -.5
@shot
def g_zhk():                                                                   # кольца города поднимаются волной, пять домов во дворе встают этажами, краны
    mir_(32, -145); D = [dom_(i, 88) for i in range(5)]; T_ = gorod2(); fonari(CEN, 520); krug(CEN[0], CEN[1], .01, 181, dal(plitka_g(), a=300, b=9000, k=.8), .034); H = [o for o in T_ if o and o.name.split('.')[0] in ('doma', 'kr')]; TR_ = [o for o in T_ if o and o.name.split('.')[0] in ('t0', 't1')]
    K = [bolshoy_kran(CEN[0] + x, CEN[1] + y, 74, r) for x, y, r in ((-128, 60, .3), (118, 84, 2.4), (-6, 132, 1.2))]; KR = [k.rotation_euler.z for k in K]; PF = [Puffs(12, (.74, .56, .38), .7, i) for i in range(5)]
    for x, y, r in ((-34, -46, .5), (30, -38, 2.), (4, -70, 1.1)): glb1('ekskav', CEN[0] + x, CEN[1] + y, 5.5, r, .05)
    R = RND(5); pl = mt('plita', (.52, .49, .44), .9, 0, 0, .4, 2, .02); ki = mt('kirp', (.42, .17, .09), .9, 0, 0, .5, 6, .02)
    for i in range(5):
        for j in range(3):
            x, y = CEN[0] - 62 + i * 31 + R.uniform(-2, 2), CEN[1] - 40 + j * 26; q = (i * 2 + j) % 3
            if q == 0: [cu((x + u * 4.2, y, .2 + v * .34), (3.6, 7, .28), pl) for u in (0, 1) for v in range(5 - u)]
            elif q == 1: [cu((x + u * 2., y + w * 2., .65 + v * 1.25), (1.7, 1.7, 1.1), ki) for u in range(3) for w in range(2) for v in range(1 + (u + w) % 2)]
            else: [tube([(x + u * .9, y - 5, .45), (x + u * .9, y + 5, .45)], .4, mt('truba', (.45, .46, .47), .5, 0, .5)) for u in range(5)]
    ze = mt('zabor', (.10, .36, .58), .5); [cu((CEN[0] + 74 * math.cos(u), CEN[1] - 14 + 64 * math.sin(u), 1.1), (4.5, .08, 2.2), ze, rz=u + pi / 2) for u in np.linspace(3.4, 6.0, 42)]
    def st(t):
        g = ss(t, .0, .62); [setattr(o, 'scale', (1, 1, max(g, .004))) for o in H]; [setattr(o, 'hide_render', t < .5) for o in TR_]
        for i, e in enumerate(D): q = min(max((t - .16 - .11 * i) / .22, 0), 1); e.location.z = -34 * (1 - q * q * (3 - 2 * q)); PF[i].at((e.location.x, e.location.y, 0), (t - .16 - .11 * i) * 2.2, 15, 18)
        [setattr(k, 'rotation_euler', (0, 0, r + .8 * math.sin(t * 3 + i))) for i, (k, r) in enumerate(zip(K, KR))]; u = ss(t); cam((CEN[0] - lin(60, 16, u), CEN[1] - lin(84, 112, u), lin(7, 34, u)), (CEN[0], CEN[1] + 46, lin(21, 15, u)), 22)
    return st, .4
@shot
def g_park():                                                                  # двор: газоны и пальмы выскакивают из земли, камера у земли
    mir_(36, -135); kvartal(88, dv=False); P = dvor_mal(); park_blizko(); S_ = [o.scale.copy() for o in P]; D = sorted(range(len(P)), key=lambda i: P[i].location.y)
    def st(t):
        for j, i in enumerate(D): q = min(max((t - .02 - .028 * j) / .16, 0), 1); k = 0 if q <= 0 else 1 + 2.2 * (q - 1) ** 3 + 1.2 * (q - 1) ** 2; P[i].hide_render = q <= 0; P[i].scale = S_[i] * max(k, .01)
        u = ss(t); cam((CEN[0] + lin(-17, -11, u), CEN[1] - lin(33, 27, u), lin(.75, 3.4, u)), (CEN[0] + 1, CEN[1] + 30, lin(8, 6, u)), 21, 3.5)
    return st, .4
def gorod_mal(el=34, az=-140, ploshadka=True):
    mir_(el, az); D = kvartal(88, dv=False); dvor_mal(); yuzhny_sad(); ploshadka and plosh(); return D
def plosh(kach=True):                                                          # детская площадка в центре двора
    x, y = CEN[0], CEN[1] + 4; krug(x, y, .01, 12, mt('pesch', (.70, .50, .30), .95, 0, 0, .7, 9, .03), .10); [cu((x + 12 * math.cos(a), y + 12 * math.sin(a), .22), (1.7, .3, .34), worn('bor', (.05, .32, .55), (.4, .3, .2), .5), 0, 0, a + pi / 2) for a in np.linspace(0, 2 * pi, 43)[:-1]]
    R = RND(8); [skam(x + 13.6 * math.cos(a), y + 13.6 * math.sin(a), a + pi / 2 + pi) for a in (.5, 1.2, 1.9, 2.6)]; G = lib_('searsia_lucida', LOD0)
    for i in range(34): a = R.uniform(0, 2 * pi); o = link(bpy.data.objects.new('kust', R.choice(G))); s_ = R.uniform(.9, 1.7) / max(np.ptp(np.array(o.bound_box), 0).max(), .01); o.scale = (s_,) * 3; o.location = (x + 17.8 * math.cos(a), y + 17.8 * math.sin(a), .08); o.rotation_euler = (0, 0, a * 3)
    cv = [mt(f'igr{i}', c, .4) for i, c in enumerate(((.75, .08, .05), (.04, .30, .62), (.85, .55, .04), (.06, .42, .16)))]; [cu((x - 7.6 + i * .9, y - 1.6 + (i % 2) * .5, .32 + (i % 3) * .14), (.42, .42, .44 + (i % 3) * .28), cv[i % 4], rz=i) for i in range(6)]; cu((x + .2, y + 4.2, .22), (3, 3, .3), cv[2]); cu((x + .2, y + 4.2, .36), (2.6, 2.6, .06), mt('pesch', (.70, .50, .30), .95)); ball((x + 1.1, y - .9, .28), .19, cv[0])
    g = glb1('gorka', x + 4.6, y + 1.2, 3.3, .25, .1); k = glb1('kacheli', x - 3.6, y + 1.0, 3.0, .12, .1); return g, k
@shot
def g_oblet():                                                                 # облёт города: сюда встанут краденые здания
    gorod_mal()
    def st(t): a = lin(-2.1, -1.15, t); cam((CEN[0] + 215 * math.cos(a), CEN[1] + 215 * math.sin(a), lin(74, 92, t)), (CEN[0], CEN[1] + 16, 34), 22)
    return st, .4
@shot
def g_sverhu():                                                                # сверху вниз на подкову: пустые места ждут
    gorod_mal(); g = em('pus', (1, .62, .10), 2.2); M_ = []
    for i, (x, y, r) in enumerate(((-78, -96, 20), (2, -128, 24), (82, -96, 20))): M_.append((krug(CEN[0] + x, CEN[1] + y, r - 1.6, r, g, .5), i))
    def st(t):
        for o, i in M_: o.hide_render = math.sin(t * 16 - i * 1.3) < -.5
        cam((CEN[0] + lin(-30, 20, t), CEN[1] - lin(150, 120, t), lin(215, 250, t)), (CEN[0], CEN[1] - 26, 0), 24, roll=lin(-.08, .08, t))
    return st, .4
def kachel_arm(k): pass
@shot
def g_plosh():                                                                 # площадка вблизи: горка, качели; на «стоп» камера замирает
    gorod_mal(ploshadka=False); g, k = plosh(); S1, S2 = g.scale.copy(), k.scale.copy(); a, b = slo('g_plosh', 'gor', .25), slo('g_plosh', 'kac', .5); x, y = CEN[0], CEN[1] + 4; PF = [Puffs(9, (.74, .56, .38), .6, 3), Puffs(9, (.74, .56, .38), .6, 6)]; PX = ((x + 4.6, y + 1), (x - 3.6, y + 1))
    def st(t):
        for o, c_, p, (px, py) in ((g, a, PF[0], PX[0]), (k, b, PF[1], PX[1])): q = min(max((t - c_ + .05) / .09, 0), 1); o.hide_render = q <= 0; o.location.z = .1 + 7 * (1 - q * q); p.at((px, py, .2), (t - c_ - .03) * 2.6, 1.5, 3.2)
        u = ss(t, 0, .95); cam((x + lin(-4.6, 1.6, u), y - lin(8.6, 7.6, u), lin(1.0, 1.5, u)), (x + lin(-.6, .7, u), y + 6, lin(4.6, 3.9, u)), 18)
    return st, .4
# ---------- дорога по пустыне
def kolonna(n, c, look, el=26, az=-60):                                       # трасса в песках: фуры, телеграфные столбы
    svet_pu(el, az, .7); _Z.clear(); m = zhelezo(); zemlya((0, 3200), 13000, 2.6, (0, 1), 1.0) if 0 else None; X = np.unique(np.concatenate([np.linspace(-3000, -200, 30), np.linspace(-200, 200, 130), np.linspace(200, 3000, 30)])); Y = np.unique(np.concatenate([np.linspace(-200, 500, 190), np.linspace(500, 9000, 90)]))
    h = lambda x, y: 0 if abs(x) < 7.5 else min((abs(x) - 7.5) / 40, 1) * (5.2 * (noise.noise(Vector((x / 90, y / 60, 2))) + .15) + 1.1 * math.sin((x * .7 + y * .5) / 9 + 2 * noise.noise(Vector((x / 50, y / 50, 1))))) * (1 + min(y / 900, 2.5) * (y > 0)) + max(0, abs(x) - 300) * .05 * (noise.noise(Vector((x / 500, y / 500, 7))) + .3)
    GX, GY = np.meshgrid(X, Y); Z = np.array([[h(x, y) for x in X] for y in Y]); k = len(X); i = (np.arange(len(Y) - 1)[:, None] * k + np.arange(k - 1)).ravel(); meshnp('dun', np.stack([GX, GY, Z - .02], -1).reshape(-1, 3), np.stack([i, i + 1, i + k + 1, i + k], 1), [pesok_mat('pes_d', None, hz=(900, 9000, .85))], smooth=True); _Z.update(x=X, y=Y, z=Z)
    R = RND(4); P = [(R.gauss(0, 900), 5200 + R.uniform(0, 2600), R.uniform(260, 620), R.uniform(120, 420)) for _ in range(26)]; hm = mt('hol', (.16, .095, .062), .95, 0, 0, .9, .02, 9); hazy(hm, (.80, .68, .56), 1500, 9000, .62)
    for (x, y, w_, hh) in P + [(s * R.uniform(900, 2600), R.uniform(3200, 5200), R.uniform(200, 420), R.uniform(70, 200)) for s in (-1, 1) for _ in range(8)]: n_ = 26; V = [((x + w_ * u * math.cos(a) * 2), (y + w_ * u * math.sin(a)), hh * (1 - u) ** 1.25 * (1 + .5 * noise.noise(Vector((math.cos(a) * 2 + x, math.sin(a) * 2, u * 3)))) - 8 * u) for u in np.linspace(0, 1, 9) for a in np.linspace(0, 2 * pi, n_ + 1)[:-1]]; mesh('hl', V, [(q * n_ + j, q * n_ + (j + 1) % n_, q * n_ + n_ + (j + 1) % n_, q * n_ + n_ + j) for q in range(8) for j in range(n_)], hm, True)
    a = asf('asp', .9); cu((0, 1400, .06), (11, 3200, .12), a); w = mt('raz', (.8, .8, .75), .7); [cu((0, -60 + i_ * 9, .125), (.16, 3.4, .02), w) for i_ in range(120)]; [cu((s * 5.1, 1400, .125), (.16, 3200, .02), w) for s in (-1, 1)]; kamni((c[0], c[1] + 30), 75, 360, 3, 1.2, ok=lambda x, y: abs(x) > 8.5 and math.hypot(x - c[0], y - c[1]) > 3)
    return [fura(2.7, -70 + i_ * 21.5, pi, .12, i_, m) for i_ in range(n)], m
@shot
def d_pust():                                                                  # колонна по пустыне, у дороги верблюды
    F, m = kolonna(70, (12, -34), (0, 30)); V = [glb1('verblud', x, y, 2.5 * s, r, zz(x, y)) for x, y, s, r in ((11.5, -3, 1, VRZ), (14.5, 4, 1.05, VRZ + .3), (12.6, 11, .8, VRZ - .2))]
    def st(t): _ed2(F, 34 * t); u = ss(t); cam((lin(15.5, 17.5, u), lin(-27, -22, u), lin(2.3, 7.5, u)), (lin(4.5, 2, u), lin(14, 30, u), lin(4.2, 5.2, u)), 20)
    return st, .4
VRZ = 0.
_g1 = glb1
def glb1(n, *a, **k):                                                          # верблюду — песочная шерсть
    o = _g1(n, *a, **k)
    if n == 'verblud' and not o.data.get('sh'): m = mt('sherst', (.50, .31, .16), .92, 0, 0, .35, 9, .02); o.data.materials.clear(); o.data.materials.append(m); o.data['sh'] = 1
    return o
@shot
def c_fury():                                                                  # 365 фур стоят в пустыне до горизонта
    F, m = kolonna(70, (7, -44), (0, 30), 30, -130); [setattr(e, 'rotation_euler', (0, 0, 0)) for e in F]; [setattr(e, 'location', (2.7 - (i % 2) * 5.4, -36 + (i // 2) * 20.5, .12)) for i, e in enumerate(F)]
    def st(t): u = ss(t); cam((lin(3.4, .4, u), lin(-47, -62, u), lin(1.7, 13, u)), (0, 0, lin(3.0, 5.5, u)), 24)
    return st, .4
# ---------- кафе: чашка из чайного набора Poly Haven (CC0)
_g0 = glb
def glb(n, x, y, h, rz=0, *a, z=0, **k):
    if n != 'cup2': return _g0(n, x, y, h, rz, *a, z=z, **k)
    with bpy.data.libraries.load(f'{B}/ph/tea_set_01/tea_set_01_1k.blend') as (q, t): t.objects = ['tea_set_01_saucer_circular_04', 'tea_set_01_cup_small_01']
    for o, dz in zip(t.objects, (0, .008)): link(o); o.location = (x, y, z + dz); o.rotation_euler = (0, 0, rz); o.scale = (.8,) * 3
    c = t.objects[1]; c.name = 'cup2'; ko = mt('kofe', (.05, .022, .010), .12); bpy.ops.mesh.primitive_circle_add(vertices=48, radius=.034, fill_type='NGON', location=(x, y, z + .047)); bpy.context.object.data.materials.append(ko); return c
_bk = bolshoy_kran
def bolshoy_kran(*a, **k):                                                     # кран жёлтый, как в v7
    e = _bk(*a, **k); m = bpy.data.materials.get('krzh') or dal(mt('krzh', (.72, .36, .03), .5, 0, .2)); [(o.data.materials.clear(), o.data.materials.append(m)) for o in e.children_recursive if o.type == 'MESH']; return e
# ---------- место для башни
@shot
def a_dvor():                                                                  # во двор опускается призрак башни
    gorod_mal(); b = Bsh(prizrak('prz', (1, .62, .16), .20, 1.5), ck=False)
    def st(t): b.vid(lin(-5, 400, ss(t, .05, .8)), 30, up=20); u = ss(t); cam((CEN[0] - lin(70, 20, u), CEN[1] - lin(250, 380, u), lin(50, 70, u)), (CEN[0], CEN[1] + 10, lin(34, 128, u)), 20)
    return st, .4
@shot
def a_rasshir():                                                               # дома разъезжаются, двор становится больше
    mir_(34, -140); D = [dom_(i, 88) for i in range(5)]; doroga(); krug(CEN[0], CEN[1], .01, 181, dal(plitka_g(), a=300, b=9000, k=.8), .034); sady(163, 179, 5, 16); b = Bsh(prizrak('prz', (1, .62, .16), .16, 1.4), ck=False); b.vid(114, net=(2, 3, 'e2')); kont = kontur(); PF = [Puffs(12, (.74, .56, .38), .7, i) for i in range(5)]; a = slo('a_rasshir', 'ras', .45)
    def st(t):
        for i, e in enumerate(D): q = ss(t, a - .28 + .03 * i, a + .28 + .03 * i); stav(e, lin(88, RD[0], q)); e.location.z = .5 * math.sin(t * 60 + i) * (0 < q < 1); PF[i].at((e.location.x - 14 * math.cos(e['a']), e.location.y - 14 * math.sin(e['a']), 0), (t - a + .2) * 1.5, 13, 20)
        u = ss(t); cam((CEN[0] + lin(-40, 20, u), CEN[1] - lin(210, 260, u), lin(120, 175, u)), (CEN[0], CEN[1] + 26, lin(10, 14, u)), 22)
    return st, .4
@shot
def p_dyuny():                                                                 # «с песком проблем нет»: от ящика вверх, кругом один песок
    almata(el=24, az=-130); m = zhelezo(); b = Bsh(m); b.vid(57.6, net=('a',)); lesa(worn('brus', (.46, .31, .17), rnd=.3))
    def st(t): u = ss(t, 0, 1.); cam((CEN[0] - lin(100, 230, u), CEN[1] - lin(200, 430, u), lin(36, 150, u)), (CEN[0] + lin(0, 30, u), CEN[1] + lin(20, 120, u), lin(24, 20, u)), 22)
    return st, .4
def stroyka(m, kr2=True):                                                      # краны, фуры, детали у ног башни
    k = [bolshoy_kran(*pered(-96, -8)[:2], 150, .05)] + ([bolshoy_kran(*pered(92, 20)[:2], 175, 2.7)] if kr2 else []); R = RND(1)
    for i in range(4): x, y, _ = pered(-46 + i * 24, -74 - (i % 2) * 5); fura(x, y, pi / 2 + RZ + .1 * (i - 2), .1, i, m)
    for i in range(3): x, y, _ = pered(-20 + i * 22, -92); o = seg((3, i + 1, 0), m); leg(o, x, y, .8, RZ + .2 * i, .1)
    x, y, _ = pered(34, -58); glb1('ekskav', x, y, 5.2, 2.2, .1); return k
# ---------- буря
def burya_(y, h, k=1., start=0, gain=.9): return storm(y, h, gain, 0, None, k, start)
@shot
def v_idet():                                                                  # стена песка накатывает из-за гор на город
    almata(el=20, az=-150); b = Bsh(zhelezo()); S = burya_(2600, 900, 1., 0, .85); S2 = burya_(2300, 620, .9, 9, .8)
    def st(t): u = ss(t, -.1, 1.15); S.set(lin(2500, 560, u), lin(820, 760, u), CEN[0]); S2.set(lin(2100, 330, u), lin(460, 470, u), CEN[0] + 200); cam((CEN[0] - lin(150, 110, u), CEN[1] - lin(440, 400, u), lin(74, 58, u)), (CEN[0], CEN[1] + 30, lin(150, 165, u)), 20)
    return st, .25
def pyl_svet(): sky('kloofendal_43d_clear_puresky', .34, 75, 1.2, (1.25, .86, .55)); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.type == 'LIGHT']; sun(-150, 28, 2.1, (1, .66, .38), .25)
@shot
def v_okna():                                                                  # дом вблизи: жалюзи на всех окнах падают вниз
    pyl_svet(); zemlya(); D = [dom_(2, 88)]; burya_(CEN[1] + 190, 210, 1., 4, .62).set(CEN[1] + 190, 230, CEN[0]); F2 = burya_(CEN[1] + 30, 70, .5, 13, .6); rm = mt('rol', (.52, .50, .46), .5, 0, .3); W_ = []
    o5 = D[0].children[0]; me = o5.data; gl = {i for i, m in enumerate(me.materials) if m and m.name.startswith('steklo_')}
    for p in me.polygons:
        if p.material_index in gl and p.normal.y < -.9 and p.area > 1.: P = np.array([me.vertices[v].co for v in p.vertices]); W_.append((P.min(0), P.max(0)))
    R = RND(2); Z_ = []
    for lo, hi in W_:
        o = link(bpy.data.objects.new('ro', cube(rm))); o.parent = D[0]; Z_.append((o, (lo[0] + hi[0]) / 2, lo[1] - .12, hi[2] + .05, hi[0] - lo[0] + .1, hi[2] - lo[2] + .08, R.uniform(.05, .55)))
    print('ОКОН', len(Z_))
    def st(t):
        for o, x, y, z1, w, h, a in Z_: q = max(ss(t, a, a + .22), .02); o.location = (x, y, z1 - h * q / 2); o.scale = (w, .06, h * q)
        F2.set(CEN[1] + 26, 75, CEN[0] + lin(-60, 60, t)); j = .05 * math.sin(t * 40); cam((CEN[0] - lin(13, 6, t) + j, CEN[1] + lin(40, 46, t), lin(7, 9, t) + j), (CEN[0] + lin(0, 3, t), CEN[1] + 88, lin(17, 18.5, t)), 21, roll=.02 * math.sin(t * 13))
    return st, .6
@shot
def v_skvoz():                                                                 # башня в буре: песок летит сквозь решётку
    pyl_svet(); city(); b = Bsh(zhelezo()); S = burya_(CEN[1] + 330, 470, 1., 6, .62); S.set(CEN[1] + 330, 480, CEN[0]); F2 = burya_(CEN[1] + 10, 260, .40, 15, .62); F3 = burya_(CEN[1] - 110, 120, .45, 2, .6)
    def st(t): b.kach(3.2 * math.sin(t * 9)); F2.set(CEN[1] + 10, 300, CEN[0] + lin(-420, 420, t)); F3.set(CEN[1] - 110, 120, CEN[0] + lin(-200, 260, t)); u = ss(t); cam((CEN[0] - lin(150, 60, u), CEN[1] - lin(330, 300, u), lin(20, 60, u)), (CEN[0], CEN[1], lin(96, 128, u)), 19, roll=.03 * math.sin(t * 7))
    return st, .55
# ---------- готово
@shot
def i_lin():                                                                   # макушка башни и линейка: на жаре шпиль подрастает
    almata(el=48, az=-130); b = Bsh(zhelezo()); X, Y, Z0 = CEN[0], CEN[1], 330.; w = mt('lnb', (.90, .86, .76), .6); ch = mt('lnc', (.02, .02, .02), .6); kr_ = em('lnk', KRA, 1.5); m = zhelezo(); b0 = set(sc.objects); cu((.30, 0, .06), (.20, .02, .44), w); [cu((.235 + (.02 if i % 5 == 0 else .0), -.012, -.10 + i * .02), (.07 if i % 5 == 0 else .035, .004, .003), ch) for i in range(21)]
    for i, s in enumerate(('0', '5', '10', '15')): nomer(s, (.345, -.013, -.10 + .1 * i), .062, (pi / 2, 0, 0), ch)
    e = empt(set(sc.objects) - b0, 'LIN'); e.location = (X, Y, Z0); b0 = set(sc.objects); tube([(0, 0, -6), (0, 0, -.1)], .075, m); tube([(0, 0, -.1), (0, 0, 0)], .05, m); ball((0, 0, 0), .05, m); cu((.11, -.02, 0), (.13, .006, .006), kr_); sh = empt(set(sc.objects) - b0, 'SHP'); [setattr(o, 'hide_render', True) for z, k, q, L in b.p if k == 'e3' for o in L if o.type == 'CURVE']
    def st(t): h = .30 * ss(t, .12, .85); sh.location = (X, Y, Z0 - .10 + h); u = ss(t); cam((X + lin(-.5, .25, u), Y - 1.75, Z0 + lin(.42, .30, u)), (X + .13, Y, Z0 + .03), 25, 11)
    return st, .4
@shot
def o_verh():                                                                  # облёт макушки: вокруг пустыня до чёрных холмов
    almata(); b = Bsh(zhelezo())
    def st(t): u = ss(t); a = lin(-2.35, -1.55, u); cam((CEN[0] + 78 * math.cos(a), CEN[1] + 78 * math.sin(a), lin(300, 322, u)), (CEN[0], CEN[1], lin(286, 292, u)), 21)
    return st, .4
def zhitel(x, y, rz, h=1.18):
    if 'mal' not in _GL:
        L = _imp('malchik'); P = [o for o in L if o.type == 'MESH' and not o.name.startswith('Ico')]; dg = bpy.context.evaluated_depsgraph_get(); Q = []
        for o in P: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); Q.append(link(bpy.data.objects.new('q', me)))
        bpy.context.view_layer.update(); me = slit(Q); [bpy.data.objects.remove(o) for o in Q + L]; V = np.array([v.co for v in me.vertices]); print('НЕТ рост', np.ptp(V, 0)); V[:, :2] -= (V[:, :2].max(0) + V[:, :2].min(0)) / 2; V[:, 2] -= V[:, 2].min(); V /= V[:, 2].max(); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.update(); _GL['mal'] = me
    o = link(bpy.data.objects.new('mal', _GL['mal'])); o.location = (x, y, .06); o.scale = (h,) * 3; o.rotation_euler = (0, 0, rz); return o
def chemodan(x, y, rz):
    k = mt('chem', (.55, .07, .05), .45); r = mt('chr', (.08, .08, .09), .4, 0, .5); b0 = set(sc.objects); box((0, 0, .36), (.42, .24, .56), k, 0, .05); [cu((s * .12, 0, .78), (.018, .018, .30), r) for s in (-1, 1)]; cu((0, 0, .93), (.27, .03, .035), r); [ball((s * .15, d * .08, .04), .04, r) for s in (-1, 1) for d in (-1, 1)]; [cu((0, -.122, z), (.34, .008, .012), r) for z in (.24, .36, .48)]; e = empt(set(sc.objects) - b0, 'CH'); e.location = (x, y, .06); e.rotation_euler = (0, 0, rz); return e
@shot
def c_zhitel():                                                                # первый житель: маленькая фигурка со спины, чемодан, огромная башня
    almata(el=30, az=-150); Bsh(zhelezo()); x, y = CEN[0] - .3, CEN[1] - 122; mesh('dr', [(x - 4, y - 60, .07), (x + 4, y - 60, .07), (x + 4, y + 40, .07), (x - 4, y + 40, .07)], [(0, 1, 2, 3)], plitka_g(), False); lenta(x + 4.1, x + 5.2, y - 6, y + 38); lenta(x - 4.1, x - 5.2, y - 6, y + 38, seed=5); m = zhitel(x, y, MRZ); c_ = chemodan(x + .62, y - .1, .1)
    def st(t): d = 2.2 * t; m.location = (x, y + d, .06 + .035 * abs(math.sin(t * 15))); m.rotation_euler = (0, .03 * math.sin(t * 15), MRZ); c_.location = (x + .62, y - .1 + d, .06); u = ss(t); cam((x - lin(1.6, .9, u), y - lin(4.4, 6.6, u) + d, lin(.55, .9, u)), (x + lin(.2, .1, u), y + 16, lin(2.9, 7.6, u)), 20)
    return st, .4
MRZ = pi
@shot
def c_vopros():                                                                # он задирает голову: над ним арка, качелей нет
    almata(el=36, az=-130); Bsh(zhelezo()); x, y = CEN[0], CEN[1] - 62; m = zhitel(x, y, MRZ); chemodan(x + .6, y + .1, .1); krug(x - 1.5, y + 8, .01, 5, mt('pesch', (.70, .50, .30), .95, 0, 0, .7, 9, .03), .08)
    def st(t): u = ss(t); cam((x - lin(.9, .5, u), y - lin(3.6, 2.9, u), lin(.50, .42, u)), (x + .25, y + 14, lin(6.2, 9.2, u)), 17)
    return st, .5
@shot
def c_kacheli():                                                               # качели на верёвках с первого этажа башни, 50 метров
    almata(el=34, az=-145); Bsh(zhelezo()); tr = mt('ver', (.55, .42, .26), .9); si = worn('sid', (.62, .05, .03), (.4, .3, .2), .5); b0 = set(sc.objects); [tube([(s * .8, 0, -49), (s * .8, 0, 0)], .045, tr) for s in (-1, 1)]; cu((0, 0, -49), (1.9, .55, .12), si); e = empt(set(sc.objects) - b0, 'KA'); O = pered(0, -31, 51.6); e.location = O; e.rotation_euler = (0, 0, RZ); plosh_ = krug(O[0], O[1], .01, 7, mt('pesch', (.70, .50, .30), .95, 0, 0, .7, 9, .03), .07)
    def st(t): a = .17 * math.sin(t * 6.5 - .6); e.rotation_euler = (a, 0, RZ); u = ss(t, -.1, 1.); cam((O[0] - lin(1.8, 3.2, u), O[1] - lin(6.5, 12.5, u), lin(1.3, .8, u)), (O[0] + lin(.1, .3, u), O[1], lin(3.4, 9.6, u)), lin(21, 16, u))
    return st, .5
@shot
def c_parizh():                                                                # Париж: вместо башни гора песка, голубь смотрит
    light('day', az=-118, el=38); parizh(); st_ = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); [cokol(q, st_) for q in range(4)]; x, y = KF; h = kafe(); pe = mt('pesg', (.72, .50, .28), .95, 0, 0, .6, .5, .5); n = 90; P = lambda u: 58 * (1 - u) ** 1.05
    V = [(78 * u * math.cos(a) * (1 + .06 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, u)))), 78 * u * math.sin(a), max(0, 60 * (1 - u ** .92) + 2.2 * noise.noise(Vector((u * 9 * math.cos(a), u * 9 * math.sin(a), 3))) * (1 - u))) for u in np.linspace(0.001, 1, 40) for a in np.linspace(0, 2 * pi, n + 1)[:-1]]; mesh('gora', V, [(q * n + j, q * n + (j + 1) % n, q * n + n + (j + 1) % n, q * n + n + j) for q in range(39) for j in range(n)], pe, True)
    def st(t): u = ss(t); cam((x + lin(-.62, -.20, u), y - lin(1.66, 2.1, u), lin(1.16, 1.40, u)), (x + .15, y + 40, lin(3.4, 5.4, u)), 23, 7, 6)
    return st, .3
def o_vecher_():                                                               # финал: низкое солнце, город с башней
    svet_pu(9, -25, .9, 'qwantani_sunset_puresky', (1, .58, .30), 5.0); zemlya(dune=.8); kvartal(); Bsh(zhelezo())
    def st(t): u = ss(t, -.1, 1.1); a = lin(-2.45, -0.95, u); r = lin(560, 430, u); cam((CEN[0] + r * math.cos(a), CEN[1] + r * math.sin(a), lin(60, 165, u)), (CEN[0], CEN[1], lin(138, 142, u)), 21)
    return st, .5
SH['o_vecher'] = o_vecher_

def o_stoit_():                                                                # «башня стоит»: взлёт с бульвара над крышами
    almata(el=30, az=-140); Bsh(zhelezo())
    def st(t): u = ss(t, -.1, 1.05); cam((CEN[0] - lin(1, 34, u), CEN[1] - lin(352, 392, u), lin(3.2, 74, u)), (CEN[0], CEN[1], lin(128, 142, u)), lin(20, 21, u))
    return st, .4
SH['o_stoit'] = o_stoit_

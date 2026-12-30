"""Планы v2: история Сэн и крепости."""
def dvor(z=0, r=140): b = MB2(); b.q('pes', [(-r, -r, z), (r, -r, z), (r, r, z), (-r, r, z)], [(-r, -r), (r, -r), (r, r), (-r, r)]); b.done('dv')
def krutit(E, t, n=3, dolya=.45):                                                  # комнаты поворачиваются рывками на четверть
    for o, r, nr in E:
        if r > dolya: continue
        if 'M' not in KR_: KR_['M'] = {}
        M0 = KR_['M'].setdefault(o.name, o.matrix_world.copy()); q = t * n + r * 1.4; k = math.floor(q) + ss((q % 1) / .55); c = M0 @ Vector((0, 0, 3.3)); o.matrix_world = Matrix.Translation(c) @ Matrix.Rotation(k * pi / 2 * (1 if r * 100 % 2 < 1 else -1), 4, Vector(nr)) @ Matrix.Translation(-c) @ M0
KR_ = {}
def mirbez(): sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.10, .045, .02, 1)
@shot
def h1():
    mirbez(); E = bezkon(); T = model('tan1', 1.7, .1, 8.2, -1.1, pi); b = MB2(); b.box('sved', (0, 23, -1.5), (3.2, 46, .16)); [b.box('krasn', (s * 1.6, 23, -.55), (.1, 46, .1)) for s in (-1, 1)]; [b.box('krasn', (s * 1.6, i * 1.3, -1), (.1, .1, .95)) for s in (-1, 1) for i in range(36)]; b.done('most'); L_ = lamp((1.3, 5.6, 1.3), 520, (1, .88, .74), .6)
    def step(t): d = 9 * t; T.location = (.1 + .15 * math.sin(t * 9), 8.2 + d, -1.33 + .12 * abs(math.sin(t * 26))); T.rotation_euler = (.05 * math.sin(t * 26), 0, pi); L_.location = (1.3, 5.6 + d, 1.3); krutit(E, t, 3); cam((.9, 2.6 + d, .55), (.1, 20 + d, -.3), 19, roll=.10 + .35 * t)
    return step, -.35
@shot
def h3():                                                                          # падение сквозь комнаты: камера крутится
    mirbez(); E = bezkon(seed=8)
    def step(t): krutit(E, t, 4, .7); cam((3 * math.sin(t * 2), 6 + 40 * t, 2 * math.cos(t * 2)), (0, 70 + 40 * t, 0), 17, roll=-.5 + 1.7 * ss(t))
    return step, -.2
@shot
def r1():                                                                          # Сэкигахара: строй в утреннем тумане
    dusk(); mats2(); g = [*np.linspace(-260, 260, 60)]; n = 60; z = lambda x, y: .5 * noise.noise(Vector((x / 14, y / 14, 0))) + sm(60, 220, abs(y - 20)) * 26 * (noise.noise(Vector((x / 60, y / 60, 4))) + .6); mesh('pole', [(x, y, z(x, y)) for y in g for x in g], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], MT['zem'], True, uv=[(x, y) for y in g for x in g]); hazy(MT['zem'], (.62, .42, .32), 20, 170, .9)
    A = stroy(9, 7, 0, 0, 2, (1, 2), z); B_ = stroy(5, 6, -13, -4, 5, (3, 2), z, 1.7)
    def step(t): A(4.5 * t); B_(4.2 * t); cam((3.4 - 1.2 * t, 8.6 + t, 1.25), (-1.2, -6 + 3 * t, 2.75), 24)
    return step, .5
@shot
def g1():                                                                          # холм и старая башня: сносят
    day(.8, -75, 40); mestnost(500, 50, 0, stroy=True); b0 = set(sc.objects); b = MB2(); osnova(b, 0, 0, 15, 13, 0, 6.5, 2.4, 3); b.done('o0'); P = []; Z = 6.5
    for i, (a, c, z0, z1, rs) in enumerate(((14.5, 12.5, 0, 6, 1.8), (11.5, 9.5, 7.2, 12, 1.6), (8, 6.5, 13, 17.4, 0))):
        b = MB2(); q = set(sc.objects); b.box('derevo', (0, 0, Z + (z0 - .6 + z1) / 2), (a, c, z1 - z0 + .6)); b.box('bel', (0, 0, Z + z1 - 1.0), (a + .06, c + .06, 1.7)); [okna(b, k, 0, 0, a if k % 2 == 0 else c, c if k % 2 == 0 else a, Z + z0 + 2.2, 1.4, 4 - i, 1.3) for k in range(4)]; krysha(b, 0, 0, a + 3.6, c + 3.6, 11.5 if i == 0 else 8, 9.5 if i == 0 else 6.5, Z + z1 - .3, rs) if i < 2 else irimoya(b, 0, 0, a + 3.6, c + 3.6, Z + z1 - .3, 1.1, 2.8, .5, 0, .8); b.done('st'); P.append(list(set(sc.objects) - q))
    D = [(dust_(5), random.Random(i)) for i in range(9)]; [derevo(x, y, 0, h) for x, y, h in ((-22, -12, 8), (19, -8, 9), (24, 10, 10))]; go = rabochie([('kir', -16, -30, 0, 2.5), ('idi', -14, -32, 0, 1.4), ('stoy', -7.5, -33, 0, 3.0), ('mol', -9, -14, 0, 3.0), ('idi', -19, -26, 0, 1.4)]); [stone_((x, y, .3), (1.1, .9, .6), x, 'ugl') for x, y in ((-12, -27), (-13.2, -26.4), (-4, -30))]
    def step(t):
        k = max(t - .62, 0) / .38
        for i, p in enumerate(P): u = max(k - (2 - i) * .10, 0); dvig(p, -34 * u * u * (1 + .25 * i), 9 * u * (i - .6), -7 * u * i, (0, .9 * u * (i - .4), .3 * u))
        for i, (o, R) in enumerate(D): R.seed(i); a = R.uniform(0, 6); u = ss((k - .15) / .6); o.location = (9 * math.cos(a) * (.4 + u), 8 * math.sin(a) * (.4 + u) - 3, 3 + 7 * u * R.random() if u > .02 else -300); o.scale = ((.4 + 1.6 * u),) * 3
        go(t); cam(polar(-1.85 + .25 * t, 50 - 5 * t, 2.6), (0, 0, 12.5), 24)
    return step, .3
def rabochie(P, seed=1):                                                           # строители: (что делает, x, y, z, поворот)
    R = random.Random(seed); E = []
    for i, (d, x, y, z, rz) in enumerate(P):
        m = Man('robe', x, y, z, rz, i); d == 'kir' and m.hold(pick(), 1); d == 'mol' and m.hold(molot(), 1); kasa(m); E.append((m, d, x, y, z, rz, R.random()))
    def go(t, T=4.):
        for m, d, x, y, z, rz, p in E:
            u = t * T * .8 + p
            if d == 'idi': m.pose(**walkp(u, .5)); s = (t * T * 1.2); m.at(x + math.sin(rz) * s, y - math.cos(rz) * s, z)
            else: m.pose(**(digp(u) if d == 'kir' else karp(u) if d == 'mol' else dict(sh=(.1, .1), lean=.03 * math.sin(u * 4))))
    return go
@shot
def b1():                                                                          # каменный веер растёт ряд за рядом
    day(.8, -75, 40); mestnost(300, 0, 0, stroy=True); L_ = []
    for j in range(1, 15): b = MB2(); osnova(b, 0, 0, 26.2, 20.2, 0, 14.9, upto=j / 14); L_.append(b.done('os'))
    go = rabochie([('mol', -21, -17.6, 0, 2.6), ('mol', -14.5, -18.2, 0, 3.1), ('kir', -25, -21, 0, 1.2), ('idi', -30, -25, 0, 1.75), ('idi', -33, -25.7, 0, 1.75), ('stoy', -6, -18.5, 0, 3.0)]); R = random.Random(3); K = [stone_((0, 0, 0), (R.uniform(1, 1.6), R.uniform(.8, 1.1), .85), 0, 'ugl') for _ in range(10)]; X = [(R.uniform(-15, 12), R.random(), R.random()) for _ in K]; sam = model('sam1', 1.85, -19.2, -16.2, 0, 0)
    [stone_((x, y, .4), (1.3, 1, .8), x, 'ugl') for x, y in ((-24, -16), (-25.4, -15.2), (-24.6, -16.8), (-27, -20))]
    def step(t):
        n = min(int(2 + 13 * ss(t / .85)), 14); [vid(q, i == n - 1) for i, q in enumerate(L_)]; go(t); h = 14.9 * n / 14; off = 4.2 * (1 - n / 14) ** 1.75
        for o, (x, p, q) in zip(K, X): u = (p + t * 3) % 1; o.location = (x * (1 if q < .6 else 0) + (0 if q < .6 else -13.6 - off), (-10.6 - off) if q < .6 else x * .7, h + 5 * (1 - u) ** 2 + .3) if t < .82 else (0, 0, -90); o.rotation_euler = (0, 0, 0 if q < .6 else pi / 2)
        cam((-31 + 2 * t, -23 + t, 1.2 + 1.5 * t), (-13, -11, 6.4), 23)
    return step, .3
@shot
def b2():                                                                          # два столба и скелет
    day(.85, -120, 38); mestnost(300, 0, 0, stroy=True); b = MB2(); osnova(b, 0, 0, 26.2, 20.2, 0, 14.9); b.done('os'); FL_ = [karkas(i + 1, 1).done('ka') for i in range(6)]; q = MB2(); S_ = []
    for s in (-1, 1): o = rod((s * 4.2, 0, 9.9), (s * 4.2, 0, 35.9), .52, MT['sved']); S_.append(o)
    for i, a in enumerate(S_): a['z0'] = a.location.z
    kr = MB2(); [kr.box('sosna', (x, y, 26), (.3, .3, 26)) for x, y in ((-15, -12), (15, -12), (-15, 12), (15, 12))]; kr.done('lesa')
    go = rabochie([('mol', -9, -9.3, 14.95, 3.0), ('mol', 7, -9.3, 14.95, 3.3), ('stoy', 1, -9.5, 14.95, .2), ('mol', 11.5, -8.8, 14.95, 1.2)])
    def step(t):
        for i, a in enumerate(S_): u = ss((t - .02 - .10 * i) / .22); a.location.z = a['z0'] + 24 * (1 - u); a.hide_render = u <= 0
        n = int((t - .40) / .10); [vid(q, i == min(n, 5) and n >= 0) for i, q in enumerate(FL_)]; go(t); cam(polar(-2.0 + .5 * t, 58 - 4 * t, 24 + 4 * t), (0, 0, 24 + 2 * t), 25)
    return step, .3
@shot
def b3():                                                                          # разрез: медленный проезд по этажам
    day(.55, -120, 30); mestnost(300, 0, 0, stroy=True); razrez(); E = []
    for i, (z, w) in enumerate(((9.9, 8), (14.9, 10), (20.6, 9), (23.5, 9), (26.5, 7), (31.5, 5.5), (36.4, 4))): [E.append(Man(('samred', 'samblk', 'samor')[(i + j) % 3], x, -5.2, z + .14, .4 * j, 0, 1., sh=(.1, .2), el=(.2, .3))) for j, x in enumerate((-w * .8, w * .35))]
    def step(t): cam((-7 + 14 * t, -64, 26), (0, 0, 24.5), 26 + 3 * ss(t))
    return step, .4
@shot
def b4():                                                                          # штукатурка ползёт вверх по дереву
    day(.8, -70, 40); mestnost(400, 60, 0, stroy=True); C_ = bashnya(chasti=True); m = MT['bel']; T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; L.new(g.outputs['Position'], nz.inputs['Vector'])
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 3.0; L.new(nz.outputs[0], a.inputs[0]); L.new(s.outputs[2], a.inputs[2]); c = N.new('ShaderNodeMath'); c.operation = 'LESS_THAN'; L.new(a.outputs[0], c.inputs[0]); im = N.new('ShaderNodeTexImage'); d = f'{B}/ph/japanese_cedar_planks/textures/'; im.image = tex(d + os.listdir(d)[0], True); im.projection = 'BOX'; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], im.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; q = [x for x in mx.inputs if x.type == 'RGBA']; L.new(c.outputs[0], mx.inputs['Factor']); L.new(im.outputs[0], q[0]); q[1].default_value = (.80, .785, .75, 1); L.new(next(o for o in mx.outputs if o.type == 'RGBA'), b.inputs['Base Color'])
    go = rabochie([('mol', -9, -20, 0, 3.0), ('idi', -26, -30, 0, 1.6), ('idi', -29, -30.5, 0, 1.6)])
    def step(t): c.inputs[1].default_value = 13 + 36 * ss((t - .08) / .75); go(t); cam(polar(-2.05 + .28 * t, 47, 13 + 9 * t), (0, 0, 26 + 3 * t), 24)
    return step, .3
@shot
def c1():                                                                          # рыбу-оберег ставят на конёк
    day(.8, -60, 36); b0 = set(bpy.data.objects); zamok(); F_ = [o for o in bpy.data.objects if o not in b0 and o.name.startswith(('sh', 'hv', 'pl')) and o.data.vertices[0].co.z > 40 and o.data.vertices[0].co.x < 0]; mestnost(900, 120, 420)
    go = rabochie([('stoy', -5.0, .95, 45.3, -1.3), ('stoy', -4.1, -1.0, 45.2, -2.0)]); lp = lepestki(60, (-8, -3, 40), 9, 14)
    def step(t): u = ss(t / .45); dvig(F_, 4.2 * (1 - u) ** 1.5 + .12 * math.sin(min(max(t - .45, 0) / .1, 1) * pi)); go(t); lp(t); cam((-15.5 + 2 * t, -7.8, 48.6 - .5 * t), (-5.6, .4, 46.6), 24)
    return step, .3
@shot
def e1():
    day(.8, -60, 40); zamok(); mestnost(500, 60, 0); [derevo(x, y, 0, h, True, random.Random(x)) for x, y, h in ((-31, -30, 7), (24, -34, 7.5), (30, -20, 7), (-20, -44, 6.5), (3, -47, 5.5))]; lp = lepestki(260, (-10, -48, 0), 22, 26)
    def step(t): lp(t, 1.4); cam(polar(-2.05 + .28 * t, 68 - 5 * t, 3 + 7 * t), (-4, 0, 23), 25)
    return step, .3
@shot
def w1():
    day(.8, -60, 38); mats2(); zamok(z=9); b = ulica([((-9, -72), (-9, -40), 2.2), ((9, -72), (9, -40), 2.2)]); vorota(b, 0, -40, 0); b.done('ul'); dvor(); [derevo(x, y, 0, h, True) for x, y, h in ((-13, -50, 7), (14, -54, 8))]; S_ = [Man(k, x, y, 0, rz, 0, 1.03, sh=(.1, .75), el=(.2, 1.2)) for k, x, y, rz in (('samred', -3.4, -42.4, .15), ('samblk', 3.4, -42.4, -.15), ('samor', -7.0, -52, 1.2))]; [m.hold(kopyo(3.6), 1) for m in S_]; lp = lepestki(90, (0, -58, 0), 10, 12)
    def step(t): lp(t); s = 17 * t; cam((1.6 - 1.6 * t, -72 + s, 1.68 + .05 * abs(math.sin(s * 2.1))), (-.6, -18, 11 + 1.5 * t), 22, roll=.012 * math.sin(s * 2.1))
    return step, .3
@shot
def w2():                                                                          # поворот: смотрим на башню, поворачиваем, она уходит за спину
    day(.8, -60, 38); mats2(); zamok(x=-50, y=-2, z=17); b = ulica([((-40, -36), (30, -36), 2.6), ((-40, -43), (18, -43), 1.6), ((30, -36), (30, -90), 2.6), ((18, -43), (18, -90), 1.6)]); ugol(b, 18, -43, 1.6); ugol(b, 30, -36, 2.6); vorota(b, 24, -78, 0, 4, 3.4); b.done('ul'); dvor(); [derevo(x, y, 0, h, True) for x, y, h in ((-10, -47, 7), (4, -48, 7), (12, -52, 6), (35, -56, 8), (36, -44, 7))]; S_ = [Man('samred', 21.5, -73, 0, pi, 0, 1., sh=(.1, .7), el=(.2, 1.2))]; [m.hold(kopyo(3.6), 1) for m in S_]
    def step(t):
        u = ss((t - .22) / .5); s = 9 * t; p = (22 - 1.5 * math.cos(u * 2) + 2 * u, -39.6 - 9 * ss((t - .3) / .7), 1.7 + .05 * abs(math.sin(s * 2.1))); a = 2.80 + 1.96 * u; cam(p, (p[0] + 20 * math.cos(a), p[1] + 20 * math.sin(a), 5.0 - 2.4 * u), 20, roll=.012 * math.sin(s * 2.1) - .06 * math.sin(u * pi))
    return step, .3
def liniya(P, r, m): c = bpy.data.curves.new('li', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; q = c.splines.new('POLY'); q.points.add(len(P) - 1); [setattr(q.points[i], 'co', (*p, 1)) for i, p in enumerate(P)]; c.materials.append(m); return link(bpy.data.objects.new('li', c))
@shot
def w4():                                                                          # сверху: красный путь врага петляет
    day(.8, -60, 44); zamok(); mestnost(900, 110, 0); b = MB2()
    ST = [px((330, 640), (330, 560)), px((250, 560), (380, 560)), px((400, 640), (400, 500)), px((250, 480), (330, 480)), px((330, 480), (330, 400)), px((400, 470), (400, 380))]
    for a, c in ST: terrasa(b, [(a[0] - .1, a[1] - .1), (c[0] + .9, a[1] - .1), (c[0] + .9, c[1] + .9), (a[0] - .1, c[1] + .9)], -9.5, -13.2) if 0 else dobei(b, a, c, -13.0, 3.2, False, False)
    b.done('lb'); PT = px((365, 720), (365, 600), (290, 600), (290, 520), (365, 520), (365, 440), (290, 440), (290, 360), (400, 345), (425, 330), (470, 320)); Z_ = [-13.4, -12.6, -12.6, -12.6, -12.6, -12.6, -12.6, -11.5, -8, -3, 1.0]; li = liniya([(x, y, z + 1.6) for (x, y), z in zip(PT, Z_)], .85, emi('put', (1, .03, .02), 3)); li.visible_shadow = False
    def step(t): li.data.bevel_factor_end = ss(t / .9); cam((-118 + 10 * t, -150 + 8 * t, 105), (-66 + 6 * t, -34, -6), 24)
    return step, .3
@shot
def w5():                                                                          # бойницы: выглядывают стволы
    day(.8, -60, 38); mats2(); b = ulica([((-20, 0), (20, 0), 1.1)]); b.done('ul'); dvor(); zamok(x=-14, y=64, z=0); [derevo(x, y, 0, h, True) for x, y, h in ((-9, 7, 7), (7, 9, 8))]; ir = _mat('stv', .35, (.10, .10, .11), .9)[0]; G_ = []
    for i in range(6, 16): a = -19 + i * 2.0; k = i % 4; o = rod((a, .75, 1.1 + (.95 if k != 1 else .82) + .02), (a, -.62, 1.1 + (.95 if k != 1 else .82)), .042, ir); o['y0'] = o.location.y; G_.append((o, i))
    def step(t):
        for o, i in G_: o.location.y = o['y0'] + .9 - .95 * ss((t - .08 - .035 * (i - 6)) / .12)
        cam((-6.0 + 3.6 * t, -3.7, 1.6), (.2 + 2.5 * t, 0, 2.2), 24)
    return step, .3
@shot
def o3():                                                                          # Осака: чёрная башня горит
    night(.10); globals()['HZ'] = (.10, .03, .01); mats2(); MT['bel'] = _mat('chern', .5, (.055, .05, .05))[0]; MT['cher'] = _mat('cher2', .5, (.10, .10, .10))[0]; MT['shov'] = MT['zol']; bashnya(); dvor(); sun(-70, 12, .5, (1, .32, .10), .2); R = random.Random(5)
    for k in range(4):
        for i, (w, d, a, c, e, rs, sv) in enumerate(BT):
            T = sys_(k, 0, 0); L_, O_ = (w, d) if k % 2 == 0 else (d, w)
            for j in range((5, 4, 4, 3, 3)[i]): q = T(R.uniform(-L_ * .46, L_ * .46), O_ / 2 + R.uniform(.3, 1.6), 14.9 + R.uniform(a, c)); plamya(*q, R.uniform(2.5, 5), R.uniform(4, 9), k * pi / 2 + R.uniform(-.3, .3))
    [plamya(R.uniform(-30, 30), R.uniform(-24, 18), 0, R.uniform(3, 7), R.uniform(4, 9), R.uniform(-.4, .4)) for _ in range(16)]; plamya(0, -2, 41, 9, 13); Q = [lamp((x, y, z), 22000, (1, .34, .08), 2.5) for x, y, z in ((-8, -15, 24), (9, -15, 32), (0, -18, 8), (-18, -4, 20), (16, 0, 26))]; iskr = lepestki(170, (0, -26, 0), 24, 46, 3, (1, .3, .05), .10); m = MT["lep(1, 0.3, 0.05)"]; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Emission Color'].default_value = (1, .35, .06, 1); b.inputs['Emission Strength'].default_value = 25
    A = stroy(2, 9, 0, -40, 4, (1, 2), dx=2.3)
    def step(t): goret(t * 1.6); iskr(1 - t, 2.4); A(1.2 * t); [setattr(l.data, 'energy', 22000 * (1 + .25 * math.sin(t * 60 + i * 2) * math.sin(t * 37 + i))) for i, l in enumerate(Q)]; cam((9 - 4 * t, -56 + 4 * t, 1.9), (0, 0, 21), 23)
    return step, .55
def komnata(noch=0):                                                               # покои: татами, раздвижные двери, сад и замок за ними
    mats2(); b = MB2(); W, D, H_ = 7.2, 6.4, 3.0; [b.box('tat', (-W / 2 + .9 + i * 1.8, -D / 2 + .8 + j * 1.6, -.03), (1.78, 1.58, .06)) for i in range(4) for j in range(4)]; b.box('brus', (0, 0, -.12), (W + .3, D + 2.4, .1)); b.box('sosna', (0, 0, H_ + .05), (W, D, .1)); [b.box('brus', (x, 0, H_ - .02), (.09, D, .10)) for x in np.linspace(-W / 2, W / 2, 9)]
    gm = mm('zolfon', lambda: _mat('zolfon', .38, (.62, .42, .15), .55)[0])
    for s in (-1, 1):
        [b.box('zolfon', (s * W / 2, -D / 2 + .8 + j * 1.6, 1.05), (.05, 1.52, 2.1)) for j in range(4)]; [b.box('brus', (s * (W / 2 - .02), -D / 2 + j * 1.6, 1.05), (.08, .07, 2.1)) for j in range(5)]; b.box('brus', (s * (W / 2 - .03), 0, 2.14), (.12, D, .12)); b.box('bez_', (s * W / 2, 0, 2.6), (.05, D, .85))
    for x in (-W / 2, -1.7, 1.7, W / 2): b.box('brus', (x, D / 2, H_ / 2), (.14, .14, H_))
    b.box('brus', (0, D / 2, 2.14), (W, .14, .12)); b.box('bez_', (0, D / 2, 2.6), (W, .06, .8)); mm('bum', lambda: emi('bum', (1, .88, .70), .9 if not noch else .05))
    for s in (-1, 1):
        x0 = s * 2.65; b.box('bum', (x0, D / 2, 1.05), (1.8, .02, 2.05)); [b.box('brus', (x0 - .9 + i * .3, D / 2 - .025, 1.05), (.025, .025, 2.05)) for i in range(7)]; [b.box('brus', (x0, D / 2 - .025, .1 + i * .32), (1.8, .025, .025)) for i in range(7)]
    b.box('sved', (0, D / 2 + .8, -.08), (W + 1, 1.5, .08)); b.box('krasn', (-2.2, -.2, .32), (.95, .55, .05)); [b.box('krasn', (-2.2 + a * .42, -.2 + c * .22, .15), (.05, .05, .3)) for a in (-1, 1) for c in (-1, 1)]; b.done('kom'); [cyl(-2.4 + i * .28, -.2 + .1 * (i % 2), .39, .05, .07, MT['bel']) for i in range(3)]
    ln = model('fonar', .75, 2.6, -.6, 0); return ln
@shot
def k2():                                                                          # Сэн дома: сад, сакура, белая башня
    day(.85, -50, 34); komnata(); zamok(x=-22, y=165, z=-6); b = MB2(); b.q('trava' if 'trava' in MT else 'zem', [(-60, 5, -.3), (60, 5, -.3), (60, 230, -.3), (-60, 230, -.3)], [(-60, 5), (60, 5), (60, 230), (-60, 230)]); b.done('sad'); [derevo(x, y, -.3, h, True, random.Random(i)) for i, (x, y, h) in enumerate(((-4.6, 11, 5), (5, 12, 5.5), (-9, 20, 7), (10, 24, 7)))]; g = model('sen', 1.62, .55, 1.0, 0, pi * .86); lamp((2.6, -.6, .55), 25, (1, .65, .32), .12); lamp((0, -2.6, 2.6), 70, (1, .86, .70), .8); lp = lepestki(120, (0, 8, -.3), 6, 6); [stone_((x, y, -.25), (.8, .6, .16), x, 'ugl') for x, y in ((-.2, 5.2), (.2, 6.4), (-.3, 7.6), (.1, 8.8))]
    def step(t): lp(t); g.rotation_euler = (0, .015 * math.sin(t * 7), pi * .86 + .25 * ss(t)); cam((-1.5 + 1.1 * t, -3.0 + .7 * t, 1.45), (.5, 3, 1.42), 23)
    return step, .55
@shot
def k1():                                                                          # свадебный поезд идёт к воротам
    day(.85, -55, 30); mats2(); zamok(z=9); b = ulica([((-9, -80), (-9, -40), 2.2), ((9, -80), (9, -40), 2.2)]); vorota(b, 0, -40, 0); b.done('ul'); dvor(); [derevo(x, y, 0, h, True, random.Random(i)) for i, (x, y, h) in enumerate(((-13, -50, 8), (14, -54, 8), (-13, -64, 8), (13, -68, 7.5)))]; g = model('sen', 1.62, 0, -60, 0, pi); lp = lepestki(260, (0, -62, 0), 10, 11, 2); z_ = MB2(); [z_.tubo('krasn', [(.75 * math.cos(a), .75 * math.sin(a), .32 * 0 + 0), (0, 0, .32)], .012, 3) for a in np.linspace(0, 2 * pi, 17)]; n = 24; [z_.q('krasn', [(.78 * math.cos(2 * pi * i / n), .78 * math.sin(2 * pi * i / n), 0), (.78 * math.cos(2 * pi * (i + 1) / n), .78 * math.sin(2 * pi * (i + 1) / n), 0), (0, 0, .33)], [(0, 0)] * 3) for i in range(n)]; z_.tubo('brus', [(0, 0, -1.2), (.001, 0, .33)], .016, 4, 0, 2 * pi); U = z_.done('zont'); S_ = [Man(k, x, y, 0, pi, 0, 1.03, sh=(.1, .75), el=(.2, 1.2)) for k, x, y in (('samred', -2.3, -58, ), ('samblk', 2.3, -58), ('samor', -2.3, -62), ('samred', 2.3, -62))]; [m.hold(kopyo(3.6, 1 + i % 2), 1) for i, m in enumerate(S_)]; W0 = [(m, *m.o.location[:2], i * .37) for i, m in enumerate(S_)]
    def step(t):
        s = 5.5 * t; lp(t); g.location = (0, -60 + s, .012 * abs(math.sin(s * 5))); [setattr(o, 'location', (.28, -60.05 + s, 1.98)) for o in U]
        for m, x, y, p in W0: q = walkp(s / 1.35 + p, .4, .2); q.update(sh=(q.get('sh', (0, 0))[0], .75), el=(.3, 1.25)); m.pose(**q); m.at(x, y + s, 0)
        cam((1.7 - .9 * t, -66.5 + s * .8, 1.75 + .5 * t), (-.2, -40, 7.0 + 2 * t), 22)
    return step, .35
@shot
def k3():                                                                          # та же комната ночью: она одна, фонарь гаснет, снег
    night(.35); komnata(1); zamok(x=-22, y=165, z=-6); b = MB2(); b.q('bel', [(-60, 5, -.3), (60, 5, -.3), (60, 230, -.3), (-60, 230, -.3)], [(-60, 5), (60, 5), (60, 230), (-60, 230)]); b.done('sad'); g = model('sen', 1.62, .2, 2.6, 0, pi); l = lamp((2.6, -.6, .55), 60, (1, .55, .22), .12); lamp((0, 8, 5), 260, (.55, .72, 1), 1.2); lp = lepestki(260, (0, 9, -.3), 7, 7, 4, (.85, .9, 1), .03)
    def step(t): lp(t); l.data.energy = 60 * (1 - ss((t - .45) / .25)) * (1 + .15 * math.sin(t * 70)); cam((.9 - .5 * t, -3.0 - .3 * t, 1.25), (.1, 3, 1.45), 25)
    return step, .9
@shot
def q1():                                                                          # закат: пустые ворота, тишина
    dusk(); mats2(); zamok(z=9); b = ulica([((-9, -72), (-9, -40), 2.2), ((9, -72), (9, -40), 2.2)]); vorota(b, 0, -40, 0, open_=.25); b.done('ul'); dvor(); [derevo(x, y, 0, h) for x, y, h in ((-14, -50, 8), (15, -54, 9))]; lp = lepestki(70, (0, -56, 0), 9, 6, 6, (.55, .20, .05), .05); m = Man('samblk', 0, -43.0, 0, 0, 0, 1.03, sh=(.1, .75), el=(.2, 1.2)); m.hold(kopyo(3.6), 1)
    def step(t): lp(t, 1.5); m.pose(sh=(.1, .75), el=(.2, 1.2), head=.35 * ss((t - .4) / .2)); cam((-1.2 + .6 * t, -55 + 4 * t, 1.5), (-.2, -30, 7.5), 22)
    return step, .55
@shot
def q2():                                                                          # 1945: город горит, замок стоит
    night(.30); sun(-70, 12, .9, (1, .36, .12), .2); zamok(); mestnost(900, 0, 0); R = random.Random(2); D = dom_(); Q = []
    for _ in range(420):
        x, y = round(R.uniform(-420, 420) / 14) * 14, round(R.uniform(-560, -150) / 10) * 10; o = link(bpy.data.objects.new('dm', D)); o.location = (x, y, HG(x, y) - 2 * R.random()); o.rotation_euler = (R.uniform(-.1, .1), 0, R.choice((0, pi / 2))); o.scale = (1, 1, R.uniform(.35, .9))
        if R.random() < .5: h = R.uniform(12, 34); plamya(x, y - 2, HG(x, y) - 1, h * R.uniform(.5, .9), h, R.uniform(-.25, .25) + pi)
    [Q.append(lamp((x, y, 14), 260000, (1, .33, .08), 14)) for x, y in ((-160, -240), (-20, -210), (120, -250), (-300, -300), (260, -330))]
    lamp((-90, 150, 90), 2600000, (.62, .74, 1), 40)
    def step(t): goret(t * 1.1); [setattr(l.data, 'energy', 260000 * (1 + .2 * math.sin(t * 50 + i * 2))) for i, l in enumerate(Q)]; cam(polar(1.80 + .30 * t, 128, 40), (0, -40, 12), 25)
    return step, 1.0
@shot
def q3():                                                                          # разобрали и собрали: ярусы разлетаются и садятся
    day(.8, -70, 40); mestnost(500, 50, 0, stroy=True); C_ = bashnya(chasti=True); k = MB2(); ka = karkas(6, 1).done('ka'); go = rabochie([('mol', -12, -19, 0, 3.0), ('idi', -26, -27, 0, 1.6), ('idi', -29, -27.5, 0, 1.6), ('mol', 9, -19, 0, 3.2)])
    def step(t):
        u = ss(t / .42) * (1 - ss((t - .56) / .34)); go(t)
        for i, p in enumerate(C_[1:]): dvig(p, u * (5 + 7.5 * i), 0, 0, (0, 0, 0)); 
        cam(polar(-2.0 + .35 * t, 82 + 26 * u, 14), (0, 0, 24 + 15 * u), 25)
    return step, .3
@shot
def l1():                                                                          # люди держат: черепичники на крыше
    day(.85, -50, 34); zamok(); mestnost(700, 120, 300); P = [('mol', x, -11.6 - .18 * i, 20.1 - .1 * i, pi + .3 * (i % 3 - 1)) for i, x in enumerate((-8, -5, -1.8, 1.6, 5))]; go = rabochie(P, 4)
    def step(t): go(t); cam((-15 + 4 * t, -18.5, 23.5 - .5 * t), (0, -10.5, 21.6), 25)
    return step, .3
@shot
def f1():                                                                          # облёт на закате: лайк — камень
    dusk(); zamok(); mestnost(900, 130, 300); lp = lepestki(200, (-40, -110, 0), 30, 60, s=.12)
    def step(t): lp(t); cam(polar(-2.15 + .7 * t, 150 - 18 * t, 44), (-12, -4, 12), 28)
    return step, .45
@shot
def f2():                                                                          # фон призыва
    day(.8, -60, 40); zamok(); mestnost(700, 130, 200)
    def step(t): cam(polar(-1.35 - .22 * t, 105 - 12 * t, 26), (-4, 0, 9), 26)
    return step, .3

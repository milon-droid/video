"""Планы «Побега» (см. ../../plan.md). Скала вытянута вдоль x, маяк слева на макушке, море вокруг."""
KAM_ = (0, 0, 33, 17); MT['brus'] = img('brus', 'medieval_wood', .8, (1.0, .82, .62), obj=True, bump=.6)
def ostrov(sila, seed=3, dom=True, pena=.05, **k):
    tick, vys, lodka = more(sila, seed, kamen=KAM_, pena=pena); skala(); rify(); S_ = mayak(**k) if dom else []; return tick, vys, lodka, S_
def korabl(ogni=True):                                                            # военный парусник 56 м (Poly Haven), нос по −y группы; фонари на корме
    e = prop('dutch_ship_large_01', 0, 0, 46, 0, z=0); g = link(bpy.data.objects.new('kor', None)); e.parent = g; return g, e
def sidit(x, y, z, rz, k=1., tint=0, kind='robe', **p): return Man(kind, x, y, z, rz, tint, k, **{**dict(hip=(1.45, 1.45), knee=(1.4, 1.4), sh=(.5, .5), el=(.8, .8), dz=-.42), **p})
@shot
def h1():                                                                          # ночь, шторм, корабль летит на скалу
    bl = grom(.13); tick, vys, lodka, S_ = ostrov(.95, 5, dom=False); g, e = korabl()
    def step(t): x = 64 - 22 * t; cam((94 - 14 * t, -66, 7 + 2 * t), (26, -8, 12), 24); tick(6 + 4 * t); lodka(g, x, -18, -pi / 2, 50, .7, -4.5); bl(MOLN(t, ((.18, 1), (.24, .6), (.72, .8))))
    return step, .55
@shot
def t4():                                                                          # удар о скалу
    bl = grom(.13); tick, vys, lodka, S_ = ostrov(.95, 5, dom=False); g, e = korabl(); b1 = Bryzgi((27, -13, 0), 11, 17, 15000, 4, 44, vx=2, vy=-2)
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
    bl = grom(.13); tick, vys, lodka, S_ = ostrov(1., okna=5, ogon=.8); b1 = Bryzgi((-8, -13, 1), 13, 21, 16000, 1, 60, vx=1, vy=5); b2 = Bryzgi((10, -12, 0), 9, 11, 8000, 2, 26, vy=3)
    def step(t): cam(polar(-1.75 + .10 * t, 50 - 4 * t, 5), (-4, 0, 12), 26); tick(10 + 4 * t); b1.at((t - .12) / .8); b2.at((t + .25) / .7); bl(MOLN(t, ((.30, 1), (.36, .6))))
    return step, .55
@shot
def m4():                                                                          # маяк зажёгся: тихая ночь, луч идёт по кругу
    sky('qwantani_night_puresky', .30, 128, 8, (.7, .85, 1.25)); sun(-150, 30, .55, (.55, .70, 1), .02); tick, vys, lodka, S_ = ostrov(.35, okna=6, ogon=1.3); lu = bpy.data.materials.new('lc'); lu.use_nodes = True; T = lu.node_tree; o = next(q for q in T.nodes if q.type == 'OUTPUT_MATERIAL'); tc = T.nodes.new('ShaderNodeTexCoord'); s = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(tc.outputs['Object'], s.inputs[0]); r = T.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = 0, 70, .22, 0; T.links.new(s.outputs[0], r.inputs[0]); em = T.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .82, .52, 1); em.inputs[1].default_value = 1.2; tr = T.nodes.new('ShaderNodeBsdfTransparent'); mx = T.nodes.new('ShaderNodeMixShader'); T.links.new(r.outputs[0], mx.inputs[0]); T.links.new(tr.outputs[0], mx.inputs[1]); T.links.new(em.outputs[0], mx.inputs[2]); T.links.new(mx.outputs[0], o.inputs[0])
    n = 20; V = [(d, (.35 + d * .055) * math.cos(2 * pi * i / n), (.35 + d * .055) * math.sin(2 * pi * i / n)) for d in (.5, 70) for i in range(n)]; L = mesh('luc', V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], lu, True); L.visible_shadow = False; L.location = (-6 - 5.85, 0, H0 + 11.95)
    def step(t): cam(polar(-2.0 + .2 * t, 66 - 6 * t, 10), (-4, 0, 11), 26); tick(3 + 4 * t); L.rotation_euler = (0, .02, -2.7 + 2.3 * t)
    return step, .9

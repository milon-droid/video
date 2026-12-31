# Карта на столе: старый пергамент, свечи, маленькая машина (лодка) едет по красной линии, письма летят следом
def plamyaS(x, y, z):                                                              # свеча с огоньком
    w = mm('vosk', lambda: _mat('vosk', .5, (.72, .60, .40))[0]); R = random.Random(int(x * 99)); rod((x, y, 0), (x, y, z), .035, w); [rod((x + .034 * math.cos(a), y + .034 * math.sin(a), z - R.uniform(.04, .12)), (x + .034 * math.cos(a), y + .034 * math.sin(a), z), .009, w) for a in (0, 1.3, 2.6, 4, 5.2)]; bxx((x, y, .008), (.16, .16, .016), ZOLOTO())
    o = shar_((.010, .010, .030), emi('ogs', (1, .55, .16), 42)); o.location = (x, y, z + .034); return lamp((x, y, z + .08), 5.2, (1, .58, .24), .02)
ZOLOTO = lambda: mm('ltn', lambda: _mat('ltn', .35, (.45, .30, .10), 1)[0])
def shar_(r, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); o = bpy.context.object; o.scale = r; o.data.materials.clear(); o.data.materials.append(m); return o
KW, KH = 1.4, 1.6; kpt = lambda x, y: Vector(((x / 1792 - .5) * KW, (.5 - y / 2048) * KH, .0)); KT = dict(dar=(1149, 327), kad=(674, 684), tev=(814, 1747)); PT = {1: ('dar', (930, 520), 'kad'), 2: ('kad', (430, 1230), 'tev')}
def put_k(n, u): a, m, b = PT[n]; a, m, b = kpt(*KT[a]), kpt(*m), kpt(*KT[b]); return a * (1 - u) ** 2 + m * 2 * u * (1 - u) + b * u * u
def volna_k(x, y): return .012 + .010 * math.sin(x * 5 + 1) * math.sin(y * 4) + .05 * max(0, abs(x) / (KW / 2) - .86) ** 1.3 * 2.2
def stol_():
    globals()['HZ'] = (.02, .014, .010); sky('mud_road_puresky', .012, 60, 2); m = mm('stl', lambda: img('stl', 'dark_wood', 1.1, (.50, .38, .28), .5, bump=.7)); mesh('stl', [(-3, -3, 0), (3, -3, 0), (3, 3, 0), (-3, 3, 0)], [(0, 1, 2, 3)], m, False, uv=[(-3, -3), (3, -3), (3, 3), (-3, 3)])
    k, T, b = _mat('kar', .72); q = T.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(_my + '/../assets/karta/staraya.jpg'); T.links.new(q.outputs[0], b.inputs['Base Color']); n = 48; X = np.linspace(-KW / 2, KW / 2, n); Y = np.linspace(-KH / 2, KH / 2, n)
    mesh('kar', [(x, y, volna_k(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], k, True, uv=[(x / KW + .5, y / KH + .5) for y in Y for x in X])
    s = [plamyaS(.86, .52, .30), plamyaS(-.84, .30, .20), plamyaS(.84, -.50, .24)]; lamp((-1.2, -1.4, 1.5), 9, (.45, .60, 1), .5); return s
def ezda(n, t0, t1, kto):                                                          # кто едет по линии n и письма за ним
    sv = stol_(); W_ = pisma(26, 6); MA = kto == 'm'; g = mash(.0) if MA else link(bpy.data.objects.new('ldk', None)); L0 = .030 if MA else .022
    if MA: [o.data.__setattr__('energy', 0) for o in g.children_recursive if o.type == 'LIGHT']
    else: e = model('lodka2', 1.75, 0, 0, 0, pi / 2); e.parent = g
    g.scale = (L0,) * 3
    if MA: f = lamp((0, 0, 0), .16, (1, .85, .6), .005)
    def step(t, kam=None):
        u = t0 + (t1 - t0) * ss(t, .02, .98); p = put_k(n, u); d = (put_k(n, min(u + .02, 1.02)) - put_k(n, u - .02)).normalized(); rz = math.atan2(d.x, -d.y); T0 = t * 5; g.location = (p.x, p.y, volna_k(p.x, p.y) + (.002 if MA else .006)); g.rotation_euler = (0 if MA else .05 * math.sin(T0 * 4), .02 * math.sin(T0 * 9) if MA else .10 * math.sin(T0 * 3), rz)
        if MA: f.location = p + d * .09 + Vector((0, 0, .03))
        for i, (o, a, b_, c, q, s) in enumerate(W_): r = .10 + .34 * a; z = p - d * r; o.location = (z.x + .09 * b_ * (.5 + 2 * a) + .01 * math.sin(T0 * 3 + q), z.y + .06 * c, .05 + .10 * abs(c) + .02 * math.sin(T0 * 4 + q)); o.scale = (.030 * s,) * 3; o.rotation_euler = (q + T0 * 2 * b_, T0 * 1.6 * c, q * 2 + T0)
        for i, l in enumerate(sv): l.data.energy = 5.2 * (1 + .10 * math.sin(T0 * 7 + i * 2) + .07 * math.sin(T0 * 17 + i))
        s_ = Vector((-d.y, d.x, 0)); s_ = s_ if s_.y < 0 else -s_; cam(p + s_ * (.46 - .08 * t) + d * (.24 - .34 * t) + Vector((0, 0, .30 + .08 * t)), p - d * .07 + s_ * .03 + Vector((0, 0, .0)), 34, f=2.2)
    return step
@shot
def kt0():                                                                         # вся карта: три крестика при свечах, камера опускается
    sv = stol_(); g = mash(.0); [o.data.__setattr__('energy', 0) for o in g.children_recursive if o.type == 'LIGHT']; g.scale = (.030,) * 3; p = kpt(*KT['dar']); g.location = (p.x + .16, p.y + .10, .016); g.rotation_euler = (0, 0, -.9)
    def step(t): u = ss(t); cam((.10 - .16 * u, -1.75 + .75 * u, 1.75 - .55 * u), (0, .02 + .05 * u, 0), 33, f=4); [setattr(l.data, 'energy', 5.2 * (1 + .1 * math.sin(t * 35 + i * 2))) for i, l in enumerate(sv)]
    return step, 2.2
@shot
def kt1(): return ezda(1, .04, .96, 'm'), 2.3
@shot
def kt2(): return ezda(2, .04, .96, 'l'), 2.3
@shot
def kub():                                                                         # Кубок огня: грубое дерево, синее пламя, тёмный зал со свечами
    globals()['HZ'] = (.01, .02, .04); sky('mud_road_puresky', .008, 60, 2); mats2(); MT['bk'] = mm('bk', lambda: img('bk', 'medieval_blocks_05', .35, (.42, .44, .50), .4, bump=1.)); b = MB2(); b.box('bk', (0, 0, -.2), (30, 30, .4)); b.box('bk', (0, 7, 5), (24, .6, 12)); [b.box('bk', (x, 5.6, 5), (1.1, 1.6, 12)) for x in (-6, -2.4, 2.4, 6)]; b.box('bk', (0, 0, .45), (1.3, 1.3, .9)); b.box('bk', (0, 0, .96), (1.05, 1.05, .14)); b.done('zal')
    d = mm('kbd', lambda: img('kbd', 'medieval_wood', 1.1, (1.5, 1.1, .78), .4, obj=True, bump=1.3)); PR = [(.34, 0), (.36, .05), (.20, .12), (.10, .24), (.09, .40), (.15, .50), (.30, .60), (.40, .80), (.44, 1.05), (.47, 1.12), (.42, 1.13), (.38, 1.05), (.33, .82), (.0, .70)]; n = 40; R = random.Random(3); V = [(r * math.cos(2 * pi * i / n) * (1 + .05 * math.sin(i * 1.9 + z * 7)), r * math.sin(2 * pi * i / n) * (1 + .05 * math.sin(i * 1.3 + z * 5)), z + 1.03) for r, z in PR for i in range(n)]
    mesh('kub', V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(PR) - 1) for i in range(n)], d); s_ = emi('sin', (.10, .42, 1), 5); L_ = [lamp((0, 0, 2.5), 160, (.16, .48, 1), .25), lamp((0, -.3, 3.1), 90, (.30, .62, 1), .4)]; lamp((2.4, -3.2, 3.2), 420, (1, .60, .30), .3); lamp((-2.2, -2.4, 1.2), 90, (.35, .55, 1), .4)
    FL = [plamya(R.uniform(-.14, .14), R.uniform(-.14, .14), 1.92, R.uniform(.34, .5), R.uniform(1.0, 1.9), R.uniform(-.5, .5)) for _ in range(9)]
    for m in {sl.material for o in FL for sl in (o.material_slots if hasattr(o, 'material_slots') else ())}:
        T = m.node_tree
        for e in [q for q in T.nodes if q.type == 'EMISSION']:
            i = e.inputs[0]; v = T.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = (.012, .085, .75)
            if i.links: T.links.new(i.links[0].from_socket, v.inputs[0]); T.links.new(v.outputs[0], i)
    SV = [(shar_((.02, .02, .05), emi('ogs', (1, .55, .16), 42)), R.uniform(-5, 5), R.uniform(1.5, 5), R.uniform(3.2, 6.5)) for _ in range(46)]; IS = [(shar_((.012,) * 3, s_), R.uniform(-.3, .3), R.uniform(-.3, .3), R.random()) for _ in range(40)]
    def step(t):
        T0 = t * 4; goret(T0, 1.6); a = -1.9 + .6 * t; r = 4.2 - 1.3 * t; cam((r * math.cos(a), r * math.sin(a), 1.35 + .5 * t), (0, 0, 2.05), 27, f=2.); [setattr(l.data, 'energy', e * (1 + .14 * math.sin(T0 * 11 + e) + .1 * math.sin(T0 * 23))) for l, e in zip(L_, (160, 90))]
        for o, x, y, z in SV: o.location = (x, y, z + .05 * math.sin(T0 + x * 3))
        for o, x, y, u in IS: v = (u + T0 * .4) % 1; o.location = (x * (1 + v) + .1 * math.sin(v * 9 + x * 9), y * (1 + v), 2.0 + 2.3 * v)
    return step, 1.4

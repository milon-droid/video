# Крупно и в разрезе: котёл, поршень, резка на свалке, перекраска, лошадь в опоре
def pol(m, r, y0, y1, z, a0, a1, th=.04, n=40):                                    # труба вдоль y с вырезом (углы a0..a1, 0 = к камере)
    A = np.linspace(a0, a1, n); V = [(q * math.cos(a), y, z + q * math.sin(a)) for y in (y0, y1) for q in (r, r - th) for a in A]; F = []
    for i in range(n - 1): F += [(i, i + 1, 2 * n + i + 1, 2 * n + i), (n + i, 3 * n + i, 3 * n + i + 1, n + i + 1), (i, n + i, n + i + 1, i + 1), (2 * n + i, 2 * n + i + 1, 3 * n + i + 1, 3 * n + i)]
    return mesh('pol', V, F + [(k, 2 * n + k, 3 * n + k, n + k) for k in (0, n - 1)], m, False)
_SHR = {}
def shar(r, m):                                                                    # шарик/камень со своим материалом; сетка одна на материал: операция Blender в большой сцене — секунды на каждый шарик
    q = r if isinstance(r, tuple) else (r,) * 3
    if m.name not in _SHR: bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); a = bpy.context.object; _SHR[m.name] = a.data; a.data.materials.clear(); a.data.materials.append(m); a.scale = q; return a
    o = link(bpy.data.objects.new('shar', _SHR[m.name])); o.scale = q; return o
def disk(m, r, y, z, h): return rod((0, y - h / 2, z), (0, y + h / 2, z), r, m)
@shot
def e7():                                                                          # котёл в разрезе: огонь бежит по трубам, вода вокруг кипит
    _zag(); ceh(); m, c, st = KRAS(), CHER(), STAL(); z = 2.1; vo_ = mm('vod', lambda: _mat('vod', .12, (.02, .20, .34))[0]); og = emi('ogt', (1, .30, .04), 2.6); pz = emi('puz', (.75, .92, 1), .9); R = random.Random(4)
    pol(m, .95, -3.2, 2.2, z, 1.15, 5.15); pol(vo_, .905, -3.1, 2.1, z, 2.35, 5.10, .03); disk(c, .95, -3.2, z, .06); disk(c, .95, 2.2, z, .06); [pol(ZOLO(), .965, y, y + .06, z, 1.15, 5.15) for y in (-2.2, -.5, 1.2)]
    [bxx((s * .55, .2, .98), (.10, 8.2, .42), c) for s in (-1, 1)]; [bxx((0, y, 1.22), (1.3, .22, .22), c) for y in (-2.7, -.3, 1.7)]; k2 = next(o for n, o in _HG.items() if n.startswith('kol') and len(o.data.polygons) > 500).data
    for y in (-2.2, .1, 2.4):                                                      # рама и колёса под котлом
        for s in (-1, 1): o = link(bpy.data.objects.new('kl', k2)); o.location = (s * .80, y, .9)
    T_ = [(x, q) for x in np.arange(-.6, .45, .15) for q in np.arange(-.62, .36, .15) if x * x + q * q < .5]; [rod((x, -3.15, z + q), (x, 2.15, z + q), .042, st) for x, q in T_]
    for s in (-1,): bxx((s * .95, 3.0, 1.85), (.06, 1.6, 2.3), c)
    bxx((0, 3.8, 1.85), (1.95, .06, 2.3), c); bxx((0, 3.0, 3.0), (1.95, 1.6, .06), c); bxx((0, 3.0, .72), (1.95, 1.6, .08), st); [plamya(R.uniform(-.6, .7), R.uniform(2.4, 3.6), .75, .7, R.uniform(.9, 1.6), R.uniform(1.2, 1.9)) for _ in range(6)]; lamp((.5, 3.0, 1.6), 90, (1, .42, .10), .3)
    front = [q for q in T_ if q[0] > .1 or q[1] > .2]; I = [(shar((.05, .17, .05), og), *R.choice(front), R.random()) for _ in range(46)]
    B_ = [(shar(R.uniform(.014, .034), pz), R.uniform(-.1, .75), R.uniform(-3, 2), R.random()) for _ in range(150)]
    def step(t):
        T0 = t * 4; goret(T0, .8); cam((5.6 - 1.7 * t, 4.6 - 4.6 * t, 2.7 + .2 * t), (0, 1.9 - 2.2 * t, 2.0), 25)
        for o, x, q, u in I: v = (u + T0 * .42) % 1; o.location = (x + .012, 2.2 - 5.3 * v, z + q)
        for o, x, y, u in B_: v = (u + T0 * .55) % 1; o.location = (x, y, z - .75 + 1.15 * v)
    return step, .4
@shot
def e8():                                                                          # цилиндр в разрезе: пар толкает поршень, рука крутит колесо
    _zag(); ceh(); c, st, m = CHER(), STAL(), KRAS(); k2 = next(o for n, o in _HG.items() if n.startswith('kol') and len(o.data.polygons) > 500).data.copy(); k2.materials[0] = m; W_ = link(bpy.data.objects.new('kl', k2)); W_.location = (-.12, 2.2, .95); Z = .95; cr, L_ = .34, 2.2
    pol(m, .42, -2.0, -.62, Z, 1.15, 5.15, .07); disk(c, .42, -2.0, Z, .06); disk(c, .42, -.62, Z, .06); bxx((-.05, -1.3, Z + .62), (.42, 1.1, .34), m); [rod((0, y, Z + .3), (0, y, Z + .62), .07, ZOLO()) for y in (-1.85, -.77)]; [bxx((0, .05, Z + s * .19), (.12, 1.3, .05), st) for s in (-1, 1)]
    P_ = group(lambda: [disk(ZOLO(), .335, 0, 0, .14), rod((0, 0, 0), (0, 1.3, 0), .05, st), bxx((0, 1.3, 0), (.18, .24, .28), st)]); S_ = group(lambda: [bxx((.16, -L_ / 2, 0), (.07, L_, .14), st), rod((.05, 0, 0), (.24, 0, 0), .12, ZOLO()), rod((-.02, -L_, 0), (.22, -L_, 0), .09, ZOLO())])
    KR = group(lambda: [bxx((.08, cr / 2, 0), (.06, cr + .16, .16), c)]); KR.location = (0, 2.2, Z); D_ = Par(60, (1, .95, .88), .95, .15, .55); X_ = Par(20, (.95, .93, .9), .8, .5, 1.6, 5); lamp((1.2, -1.3, 1.7), 60, (1, .86, .7), .2)
    ug = lambda q: -q * 2 * pi * .85; ps = lambda a: 2.2 + cr * math.cos(a) - math.sqrt(L_ ** 2 - (cr * math.sin(a)) ** 2) - 1.3
    def step(t):
        T0 = t * 5; a = ug(T0); y = ps(a); W_.rotation_euler = (a, 0, 0); KR.rotation_euler = (a, 0, 0); P_.location = (0, y, Z); S_.location = (.0, 2.2 + cr * math.cos(a), Z + cr * math.sin(a)); S_.rotation_euler = (math.asin(cr * math.sin(a) / L_), 0, 0)
        def f(q): v = ps(ug(q + .02)) > ps(ug(q)); p = ps(ug(q)); return (.06, (-1.93 + p) / 2 if v else (p - .69) / 2, Z)
        cam((3.3 + .5 * t, -3.3 + 3.0 * t, 1.75 + .1 * t), (0, -1.2 + 1.7 * t, Z + .12), 24); D_.na(T0, f, (0, 0, .1)); X_.na(T0, lambda q: (.1, -2.1, Z - .3), (.5, -.6, .7))
    return step, .4
@shot
def b2():                                                                          # свалка: режут вагон, паровозы стоят рядом
    SH['b1'](); DO = set(bpy.data.objects); g = vagon(.0)[0]; rz = mm('rzh', rzhm); tm = mm('tmn', lambda: _mat('tmn', .3, (.012, .013, .015))[0]); [o.data.materials.__setitem__(0, tm if o.data.materials[0].name.startswith('okv') else rz) for o in set(bpy.data.objects) - DO if o.type == 'MESH' and o.data.materials]; g.location = (6.2, -7.5, 0); g.rotation_euler = (0, 0, .16); M_ = brig([('sto', 3.7, -9.2, -.45, -pi / 2), ('mol', 3.6, -5.4, -.45, -pi / 2), ('idi', 2.0, -12.0, -.45, .3)], 5); og = emi('isr', (1, .62, .22), 26); R = random.Random(6); l = lamp((0, 0, 0), 260, (1, .7, .35), .06)
    I = [(shar(.009, og), R.gauss(-1.6, .7), R.gauss(0, .8), R.uniform(.2, 2.2), R.random()) for _ in range(90)]; sh_ = [bxx((0, 0, 0), (.02, .02, .10), og) for _ in range(12)]
    def step(t):
        T0 = t * 4; h = 1.1 + 1.5 * t; p = Vector((4.72, -8.6, h)); l.location = p + Vector((-.25, 0, 0)); l.data.energy = 220 + 90 * math.sin(T0 * 31); M_(t); [setattr(o, 'location', (4.76, -8.6, h - .1 * i)) for i, o in enumerate(sh_)]
        for o, vx, vy, vz, u in I: v = ((u + T0 * 1.5) % 1) * .62; o.location = p + Vector((vx * v, vy * v, vz * v - 4.9 * v * v))
        cam((-1.2 + 1.5 * t, -16.5 + 2.4 * t, 1.7 + .6 * t), (4.0, -7.4 + 1.5 * t, 1.7), 25)
    return step, .9
@shot
def b6():                                                                          # перекраска: красный идёт по зелёному от носа к будке
    ceh(); l = Lok('kras'); m = KRAS(); T = m.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs['Base Color']; X = T.nodes.new('ShaderNodeMix'); X.data_type = 'RGBA'; A, B2, fc = X.inputs[6], X.inputs[7], X.inputs[0]
    if i.links: T.links.new(i.links[0].from_socket, B2)
    else: B2.default_value = i.default_value
    A.default_value = (.012, .085, .030, 1); g = T.nodes.new('ShaderNodeNewGeometry'); s = T.nodes.new('ShaderNodeSeparateXYZ'); n = T.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.5; ad = T.nodes.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .9; lt = T.nodes.new('ShaderNodeMath'); lt.operation = 'LESS_THAN'
    T.links.new(g.outputs['Position'], s.inputs[0]); T.links.new(g.outputs['Position'], n.inputs['Vector']); T.links.new(n.outputs[0], ad.inputs[0]); T.links.new(s.outputs['Y'], ad.inputs[2]); T.links.new(ad.outputs[0], lt.inputs[0]); T.links.new(lt.outputs[0], fc); T.links.new(X.outputs[2], i)
    M_ = brig([('mol', 2.3, -3.2, -.25, -pi / 2), ('sto', 2.4, .4, -.25, -pi / 2), ('mol', 2.5, 3.4, -.25, -pi / 2)], 8)
    def step(t): lt.inputs[1].default_value = -5.6 + 12.5 * ss(t, .08, .92); M_(t); cam((8.6 - .8 * t, -9.2 + 5.5 * t, 2.2 + 1.2 * t), (0, -1.6 + 2.2 * t, 1.9), 25)
    return step, .4
@shot
def m12():                                                                         # опора в разрезе: внутри пусто, на дне лошадь с телегой
    day(.75, -60, 34); MT['bet'] = BET(); b = MB2(); [b.box('bet', q, d) for q, d in (((0, 2.3, 9), (7, .7, 20)), ((-3.2, 0, 9), (.7, 5.2, 20)), ((3.2, 0, 9), (.7, 5.2, 20)), ((0, 0, -.5), (60, 60, .3)))]; b.done('op'); R = random.Random(9); kam = mm('kam', lambda: img('kam', 'rock_face_03', .5, (.62, .60, .57), .3, obj=True, bump=.6))
    for _ in range(150): r = R.uniform(.12, .42); o = shar((r, r * R.uniform(.7, 1.2), r * .7), kam); o.location = (R.uniform(-2.6, 2.6), R.uniform(-2.2, 1.8), -.3 + R.uniform(0, .35)); o.rotation_euler = (R.uniform(0, 3), R.uniform(0, 3), 0)
    model('telega', 1.5, 1.2, .3, .15, 1.3); shk = mm('shk', lambda: _mat('shk', .7, (.10, .055, .03))[0]); DO = set(bpy.data.objects); model('horse', 1.75, -1.2, 0, .1, 1.9); [(o.data.materials.clear(), o.data.materials.append(shk)) for o in set(bpy.data.objects) - DO if o.type == 'MESH']; lamp((0, -1.5, 4.6), 420, (.75, .88, 1), .5); lamp((1.5, -2.2, 1.6), 130, (1, .78, .5), .3)
    def step(t): u = ss(t, 0, .85); cam((1.2 - 1.6 * u, -9.4 + 2.2 * u, 17 - 15.0 * u), (0, .4, 14.5 - 13.6 * u), 23)
    return step, .4

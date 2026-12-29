"""Планы 3D ролика «Дом из „Дневника памяти“». Запуск: SHOTS=.../shots.py python3 ../yurta/src/film.py <план> <папка> <кадров>"""
exec(open(os.path.dirname(os.environ['SHOTS']) + '/dom.py').read())
SH = {}
def shot(f): SH[f.__name__] = f; return f
ss = lambda t, a=0., b=1.: (lambda q: q * q * (3 - 2 * q))(min(max((t - a) / (b - a), 0), 1)); mix = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b))
RIV = 17.                                                                       # берег реки за домом
def Hz(x, y):                                                                   # газон ровный, за домом спуск к реке, дальний берег
    n = noise.noise(Vector((x / 9, y / 9, 1))); sh = RIV + 3 * noise.noise(Vector((x / 22, 3, 0))); d = min(max((y - sh) / 7, 0), 1); far = min(max((y - 150 - 14 * noise.noise(Vector((x / 60, 9, 0)))) / 12, 0), 1)
    return .05 * n * min(max((math.hypot(x, y - 3) - 9) / 6, 0), 1) - 2.6 * d * d * (3 - 2 * d) * (1 - far) - .06 + far * 1.2
def gmat(name, img, a, b_, k):                                                  # земля: снимок + крупные пятна двух тонов
    m, T, b = _mat(name, .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/{img}_d.jpg', True); L.new(mp.outputs[0], i.inputs[0]); bw = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], bw.inputs[0])
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .23; ns.inputs['Detail'].default_value = 6; L.new(g.outputs['Position'], ns.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .38; r.color_ramp.elements[1].position = .64; r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].color = (*b_, 1); L.new(ns.outputs[0], r.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[2].default_value = .35; mr.inputs[3].default_value = .45; mr.inputs[4].default_value = 1.35; L.new(bw.outputs[0], mr.inputs[0]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(r.outputs[0], s.inputs[0]); L.new(mr.outputs[0], s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color']); return m
WAT = [None]; ROT = float(os.environ.get('ROT', 128))
def land(green=1., n=9000, c=(0, -20, 1.6), clear=0., trees=True, face=0., bush=True):
    mats(); LB.H = globals()['H'] = Hz; a, b_ = ((.017, .032, .005), (.034, .056, .010)) if green else ((.16, .12, .05), (.26, .19, .08))
    if GOLD: a, b_ = (.026, .030, .006), (.052, .054, .012)
    xs = np.concatenate([np.linspace(-220, -32, 40), np.linspace(-30, 30, 90), np.linspace(32, 220, 40)]); ys = np.concatenate([np.linspace(-60, -31, 14), np.linspace(-30, 32, 100), np.linspace(35, 140, 12), np.linspace(145, 190, 24), np.linspace(200, 420, 5)]); grid(xs, ys, gmat('lawn', 'leafy_grass', a, b_, .45), 'lawn')
    m, T, b = _mat('river', .06, (.022, .042, .045)); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 1.1, 1); L.new(g.outputs['Position'], mp.inputs[0]); w = N.new('ShaderNodeTexNoise'); w.noise_dimensions = '4D'; w.inputs['Scale'].default_value = 1.5; w.inputs['Detail'].default_value = 5; L.new(mp.outputs[0], w.inputs['Vector']); WAT[0] = w; bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .10; L.new(w.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    mesh('river', [(-400, 8, -.75), (400, 8, -.75), (400, 175, -.75), (-400, 175, -.75)], [(0, 1, 2, 3)], m, False); R = random.Random(11)
    if trees:
        big(); [tree(x, y, s, r) for x, y, s, r in ((-17.5, 6, 14, .4), (18, 8, 16, 2.2), (-22, -9, 13, 4), (24, -7, 14, 1))]
        for i in range(330): x = -210 + i * 1.3 + R.uniform(-2, 2); tree(x, 166 + R.uniform(-4, 20), R.uniform(8, 17), R.uniform(0, 6), 'far').location.z -= R.uniform(2, 4.5)
    D = ((10.5, 8.4, 2.0), (7.5, 6.6, 1.7)) if GOLD else ((6.4, 7.6, 2.3), (4.3, 5.8, 1.8)) if green else ((3.2, 2.3, .9), (2.2, 1.7, .7)); G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, D) + lib_('grass_medium_02', lambda n: n[-2:] in ('_a', '_b', '_c', '_d', '_e'), D)
    for _ in range(int(n * (2.6 if green else 1))):
        d = 1.0 + 34 * R.random() ** 1.5; t = pi / 2 + face + R.uniform(-.62, .62); x, y = c[0] + d * math.cos(t), c[1] + d * math.sin(t); q = noise.noise(Vector((x / 3.1, y / 3.1, 4))); s = (R.uniform(.40, .80) * (1 + .4 * q)) if green else R.uniform(.5, 1.1)
        if (abs(x) < PX + .2 and -PY - .1 < y < 7.7) or (abs(x) < 1.8 and -5 < y < 0) or y > RIV + 1 or (green and abs(x) < .62 + .25 * noise.noise(Vector((3, y * 1.3, 0))) and y < -4) or d < clear: continue
        o = link(bpy.data.objects.new('g', R.choice(G))); o.location = (x, y, Hz(x, y) - .01); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.scale = (s * 1.4, s * 1.4, s)
    if green:                                                                   # тропинка из старого кирпича, кусты и цветы у веранды
        for k in range(150): y = -4.9 - k * .17; [P((R.uniform(-.03, .03) + (i - 2.5) * .235 + (.11 if k % 2 else 0), y, -.055 + R.uniform(-.008, .008)), (.22, .155, .07), 'brick', 'path', 0, R.uniform(-.05, .05), R.uniform(-.03, .03)) for i in range(6) if R.random() > .06]
        S_ = lib_('shrub_04', lambda n: True, ((.75, 1.15, .45), (.50, .85, .32))); F_ = lib_('periwinkle_plant', lambda n: True)
        for i in range(130 if bush else 0):
            s = R.choice((-1, 1)); x = s * R.uniform(2.1, 8.9); fl = i % 3 == 0; o = link(bpy.data.objects.new('sh', R.choice(F_ if fl else S_))); y = -3.0 - (R.uniform(.25, .75) if fl else R.uniform(0, .45)); o.location = (x, y, -.08); o.rotation_euler = (0, 0, R.uniform(0, 6)); bb_ = np.array(o.bound_box); z = (R.uniform(.35, .5) if fl else R.uniform(.65, 1.05)) / max((bb_.max(0) - bb_.min(0)).max(), .01); o.scale = (z * 1.2, z * 1.2, z)
TR = {}
def big():
    for k, a, n in (('far', 'island_tree_02', 'island_tree_02_LOD1'), ('near', 'jacaranda_tree', 'jacaranda_tree_LOD1')):
        if k in TR: continue
        with bpy.data.libraries.load(f'{B}/ph/{a}/{a}_1k.blend') as (f, t): t.objects = [n]
        o = t.objects[0]; TR[k] = (o.data, 3.4 if k == 'far' else 19.5)
        for m in [x.material for x in o.material_slots if 'leaves' in x.material.name]:                # листва темнее и теплее, как дуб
            T = m.node_tree
            for b in [n for n in T.nodes if n.type == 'BSDF_PRINCIPLED' and n.inputs['Base Color'].links]: q = b.inputs['Base Color'].links[0].from_socket; g = T.nodes.new('ShaderNodeVectorMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = (.62, .72, .40); T.links.new(q, g.inputs[0]); T.links.new(g.outputs[0], b.inputs['Base Color'])
def tree(x, y, h, r, k='near'): me, h0 = TR[k]; o = link(bpy.data.objects.new('t', me)); s = h / h0; o.location = (x, y, Hz(x, y) - .15); o.rotation_euler = (0, 0, r); o.scale = (s, s, s); return o
from mathutils import Matrix
def light(k, az=-122, el=34):
    if k == 'day': sky('kloofendal_48d_partly_cloudy_puresky', .95, 75, 5); sun(az, el, 4.6, (1, .90, .74))
    if k == 'gold':                                                              # закат: снимок неба + свой градиент (снимок сам по себе серый)
        sky('belfast_sunset_puresky', .85, float(os.environ.get('ROT', 225)), 4); sun(-150, 15, 3.8, (1, .50, .22), .03); T = sc.world.node_tree; N, L = T.nodes, T.links; bg = next(n for n in N if n.type == 'BACKGROUND'); q = bg.inputs[0].links[0].from_socket
        g = N.new('ShaderNodeTexCoord'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], x.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = 0, (1.0, .40, .13, 1); e[1].position, e[1].color = .62, (.10, .16, .42, 1)
        for p, c in ((.10, (1.0, .46, .20, 1)), (.24, (.80, .36, .34, 1)), (.40, (.36, .27, .50, 1))): z = e.new(p); z.color = c
        L.new(x.outputs[2], r.inputs[0]); gm = N.new('ShaderNodeGamma'); gm.inputs[1].default_value = 1.25; L.new(q, gm.inputs[0]); m = N.new('ShaderNodeVectorMath'); m.operation = 'MULTIPLY'; L.new(gm.outputs[0], m.inputs[0]); L.new(r.outputs[0], m.inputs[1]); L.new(m.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.7
        global GOLD; GOLD = True
    if k == 'storm': sky('scythian_tombs_2', .26, 150, 2, (.62, .78, 1)); sun(-140, 40, .5, (.7, .82, 1), .4)
GOLD = False
ALL = ('pier', 'beam', 'floor', 'frame', 'raft', 'sheath', 'siding', 'trim', 'roof', 'porch', 'shut')
def stage(**k): [grow(g, k.get(g, g == 'path')) for g in GR_]
FULLP = ('pier', 'beam', 'floor', 'sheath', 'siding', 'trim', 'roof', 'porch')
def ready(open_=1., glow=0): house(FULLP); shutters(); [grow(g, 1) for g in GR_]; swing(lambda *a: open_); M['glow'].inputs['Emission Strength'].default_value = glow; GOLD and setattr(M['glow'].inputs['Emission Color'], 'default_value', (1, .42, .11, 1))
def water(t, k=1.): WAT[0].inputs['W'].default_value = t * k
T00 = time.time()
@shot
def g0():                                                                        # проба готового дома
    light('day'); land(c=(-9, -19, 0), face=-.42); ready()
    def st(t): cam(mix((-10.5, -17, 1.25), (-8, -18.5, 1.35), t), (-.4, 0, 4.4), 28, None); water(t)
    return st, .2
@shot
def h3():                                                                        # хук: весь дом собирается за 4 секунды
    light('day'); land(c=(-5, -37, 0), n=9000); house(); shutters(); T_ = dict(pier=(0, .14), beam=(.06, .2), floor=(.14, .28), frame=(.2, .46), raft=(.38, .54), sheath=(.44, .60), siding=(.50, .74), trim=(.62, .80), roof=(.60, .84), porch=(.66, .92), shut=(.84, .96))
    def st(t): stage(**{g: ss(t, a, b) if 0 else min(max((t - a) / (b - a), 0), 1) for g, (a, b) in T_.items()}); swing(lambda s, a, z, w: ss(t, .90, 1)); cam(mix((-13, -25, 1.5), (3, -29, 2.6), ss(t)), (0, 0, 4.7), 33, None); water(t, 2)
    return st, .2
@shot
def g1():                                                                        # закат, окна горят
    light('gold'); land(c=(9, -19, 0), face=.42); ready(1., .85); [lamp((x, -.5, 2.6), 25, (1, .62, .3), .08) for x in (-1.15, 1.15)]
    def st(t): cam(mix((7.5, -18, 1.2), (10, -17, 1.5), t), (.4, 0, 4.3), 28, None); water(t)
    return st, .02
def cont(g, a, b): return lambda t: min(max((t - a) / (b - a), 0), 1)
def spray(n, box_, r, L_, m, vel):                                             # брызги/дождь: короткие нити, летят по кругу
    R = random.Random(3); me = tube([(0, 0, 0), tuple(Vector(vel).normalized() * L_)], r, m, 1); d = me.data; me.hide_render = True; O = []
    for _ in range(n): o = link(bpy.data.objects.new('r', d)); o['p'] = [R.uniform(a, b) for a, b in box_]; O.append(o)
    def st(T):
        for o in O: o.location = [a + (p - a + v * T) % (b - a) for p, (a, b), v in zip(o['p'], box_, vel)]
    return st
@shot
def p1():                                                                        # шаг 1: опоры встают в траву, балки, пол
    light('day'); land(c=(-6, -9.5, 0), face=-.45, n=7000, bush=False); house(('pier', 'beam', 'floor'))
    def st(t): stage(pier=ss(t, 0, .5), beam=cont(0, .42, .95)(t), floor=0); cam(mix((-7.6, -7.2, .55), (-5.2, -8.4, 1.5), ss(t)), (-1.6, .6, .75), 24, None); water(t)
    return st, .2
@shot
def p2():                                                                        # сквозняк между опорами, сверху ложится пол
    light('day'); land(c=(-7, -9, 0), face=-.35, n=5000, bush=False); house(('pier', 'beam', 'floor')); [grow(g, 1) for g in ('pier', 'beam')]
    w = _mat('wind', .3, (.8, .95, 1)); w[2].inputs['Emission Color'].default_value = (.45, .85, 1, 1); w[2].inputs['Emission Strength'].default_value = 1.4; G = Re()
    def st(t):
        def f():
            for i in range(16):
                y = -3.1 + (i * 7 % 16) * .5; h = (t * 1.7 + i * .37) % 1.35; x0 = -13 + 22 * h; P_ = [(x0 - k * .11, y + .10 * math.sin((x0 - k * .11) * .9 + i), .40 + .10 * math.sin((x0 - k * .11) * .7 + i * 2)) for k in range(30)]; tube(P_, .030, w[0], 1)
        G(f); grow('floor', cont(0, .50, .98)(t)); cam(mix((-9.2, -6.6, 1.35), (-8.0, -7.8, 2.0), ss(t)), (-3.2, 0, .15), 24, None); water(t)
    return st, .2
@shot
def f1():                                                                        # шаг 2: стойки растут
    light('day'); land(c=(-10, -15, 0), face=-.5, bush=False); house(('pier', 'beam', 'floor', 'frame')); [grow(g, 1) for g in ('pier', 'beam', 'floor')]
    def st(t): grow('frame', cont(0, .02, .92)(t)); cam(mix((-10.5, -11, 1.2), (-6.5, -13.5, 2.4), ss(t)), (-.6, 1.5, 3.7), 25, None); water(t)
    return st, .2
@shot
def f2():                                                                        # изнутри каркаса вверх: стропила ложатся одна за другой
    light('day'); land(n=0, bush=False); house(('pier', 'beam', 'floor', 'frame', 'raft')); [grow(g, 1) for g in ('pier', 'beam', 'floor', 'frame')]
    def st(t): grow('raft', cont(0, .02, .85)(t)); cam(mix((-5.0, .9, 5.0), (-4.2, 1.1, 5.2), t), (1.2, 4.2, 8.3), 20, None, roll=.05 * (1 - t)); water(t)
    return st, .3
@shot
def c1():                                                                        # шаг 3: доски внахлёст крупно + дождь стекает
    light('day', -170, 48); land(c=(-3, -6, 0), n=2500, bush=False); house(('pier', 'beam', 'floor', 'frame', 'sheath', 'siding')); [grow(g, 1) for g in ('pier', 'beam', 'floor', 'frame', 'sheath')]; m = _mat('drop', .02, (.7, .85, .95)); m[2].inputs['Transmission Weight'].default_value = .9; R = random.Random(2)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=1, location=(0, 0, -9)); d = bpy.context.object.data; d.materials.append(m[0]); D = []
    for i in range(90): o = link(bpy.data.objects.new('d', d)); z = R.uniform(.007, .014); o.scale = (z, z, z * 1.7); D.append((o, R.uniform(-5.2, -1.6), R.random(), R.uniform(.7, 1.3)))
    paint(M['white'], (.62, .40, .20), BR['white'])(-99)                             # доска ещё не крашена, красим в k1
    def st(t):
        grow('siding', .02 + .62 * ss(t, 0, .62)); u = max(0, t - .60) / .40
        for o, x, q, v in D: z = 4.0 - ((q + u * v * 1.6) % 1) * 2.9; k = ((z - 1.0) % .17) / .17; o.location = (x, -.062 - .018 * (1 - k), z); o.hide_render = u <= 0 or any(abs(x - h[0]) < h[2] / 2 + .05 and abs(z - h[1]) < h[3] / 2 + .05 for h in holes('f'))
        cam(mix((-6.4, -2.3, 1.5), (-5.3, -2.0, 2.0), ss(t)), (-3.0, 0, 2.15), 26, 5.6); water(t)
    return st, -.25
@shot
def r1():                                                                        # шаг 4: кровля и веранда
    light('day'); land(c=(-11, -18, 0), face=-.42); ready(); [grow(g, 0) for g in ('roof', 'porch', 'shut')]
    def st(t): grow('roof', cont(0, 0, .50)(t)); grow('porch', cont(0, .40, .98)(t)); cam(mix((-12, -13.5, 5.2), (-9.5, -17, 2.4), ss(t)), (-.6, 0, 4.8), 25, None); water(t)
    return st, .2
@shot
def v1():                                                                        # на веранде: кресло качается, голубой потолок, река
    light('day'); land(c=(7, -6, 0), n=3000, face=1.2); ready(); ch = group(lambda: prop('Rockingchair_01', 0, 0, 1.12, 0, z=0)); ch.location = (7.15, 2.6, 1.02); ch.rotation_euler = (0, 0, -.55); prop('WoodenTable_01', 7.75, 3.9, .52, .3, z=1.02)
    def st(t): ch.rotation_euler = (.10 * math.sin(t * 24), 0, -.55); cam(mix((6.75, -1.9, 2.25), (6.95, -1.3, 2.2), t), (7.3, 6, 2.05), 22, 5.6); water(t)
    return st, 1.0
def gale(n=1500): m = _mat('rain', .2, (.75, .85, .95)); m[2].inputs['Emission Color'].default_value = (.6, .75, .9, 1); m[2].inputs['Emission Strength'].default_value = .35; return spray(n, ((-14, 14), (-19, -3.4), (0, 13)), .0045, .55, m[0], (9., 2., -21.))
@shot
def w1():                                                                        # шторм идёт на дом, ставни хлопают
    light('storm'); land(c=(-9, -19, 0), face=-.42); ready(1., .55); rn = gale(); SUN = [o for o in sc.objects if o.type == 'LIGHT'][0]; L0 = SUN.data.energy
    def st(t): fl = max(0, 1 - abs(t - .30) * 16) + .8 * max(0, 1 - abs(t - .42) * 22); SUN.data.energy = L0 + 7 * fl; rn(t * 2.4); swing(lambda s, a, z, w: .80 + .16 * math.sin(t * 34 + a * 3 + z * 2 + s)); cam(add(mix((-10, -17.5, 1.3), (-7.5, -16, 1.5), t), hand(t, 3)), (-.3, 0, 4.3), 28, None, roll=.012 * math.sin(t * 8)); water(t, 5)
    return st, .55
@shot
def w2():                                                                        # ставни захлопываются, ветка бьёт в ставню
    light('storm'); land(c=(-3, -6, 0), n=1500, trees=False); ready(1., 1.0); rn = gale(900); m = _mat('bark', .9, (.07, .045, .03))[0]; br = group(lambda: [tube([(0, 0, 0), (.45, .05, .06), (.9, -.02, .02), (1.25, .06, .12)], .028, m), tube([(.45, .05, .06), (.7, -.15, .28), (.85, -.2, .5)], .016, m), tube([(.9, -.02, .02), (1.1, .16, -.16), (1.22, .2, -.35)], .013, m), tube([(.2, .02, .02), (.3, .16, .22)], .012, m)])
    def st(t):
        k = 1 - ss(t, .06, .20); rn(t * 2.4); swing(lambda s, a, z, w: k if t < .2 else .015 * max(0, 1 - (t - .2) * 8) * abs(math.sin(t * 90)))
        q = (t - .42) / .16; b = max(0, t - .58)
        br.location = (-7.6 + 4.4 * min(max(q, 0), 1) - 1.2 * b, -3.6 + 3.2 * min(max(q, 0), 1) - 3.2 * b, 6.6 - .55 * min(max(q, 0), 1) - 9 * b * b - .4 * b); br.rotation_euler = (q * 5, q * 3 + b * 9, .4 + q * 4)
        sh_ = .05 * max(0, 1 - abs(t - .60) * 14); cam(add(mix((-3.3, -5.2, 5.1), (-2.7, -4.6, 5.3), t), (sh_ * math.sin(t * 90), 0, sh_ * math.sin(t * 70))), (-2.3, 0, 5.6), 25, None); water(t)
    return st, .75
@shot
def q1():                                                                        # одно окно анфас: ставня = ровно пол-окна
    light('day'); land(n=0, trees=False, bush=False); ready()
    def st(t): k = 1 - ss(t, .22, .42) + ss(t, .72, .90); swing(lambda s, a, z, w: k if (abs(a - 2.3) < .1 and z > 4) else 1); cam(mix((2.3, -5.4, 5.62), (2.3, -4.7, 5.62), ss(t)), (2.3, 0, 5.62), 32, None)
    return st, .2
@shot
def q2():                                                                        # перекраска: волна цвета по ставням, синие -> бирюзовые
    light('day'); land(c=(-9, -19, 0), face=-.42); ready(); b = M['shutb']; T = M['shut'].node_tree; N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); r = N.new('ShaderNodeMapRange'); L.new(s.outputs[0], r.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ci = [i for i in mx.inputs if i.type == 'RGBA']; ci[0].default_value = (*BR['turq'], 1); ci[1].default_value = (*BR['navy'], 1); L.new(r.outputs[0], mx.inputs[0]); L.new([o for o in mx.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])
    def st(t): e = -7.5 + 15 * ss(t, .34, .72); r.inputs[1].default_value = e - .05; r.inputs[2].default_value = e + .05; cam(mix((-8.5, -16, 1.7), (-6.5, -15, 2.4), t), (-.5, 0, 4.7), 29, None); water(t)
    return st, .2
@shot
def m1():                                                                        # её комната: мольберт, окно на реку
    light('day'); land(c=(0, 9, 0), n=2500, bush=False); W_ = _mat('wall', .85, (.80, .76, .66))[0]; mats(); X0, X1, Y0, Y1, F, C_ = -2.3, 2.3, 2.6, 7.4, 4.1, 6.95
    fm = pm('fl2', ('wood_floor_deck', .1, .6, .6), (.42, .22, .10), .55, .35, .05, .3); bx_ = lambda c, s, m: (lambda o: (setattr(o, 'location', c), setattr(o, 'scale', s)))(link(bpy.data.objects.new('p', cube(m)))); bx_((0, 5, F - .05), (4.7, 5, .1), fm); bx_((X0 - .05, 5, 5.5), (.1, 5, 3), W_); bx_((X1 + .05, 5, 5.5), (.1, 5, 3), W_); bx_((0, 5, C_ + .05), (4.8, 5, .1), M['white'])
    for c, s in (((-1.75, Y1, 5.5), (1.1, .12, 3)), ((1.75, Y1, 5.5), (1.1, .12, 3)), ((0, Y1, 4.45), (2.5, .12, .75)), ((0, Y1, 6.8), (2.5, .12, .35))): bx_(c, s, W_)
    for x in (-1.2, 0, 1.2): bx_((x, Y1 - .05, 5.72), (.09, .12, 1.85), M['white'])
    for z in (4.84, 5.72, 6.62): bx_((0, Y1 - .05, z), (2.55, .10, .07), M['white'])
    for x in (-.6, .6): bx_((x, Y1 - .02, 5.72), (.03, .04, 1.8), M['white'])
    bx_((0, Y1 - .16, 4.80), (2.75, .24, .05), M['white']); cl = _mat('curt', .9, (.86, .84, .78)); cl[2].inputs['Transmission Weight'].default_value = .25; Cu = []
    for s in (-1, 1): V = [(s * (1.02 + .42 * i / 40) , Y1 - .22 + .035 * math.sin(i * 1.25), 6.72 - 2.5 * j / 14) for j in range(15) for i in range(41)]; o = mesh('cu', V, [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(14) for i in range(40)], cl[0]); Cu.append((o, s, np.array(V)))
    wd = M['pine']; E_ = (.55, 6.0); tr = lambda a, b, r=.018: tube([a, b], r, wd); ex, ey = E_; tr((ex - .42, ey - .05, F), (ex - .10, ey + .12, F + 1.75)); tr((ex + .42, ey - .05, F), (ex + .10, ey + .12, F + 1.75)); tr((ex, ey + .75, F), (ex, ey + .14, F + 1.7)); bx_((ex, ey - .02, F + .78), (.95, .10, .035), wd); bx_((ex, ey + .10, F + 1.62), (.10, .05, .22), wd)
    cv, T, b = _mat('canvas', .8); im = N_ = T.nodes.new('ShaderNodeTexImage'); im.image = tex(os.environ.get('KART', f'{B}/kart.png'), True); T.links.new(im.outputs[0], b.inputs['Base Color']); q = mesh('cv', [(-.45, 0, 0), (.45, 0, 0), (.45, .09, .72), (-.45, .09, .72)], [(0, 1, 2, 3)], cv, False, [(0, 0), (1, 0), (1, 1), (0, 1)]); q.location = (ex, ey - .03, F + .80); bx_((ex, ey + .03, F + 1.16), (.9, .02, .70), M['white'])
    prop('WoodenTable_01', -1.45, 6.1, .74, .1, z=F); prop('wooden_stool_01', .1, 5.0, .5, .3, z=F); cu = [(.7, .08, .05), (.05, .30, .45), (.85, .55, .08), (.12, .35, .12), (.9, .88, .8)]
    for i, k in enumerate(cu): bpy.ops.mesh.primitive_cylinder_add(radius=.035, depth=.11, location=(-1.75 + i * .13, 5.95 + .05 * (i % 2), F + .80)); bpy.context.object.data.materials.append(_mat(f'pt{i}', .4, k)[0])
    for i in range(7): a = i * .9; tr((-1.30, 6.25, F + .78), (-1.30 + .06 * math.cos(a), 6.25 + .06 * math.sin(a), F + 1.10 + .02 * (i % 3)), .005)
    bpy.ops.mesh.primitive_cylinder_add(radius=.05, depth=.14, location=(-1.30, 6.25, F + .82)); bpy.context.object.data.materials.append(M['blue']); a = link(bpy.data.objects.new('ar', bpy.data.lights.new('ar', 'AREA'))); a.data.size = 2.4; a.data.energy = 130; a.data.color = (.86, .93, 1); a.location = (0, Y1 + .5, 6.0); a.rotation_euler = (-pi / 2 - .25, 0, 0); a.visible_camera = False
    def st(t):
        for o, s, V in Cu: k = V.copy(); f = (6.72 - V[:, 2]) / 2.5; k[:, 1] -= (.10 + .06 * math.sin(t * 7 + s)) * f ** 1.6; k[:, 0] += s * .05 * f * math.sin(t * 5); o.data.vertices.foreach_set('co', k.ravel()); o.data.update()
        cam(mix((-.75, 2.75, 5.55), (-.35, 3.3, 5.5), ss(t)), (.18, 7, 5.35), 22, 5.6); water(t)
    return st, .5
@shot
def g2():                                                                        # закат: ставни распахиваются крупно, внутри свет
    light('gold'); land(c=(4, -6, 0), n=1500); ready(1., .95)
    def st(t): swing(lambda s, a, z, w: ss(t, .08 + .05 * abs(a - 2.3) / 2, .55 + .05 * abs(a - 2.3) / 2)); cam(mix((1.2, -4.6, 5.0), (3.3, -7.5, 4.8), ss(t)), (2.3, 0, 5.4), 26, None); water(t)
    return st, .02
@shot
def g3():                                                                        # финал: отъезд, закат
    light('gold'); land(c=(5, -29, 0), face=.12, n=11000); ready(1., .85); [lamp((x, -.5, 2.6), 25, (1, .62, .3), .08) for x in (-1.15, 1.15)]
    def st(t): cam(mix((3, -17, 1.4), (5.5, -25, 2.3), ss(t)), (.2, 0, 4.6), 30, None); water(t)
    return st, .02
# ---- внутри дома, по кадрам фильма (assets/ref/dom): обои, тёмные панели, камин из дерева, белая лестница. Мебель Poly Haven (CC0)
_y = open(os.path.dirname(os.environ['SHOTS']) + '/../../yurta/src/shots3d.py').read(); exec(_y[_y.index('def fire('):_y.index('DL = []')])
bx = lambda c, s, m, rz=0: (lambda o: (setattr(o, 'location', c), setattr(o, 'scale', s), setattr(o, 'rotation_euler', (0, 0, rz)), o)[-1])(link(bpy.data.objects.new('p', cube(m))))
def rug(img, sx, sy, c, rz=0):
    m, T, b = _mat('rug_' + img, .95); i = T.nodes.new('ShaderNodeTexImage'); i.image = tex(f'{B}/{img}.png', True); T.links.new(i.outputs[0], b.inputs['Base Color']); T.links.new(i.outputs[1], b.inputs['Alpha']); o = mesh('rug', [(-sx / 2, -sy / 2, 0), (sx / 2, -sy / 2, 0), (sx / 2, sy / 2, 0), (-sx / 2, sy / 2, 0)], [(0, 1, 2, 3)], m, False, [(.05, .05), (.95, .05), (.95, .95), (.05, .95)]); o.location = c; o.rotation_euler = (0, 0, rz)
RF = 1.02; RC = 4.0                                                             # пол и потолок
def curtain(x, y0, s, m):                                                        # штора у окна в боковой стене x=const
    V = [(x + .05 * math.sin(i * 1.3), y0 + s * .42 * i / 40, RC - .22 - 2.62 * j / 8) for j in range(9) for i in range(41)]; mesh('cu', V, [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)], m)
def room(X0, X1, Y0, Y1, col, wins, oboi=True, rc=None):                          # окна только в левой стене: (центр y)
    C_ = rc or RC; light('day', -200, 24); land(c=(X0 - 6, (Y0 + Y1) / 2, 0), n=1500, bush=False); mats(); W_, T, b = _mat('wall2', .85, col); wh = M['white']; dk = _m.setdefault('dkw', pm('dkw', ('oak_veneer_01', .15, .6, .5), (.17, .070, .030), .9, .3, .10, .32)); fm = pm('fl3', ('wood_floor_deck', .1, .6, .6), (.40, .19, .085), .55, .35, .05, .22); cx, cy, lx, ly, h = (X0 + X1) / 2, (Y0 + Y1) / 2, X1 - X0, Y1 - Y0, C_ - RF
    if oboi: i = T.nodes.new('ShaderNodeTexImage'); i.image = tex(os.path.dirname(os.environ['SHOTS']) + '/../assets/oboi.png', True); i.projection = 'BOX'; g = T.nodes.new('ShaderNodeNewGeometry'); mp = T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.7,) * 3; T.links.new(g.outputs['Position'], mp.inputs[0]); T.links.new(mp.outputs[0], i.inputs[0]); T.links.new(i.outputs[0], b.inputs['Base Color'])
    bx((cx, cy, RF - .05), (lx, ly, .1), fm); bx((cx, cy, C_ + .05), (lx, ly, .1), wh); bx((X1 + .05, cy, (RF + C_) / 2), (.1, ly, h), W_); bx((cx, Y1 + .05, (RF + C_) / 2), (lx, .1, h), W_); bx((cx, Y0 - .05, (RF + C_) / 2), (lx, .1, h), W_)
    tr = dk if oboi else wh
    for a, s in (((cx, Y1), (lx, 1)), ((X1, cy), (ly, 0)), ((X0, cy), (ly, 0))):        # плинтус, панель, карниз
        for z, t, d in ((RF + .09, .18, .03), (C_ - .06, .12, .06)) + (((RF + .50, 1.0, .02), (RF + 1.02, .06, .06)) if oboi else ()): sg = -1 if a[0] == X1 or s[1] else 1; bx((a[0] if s[1] else a[0] + sg * d / 2, a[1] - d / 2 if s[1] else a[1], z), (s[0], d, t) if s[1] else (d, s[0], t), tr)
        if oboi: n = int(s[0] / .62); [bx((a[0] - s[0] / 2 + (k + .5) * s[0] / n, a[1] - .03, RF + .52) if s[1] else (a[0] + sg * .03, a[1] - s[0] / 2 + (k + .5) * s[0] / n, RF + .52), (.09, .025, .84) if s[1] else (.025, .09, .84), tr) for k in range(n + 1) if k < n]
    w, e = 1.05, [Y0] + [v for y in sorted(wins) for v in (y - .525, y + .525)] + [Y1]; cl = _mat('curt2', .9, (.86, .82, .72)); cl[2].inputs['Transmission Weight'].default_value = .35
    for a, b in zip(e[::2], e[1::2]): bx((X0 - .05, (a + b) / 2, (RF + C_) / 2), (.1, b - a, h), W_)
    for y in wins:
        bx((X0 - .05, y, RF + .35), (.1, w, .7), W_); bx((X0 - .05, y, RC - .2 + (C_ - RC) / 2), (.1, w, .4 + C_ - RC), W_); [bx((X0 - .02, y + s * .52, 2.66), (.12, .07, 1.95), wh) for s in (-1, 1)]; [bx((X0 - .02, y, z), (.12, 1.1, .06), wh) for z in (1.72, 2.66, 3.60)]; [bx((X0 - .03, y + s, 2.66), (.04, .025, 1.9), wh) for s in (-.17, .17)]; [curtain(X0 + .14, y + s * .82, -s * .72, cl[0]) for s in (-1, 1)]
        a = link(bpy.data.objects.new('ar', bpy.data.lights.new('ar', 'AREA'))); a.data.size = 1.6; a.data.energy = 60; a.data.color = (1, .93, .80); a.location = (X0 - .35, y, 2.8); a.rotation_euler = (0, -pi / 2 + .2, 0); a.visible_camera = False
def bra(x, y, z, k=9):                                                           # бра: латунь и матовый плафон
    go = _mat('go', .3, (.55, .36, .12), 1)[0]; m, T, b = _mat('gls', .4, (1, .80, .50)); b.inputs['Emission Color'].default_value = (1, .62, .28, 1); b.inputs['Emission Strength'].default_value = 5; bx((x, y - .015, z), (.10, .03, .16), go); tube([(x, y - .02, z), (x, y - .12, z - .04), (x, y - .15, z + .03)], .011, go)
    P_ = [(.022, .03), (.05, .06), (.066, .11), (.074, .17)]; n = 24; V = [(x + r * math.cos(q), y - .15 + r * math.sin(q), z + h) for r, h in P_ for q in np.linspace(0, 2 * pi, n, False)]; mesh('pl', V, [(n * i + j, n * i + (j + 1) % n, n * i + n + (j + 1) % n, n * i + n + j) for i in range(3) for j in range(n)], m); lamp((x, y - .20, z + .24), k, (1, .62, .30), .05)
def bowl(x, y, z):                                                               # белая миска с хлопьями
    P_ = [(.03, 0), (.055, .004), (.085, .035), (.10, .06), (.104, .06), (.088, .032), (.05, .012), (.002, .010)]; n = 40; V = [(x + r * 1.3 * math.cos(b), y + r * 1.3 * math.sin(b), z + h * 1.2) for r, h in P_ for b in np.linspace(0, 2 * pi, n, False)]; mesh('bowl', V, [(n * k + j, n * k + (j + 1) % n, n * k + n + (j + 1) % n, n * k + n + j) for k in range(len(P_) - 1) for j in range(n)], _mat('porc', .15, (.85, .85, .82))[0])
    mesh('milk', [(x + .112 * math.cos(b), y + .112 * math.sin(b), z + .048) for b in np.linspace(0, 2 * pi, n, False)], [tuple(range(n))], _mat('milk', .3, (.86, .84, .78))[0]); fl = _mat('flk', .6, (.72, .36, .07))[0]; R = random.Random(1)
    for i in range(60): a, r = R.uniform(0, 6.28), .10 * R.random() ** .5; o = bx((x + r * math.cos(a), y + r * math.sin(a), z + .053), (.026, .020, .005), fl); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 6))
def krug(x, y, z, rr, h, m, ry=0):                                                 # цилиндр; ry=1 — лицом к -y
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=rr, depth=h, location=(x, y, z), rotation=(pi / 2 * ry, 0, 0)); bpy.context.object.data.materials.append(m)
def chasy(x, y, z):                                                              # каминные часы 10:10
    dk = _m['dkw']; go = _mat('go', .3, (.55, .36, .12), 1)[0]; ir = M['iron']; bx((x, y, z + .03), (.36, .15, .06), dk); bx((x, y, z + .14), (.25, .12, .18), dk); krug(x, y, z + .20, .125, .12, dk, 1); krug(x, y - .062, z + .19, .100, .012, go, 1); krug(x, y - .070, z + .19, .088, .010, _mat('cif', .5, (.86, .82, .70))[0], 1)
    for a, l in ((-1.05, .048), (1.05, .070)): rod((x, y - .078, z + .19), (x + l * math.sin(a), y - .078, z + .19 + l * math.cos(a)), .0035, ir)
    [rod((x + .072 * math.sin(k * pi / 6), y - .077, z + .19 + .072 * math.cos(k * pi / 6)), (x + .082 * math.sin(k * pi / 6), y - .077, z + .19 + .082 * math.cos(k * pi / 6)), .0025, ir) for k in range(12)]
def svecha(x, y, z, h):
    go = _mat('go', .3, (.55, .36, .12), 1)[0]; krug(x, y, z + .008, .045, .016, go); krug(x, y, z + .05, .010, .08, go); krug(x, y, z + .09, .022, .02, go); krug(x, y, z + .10 + h / 2, .013, h, _mat('vosk', .5, (.88, .82, .66))[0]); m, T, b = _mat('ogon', .5, (1, .7, .3)); b.inputs['Emission Color'].default_value = (1, .55, .18, 1); b.inputs['Emission Strength'].default_value = 14; bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=.009, location=(x, y, z + .125 + h)); o = bpy.context.object; o.scale = (1, 1, 2.4); o.data.materials.append(m); lamp((x, y - .03, z + .15 + h), 1.6, (1, .55, .22), .02)
def kamin(y, lit=True):                                                          # камин как в кино: тёмное дерево, зеленоватая плитка, часы и свечи
    dk = _m['dkw']; br = M['brick']; ti = _mat('tile', .25, (.05, .085, .075))[0]; sot = _mat('soot', .95, (.03, .024, .02))[0]
    for s in (-1, 1): bx((s * .90, y - .17, RF + .62), (.26, .34, 1.24), dk); bx((s * .90, y - .35, RF + .66), (.14, .03, .96), dk); bx((s * .90, y - .20, RF + .06), (.32, .42, .12), dk); [bx((s * .60, y - .13, RF + .10 + .165 * k), (.33, .26, .158), ti) for k in range(6)]; bx((s * .46, y + .10, RF + .42), (.04, .40, .84), br)
    [bx((-.75 + .167 * k + .083, y - .13, RF + .98), (.16, .26, .22), ti) for k in range(9)]; bx((0, y - .17, RF + 1.20), (2.06, .34, .24), dk); bx((0, y - .20, RF + 1.36), (2.20, .42, .07), dk); bx((0, y - .24, RF + 1.42), (2.36, .52, .055), dk); bx((0, y - .36, RF + 1.20), (1.3, .03, .13), dk); bx((0, y + .30, RF + .45), (.95, .05, .95), sot); bx((0, y - .42, RF + .02), (2.0, .50, .04), ti); bx((0, y - .02, RF + 2.1), (1.9, .10, 1.30), dk)
    lg = _mat('log', .95, (.10, .055, .03))[0]; [rod((-.27, y - .02 + .10 * i, RF + .13), (.27, y + .08 * i, RF + .15), .045, lg) for i in (0, 1)]; rod((-.22, y - .03, RF + .22), (.24, y + .09, RF + .24), .042, lg); ir = M['iron']; [rod((s * .24, y - .14, RF + .06), (s * .24, y - .14, RF + .36), .016, ir) for s in (-1, 1)]
    chasy(0, y - .24, RF + 1.45); [svecha(s * .74 + d, y - .24, RF + 1.45, h) for s in (-1, 1) for d, h in ((-.07, .20), (.07, .28))]; [bra(s * 1.42, y, RF + 1.72) for s in (-1, 1)]
@shot
def n1():                                                                        # гостиная: огонь в камине, взгляд идёт вверх по трубе
    y = 5.6; room(-2.6, 2.6, 0, y, (.5, .45, .3), (1.6, 3.9)); W_ = _m['wall2'][0] if isinstance(_m.get('wall2'), tuple) else None; [o.__setattr__('hide_render', False) for o in ()]
    for o in list(sc.objects):                                                       # проём под топку в задней стене
        if o.name.startswith('p') and abs(o.location.y - (y + .05)) < .001 and o.scale.x > 5: m = o.data.materials[0]; bx((-1.53, y + .05, 2.5), (2.14, .1, 3), m); bx((1.53, y + .05, 2.5), (2.14, .1, 3), m); bx((0, y + .05, RF + 1.95), (1, .1, 2.2), m); o.hide_render = True
        elif o.name.startswith('p') and y - .06 < o.location.y < y and abs(o.location.x) < .5 and o.location.z < RF + 1.2: o.hide_render = o.scale.x < 1
    for o in list(sc.objects):
        if o.name.startswith('p') and y - .06 < o.location.y < y and o.scale.x > 5 and o.location.z < RF + 1.1: [bx((s * 1.55, o.location.y, o.location.z), (2.1, o.scale.y, o.scale.z), o.data.materials[0]) for s in (-1, 1)]; o.hide_render = True
    kamin(y); prop('fancy_picture_frame_01', 0, y - .10, .80, 0, z=RF + 1.92); prop('ArmChair_01', -1.35, y - 1.55, 1.0, .75, z=RF); prop('vintage_grandfather_clock_01', 2.15, y - .30, 2.15, 0, z=RF); prop('potted_plant_01', -2.2, y - .45, 1.1, 0, z=RF); rug('rug_mahal', 2.2, 2.7, (.1, y - 2.2, RF + .008), 0); prop('WoodenTable_01', 1.25, y - 1.55, .50, 1.4, z=RF); prop('tea_set_01', 1.25, y - 1.55, .16, .3, z=RF + .50)
    G = Re()
    def st(t): fire((0, y - .02, RF + .20), G, t); cam(mix((-.45, 1.5, 1.85), (.05, 2.4, 1.95), ss(t)), mix((.05, y, 1.95), (0, y, 2.75), ss(t, .45, 1)), 23, None)
    return st, .75
@shot
def n2():                                                                        # столовая: шесть стульев, одна миска
    X0, X1, Y0, Y1 = -2.4, 2.4, 0, 6.0; room(X0, X1, Y0, Y1, (.5, .45, .3), (2.0, 4.3)); C = (.10, 3.3); y = Y1; dk = _m['dkw']; tz = RF + .77; wd = pm('tab', ('oak_veneer_01', .15, .6, .6), (.42, .20, .085), .9, .3, .05, .22); bx((C[0], C[1], tz - .02), (1.0, 2.1, .04), wd); bx((C[0], C[1], tz - .09), (.86, 1.96, .09), wd); [bx((C[0] + s * .42, C[1] + q * .95, RF + .37), (.075, .075, .74), wd) for s in (-1, 1) for q in (-1, 1)]
    for s in (-1, 1): [prop('WoodenChair_01', C[0] + s * .72, C[1] + q * .50, 1.0, -s * pi / 2, z=RF) for q in (-1, 1)]
    prop('WoodenChair_01', C[0], C[1] + 1.32, 1.0, 0, z=RF); prop('WoodenChair_01', C[0] + .10, C[1] - 1.42, 1.0, pi + .25, z=RF); bowl(C[0], C[1] - .72, tz); si = _mat('silv', .25, (.6, .6, .62), 1)[0]; rod((C[0] + .21, C[1] - .84, tz + .006), (C[0] + .21, C[1] - .64, tz + .006), .006, si); prop('ceramic_vase_01', C[0], C[1] + .55, .30, 0, z=tz); [svecha(C[0] + d, C[1] + q, tz, h) for q, d, h in ((.12, -.06, .16), (.20, .08, .24), (.88, .02, .20))]
    prop('GothicCabinet_01', -.1, y - .35, 2.2, 0, z=RF); [bra(x, y, RF + 1.72) for x in (-1.4, 1.3)]; prop('potted_plant_01', -1.95, y - .5, 1.15, 0, z=RF); prop('Chandelier_02', C[0], C[1] + .2, .75, 0, z=RC - .78); lamp((C[0], C[1] + .2, RC - .55), 26, (1, .72, .42), .12)
    def st(t): cam(mix((-.75, .35, 2.75), (-.30, .75, 2.45), ss(t)), (C[0], C[1] - .1, 1.75), 21, None)
    return st, .75
@shot
def n3():                                                                        # холл: белая лестница расходится надвое, бра
    X0, X1, Y0, Y1 = -2.8, 2.8, 0, 6.4; room(X0, X1, Y0, Y1, (.40, .27, .20), (1.8,), False, 6.6); wh = M['white']; dk = _m['dkw']; y0, n, r, g = 3.0, 11, .165, .20
    for i in range(n): bx((0, y0 + i * g + g / 2, RF + (i + 1) * r / 2 - .01), (1.5, g, (i + 1) * r), wh); bx((0, y0 + i * g + g / 2 - .02, RF + (i + 1) * r + .005), (1.56, g + .04, .035), dk)
    zt = RF + n * r; yt = y0 + n * g; bx((0, (yt + Y1) / 2, zt - .06), (1.6, Y1 - yt, .12), dk); bx((0, (yt + Y1) / 2, (RF + zt) / 2 - .06), (1.5, Y1 - yt, zt - RF), wh)
    for s in (-1, 1):
        for i in range(9): x = s * (.80 + i * .22 + .11); bx((x, (yt + Y1) / 2, zt + (i + 1) * r - .09), (.22, Y1 - yt, .18), wh); bx((x - s * .02, (yt + Y1) / 2, zt + (i + 1) * r + .015), (.26, Y1 - yt + .04, .035), dk); rod((x, yt + .06, zt + (i + 1) * r), (x, yt + .06, zt + (i + 1) * r + .85), .016, wh)
        for i in range(n): yy = y0 + i * g + g / 2; rod((s * .70, yy, RF + (i + 1) * r), (s * .70, yy, RF + (i + 1) * r + .82), .016, wh)
        rod((s * .70, y0 - .05, RF + r + .88), (s * .70, yt, zt + .92), .036, dk); rod((s * .74, yt + .06, zt + .92), (s * 2.78, yt + .06, zt + .92 + 9.3 * r), .036, dk); bx((s * .72, y0 - .06, RF + .58), (.17, .17, 1.16), wh); bx((s * .72, y0 - .06, RF + 1.18), (.22, .22, .05), wh); bx((s * .74, yt + .04, zt + .5), (.13, .13, 1.0), wh); bra(s * 1.75, yt - .02 + .0, RF + 1.55, 12); bx((s * 1.80, yt + .03, RF + .9), (2.0, .06, 1.8), wh if 0 else _mat('wall3', .85, (.34, .20, .15))[0])
    rug('rug_run', 1.0, 2.4, (0, 1.6, RF + .008)); prop('potted_plant_01', -2.3, 3.6, 1.2, 0, z=RF); prop('side_table_01', 2.2, 4.6, .7, 0, z=RF) if os.path.isdir(f'{B}/ph/side_table_01') else None; prop('Chandelier_02', 0, 2.6, 1.0, 0, z=5.2); lamp((0, 2.6, 5.0), 60, (1, .75, .45), .15); lamp((0, .8, 4.4), 30, (1, .85, .65), .4)
    def st(t): cam(mix((0, .15, 2.35), (0, .55, 2.45), t), (0, 6, 2.95), 21, None)
    return st, .5
@shot
def pl():                                                                        # «дано»: материалы на траве, падают по одному под слова
    light('day', -150, 40); land(c=(0, -9.6, 0), n=15000, bush=False, clear=.3); R = random.Random(5); y = -5.0; dk = M['pine']; gal = _mat('gal', .35, (.5, .5, .52), 1)[0]; X_ = {}
    def pallet(x, y0, w, d): [bx((x, y0 + (i - 2) * d / 4.4, .16), (w, .12, .025), M['deck']) for i in range(5)]; [bx((x + s * w * .42, y0, .08), (.09, d, .13), M['deck']) for s in (-1, 0, 1)]
    def kir(): pallet(0, 0, 1.15, .95); [bx((-.42 + i * .262 + R.uniform(-.006, .006), -.36 + j * .128 + R.uniform(-.004, .004), .21 + k * .072), (.25, .12, .065), M['brick'], R.uniform(-.02, .02)) for k in range(9) for i in range(4) for j in range(7) if not (k == 8 and R.random() < .35)]
    def dos(): [bx((0, y0, .07), (.10, 1.0, .14), M['pine']) for y0 in ()]; [bx((x, 0, .06), (.12, .95, .12), M['pine']) for x in (-1.1, 0, 1.1)]; [bx((R.uniform(-.06, .06), -.38 + j * .195, .15 + k * .052), (3.1, .185, .045), M['pine']) for k in range(9) for j in range(5)]
    def gvo():
        n = 28; P_ = [(.20, 0), (.225, .15), (.23, .28), (.225, .41), (.20, .56), (.18, .56), (.18, .50), (.002, .50)]; V = [(r * math.cos(b), r * math.sin(b), h) for r, h in P_ for b in np.linspace(0, 2 * pi, n, False)]; mesh('boc', V, [(n * k + j, n * k + (j + 1) % n, n * k + n + (j + 1) % n, n * k + n + j) for k in range(len(P_) - 1) for j in range(n)], pm('bochka', ('wood_planks_grey', .1, .6, .6), (.34, .17, .07), 2.2, .5, .1)); [tube([(r * math.cos(a), r * math.sin(a), h) for a in np.linspace(0, 6.2832, 40)], .010, M['iron']) for r, h in ((.215, .08), (.232, .22), (.232, .34), (.212, .48))]
        for i in range(260): a, q = R.uniform(0, 6.28), .17 * R.random() ** .5; p = Vector((q * math.cos(a), q * math.sin(a), .52 + R.uniform(0, .06) * (1 - q / .18))); v = Vector((R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(-.2, .5))).normalized() * .045; rod(tuple(p - v), tuple(p + v), .0032, gal)
        for i in range(24): a, q = R.uniform(0, 6.28), R.uniform(.26, .5); p = Vector((q * math.cos(a), q * math.sin(a), .03)); v = Vector((R.uniform(-1, 1), R.uniform(-1, 1), 0)).normalized() * .045; rod(tuple(p - v), tuple(p + v), .0032, gal)
    def kra():
        for x, y0, z, c in ((0, 0, 0, 'white'), (.34, .05, 0, 'white'), (.17, .02, .34, 'white'), (-.36, -.10, 0, 'navy')):
            bpy.ops.mesh.primitive_cylinder_add(radius=.155, depth=.32, location=(x, y0, z + .16)); bpy.context.object.data.materials.append(gal); bpy.ops.mesh.primitive_cylinder_add(radius=.157, depth=.17, location=(x, y0, z + .15)); bpy.context.object.data.materials.append(_mat('lb' + c, .5, BR[c])[0]); bpy.ops.mesh.primitive_cylinder_add(radius=.140, depth=.012, location=(x, y0, z + .322)); bpy.context.object.data.materials.append(_mat('pt' + c, .08, BR[c])[0])
    for k, f, p in (('kir', kir, (-1.05, y, 0)), ('dos', dos, (.55, y + 1.7, 0)), ('gvo', gvo, (.35, y - .55, 0)), ('kra', kra, (1.15, y + .15, 0))): e = group(f); X_[k] = (e, Vector(p), dict(kir=.10, dos=.29, gvo=.50, kra=.66)[k])
    def st(t):
        for e, p, u in X_.values(): k = min(max((t - u + .05) / .05, 0), 1); e.location = p + Vector((0, 0, 2.6 * (1 - k * k) if k < 1 else 0)); e.scale = (1, 1, 1) if t >= u + .05 or k < 1 else (1, 1, 1); [setattr(o, 'hide_render', k <= 0) for o in e.children_recursive]
        cam(mix((.1, -9.4, 2.35), (.05, -8.8, 2.15), t), (.05, y + .2, .95), 24, None)
    return st, .0
# ---- покраска: кисть ведёт границу «дерево -> краска»; u = x + z*k + неровность < e
def paint(m, raw, col, k=.9):
    T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = k; L.new(s.outputs[2], a.inputs[0]); L.new(s.outputs[0], a.inputs[2])
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1, 26); L.new(g.outputs['Position'], mp.inputs[0]); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.; L.new(mp.outputs[0], ns.inputs['Vector']); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = .9; L.new(ns.outputs[0], q.inputs[0]); L.new(a.outputs[0], q.inputs[2]); r = N.new('ShaderNodeMapRange'); L.new(q.outputs[0], r.inputs[0])
    def side(c, img): v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs[0].default_value = c; v.inputs['Scale'].default_value = 1; img and L.new(img, v.inputs['Scale']); return v.outputs[0]
    i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/oak_veneer_01_d.jpg', True); i.projection = 'BOX'; w = N.new('ShaderNodeRGBToBW'); L.new(g.outputs['Position'], i.inputs[0]); L.new(i.outputs[0], w.inputs[0]); u = N.new('ShaderNodeMapRange'); u.inputs[1].default_value = .15; u.inputs[2].default_value = .6; u.inputs[3].default_value = .6; u.inputs[4].default_value = 1.05; L.new(w.outputs[0], u.inputs[0]); oi = N.new('ShaderNodeObjectInfo'); rr = N.new('ShaderNodeMapRange'); rr.inputs[3].default_value = .66; rr.inputs[4].default_value = 1.22; L.new(oi.outputs['Random'], rr.inputs[0]); um = N.new('ShaderNodeMath'); um.operation = 'MULTIPLY'; L.new(u.outputs[0], um.inputs[0]); L.new(rr.outputs[0], um.inputs[1]); u = um
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; ci = [z for z in mx.inputs if z.type == 'RGBA']; L.new(side(col, None), ci[0]); L.new(side(raw, u.outputs[0]), ci[1]); L.new(r.outputs[0], mx.inputs[0]); L.new([z for z in mx.outputs if z.type == 'RGBA'][0], b.inputs['Base Color'])
    rg = N.new('ShaderNodeMapRange'); rg.inputs[3].default_value = .16; rg.inputs[4].default_value = .75; L.new(r.outputs[0], rg.inputs[0]); L.new(rg.outputs[0], b.inputs['Roughness'])
    def e(v): r.inputs[1].default_value = v + .45 - .03; r.inputs[2].default_value = v + .45 + .03
    return e
def brush(col):                                                                  # кисть: ручка, железка, щетина с краской; щетина смотрит в -z своей группы
    def f():
        h = _mat('bh', .35, (.45, .10, .03))[0]; ir = _mat('bi', .3, (.55, .52, .45), 1)[0]; hr = _mat('bb', .9, (.10, .07, .04))[0]; pc = _mat('bp', .2, col)[0]
        tube([(0, 0, .30), (0, 0, .22), (0, 0, .14), (0, 0, .10)], .016, h); bx((0, 0, .085), (.105, .030, .055), ir); bx((0, 0, .035), (.10, .026, .06), hr); bx((0, 0, -.002), (.102, .030, .034), pc)
    return group(f)
@shot
def k1():                                                                        # красим стену: доски из дерева становятся белыми
    light('day', -170, 48); land(c=(-3, -6, 0), n=2500, bush=False); house(('pier', 'beam', 'floor', 'sheath', 'siding', 'trim')); [grow(g, 1) for g in ('pier', 'beam', 'floor', 'sheath', 'siding', 'trim')]; E_ = paint(M['white'], (.62, .40, .20), BR['white']); br = brush((.86, .86, .83)); bpy.ops.mesh.primitive_cylinder_add(radius=.12, depth=.24, location=(-4.35, -.75, 1.14)); bpy.context.object.data.materials.append(_mat('can', .3, (.5, .5, .5), 1)[0]); bpy.ops.mesh.primitive_cylinder_add(radius=.112, depth=.01, location=(-4.35, -.75, 1.262)); bpy.context.object.data.materials.append(_mat('pnt', .1, (.86, .86, .83))[0])
    def st(t):
        e = -3.6 + 4.6 * t; E_(e); w = 1.5 + 1.0 * (.5 + .5 * math.sin(t * 34)); br.scale = (1.9,) * 3; br.location = (e - .9 * w + .06, -.085, w); br.rotation_euler = (.95, .55 * math.cos(t * 34), 0); cam(mix((-5.6, -2.4, 1.75), (-4.7, -2.5, 2.05), ss(t)), (-3.35 + .9 * t, 0, 2.0), 27, 5.6); water(t)
    return st, -.1
@shot
def k2():                                                                        # красим ставни в синий
    light('day'); land(c=(2.3, -22, 0), n=600, bush=False); ready(); E_ = paint(M['shut'], (.62, .40, .20), BR['navy'], .55); swing(lambda s, a, z, w: 0 if (abs(a - 2.3) < .1 and z > 4) else 1); br = brush(BR['navy'])
    def st(t):
        e = 1.55 + 3.35 + (-.75 + 2.9 * t) - .35; E_(e); w = 5.45 + .55 * math.sin(t * 26); br.scale = (1.5,) * 3; br.location = (min(max(e - .55 * w, 1.7), 2.9), -.18, w); br.rotation_euler = (.95, .5 * math.cos(t * 26), 0); cam(mix((1.75, -2.9, 5.35), (2.1, -3.2, 5.55), ss(t)), (2.3, 0, 5.5), 30, 8); water(t)
    return st, 0
@shot
def rv():                                                                        # река: причал, белая лодка, камыш, птицы
    light('day', -60, 26); land(c=(-2.6, 10.6, 0), n=16000, bush=False, clear=.5); R = random.Random(3); dk = pm('dk2', ('wood_planks_grey', .1, .6, .55), (.40, .33, .25), .9, .5, .18); Z = .06
    for i in range(42): bx((-1.6 + R.uniform(-.02, .02), 16.4 + i * .20, Z + R.uniform(-.006, .006)), (1.5, .182, .045), dk, R.uniform(-.012, .012))
    for y in (18.6, 21.4, 24.4): [rod((-1.6 + s * .78, y, -2.6), (-1.6 + s * .78, y, Z + .55), .075, dk) for s in (-1, 1)]
    n, V = 24, []; wh = _mat('boat', .3, (.80, .80, .76))[0]; ins = _mat('boati', .5, (.34, .19, .09))[0]
    for off, zz in ((0, 0), (.05, .06)):
        for i in range(n + 1):
            u = i / n; w = .62 * math.sin(pi * min(u * .92 + .08, 1)) ** .6 - off; w = max(w, .01); sh = .42 + .20 * (2 * u - 1) ** 2
            for j in range(9): a = pi * j / 8; V.append((-w * math.cos(a), 3.6 * (u - .5) * (1 - off * .3), sh - (sh - zz * .6) * math.sin(a) ** .7))
    F = lambda o: [(o + i * 9 + j, o + i * 9 + j + 1, o + i * 9 + j + 10, o + i * 9 + j + 9) for i in range(n) for j in range(8)]
    def bt(): mesh('hull', V[:(n + 1) * 9], F(0), wh); mesh('inn', V[(n + 1) * 9:], F(0), ins); [bx((0, y, .30), (1.0, .24, .035), ins) for y in (-.9, .1, 1.0)]; [rod((s * .5, -.6, .50), (s * .25, 1.4, .46), .02, ins) for s in (-1, 1)]
    bo = group(bt); rd = _mat('reed', .8, (.20, .22, .06))[0]; ct = _mat('cat', .9, (.13, .06, .02))[0]
    for i in range(300):
        s = R.choice((-1, 1)); x = -1.6 + s * R.uniform(1.5, 6.5); y = RIV + R.uniform(-.8, 2.6); h = R.uniform(.9, 1.9); l = R.uniform(-.25, .25); z = Hz(x, y); q = (x + l, y + R.uniform(-.1, .1), z + h); rod((x, y, z - .1), q, .007, rd)
        if i % 5 == 0: rod((q[0], q[1], q[2] - .03), (q[0] + l * .1, q[1], q[2] + .15), .020, ct)
    bi = _mat('bird', .8, (.85, .85, .85))[0]; Bd = []
    for i in range(9): o = mesh('bird', [(0, -.35, 0), (0, .35, 0), (-.95, .05, .1), (.95, .05, .1), (0, 0, .06)], [(0, 1, 2), (0, 3, 1)], bi); Bd.append((o, R.uniform(0, 6), (-(i // 2 + i % 2) * 1.5 * (1 if i % 2 else -1), -(i // 2 + i % 2) * 1.8)))
    def st(t):
        bo.location = (.55, 19.6, -.72 + .03 * math.sin(t * 9)); bo.rotation_euler = (.02 * math.sin(t * 8), .05 * math.sin(t * 7), -.55 + .05 * math.sin(t * 5))
        for o, p, (dx, dy) in Bd: o.location = (-14 + 16 * t + dx * .8, 62 + dy, 17 + 1.2 * t + .3 * dx * .3); o.rotation_euler = (0, 0, -1.3); f = .75 * math.sin(t * 40 + p); o.data.vertices[2].co.z = f; o.data.vertices[3].co.z = f; o.data.update()
        cam(mix((-3.0, 11.4, 1.95), (-2.4, 12.8, 1.55), ss(t)), (-.7, 24, .30), 25, None); water(t, 1.2)
    return st, .1
@shot
def d1():                                                                        # деталь: дверь, фонарь, цветы у входа
    light('day', -140, 30); land(c=(1, -7, 0), n=1200); ready(); lt = prop('Lantern_01', .95, -.42, .55, 0, z=2.55); lamp((.95, -.42, 2.8), 18, (1, .62, .28), .05); [prop('potted_plant_01', x, -.55, .95, x, z=1.02) for x in (-1.15, 1.25)]; z0 = lt.rotation_euler.copy()
    def st(t): lt.rotation_euler = (.10 * math.sin(t * 9), 0, z0[2]); cam(mix((-1.25, -2.35, 1.75), (-.35, -2.2, 2.0), ss(t)), (.35, 0, 2.15), 27, 4); water(t)
    return st, .6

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
# ---- внутри дома: гостиная с камином (труба в середине дома) и столовая. Одна коробка комнаты, мебель Poly Haven (CC0)
_y = open(os.path.dirname(os.environ['SHOTS']) + '/../../yurta/src/shots3d.py').read(); exec(_y[_y.index('def fire('):_y.index('DL = []')])
bx = lambda c, s, m, rz=0: (lambda o: (setattr(o, 'location', c), setattr(o, 'scale', s), setattr(o, 'rotation_euler', (0, 0, rz)), o)[-1])(link(bpy.data.objects.new('p', cube(m))))
def rug(img, sx, sy, c, rz=0):
    m, T, b = _mat('rug_' + img, .95); i = T.nodes.new('ShaderNodeTexImage'); i.image = tex(f'{B}/{img}.png', True); T.links.new(i.outputs[0], b.inputs['Base Color']); T.links.new(i.outputs[1], b.inputs['Alpha']); o = mesh('rug', [(-sx / 2, -sy / 2, 0), (sx / 2, -sy / 2, 0), (sx / 2, sy / 2, 0), (-sx / 2, sy / 2, 0)], [(0, 1, 2, 3)], m, False, [(0, 0), (1, 0), (1, 1), (0, 1)]); o.location = c; o.rotation_euler = (0, 0, rz)
RF = 1.02; RC = 4.0                                                             # пол и потолок
def curtain(x, y0, s, m):                                                        # штора у окна в боковой стене x=const
    V = [(x + .05 * math.sin(i * 1.3), y0 + s * .42 * i / 40, RC - .22 - 2.62 * j / 8) for j in range(9) for i in range(41)]; mesh('cu', V, [(j * 41 + i, j * 41 + i + 1, (j + 1) * 41 + i + 1, (j + 1) * 41 + i) for j in range(8) for i in range(40)], m)
def room(X0, X1, Y0, Y1, col, wins):                                             # окна только в левой стене: (центр y)
    light('day', -200, 24); land(c=(X0 - 6, (Y0 + Y1) / 2, 0), n=1500, bush=False); mats(); W_ = _mat('wall2', .85, col)[0]; wh = M['white']; fm = pm('fl3', ('wood_floor_deck', .1, .6, .6), (.36, .18, .085), .55, .35, .05, .28); cx, cy, lx, ly, h = (X0 + X1) / 2, (Y0 + Y1) / 2, X1 - X0, Y1 - Y0, RC - RF
    bx((cx, cy, RF - .05), (lx, ly, .1), fm); bx((cx, cy, RC + .05), (lx, ly, .1), wh); bx((X1 + .05, cy, (RF + RC) / 2), (.1, ly, h), W_); bx((cx, Y1 + .05, (RF + RC) / 2), (lx, .1, h), W_); bx((cx, Y0 - .05, (RF + RC) / 2), (lx, .1, h), W_)
    for p, s in (((cx, Y1 - .012, RF + .09), (lx, .024, .18)), ((X1 - .012, cy, RF + .09), (.024, ly, .18)), ((cx, Y1 - .03, RC - .06), (lx, .06, .12)), ((X1 - .03, cy, RC - .06), (.06, ly, .12)), ((X0 + .03, cy, RC - .06), (.06, ly, .12)), ((X0 + .012, cy, RF + .09), (.024, ly, .18)), ((cx, Y1 - .015, RF + .95), (lx, .03, .05))): bx(p, s, wh)
    w, e = 1.05, [Y0] + [v for y in sorted(wins) for v in (y - .525, y + .525)] + [Y1]; cl = _mat('curt2', .9, (.80, .74, .62)); cl[2].inputs['Transmission Weight'].default_value = .25
    for a, b in zip(e[::2], e[1::2]): bx((X0 - .05, (a + b) / 2, (RF + RC) / 2), (.1, b - a, h), W_)
    for y in wins:
        bx((X0 - .05, y, RF + .35), (.1, w, .7), W_); bx((X0 - .05, y, RC - .2), (.1, w, .4), W_); [bx((X0 - .02, y + s * .52, 2.66), (.12, .07, 1.95), wh) for s in (-1, 1)]; [bx((X0 - .02, y, z), (.12, 1.1, .06), wh) for z in (1.72, 2.66, 3.60)]; [bx((X0 - .03, y + s, 2.66), (.04, .025, 1.9), wh) for s in (-.17, .17)]; curtain(X0 + .12, y - .62, -.35, cl[0]) if 0 else [curtain(X0 + .12, y + s * .78, -s * .75, cl[0]) for s in (-1, 1)]
        a = link(bpy.data.objects.new('ar', bpy.data.lights.new('ar', 'AREA'))); a.data.size = 1.6; a.data.energy = 70; a.data.color = (.90, .95, 1); a.location = (X0 - .35, y, 2.8); a.rotation_euler = (0, -pi / 2 + .2, 0); a.visible_camera = False
def bowl(x, y, z):                                                               # белая миска с хлопьями и ложка
    P_ = [(.03, 0), (.055, .004), (.085, .035), (.10, .06), (.104, .06), (.088, .032), (.05, .012), (.002, .010)]; n = 40; V = [(x + r * 1.15 * math.cos(b), y + r * 1.15 * math.sin(b), z + h) for r, h in P_ for b in np.linspace(0, 2 * pi, n, False)]; o = mesh('bowl', V, [(n * k + j, n * k + (j + 1) % n, n * k + n + (j + 1) % n, n * k + n + j) for k in range(len(P_) - 1) for j in range(n)], _mat('porc', .15, (.85, .85, .82))[0])
    mk = _mat('milk', .3, (.86, .84, .78))[0]; mesh('milk', [(x + .098 * math.cos(b), y + .098 * math.sin(b), z + .040) for b in np.linspace(0, 2 * pi, n, False)], [tuple(range(n))], mk); fl = _mat('flk', .6, (.72, .36, .07))[0]; R = random.Random(1)
    for i in range(46): a, r = R.uniform(0, 6.28), .085 * R.random() ** .5; o = bx((x + r * math.cos(a), y + r * math.sin(a), z + .045), (.024, .018, .005), fl, R.uniform(0, 6)); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 6))
def books(x, y, z, h, w=.80):                                                    # полки с книгами: разная высота и цвет, часть лежит
    R = random.Random(8); cs = [_mat(f'bk{i}', .7, c)[0] for i, c in enumerate(((.22, .04, .03), (.04, .09, .16), (.06, .12, .06), (.30, .20, .08), (.12, .05, .10), (.42, .36, .26), (.09, .06, .04)))]
    for k in range(5):
        q = -w / 2; zz = z + h * (.10 + .185 * k)
        while q < w / 2 - .12:
            if R.random() < .12: q += R.uniform(.05, .14); continue
            t, g = R.uniform(.022, .05), R.uniform(.19, .28); bx((x + q + t / 2, y, zz + g / 2), (t * .94, .17, g), R.choice(cs), R.uniform(-.03, .03)); q += t
@shot
def n1():                                                                        # гостиная: огонь в камине, камера идёт от двери к огню и поднимается по трубе
    X0, X1, Y0, Y1 = -2.9, 2.9, 0, 5.6; room(X0, X1, Y0, Y1, (.46, .56, .52), (1.6, 3.9)); wh, br = M['white'], M['brick']; sot = _mat('soot', .95, (.035, .028, .024))[0]; y = Y1
    for s in (-1, 1): bx((s * .62, y - .30, RF + .55), (.42, .60, 1.1), br); bx((s * .86, y - .33, RF + .62), (.16, .70, 1.24), wh); bx((s * .86, y - .36, RF + 1.18), (.22, .76, .10), wh)
    bx((0, y - .30, RF + 1.02), (.84, .60, .26), br); bx((0, y - .36, RF + 1.22), (1.88, .70, .16), wh); bx((0, y - .38, RF + 1.34), (2.12, .84, .07), wh); bx((0, y - .22, (RF + 1.37 + RC) / 2), (1.66, .44, RC - RF - 1.37), br); bx((0, y - .03, RF + .5), (.86, .06, 1), sot); bx((0, y - .62, RF + .03), (1.95, .62, .06), br)
    lg = _mat('log', .95, (.10, .055, .03))[0]; [rod((-.27, y - .36 + .10 * i, RF + .13), (.27, y - .34 + .08 * i, RF + .15), .045, lg) for i in (0, 1)]; rod((-.22, y - .37, RF + .22), (.24, y - .25, RF + .24), .042, lg); ir = M['iron']; [rod((s * .24, y - .52, RF + .06), (s * .24, y - .16, RF + .09), .014, ir) for s in (-1, 1)]; [rod((s * .24, y - .52, RF + .06), (s * .24, y - .52, RF + .34), .016, ir) for s in (-1, 1)]
    prop('mantel_clock_01', 0, y - .52, .30, 0, z=RF + 1.375); [prop('brass_candleholders', s * .72, y - .50, .26, .4 * s, z=RF + 1.375) for s in (-1, 1)]; e = prop('fancy_picture_frame_01', 0, y - .47, .95, 0, z=RF + 1.80)
    cv, T, b = _mat('kart2', .7); i_ = T.nodes.new('ShaderNodeTexImage'); i_.image = tex(f'{B}/kart.png', True); T.links.new(i_.outputs[0], b.inputs['Base Color'])
    prop('ArmChair_01', -1.45, y - 1.75, 1.0, .75, z=RF); prop('Sofa_01', 1.75, y - 2.0, .92, -pi / 2 + .15, z=RF); prop('wooden_bookshelf_worn', 2.05, y - .28, 2.1, 0, z=RF); books(2.05, y - .26, RF, 2.1); prop('vintage_grandfather_clock_01', -1.75, y - .30, 2.15, 0, z=RF); prop('WoodenTable_01', .1, y - 1.95, .42, .1, z=RF); prop('tea_set_01', .1, y - 1.95, .16, .3, z=RF + .42); prop('potted_plant_01', -2.45, y - .5, 1.1, 0, z=RF); rug('rug_mahal', 2.3, 3.0, (.1, y - 2.1, RF + .008), 0); prop('Chandelier_02', 0, y - 2.4, .75, 0, z=RC - .75)
    for x in (-1.3, 1.3): lamp((x, y - 2.4, RC - .5), 14, (1, .72, .42), .1)
    G = Re()
    def st(t): fire((0, y - .32, RF + .20), G, t); cam(mix((-.55, .35, 2.25), (.10, 1.75, 2.05), ss(t)), mix((.05, y, 2.05), (0, y, 2.45), ss(t, .35, 1)), 21, None)
    return st, .55
@shot
def n2():                                                                        # столовая: стол на шестерых, одна тарелка
    X0, X1, Y0, Y1 = -2.5, 2.5, 0, 6.0; room(X0, X1, Y0, Y1, (.62, .47, .33), (2.0, 4.3)); C = (.15, 3.2); y = Y1; e = prop('dining_table', C[0], C[1], .77, pi / 2, z=RF); bpy.context.view_layer.update(); lo, hi = bb([o for o in e.children_recursive]); print('СТОЛ', [round(v, 2) for v in (*lo, *hi)]); hx, hy = (hi.x - lo.x) / 2, (hi.y - lo.y) / 2
    for s in (-1, 1): [prop('WoodenChair_01', C[0] + s * (hx + .22), C[1] + q * hy * .55, .98, -s * pi / 2, z=RF) for q in (-1, 1)]
    prop('WoodenChair_01', C[0], C[1] + hy + .25, .98, 0, z=RF); prop('WoodenChair_01', C[0] + .12, C[1] - hy - .42, .98, pi + .25, z=RF); tz = hi.z
    bowl(C[0] - .02, C[1] - hy + .24, tz + .012); prop('ceramic_vase_01', C[0], C[1] + .12, .30, 0, z=tz); si = _mat('silv', .25, (.6, .6, .62), 1)[0]; [rod((C[0] + s * .20, C[1] - hy + .16, tz + .006), (C[0] + s * .20, C[1] - hy + .36, tz + .006), .006, si) for s in (-1, 1)]; [prop('brass_candleholders', C[0], C[1] + q, .26, q, z=tz) for q in (-.28, .52)]
    prop('GothicCabinet_01', 0, y - .35, 2.2, 0, z=RF) if os.path.isdir(f'{B}/ph/GothicCabinet_01') else None; prop('ornate_mirror_01', 1.55, y - .06, 1.2, 0, z=RF + 1.15); prop('potted_plant_01', -2.05, y - .5, 1.15, 0, z=RF); rug('rug_kilim', 2.6, 3.6, (C[0], C[1], RF + .008)); prop('Chandelier_02', C[0], C[1], .75, 0, z=RC - .80); lamp((C[0], C[1], RC - .55), 32, (1, .72, .42), .12); prop('Rockingchair_01', 1.95, 1.2, 1.1, -2.2, z=RF)
    def st(t): cam(mix((-.95, .25, 2.55), (-.35, .75, 2.25), ss(t)), (C[0], C[1] + .3, 1.95), 21, None)
    return st, .55

# ---- покраска: кисть ведёт границу «дерево -> краска»; u = x + z*k + неровность < e
def paint(m, raw, col, k=.9):
    T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = k; L.new(s.outputs[2], a.inputs[0]); L.new(s.outputs[0], a.inputs[2])
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.2, 1, 26); L.new(g.outputs['Position'], mp.inputs[0]); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.; L.new(mp.outputs[0], ns.inputs['Vector']); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = .9; L.new(ns.outputs[0], q.inputs[0]); L.new(a.outputs[0], q.inputs[2]); r = N.new('ShaderNodeMapRange'); L.new(q.outputs[0], r.inputs[0])
    def side(c, img): v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; v.inputs[0].default_value = c; v.inputs['Scale'].default_value = 1; img and L.new(img, v.inputs['Scale']); return v.outputs[0]
    i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/oak_veneer_01_d.jpg', True); i.projection = 'BOX'; w = N.new('ShaderNodeRGBToBW'); L.new(g.outputs['Position'], i.inputs[0]); L.new(i.outputs[0], w.inputs[0]); u = N.new('ShaderNodeMapRange'); u.inputs[1].default_value = .15; u.inputs[2].default_value = .6; u.inputs[3].default_value = .6; u.inputs[4].default_value = 1.05; L.new(w.outputs[0], u.inputs[0])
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
        e = -3.6 + 4.6 * t; E_(e); w = 1.5 + 1.0 * (.5 + .5 * math.sin(t * 34)); br.location = (e - .9 * w + .02, -.075, w); br.rotation_euler = (.95, .55 * math.cos(t * 34), 0); cam(mix((-5.6, -2.4, 1.75), (-4.7, -2.5, 2.05), ss(t)), (-3.35 + .9 * t, 0, 2.0), 27, 5.6); water(t)
    return st, -.1
@shot
def k2():                                                                        # красим ставни в синий
    light('day'); land(c=(2.3, -22, 0), n=600, bush=False); ready(); E_ = paint(M['shut'], (.62, .40, .20), BR['navy'], .55); swing(lambda s, a, z, w: 0 if (abs(a - 2.3) < .1 and z > 4) else 1); br = brush(BR['navy'])
    def st(t):
        e = 1.55 + 3.35 + (-.75 + 2.9 * t) - .35; E_(e); w = 5.45 + .55 * math.sin(t * 26); br.location = (min(max(e - .55 * w, 1.7), 2.9), -.17, w); br.rotation_euler = (.95, .5 * math.cos(t * 26), 0); cam(mix((1.75, -2.9, 5.35), (2.1, -3.2, 5.55), ss(t)), (2.3, 0, 5.5), 30, 8); water(t)
    return st, 0
@shot
def rv():                                                                        # река: причал, белая лодка, камыш, птицы
    light('day', -60, 26); land(c=(-3, 9, 0), n=5000, bush=False, clear=.8); R = random.Random(3); dk = pm('dk2', ('wood_planks_grey', .1, .6, .55), (.40, .33, .25), .9, .5, .18); Z = -.25
    for i in range(46): bx((-1.6 + R.uniform(-.02, .02), 15.2 + i * .20, Z + R.uniform(-.006, .006)), (1.5, .182, .045), dk, R.uniform(-.012, .012))
    for y in (15.4, 18.4, 21.4, 24.2): [rod((-1.6 + s * .78, y, -2.6), (-1.6 + s * .78, y, Z + .55), .075, dk) for s in (-1, 1)]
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
        bo.location = (.05, 20.6, -.80 + .03 * math.sin(t * 9)); bo.rotation_euler = (.02 * math.sin(t * 8), .05 * math.sin(t * 7), .12 + .05 * math.sin(t * 5))
        for o, p, (dx, dy) in Bd: o.location = (-14 + 16 * t + dx * .8, 62 + dy, 17 + 1.2 * t + .3 * dx * .3); o.rotation_euler = (0, 0, -1.3); f = .75 * math.sin(t * 40 + p); o.data.vertices[2].co.z = f; o.data.vertices[3].co.z = f; o.data.update()
        cam(mix((-3.0, 11.2, 1.55), (-2.3, 13.0, 1.15), ss(t)), (-.6, 24, .35), 23, None); water(t, 1.2)
    return st, .1
@shot
def d1():                                                                        # деталь: дверь, фонарь, цветы у входа
    light('day', -140, 30); land(c=(1, -7, 0), n=1200); ready(); lt = prop('Lantern_01', .95, -.42, .55, 0, z=2.55); lamp((.95, -.42, 2.8), 18, (1, .62, .28), .05); [prop('potted_plant_01', x, -.55, .95, x, z=1.02) for x in (-1.15, 1.25)]; z0 = lt.rotation_euler.copy()
    def st(t): lt.rotation_euler = (.10 * math.sin(t * 9), 0, z0[2]); cam(mix((-1.25, -2.35, 1.75), (-.35, -2.2, 2.0), ss(t)), (.35, 0, 2.15), 27, 4); water(t)
    return st, .6

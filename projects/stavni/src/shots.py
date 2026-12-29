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

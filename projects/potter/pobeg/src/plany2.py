"""Добавка 30.12 (баланс 3D как в «Гайаре», ≈67 %): дорога Дурслей сверху, отель сериала → XVIII век в той же камере, шахта, таверна, лайнер, флот, крест, маяк в эпоху Гарри."""
exec(_l.replace("'peas': .09,", "'peas': .09, 'svyash': 1.45,").replace("'samred', 'samblk'", "'svyash', 'samred', 'samblk'", 1)); JT['svyash'] = dict(sh=(.19, 1.44), el=(.42, 1.43), wr=(.62, 1.42), hd=(.70, 1.42))
ODE = [('robe', 1), ('peas', (1, 1, 1)), ('star', (.20, .13, .075)), ('robe', 5), ('robe', 9), ('star', (.075, .085, .11)), ('robe', 7), ('robe', 3)]
def Ch(i, *a, **k): kd, tn = ODE[i % len(ODE)]; return Man(kd, *a[:4], tn, *a[4:], **k)                    # разные люди, все одеты: Ch(№, x, y, z, rz, рост)
def ubrat(f):                                                                      # убрать траву и камни там, где f(x, y)
    [bpy.data.objects.remove(o) for o in list(sc.objects) if o.name.startswith('kt') and f(o.location.x, o.location.y)]
def zemlya_(c, sat=.8):                                                          # пригасить землю под травой: без травы она светилась ровным газоном
    m = MT['bol']; T = m.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); f = b.inputs['Base Color'].links[0].from_socket; h = T.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = c; T.links.new(f, h.inputs['Color'])
    nz = T.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .9; nz.inputs['Detail'].default_value = 9; g = T.nodes.new('ShaderNodeNewGeometry'); T.links.new(g.outputs['Position'], nz.inputs['Vector']); r = T.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = .35, (.45, .42, .34, 1); e[1].position, e[1].color = .65, (1, 1, 1, 1); T.links.new(nz.outputs[0], r.inputs[0])
    x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; q = [i for i in x.inputs if i.type == 'RGBA']; T.links.new(h.outputs[0], q[0]); T.links.new(r.outputs[0], q[1]); T.links.new(x.outputs[2], b.inputs['Base Color'])
def trava(P, seed=1, a=.35, b_=.8):                                               # досыпать траву по точкам
    R = random.Random(seed); G = lib_('grass_medium_01', lambda s: True)[:6]; D = [max(max(abs(v.co[i]) for i in range(3)) for v in list(me.vertices)) for me in G]
    for x, y in P: i = R.randrange(len(G)); s = R.uniform(a, b_); o = link(bpy.data.objects.new('kt', G[i])); o.location = (x, y, bolh(x, y) - .02); o.scale = (s / D[i],) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6.3))
def lenta_(P, w, m, dz=.05, nm='dor_', uvk=.35):                                    # лента по земле вдоль точек P
    n = len(P); V = []; k = 6
    for i, p in enumerate(P):
        a, b = P[max(i - 1, 0)], P[min(i + 1, n - 1)]; d = Vector((b[0] - a[0], b[1] - a[1])).normalized(); z = max(bolh(p[0] + s * d.y * w / 2, p[1] - s * d.x * w / 2) for s in (-1, 0, 1))
        for j in range(k + 1): u = (j / k - .5) * w; V.append((p[0] + d.y * u, p[1] - d.x * u, z + dz))
    return mesh(nm, V, [(i * (k + 1) + j, i * (k + 1) + j + 1, (i + 1) * (k + 1) + j + 1, (i + 1) * (k + 1) + j) for i in range(n - 1) for j in range(k)], m, True, uv=[(v[0] * uvk, v[1] * uvk) for v in V])
ASF = lambda: mm('asf', lambda: img('asf', 'brown_mud_dry', .5, (.20, .235, .30), .1, bump=.35, rough=.42))
def razm(P, w=.12, dl=2.4, pr=3.2):                                                 # прерывистая разметка
    m = emi('rzm', (.75, .75, .70), .22); D = 0; Q = []
    for a, b in zip(P, P[1:]):
        D += math.dist(a, b)
        if D % (dl + pr) < dl: Q.append((a, b))
        elif Q: lenta_([q[0] for q in Q] + [Q[-1][1]], w, m, .20, 'rz'); Q = []
def mash(fary=1.):                                                                 # машина Дурслей: бордово-коричневый седан, нос по −y группы, фары
    g = link(bpy.data.objects.new('msh', None)); e = model('mashina', 1.42, 0, 0, 0); e.parent = g
    for o in e.children_recursive:
        for m in (o.data.materials if o.type == 'MESH' else ()):
            if m and not m.get('kr'):
                m['kr'] = 1; T = m.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); s = b.inputs['Base Color']; b.inputs['Roughness'].default_value = .28
                for q in ('Roughness', 'Metallic'): [T.links.remove(l) for l in list(b.inputs[q].links)]
                b.inputs['Metallic'].default_value = 0
                if s.is_linked: u = T.nodes.new('ShaderNodeVectorMath'); u.operation = 'MULTIPLY'; u.inputs[1].default_value = (1.5, .55, .42); f = s.links[0].from_socket; T.links.new(f, u.inputs[0]); w = T.nodes.new('ShaderNodeRGBToBW'); T.links.new(f, w.inputs[0]); r = T.nodes.new('ShaderNodeMapRange'); T.links.new(w.outputs[0], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = .05, .14, 1, 0; x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; T.links.new(r.outputs[0], x.inputs[0]); T.links.new(f, x.inputs[6]); T.links.new(u.outputs[0], x.inputs[7]); T.links.new(x.outputs[2], s)   # красим только тёмный кузов, стёкла и колёса как есть
    fm, km = emi('fara', (1, .86, .60), 26 * fary), emi('kras', (1, .03, .01), 7)
    for s in (-1, 1):
        for y, m, z in ((-1.93, fm, .60), (1.90, km, .70)): o = ball_((s * .56, y, z), (.13, .04, .07), 'lmk') if False else bxx((s * .56, y, z), (.24, .05, .11), m); o.parent = g
        L = bpy.data.lights.new('sp', 'SPOT'); L.energy = 2600 * fary; L.color = (1, .84, .58); L.spot_size = 1.0; L.spot_blend = .8; L.shadow_soft_size = .06; q = link(bpy.data.objects.new('sp', L)); q.location = (s * .56, -2.0, .64); q.rotation_euler = (pi / 2 - .10, 0, pi); q.parent = g
    return g
def pisma(n, seed=1):                                                              # летящие письма с красной печатью
    R = random.Random(seed); bm = _mat('bum', .75, (.86, .80, .62))[0]; pm = _mat('pch', .4, (.42, .02, .05))[0]; me = bpy.data.meshes.new('ps'); V = [(-.5, -.35, 0), (.5, -.35, 0), (.5, .35, 0), (-.5, .35, 0), (0, -.03, .012)] + [(.09 * math.cos(i * pi / 4), .09 * math.sin(i * pi / 4), .022) for i in range(8)]; me.from_pydata(V, [], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), tuple(range(5, 13))]); me.materials.append(bm); me.materials.append(pm); me.polygons[4].material_index = 1; L = []
    for _ in range(n): o = link(bpy.data.objects.new('ps', me)); L.append((o, R.random(), R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(0, 6.3), R.uniform(.7, 1.3)))
    return L
XR = lambda y: 5.5 * math.sin(y / 17 + .4) + 1.5 * math.sin(y / 7.3)
@shot
def dor():                                                                         # дорога сверху: машина Дурслей удирает, письма за ней
    globals()['HZ'] = (.05, .07, .10); sky('mud_road_puresky', .30, 40, 5, (.62, .80, 1.15)); sun(-60, 40, .7, (.6, .75, 1), .2); bolota(); P = [(XR(y), y) for y in np.arange(-58, 62, .6)]; ubrat(lambda x, y: abs(x - XR(y)) < 3.4); R = random.Random(5)
    Q = [(R.uniform(-17, 17), R.uniform(-45, 48)) for _ in range(15000)]; trava([(x, y) for x, y in Q if abs(x - XR(y)) > 3.2 and (abs(x) < 10 and abs(y) < 8 or y > 20 or y < -28 or R.random() < .35)], 2, .3, .75); lenta_(P, 5.6, ASF(), .17); razm(P); g = mash(1.); W_ = pisma(90, 3)
    K = lib_('rock_moss_set_01', lambda s: 'LOD' not in s or s.endswith('LOD0'))
    for i in range(230):                                                            # низкие стенки из камней по краям дороги
        me = K[i % len(K)]; d = max(max(abs(c) for c in v.co) for v in list(me.vertices)[::9]); y = -56 + i * .5; s = R.uniform(.4, .75); o = link(bpy.data.objects.new('kst', me)); x = XR(y) + (4.3 if i % 2 else -4.3); o.location = (x, y, bolh(x, y) + .1); o.scale = (s / d,) * 3; o.rotation_euler = (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 6))
    def step(t):
        y = 26 - 46 * t; x = XR(y) - 1.25; a = math.atan2(XR(y - 1.5) - XR(y + 1.5), 3.0); g.location = (x, y, bolh(x, y) + .20); g.rotation_euler = (0, 0, a); cam((XR(y - 2) * .8 + 1.5 * math.sin(t * 3), y + 5.5 - 2 * t, 17 + 5 * t), (XR(y) * .85, y - 2.6, 0), 27, roll=.10 * math.sin(t * 4 + 1))
        for i, (o, p, u, v, q, s) in enumerate(W_): d = 2.5 + 15 * p - 2.5 * t; yy = y + d; o.location = (XR(yy) + u * (1.2 + .22 * d) + .5 * math.sin(t * 15 + q), yy, 1.2 + 2.4 * abs(v) + .6 * math.sin(t * 13 + q * 2)); o.scale = (.44 * s,) * 3; o.rotation_euler = (q + t * 17 * v, u * 2 + t * 11, q * 2 + t * 6)
    return step, 1.0
def vyveska():                                                                     # щит отеля, как в сериале: «RAILVIEW HOTEL», лампа, красный неон
    z = _mat('vz', .5, (.012, .05, .045))[0]; k = _mat('vk', .5, (.03, .05, .06))[0]; zol = _mat('zol', .5, (.62, .40, .16), 0)[0]; ne = emi('neon', (1, .06, .04), 9); F = bpy.data.fonts.load(f'{B}/M900.ttf')
    def tx(s, x, z_, sz, m, y=-.16): cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.font = F; cu.size = sz; cu.align_x = 'CENTER'; cu.extrude = .012; o = link(bpy.data.objects.new('t', cu)); o.location = (x, y, z_); o.rotation_euler = (pi / 2, 0, 0); cu.materials.append(m)
    def f():
        for s in (-1, 1): bxx((s * 1.12, 0, 1.9), (.16, .2, 3.9), k)
        bxx((0, 0, 2.85), (2.1, .16, 1.4), z); bxx((0, 0, 1.05), (2.1, .16, .85), z); bxx((0, 0, 1.78), (1.9, .12, .46), _mat('vf', .7, (.10, .09, .09))[0]); bxx((0, 0, 3.72), (2.4, .22, .12), k); tx('RAILVIEW', 0, 3.02, .36, zol); tx('HOTEL', 0, 2.58, .36, zol); tx('VACANCIES', 0, 1.67, .27, ne); tx('BED & BREAKFAST', 0, 1.10, .17, zol); bxx((0, -.38, 3.92), (.5, .34, .08), _mat('vl', .4, (.5, .5, .5), 1)[0]); bxx((0, -.38, 3.87), (.4, .24, .02), emi('vlm', (1, .72, .36), 14))
    g = group(f); l = lamp((0, -.55, 3.7), 60, (1, .70, .36), .1); l.parent = g; n = lamp((0, -.7, 1.75), 22, (1, .08, .05), .2); n.parent = g; return g
DX = [(x, -7.4 + .010 * (x + 4) ** 2 * .6) for x in np.arange(-70, 60, .8)]           # дорога мимо отеля
def otel_cam(t): cam((-12.6 + 1.2 * t, -15.2 + .6 * t, 2.2 + .25 * t), (.4, .5, 2.55), 25)
def otel():
    MT['kam_'] = BELm(); mm('gr_', lambda: 0); bolota(); traktir(0, 0, 5.5); ubrat(lambda x, y: y < -3.4 and y > -12.5); lenta_([p for p in DX], 5.4, ASF()); razm(DX)
    for x in (-4, 1.3, 6.4): lamp((x, -3.55, 2.5), 34, (1, .66, .34), .08)
    g = vyveska(); g.location = (-9.35, -11.0, 0); g.rotation_euler = (0, 0, -.62); g.scale = (.62,) * 3
_tr = traktir
def traktir(x=0, y=0, svet=7, belyi=False):
    if not belyi: return _tr(x, y, svet)
    q = globals()['mm']; b = BELm(); globals()['mm'] = lambda n, f: b if n == 'kam_' else q(n, f)
    try: return _tr(x, y, svet)
    finally: globals()['mm'] = q
def otel():
    bolota(); traktir(0, 0, 5.5, True); ubrat(lambda x, y: -11.6 < y < -3.4); lenta_(DX, 5.6, ASF(), .14); razm(DX)
    for x in (-4, 1.3, 6.4): lamp((x, -3.55, 2.5), 34, (1, .66, .34), .08)
    g = vyveska(); g.location = (-8.95, -12.1, .2); g.rotation_euler = (0, 0, -.60); g.scale = (.52,) * 3
def sumerki(): globals()['HZ'] = (.03, .06, .11); sky('mud_road_puresky', .17, 40, 4, (.42, .78, 1.45)); sun(-120, 40, .5, (.45, .68, 1), .3)
@shot
def w1b():                                                                         # отель Дурслей: машина подъезжает
    sumerki(); otel(); g = mash(.8)
    def step(t): x = 9 - 14.4 * (1 - (1 - t) ** 2.0); g.location = (x, -5.75, .12 + bolh(x, -5.75)); g.rotation_euler = (0, 0, -pi / 2); otel_cam(.6 * t)
    return step, 1.15
@shot
def w2a():                                                                         # та же камера, XVIII век: дома ещё нет, туман, шахтёры идут с кирками
    globals()['HZ'] = (.40, .46, .50); sky('overcast_soil_puresky', .55, 60, 6, (.92, .98, 1.05)); sun(-120, 30, 1.0, (1, .92, .80), .3); bolota(); ubrat(lambda x, y: abs(y + 5.4) < 1.7); lenta_([(x, -5.4 + .5 * math.sin(x * .4)) for x in np.arange(-60, 60, .7)], 2.7, mm('grz', lambda: img('grz', 'brown_mud_dry', .4, (1.0, .82, .62), .1, bump=.7))); R = random.Random(9)
    trava([(R.uniform(-10, 10), R.uniform(-6, 6.5)) for _ in range(2600)], 4); ubrat(lambda x, y: abs(y + 5.4 - .5 * math.sin(x * .4)) < 1.4); E = []
    for i in range(7): x, y = -5.5 + i * 2.1 + R.uniform(-.4, .4), -5.4 + R.uniform(-.7, .7); m = Ch(i, x, y, bolh(x, y) + .06, -pi / 2, R.uniform(.95, 1.04)); m.hold(pick() if i % 3 else lopata_(), 1); E.append((m, x, y, R.random()))
    P = [voda_puff() for _ in range(30)]; Q = [(R.uniform(-30, 30), R.uniform(3, 45), R.uniform(5, 11), R.random()) for _ in P]
    def step(t):
        otel_cam(.6 + .4 * t)
        for m, x, y, p in E: m.pose(**{**walkp(t * 2.2 + p, .5), 'sh': (.3 * math.sin((t * 2.2 + p) * 6.28), 1.6), 'el': (.35, 1.9), 'lean': .12}); m.at(x - 1.9 * t, y, bolh(x - 1.9 * t, y) + .06)
        for o, (a, b_, s, p) in zip(P, Q): o.location = (a + 2 * t, b_, bolh(a, b_) + s * .22); o.scale = (s, s * .4, s); o.rotation_euler = CAM[0].rotation_euler; o.color = (1, 1, 1, .20 + .15 * p)
    return step, .55
@shot
def w6b():                                                                         # письма нашли и здесь: вихрь вокруг отеля
    sumerki(); otel(); g = mash(.5); g.location = (-5.4, -5.75, .12 + bolh(-5.4, -5.75)); g.rotation_euler = (0, 0, -pi / 2); W_ = pisma(420, 8)
    def step(t):
        otel_cam(.6 + .4 * t)
        for o, p, u, v, q, s in W_: a = q + (t * 1.9 + p) * (1.6 + .7 * abs(v)); r = 5 + 6.5 * p; o.location = (r * 1.25 * math.cos(a), -1.5 + r * .8 * math.sin(a), .5 + 7.0 * abs(u) + .4 * math.sin(t * 9 + q)); o.scale = (.42 * s,) * 3; o.rotation_euler = (q + t * 12 * v, u * 2 + t * 9, q * 2 + t * 7)
    return step, 1.15
@shot
def w2b():                                                                         # оловянная шахта: штольня, крепь, кирки, фонари
    globals()['HZ'] = (0, 0, 0); sky(NEBO, .01, 60, 1); rk = skmat(); rk.name = 'shah'; n = 34; Y = np.arange(-9, 24, .22); V = []
    for y in Y:
        for i in range(n): a = 2 * pi * i / n; q = 1 + .20 * noise.noise(Vector((math.cos(a) * 1.4, math.sin(a) * 1.4, y * .55))) + .10 * noise.noise(Vector((math.cos(a) * 4, math.sin(a) * 4, y * 1.7))); V.append((1.75 * q * math.cos(a), y, 1.15 + max(1.55 * q * math.sin(a), -1.13 + .05 * noise.noise(Vector((a * 9, y * 3, 0))))))
    m = MT['rock'] if 'rock' in MT else rk; mesh('sht', V, [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n)], img('shr', 'sandstone_cracks', .5, (.62, .52, .44), obj=True, bump=1.), True); mesh('kz', [(-3, 23, -1), (3, 23, -1), (3, 23, 4), (-3, 23, 4)], [(0, 1, 2, 3)], MT['temno'] if 'temno' in MT else _mat('tk', .9, (.01, .01, .01))[0], False)
    for y in range(-6, 22, 3): [rod((s * 1.18, y, 0), (s * 1.05, y, 2.25), .10, MT['brus']) for s in (-1, 1)]; rod((-1.35, y, 2.28), (1.35, y, 2.30), .11, MT['brus'])
    E = [Ch(k, x, y, .03, rz) for x, y, rz, k in ((-.62, 1.2, -1.35, 1), (.66, 3.6, 1.45, 5), (-.55, 6.6, -1.3, 6), (.5, 9.8, 2.9, 3))]; [q.hold(pick(), 1) for q in E]; R = random.Random(2); L = []
    for x, y, z in ((.98, -.6, 1.55), (-1.0, 3.0, 1.6), (.98, 6.6, 1.6), (-1.0, 11, 1.6)): prop('Lantern_01', x, y, .34, 0, z=z); L.append(lamp((x * .8, y - .1, z + .12), 34, (1, .55, .20), .06))
    ol = _mat('olv', .25, (.62, .64, .68), 1)[0]; MT['olv'] = ol; [ball_((s * R.uniform(1.42, 1.62), R.uniform(-2, 14), R.uniform(.5, 2.1)), (R.uniform(.02, .055),) * 3, 'olv') for _ in range(170) for s in (R.choice((-1, 1)),)]
    prop('wooden_bucket_02', .55, .4, .38, .4, z=.02) if os.path.isdir(f'{B}/ph/wooden_bucket_02') else None
    def step(t):
        for i, q in enumerate(E): q.pose(**digp(t * 2.6 + i * .37))
        for i, l in enumerate(L): l.data.energy = 34 + 4 * math.sin(t * 31 + i * 2)
        cam((.12 - .2 * t, -4.2 + 2.0 * t, 1.55), (-.05, 6, 1.15), 25, roll=.02 * math.sin(t * 5))
    return step, 1.4
def zal(lyudi=True):                                                              # общий зал трактира: очаг, балки, столы, бочки
    globals()['HZ'] = (0, 0, 0); sky(NEBO, .015, 60, 2); mats2(); MT['kam_'] = mm('kam_', lambda: img('kam_', 'old_stone_wall', .42, (.95, .98, 1.0), .06, bump=1.)); MT['pol'] = img('pol', 'dark_wooden_planks', .5, (.8, .65, .5), bump=.5); MT['stv_'] = mm('stv', lambda: img('stv', 'white_plaster_rough_01', .5, (1.0, .90, .74), .12, bump=.6)); GRM(); b = MB2()
    b.box('pol', (0, 1, -.05), (8, 10, .1)); b.box('stv_', (-3.6, 1, 1.4), (.3, 10, 2.9)); b.box('stv_', (3.6, 1, 1.4), (.3, 10, 2.9)); b.box('pol', (0, 1, 2.85), (8, 10, .1)); [b.box('kam_', p, s) for p, s in (((-2.35, 5, 1.4), (2.5, .9, 2.9)), ((2.35, 5, 1.4), (2.5, .9, 2.9)), ((0, 5, 2.25), (2.3, .9, 1.2)), ((0, 5.6, 1.0), (2.4, .2, 2.0)))]; b.box('gran', (0, 4.45, 1.70), (2.7, .3, .26)); b.box('gran', (0, 4.6, .05), (2.6, 1.3, .12))
    for y in (-2, .2, 2.4): b.box('brus', (0, y, 2.66), (7.2, .22, .26))
    b.done('zl'); R = random.Random(4)
    for i in range(9): a = R.uniform(0, 3.1); rod((-.55 + .13 * i, 4.75, .20 + .05 * (i % 3)), (-.25 + .10 * i, 5.15, .26 + .07 * (i % 2)), .065, MT['brus'])
    MT['ugz'] = emi('ugz', (1, .20, .02), 6); [ball_((R.uniform(-.6, .6), R.uniform(4.75, 5.2), R.uniform(.12, .30)), (R.uniform(.02, .05),) * 3, 'ugz') for _ in range(130)]; OG.clear(); [plamya(x, y, .14, w, h, rz) for x, y, w, h, rz in ((0, 4.95, 1.25, 1.05, 0), (-.28, 4.85, .75, .75, .3), (.34, 4.88, .7, .85, -.3), (.05, 5.08, .95, 1.25, .1))]; LL = [lamp((-.4, -2.6, 2.3), 75, (1, .62, .32), .5), lamp((0, 4.5, .75), 330, (1, .42, .12), .28), lamp((-3.0, .5, 2.1), 40, (1, .60, .28), .08), lamp((2.9, -.6, 2.1), 40, (1, .60, .28), .08)]; [prop('Lantern_01', x, y, .32, 0, z=1.75) for x, y in ((-3.25, .5), (3.2, -.6))]
    [prop('wine_barrel_01', x, y, .95, r, z=0) for x, y, r in ((2.85, 3.7, .3), (2.75, 2.65, 1.2), (-2.9, 3.6, 2.))]; prop('wine_barrel_01', 2.85, 3.3, .85, .8, z=.95)
    def ogon(t): goret(t, 3.0); LL[1].data.energy = 330 + 45 * math.sin(t * 23) + 30 * math.sin(t * 41)
    return ogon
@shot
def w4a():                                                                         # шахтёры разбушевались: пьют и наливают сами
    og = zal(); [model('stol', .74, x, y, 0) for x, y in ((-1.35, 1.0),)]; [prop('wooden_stool_01', x, y, .46, r, z=0) for x, y, r in ((-2.35, .5, 0), (-.5, .2, 1), (1.3, -.4, 2))]
    P = [(-2.3, 1.6, .9, 1), (-1.35, 2.2, .1, 0), (-.35, 2.6, -.4, 2), (.65, 2.0, -.2, 4), (1.75, 2.6, -.7, 3), (1.75, .7, -1.1, 5), (.35, 3.3, .3, 6), (-2.5, .1, 1.5, 7)]; E = [Ch(k, x, y, 0, r) for x, y, r, k in P]; [q.hold(_kru(), 1) for q in E]; [rod((-1.35 + .3 * i, .9 + .12 * (-1) ** i, .74), (-1.35 + .3 * i, .9 + .12 * (-1) ** i, .88), .045, MT['kru']) for i in range(-1, 3)]
    def step(t):
        og(t * 3.6)
        for i, q in enumerate(E): u = math.sin(t * 15 + i * 1.9); q.pose(sh=(.4 + .3 * u, 1.75 + .55 * u if i % 3 else 1.35 + .1 * u), el=(.7, .55 - .3 * u if i % 3 else 1.75), lean=.05 + .08 * u, turn=.22 * math.sin(t * 9 + i), hip=(.1, -.1), knee=(.1, .1), dz=.03 * abs(u))
        cam((.55 - .5 * t, -3.6 + 1.1 * t, 1.55), (.05, 3.2, 1.22), 24, roll=.02 * math.sin(t * 7))
    return step, 1.2
@shot
def w6a():                                                                         # тот самый очаг, никого нет
    og = zal(); prop('wooden_stool_01', 1.35, 3.1, .46, .5, z=0); model('lopata', 1.3, -1.45, 4.35, .02, 0, -.12)
    def step(t): og(t * 2.6); cam((.75 - .55 * t, .6 + 1.7 * t, 1.25 - .3 * t), (0, 5, .85), 27)
    return step, 1.0
@shot
def w5a():                                                                         # 1845: через дорогу от старого трактира строят новый
    day(.7, -55, 30); bolota(); zemlya_(.55); Rt = random.Random(8); trava([(x, y) for x, y in ((Rt.uniform(-16, 12), Rt.uniform(-13, 7)) for _ in range(9000)) if not (abs(x - 1.5) < 9.5 and abs(y) < 5.2)], 9, .15, .4); _tr(-3, 21, 1.2); S_ = _tr(1.5, 0, 1.0); sl = sloi(S_, .0, .80); R = random.Random(3); D = [(x, 9.5 + .8 * math.sin(x * .12)) for x in np.arange(-60, 60, .7)]; ubrat(lambda x, y: abs(y - 9.5) < 2.6 or abs(x + 3) < 8.5 and abs(y - 21) < 4); lenta_(D, 4.0, mm('grz', lambda: img('grz', 'brown_mud_dry', .4, (1.0, .82, .62), .1, bump=.7))); g = brig([('mol', -3.5, -4.4, 0, pi), ('kir', 5.4, -5.2, 0, 2.6), ('sto', -7.2, -3.6, 0, 1.9), ('idi', -13, 9.4, 0, pi / 2), ('mol', 9.7, -1.5, 0, -pi / 2)], 6)
    def step(t): cam((-17 + 4 * t, -17.5, 11.5 - 1.2 * t), (.2, 5.5, .8), 23); sl(t); g(t)
    return step, .3
def layner(ogni=1.):                                                               # «Суэвик» 1901: чёрный корпус, белая надстройка, одна труба, четыре мачты; 172 м → 86 ед., нос по −y
    ch, bl, jl, kr = _mat('lch', .45, (.012, .012, .016))[0], _mat('lbl', .6, (.62, .62, .60))[0], _mat('ljl', .55, (.55, .30, .10))[0], _mat('lkr', .6, (.20, .02, .015))[0]; il = emi('ill', (1, .68, .30), 7 * ogni); e = link(bpy.data.objects.new('lnr', None)); b0 = set(sc.objects); n = 40; V = []; pr = (0, .55, .85, 1., 1.02)
    for i in range(n + 1):
        u = i / n; y = -43 + 86 * u; w = 4.9 * min(1, (u / .20) ** .62 if u < .20 else 1, ((1 - u) / .12) ** .5 if u > .88 else 1) + .05; sh = 1.5 * (1 - 2 * u) ** 2
        for s in (-1, 1): V += [(s * w * k, y - (1.2 * z / 5 if u < .1 else 0), -3 + z * 1.9 + (sh if z > 3 else 0)) for k, z in zip((.35, .85, .97, 1., 1.), range(5))]
    F = []
    for i in range(n):
        for s in range(2):
            for j in range(4): a = i * 10 + s * 5 + j; F.append((a, a + 1, a + 11, a + 10))
        F.append((i * 10 + 4, i * 10 + 9, i * 10 + 19, i * 10 + 14))
    mesh('kpl', V, F, ch, True); bxx((0, 1, 6.4), (7.6, 40, 2.4), bl); bxx((0, -4, 8.4), (6.4, 22, 1.8), bl); bxx((0, -16.5, 7.4), (8.6, 3, 3.6), bl)
    rod((0, -1, 9), (0, .4, 18), 1.55, jl); rod((0, .4, 18), (0, .7, 20.2), 1.57, ch)
    for y in (-31, -20, 17, 29): rod((0, y, 5), (0, y + 1.8, 27), .19, jl); rod((0, y + 1, 21), (0, y + (9 if y > 0 else -9), 6), .03, ch)
    for s in (-1, 1):
        for z, a, b_, d in ((2.2, -35, 34, 1.5), (3.6, -33, 33, 1.5), (6.4, -18, 20, 1.3), (8.4, -14, 6, 1.3)):
            for y in np.arange(a, b_, d): w = 4.96 * min(1, ((y + 43) / 86 / .2) ** .62); bxx((s * (w if z < 5 else 3.84 if z < 7 else 3.24), y, z), (.06, .34, .34), il)
    for o in set(sc.objects) - b0: o.parent = e
    return e
@shot
def k2a():                                                                         # лайнер в тумане налетает на скалы
    globals()['HZ'] = (.10, .13, .15); sky('mud_road_puresky', .16, 40, 4, (.80, .95, 1.08)); sun(80, 40, .5, (.8, .92, 1), .3); tick, vys, lodka = more(.42, 11, pena=.07, kamen=(9, -26, 13, 8)); m = skmat(); MT['sk'] = m; R = random.Random(6); K = [q for a in ('namaqualand_boulder_02', 'coast_rocks_01', 'coast_rocks_03') for q in lib_(a, lambda s: 'LOD' not in s or s.endswith('LOD0'))][:6]
    for me in K: me.materials.clear(); me.materials.append(m)
    for i in range(44): me = K[i % len(K)]; d = max(max(abs(c) for c in v.co) for v in list(me.vertices)[::7]); a, q = R.uniform(0, 6.3), R.random() ** .5; s = R.uniform(2, 5.5) * (1.2 - .6 * q); o = link(bpy.data.objects.new('gl', me)); o.location = (9 + 15 * q * math.cos(a), -27 + 7 * q * math.sin(a), -.9 + 1.4 * (1 - q)); o.scale = (s / d,) * 3; o.rotation_euler = (R.uniform(0, 1), R.uniform(0, 1), R.uniform(0, 6))
    cam((-15, -56, 4.2), (4.5, -10, 9.5), 24); L = layner(1.2); b1 = Bryzgi((5, -22, 0), 9, 9, 9000, 3, 34, vy=-2); P = [voda_puff() for _ in range(34)]; Q = [(R.uniform(-55, 55), R.uniform(-8, 60), R.uniform(9, 17), R.random()) for _ in P]; lm = lamp((0, -30, 14), 1500, (1, .75, .45), 1.); lm.parent = L
    def step(t):
        u = ss(t, 0, .52); tick(3 + 4 * t); L.location = (5.5, 34 - 13 * (1 - (1 - min(t / .5, 1)) ** 1.5), -.3 + 1.7 * ss(t, .42, .60)); L.rotation_euler = (-.028 * ss(t, .42, .6), .055 * ss(t, .5, 1), -.10); b1.at((t - .42) / .75); k = math.exp(-max(t - .43, 0) * 10) * (t > .43)
        for o, (a, b_, s, p) in zip(P, Q): o.location = (a + 4 * t, b_, 1 + s * .32); o.scale = (s, s * .42, s); o.rotation_euler = CAM[0].rotation_euler; o.color = (1, 1, 1, .12 + .12 * p)
        cam((-15 + 2 * t, -56 + 3 * t, 4.2), (4.5, -10, 9.5), 24, roll=.02 * k * math.sin(t * 90))
    return step, .85
def dubl(imya, ot, kam, ex=None, plus=None):                                        # второй ракурс готового плана
    def f():
        st, e = SH[ot](); pl = plus() if plus else None
        def step(t): st(t); pl and pl(t); kam(t)
        return step, e if ex is None else ex
    SH[imya] = f
dubl('h1b', 'h1', lambda t: cam((64 - 22 * t - 17, -18 - 21, 3.4 + .8 * t), (64 - 22 * t + 3, -18, 11.5), 25, roll=.05 * math.sin(3 * t)))
dubl('t2b', 'h1', lambda t: cam((30 - 14 * t, -30 + 8 * t, 64 - 6 * t), (20 - 8 * t, -6, 0), 24, roll=.25 * t), ex=1.5)
def _k3l(): L = layner(1.4); L.location = (16, 62, 1.2); L.rotation_euler = (0, .10, -1.15); return None
dubl('k3b', 'k3', lambda t: cam((4.6 - .4 * t, -7.4 - 4.5 * t, 2.2), (-.3, 2.2 - 4.5 * t, 1.75), 27, roll=.05 * math.sin(4 * t)), plus=_k3l)
dubl('m6b', 'm6', lambda t: cam((-6.8 + .9 * t, -12.6, H0 + 4.6), (-2.1, -4.6, H0 + .9), 35))
@shot
def t1m():                                                                         # та же дорога, но по морю: лодка Дурслей сверху, впереди маяк
    bl = grom(.15); tick, vys, lodka, S_ = ostrov(.50, 9, okna=5, ogon=.0, pena=.07); L = model('yalik', 2.6, 0, 0, 0); g = link(bpy.data.objects.new('l', None)); L.parent = g
    for q in (sidit(0, .9, .55, 0, 1.02, 1, sh=(1.0, 1.0), el=(.3, .3)), sidit(-.35, -.5, .50, pi, .95, 3), sidit(.42, -.5, .45, pi, .74, 4), sidit(.05, -1.55, .55, pi, .74, 6)): q.o.parent = g
    fo = prop('Lantern_01', 0, -2.2, .55, 0, z=.95); fo.parent = g; lm = lamp((0, -1.6, 1.9), 520, (1, .58, .22), .12); lm.parent = g
    def step(t): y = -62 + 9 * t; tick(4 + 5 * t); lodka(g, -2, y, pi, 5, .8, .50); e = ss(t, .25, 1); cam((-2 + 1.5 * t, y - 4 - 6 * e, 10.5 - 1.5 * e), (-2.3, y + 1.0 + 26 * e, 5.5 * e), 25, roll=.07 * math.sin(4 * t)); bl(MOLN(t, ((.55, .9), (.62, .5))))
    return step, 1.6
@shot
def t3a():                                                                         # Брест, ночь 1796: флот уходит без огней
    globals()['HZ'] = (.02, .03, .05); sky('qwantani_night_puresky', .24, 128, 6, (.6, .82, 1.3)); sun(150, 22, 1.5, (.60, .74, 1), .02); tick, vys, lodka = more(.30, 6, pena=.02); g, e = korabl(); b0 = [o for o in e.children_recursive if o.type == 'MESH']; E = [(g, 0, 0)]; R = random.Random(7)
    for x, y in ((-46, 42), (40, 58), (-14, 108), (72, 122), (-88, 118), (24, 176), (-60, 196), (110, 210), (-130, 220)):
        q = link(bpy.data.objects.new('kor', None))
        for o in b0: c = link(bpy.data.objects.new('kk', o.data)); c.parent = q; c.matrix_basis = g.matrix_world.inverted() @ o.matrix_world
        E.append((q, x, y))
    LL = []
    for i, (q, x, y) in enumerate(E[:5]): l = lamp((0, 19, 11), 420, (1, .56, .20), .2); l.parent = q; k = ball_((0, 23, 10), (.35,) * 3, 'lmk') if 'lmk' in MT else None
    def step(t):
        tick(3 + 3 * t)
        for i, (q, x, y) in enumerate(E): lodka(q, x, y - 14 * t, 0, 46, .5, -3.6)
        cam((26 - 5 * t, -50 - 4 * t, 7 + 3 * t), (2, 14, 15), 25)
    return step, .75
@shot
def m3a():                                                                         # такой же дом на тихом берегу, где ему и место
    day(.8, -65, 36); bh = bolh; globals()['bolh'] = lambda x, y: .22 * noise.noise(Vector((x * .12, y * .12, 2))) - 9 * ss(y, 13, 30) ** 1.5 - .05
    try:
        X = np.arange(-60, 60, 1.); Y = np.arange(-40, 34, .8); n = len(X); mesh('zem', [(x, y, bolh(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], mm('bol', lambda: img('bol', 'leafy_grass', .22, (.62, .86, .42), .55, bump=.9)), True); mayak(None, 0, 0, .05); R = random.Random(1); trava([(x, y) for x, y in ((R.uniform(-20, 18), R.uniform(-27, 10)) for _ in range(20000)) if not (-8 < x < 6 and -5.2 < y < 5.2) and abs(x + 1 + .15 * y) > 1.1], 3, .2, .5)
    finally: globals()['bolh'] = bh
    zemlya_(.5); tick, vys, lodka = more(.10, 4, col=(.006, .06, .085), pena=.0, cy=190, tiles=6); bpy.data.objects['more'].location.z = -4; [setattr(o.location, 'z', o.location.z - 3) for o in sc.objects if o.name.startswith('dal')]; [derevo(x, y, -.1, h) for x, y, h in ((11.5, 6, 8), (15, 1, 6.5), (-15, 7, 7.5))]; k = model('korova', 1.45, 6.6, -9.0, .05, 1.2); wd = MT['brus']
    for i in range(16): x = -15 + i * 2.0; abs(x + 2) > 1.6 and rod((x, -11.5, -.1), (x, -11.5, 1.0), .055, wd)
    [rod((a, -11.5, z), (b_, -11.5, z), .035, wd) for z in (.45, .85) for a, b_ in ((-15, -5), (1, 15))]; M_ = Man('robe', -3.2, -6.2, .0, .5, 2, 1., sh=(.2, .6), el=(.3, 1.2))
    def step(t): tick(2 + 2 * t); k.rotation_euler.y = .02 * math.sin(t * 6); cam((7.5 - 2.6 * t, -25 + 1.5 * t, 3.3), (-1.4, 0, 4.9), 25)
    return step, .3
@shot
def m5a():                                                                         # священник ставит крест на скале
    globals()['HZ'] = (.20, .25, .29); sky('overcast_soil_puresky', .42, 60, 6, (.80, .92, 1.08)); sun(-50, 34, 1.7, (.9, .95, 1), .1); tick, vys, lodka, S_ = ostrov(.55, 8); c = krest(.6, -4.7, H0 + .05, 2.9); p = Man('svyash', -1.35, -5.0, H0 + .1, pi / 2, (1, 1, 1), 1.02); A_ = [Man('robe', -2.7, -4.3, H0 + .1, pi / 2, 1, 1., hip=(1.4, -.1), knee=(1.5, 1.5), dz=-.44, lean=.25, head=.35, sh=(.9, .9), el=(1.3, 1.3), ab=(-.3, -.3)), Man('robe', -3.2, -5.4, H0 + .1, pi / 2, 5, 1., lean=.12, head=.4, sh=(.7, .7), el=(1.4, 1.4), ab=(-.3, -.3))]
    def step(t): tick(2 + 4 * t); u = ss(t, .0, .5); p.pose(sh=(.55, 1.4 + .75 * u + .10 * math.sin(t * 13)), el=(1.2, .35 + .1 * math.sin(t * 13)), lean=-.03, turn=.05); c.rotation_euler = (0, -.30 * (1 - ss(t, .0, .35)), 0); cam((-5.4 + .9 * t, -11.8, H0 + 3.9), (-1.2, -4.7, H0 + 1.55), 36)
    return step, .6
@shot
def g2n():                                                                         # та же камера, что m7, но ночь Гарри: шторм, свет в окнах, лодка у скалы
    bl = grom(.10, e=.9); tick, vys, lodka, S_ = ostrov(.9, okna=7, ogon=0, pena=.07); krest(); b1 = Bryzgi((-14, -13, 0), 10, 13, 9000, 2, 30, vy=4)
    def step(t): tick(5 + 4 * t); q = .55 + .45 * t; cam(polar(-1.9 + .22 * q, 62 - 6 * q - 8 * t, 9), (-3, 0, 9), 26); b1.at((t - .2) / .7); bl(MOLN(t, ((.04, 1.), (.10, .6), (.62, .9))))
    return step, .6
@shot
def g3b():                                                                         # великан в лодке правит к маяку
    bl = grom(.13); tick, vys, lodka, S_ = ostrov(.80, 9, okna=6, ogon=0, pena=.07); L = model('yalik', 2.6, 0, 0, 0); g = link(bpy.data.objects.new('l', None)); L.parent = g; H = sidit(0, .3, .35, 0, 1.75, (.34, .24, .15), 'star', sh=(.95, .95), el=(.5, .5)); H.o.parent = g; fo = prop('Lantern_01', 0, -2.2, .55, 0, z=.95); fo.parent = g; lm = lamp((0, -1.9, 1.7), 240, (1, .58, .22), .12); lm.parent = g
    def step(t): y = -46 + 7 * t; tick(6 + 5 * t); lodka(g, 1.5, y, pi, 5, 1., -.35); u = math.sin(t * 9); H.pose(hip=(1.45, 1.45), knee=(1.3, 1.3), dz=-.42, sh=(1.0 + .3 * u,) * 2, el=(.7 - .4 * u,) * 2, lean=.22 * u); cam((3.4 - 1. * t, y - 7.2 + t, 2.7), (.6, y + 6, 3.9), 25, roll=.05 * math.sin(4 * t)); bl(MOLN(t, ((.30, 1.), (.37, .5))))
    return step, .5
_w5 = SH['w5']
def w5():
    r = _w5(); ubrat(lambda x, y: abs(x) < 1.5); lenta_([(.25 * math.sin(y * .5), y) for y in np.arange(-30, 9.6, .6)], 2.5, mm('grz', lambda: img('grz', 'brown_mud_dry', .4, (1.0, .82, .62), .1, bump=.7)), .03); R = random.Random(8); trava([(x, y) for x, y in ((R.uniform(-10, 10), R.uniform(-9, 9)) for _ in range(5000)) if abs(x) > 1.35]); return r
SH['w5'] = w5

@shot
def hz():                                                                          # здание фильма 2001: каменная хижина на рифе (в кино — декорация студии), складывается слоями в шторм
    bl = grom(.13, e=.8); tick, vys, lodka = more(.75, 7, pena=.08, kamen=(0, 0, 25, 12)); m = skmat(); MT['sk'] = m; R = random.Random(12); K = [q for a in ('namaqualand_boulder_02', 'coast_rocks_01', 'coast_rocks_03') for q in lib_(a, lambda s: 'LOD' not in s or s.endswith('LOD0'))][:6]
    for me in K: me.materials.clear(); me.materials.append(m)
    hr = lambda x, y: 3.4 * max(0, 1 - (x / 24) ** 2 - (y / 11) ** 2) ** .6 + .9 * noise.noise(Vector((x * .22, y * .22, 5))) + .35 * noise.noise(Vector((x * .7, y * .7, 9))) - .8; hh = lambda x, y: hr(x, y) + (2.75 - hr(x, y)) * (1 - ss(max(abs(x), abs(y)), 2.6, 4.2)); X = np.arange(-28, 28.1, .4); Y = np.arange(-14, 14.1, .4); n = len(X)
    mesh('rif', [(x, y, hh(x, y) if (x / 27) ** 2 + (y / 13) ** 2 < 1 else -3) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True)
    for i in range(150):
        x, y = R.uniform(-25, 25), R.uniform(-11.5, 10)
        if (x / 25) ** 2 + (y / 11.5) ** 2 > 1 or max(abs(x), abs(y)) < 3.6: continue
        me = K[i % len(K)]; d = max(max(abs(c) for c in v.co) for v in list(me.vertices)[::7]); s = R.uniform(.8, 2.6); o = link(bpy.data.objects.new('gl', me)); o.location = (x, y, hh(x, y) - .15 * s); o.scale = (s / d,) * 3; o.rotation_euler = (R.uniform(0, 1), R.uniform(0, 1), R.uniform(0, 6))
    MT['hst'] = img('hst', 'old_stone_wall', .42, (.80, .84, .90), .08, bump=1.2); SLAN(); MT['hsl'] = MT['slan']; MT['hdv'] = img('hdv', 'dark_wooden_planks', .6, (.6, .5, .42), bump=.5); MT['hok'] = emi('hok', (1, .60, .24), 7); S_ = []; z0 = 2.6; N = 12; dh = .60
    for i in range(N):
        b = MB2(); q = 1.62 - .014 * i; zc = z0 + (i + .5) * dh
        for a, c, w, d in ((0, -q, 2 * q, .5), (0, q, 2 * q, .5), (-q, 0, .5, 2 * q), (q, 0, .5, 2 * q)):
            if a == 0 and c < 0 and i < 4: [b.box('hst', (s * (q + .45) / 2, c, zc), (q - .45, d, dh)) for s in (-1, 1)]
            else: b.box('hst', (a, c, zc), (w + .5 * (a == 0), d, dh))
        if i == 3: b.box('hdv', (0, -q + .05, z0 + 1.15), (.9, .12, 2.3)); b.box('hdv', (0, -q - .2, z0 + 2.45), (1.3, .3, .18))
        if i == 7: b.box('hok', (0, -q - .26, zc), (.42, .04, .62)); b.box('hdv', (0, -q - .28, zc + .38), (.62, .10, .1))
        if i == 5: b.box('hok', (q + .26, -.1, zc), (.04, .42, .62))
        S_.append((f'h{i}', b.done('hz')))
    b = MB2(); e, u, st, kn = 2.15, 2.25, z0 + N * dh - .1, z0 + N * dh + 2.0
    for s in (-1, 1): b.q('hsl', [(-e if s > 0 else e, -u, st - .25), (-e if s > 0 else e, u, st - .25), (0, u, kn), (0, -u, kn)][::1], [(0, 0), (4, 0), (4, 3), (0, 3)]); b.q('hsl', [(0, -u, kn - .12), (0, u, kn - .12), (-e if s > 0 else e, u, st - .37), (-e if s > 0 else e, -u, st - .37)], [(0, 3), (4, 3), (4, 0), (0, 0)])
    for y in (-1.45, 1.45): b.q('hst', [(-1.6, y, st), (1.6, y, st), (0, y, kn - .2), (0, y, kn - .2)], [(0, 0), (1.4, 0), (.7, .8), (.7, .8)])
    b.box('hst', (0, 0, kn + .1), (.5, .5, .7)); S_.append(('kr', b.done('hk'))); sl = sloi(S_, .02, .62); b1 = Bryzgi((-13, -10, 0), 10, 10, 8000, 3, 28, vx=2, vy=3); lm = lamp((.2, -2.9, z0 + 1.9), 0, (1, .62, .28), .1)
    def step(t): tick(3 + 5 * t); sl(t); lm.data.energy = 70 * ss(t, .72, .80); b1.at((t - .55) / .6); bl(MOLN(t, ((.02, .7), (.70, 1.), (.76, .5)))); cam((17 - 5 * t, -30 + 1.5 * t, 5.0), (0, 0, 7.4), 25, roll=.02 * math.sin(3 * t))
    return step, .85

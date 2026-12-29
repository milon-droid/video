"""Дом B: узкий зелёный дом с ржавой фальцевой крышей и кривой пристройкой; вокруг бетонный недострой; три грозди шаров на тросах."""
def rust(n, col, ru=(.20, .065, .025)):
    m, T, b = _mat(n, .5, metal=.55); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.7; z.inputs['Detail'].default_value = 12; z.inputs['Roughness'].default_value = .7; L.new(g.outputs['Position'], z.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .44; r.color_ramp.elements[1].position = .60; r.color_ramp.elements[0].color = (*col, 1); r.color_ramp.elements[1].color = (*ru, 1); L.new(z.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); q = N.new('ShaderNodeMapRange'); q.inputs[3].default_value = .32; q.inputs[4].default_value = .95; L.new(z.outputs[0], q.inputs[0]); L.new(q.outputs[0], b.inputs['Roughness']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = .3; p.inputs['Distance'].default_value = .02; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal']); return m
def houseB(base=True, lit=1., roof=True):
    R = random.Random(4); g = worn('grn', (.045, .135, .060), (.30, .25, .18), .50, 1.5, .20); wh = worn('wb', (.66, .62, .52), (.34, .27, .19), .55, 2.4, .06, .55); pi_ = worn('pn', (.42, .27, .14), (.20, .14, .09), .55, 2, .25); tin = rust('tin', (.23, .085, .055)); gw = glowwall(1.1 * lit); gl = glass(); cl = cloth('lc', (.74, .70, .60)); bk = brickmat('bb', [(.26, .09, .055), (.32, .13, .08), (.20, .07, .05), (.30, .16, .11)]); dk = mt('dkb', (.02, .018, .016), .6); mor = mt('mrb', (.30, .27, .24), .95)
    Wn = [(-1.0, 1.95, .85, 1.4), (-1.0, 4.45, .80, 1.25), (.95, 4.45, .80, 1.25), (0, 6.55, .62, .8)]; D = (.95, 1.62, .98, 2.2); half = lambda z: 2.0 if z < 5.75 else 2.0 * (8.3 - z) / 2.55
    def row(x0, x1, y, z, H_, rz=0):
        S = [(x0, x1)]
        for c, cz, w, h in H_:
            if abs(z - cz) < h / 2 + .07: S = [q for p, r in S for q in ((p, min(r, c - w / 2)), (max(p, c + w / 2), r)) if q[1] - q[0] > .04]
        for p, r in S:                                             # доски встык, стыки вразбежку
            x = p
            while x < r - .02: l = min(r - x, R.uniform(1.0, 2.6)); l = r - x if r - x - l < .3 else l; cu((x + l / 2, y + R.uniform(-.004, .004), z), (l - .006, .022, .150), g, rx=.17 + R.uniform(-.02, .02), ry=R.uniform(-.003, .003)); x += l
    [row(-half(.55 + i * .125), half(.55 + i * .125), 0, .55 + i * .125, Wn + [D]) for i in range(61)]; cu((0, 3.25, 3.1), (3.95, 6.3, 5.3), dk); poly([(-1.98, .06, 5.75), (1.98, .06, 5.75), (0, .06, 8.28)], [(0, 1, 2)], dk)
    for s in (-1, 1): [cu((s * 2.0, 3.25, .55 + i * .125), (.022, 6.5, .150), g, ry=-s * .17) for i in range(42)]; [cu((s * 1.98, -.02, 3.1), (.15, .07, 5.3), wh), cu((s * 2.03, .06, 3.1), (.05, .15, 5.3), wh)]
    [window(x, -.03, z, w, h, wh, gw, cl, gl, .075, (2, 2)) for x, z, w, h in Wn]
    # дверь с филёнками и окошком, крыльцо с навесом на столбах
    dr = worn('drb', (.50, .235, .03), (.28, .17, .09), .60, 2, .06, .5); cu((.95, .0, 1.58), (.86, .05, 2.05), dr); [cu((.95 + a, -.035, z), (.30, .025, h), dr) for a in (-.2, .2) for z, h in ((.95, .62),)]; cu((.95, -.03, 2.05), (.58, .02, .72), gw); [cu((.95 + a, -.045, 2.05), (.03, .03, .74), dr) for a in (-.29, 0, .29)]; [cu((.95, -.045, z), (.6, .03, .03), dr) for z in (1.69, 2.05, 2.41)]; ball((.60, -.07, 1.42), .032, mt('hb', (.75, .5, .2), .25, 0, 1)); [cu((.95 + s * .53, -.05, 1.62), (.13, .07, 2.25), wh) for s in (-1, 1)]; cu((.95, -.06, 2.80), (1.3, .08, .16), wh)
    [cu((.95, -.10 - i * .145, .47), (2.0, .138, .035), pi_, ry=R.uniform(-.004, .004)) for i in range(8)]; [cu((.95 + s * .92, -1.10, 1.66), (.095, .095, 2.4), wh) for s in (-1, 1)]; cu((.95, -1.10, 2.88), (2.15, .11, .15), wh); [bar((.95 + s * .92, -1.10, 2.45), (.95 + s * .55, -1.10, 2.82), .06, .06, wh) for s in (-1, 1)]; [cu((.95 + s * .92, -.58, z), (.05, .95, .05), wh) for s in (-1, 1) for z in (.72, 1.30)]; [cu((.95 + s * .92, -.18 - k * .125, 1.0), (.028, .028, .56), wh) for s in (-1, 1) for k in range(7)]
    a_ = math.atan2(.55, 1.45); cu((.95, -.62, 3.16), (2.35, 1.52, .025), tin, rx=a_ * .85); [cu((.95 + x, -.62, 3.18), (.025, 1.52, .05), tin, rx=a_ * .85) for x in np.linspace(-1.15, 1.15, 7)]; [cu((.95, -1.28 - i * .30, .32 - i * .16), (1.35, .30, .05), pi_) for i in range(2)]; [bar((.95 + s * .62, -1.12, .40), (.95 + s * .62, -1.75, .02), .05, .16, pi_) for s in (-1, 1)]; ball((.95, -.55, 2.72), .055, mt('lb', (1, .62, .28), .3, 22)); lamp((.95, -.62, 2.62), 26 * lit, (1, .60, .28), .06)
    # пристройка, чуть завалилась
    e = group_(lambda: ([row(2.05, 3.75, .95, .50 + i * .125, [(2.95, 1.75, .6, .72)]) for i in range(17)], window(2.95, .92, 1.75, .6, .72, wh, gw, cl, gl, .075, (2, 2)), cu((2.9, 2.7, 1.5), (1.6, 3.4, 2.0), dk), [cu((3.76, 2.75, .50 + i * .125), (.022, 3.6, .15), g, ry=-.17) for i in range(17)], cu((2.95, 2.55, 2.78), (2.05, 4.1, .025), tin, ry=.22), [cu((2.95, .55 + k * .5, 2.80), (2.05, .025, .05), tin, ry=.22) for k in range(9)], cu((3.74, .92, 1.5), (.11, .07, 2.1), wh))); e.rotation_euler = (0, .022, 0)
    # крыша: картины с фальцами, подшивка, карнизная доска
    b0 = set(sc.objects)
    for s in (-1, 1):
        L_ = math.hypot(2.35, 3.0); a = math.atan2(3.0, 2.35)
        for i in range(13): cu((s * 1.17, -.30 + i * .55, 6.95 + R.uniform(-.008, .008)), (L_, .54, .018), tin, ry=s * a + R.uniform(-.004, .004)); bar((0, -.57 + i * .55, 8.48), (s * 2.36, -.57 + i * .55, 5.47), .03, .045, tin)
        bar((0, -.60, 8.36), (s * 2.36, -.60, 5.34), .20, .035, wh); bar((0, -.33, 8.30), (s * 2.25, -.33, 5.42), .02, .5, wh); [cu((s * 2.12, -.2 + i * .5, 5.52), (.36, .07, .12), wh) for i in range(14)]
    tube([(0, -.6, 8.5), (0, 6.6, 8.5)], .05, tin); bpy.context.view_layer.update(); ROOF[:] = [o for o in sc.objects if o not in b0]; CAPS = []
    for r in range(27): z = 7.35 + r * .077; [(lambda o: (setattr(o, 'location', (-1.02 + dx + (.0 if r % 2 else .0), 3.0 + dy, z)), setattr(o, 'rotation_euler', (0, 0, rz + R.uniform(-.03, .03)))))(link(bpy.data.objects.new('k', bmesh_brick(bk)))) for dx, dy, rz in ((-.13, -.27, 0), (.12, -.27, 0), (-.27, -.10, pi / 2), (-.27, .14, pi / 2), (.27, -.12, pi / 2), (.27, .12, pi / 2))]
    cu((-1.02, 3.0, 8.4), (.46, .46, 2.1), mor); cu((-1.02, 3.0, 9.48), (.74, .74, .10), mor); tube([(-1.02, 3.0, 9.5), (-1.02, 3.0, 9.85)], .10, tin)
    # цветы на подоконнике, верёвка с бельём, антенна
    cu((-1.0, -.27, 1.16), (.92, .18, .15), pi_); F_ = lib_('periwinkle_plant', lambda n: True)
    for k in range(7): o = link(bpy.data.objects.new('fl', R.choice(F_))); bb_ = np.array(o.bound_box); z = .30 / max((bb_.max(0) - bb_.min(0)).max(), .01); o.location = (-1.36 + k * .12, -.28, 1.20); o.scale = (z,) * 3; o.rotation_euler = (0, 0, k)
    for k in range(16): ball((-1.4 + R.random() * .8, -.33 + R.uniform(-.06, .05), 1.32 + R.random() * .14), .024, mt('ger', (.75, .05, .04), .6) if k == 0 else BLM[0]); BLM[0] = BL and [q for q in BL if q.name.startswith('ger')][-1]
    tube([(.5, 4.5, 7.6), (.5, 4.5, 9.7)], .016, dk); [tube([(.5 - w, 4.5, z), (.5 + w, 4.5, z)], .008, dk) for z, w in ((9.6, .3), (9.4, .4), (9.2, .5))]
    if base: [cu((x, y, .24), (.42, .42, .5), mor) for x in (-1.75, 0, 1.75) for y in (.25, 3.2, 6.2)]; [cu((-1.9 + k * .22, .02, .24), (.19, .03, .46), pi_, ry=R.uniform(-.04, .04)) for k in range(18)]
    else:                                                          # низ оторванного дома: лаги, земля, корни, труба
        [cu((-1.9 + i * .42, 3.25, .36), (.09, 6.4, .22), pi_) for i in range(10)]; [cu((0, y, .18), (4.0, .2, .2), pi_) for y in (.2, 3.2, 6.2)]; ea = mt('ea', (.055, .034, .02), 1, bump=1, sc_=9, dist=.08)
        for k in range(26): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); o = bpy.context.object; [setattr(v, 'co', v.co * (1 + .7 * noise.noise(v.co * 1.6 + Vector((k, 0, 0))) + .3 * noise.noise(v.co * 5 + Vector((0, k, 0))))) for v in o.data.vertices]; o.data.materials.append(ea); o.location = (R.uniform(-1.7, 1.7), R.uniform(.2, 6), .02 - R.random() * .16); o.scale = (R.uniform(.25, .6), R.uniform(.25, .7), R.uniform(.10, .34))
        for k in range(46): x, y = R.uniform(-1.8, 1.8), R.uniform(.05, 5); l = R.uniform(.3, 1.3); tube([(x, y, 0), (x + R.uniform(-.1, .1), y, -.35 * l), (x + R.uniform(-.25, .25), y + R.uniform(-.1, .1), -.75 * l), (x + R.uniform(-.35, .35), y, -l)], .006 + .010 * R.random(), ea, 1)
        tube([(1.3, 1.2, .3), (1.3, 1.2, -.9), (1.5, 1.2, -1.15)], .045, rust('pt', (.12, .12, .13)))
ROOF = []; BLM = [None]
def beton():
    m, T, b = _mat('bet', .88); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = .7; z.inputs['Detail'].default_value = 12; z.inputs['Roughness'].default_value = .65; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, .25); L.new(g.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], z.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68; r.color_ramp.elements[0].color = (.13, .125, .12, 1); r.color_ramp.elements[1].color = (.34, .33, .31, 1); L.new(z.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = .4; p.inputs['Distance'].default_value = .02; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal']); hazy(m, HAZE, 18, 160, .75); return m
HAZE = (.80, .58, .42)
def skelet(x0, x1, y0, y1, fl, m, net, reb, seed=0):              # недострой: плиты, колонны, арматура, леса с сеткой, лампы
    R = random.Random(seed); X = np.arange(x0, x1 + .1, (x1 - x0) / max(1, round((x1 - x0) / 5))); Y = np.arange(y0, y1 + .1, (y1 - y0) / max(1, round((y1 - y0) / 5)))
    for f in range(fl): z = 3.3 * (f + 1); cu(((x0 + x1) / 2, (y0 + y1) / 2, z), (x1 - x0 + 1.2, y1 - y0 + 1.2, .26), m); [cu((x, y, z - 1.65), (.45, .45, 3.1), m) for x in X for y in Y]; R.random() < .8 and cu((X[0] + (x1 - x0) * R.random() * .8, (y0 + y1) / 2 + 1, z - 1.65), (.2, (y1 - y0) * .7, 3.1), m)
    zt = 3.3 * fl; [tube([(x + a, y + b, zt), (x + a, y + b, zt + R.uniform(.9, 1.5))], .018, reb, 1) for x in X for y in Y for a in (-.15, .15) for b in (-.15, .15)]
    side = x1 + .9 if x0 < 0 else x0 - .9                          # леса лицом к участку
    for y in np.arange(y0 - .5, y1 + .6, 2.): [tube([(side + d, y, 0), (side + d, y, zt + .8)], .03, reb, 1) for d in (0, .7 if x0 < 0 else -.7)]
    for z in np.arange(1.9, zt + .5, 1.9): [tube([(side, y0 - .5, z + h), (side, y1 + .5, z + h)], .025, reb, 1) for h in (0, 1.0)]; cu((side + (.35 if x0 < 0 else -.35), (y0 + y1) / 2, z - .04), (.65, y1 - y0 + 1, .04), M['ply'])
    for k in range(3): y = y0 + (y1 - y0) * R.uniform(.05, .7); z = 1.9 * R.randint(1, max(1, int(zt / 1.9) - 2)); n = 24; V = [(side + (.05 if x0 < 0 else -.05) + .10 * noise.noise(Vector((i * .35, j * .4, k))), y + i * .16, z + j * .16) for j in range(n + 1) for i in range(n + 1)]; poly(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], net, True)
def kran(x, y, h, rz, m):                                          # башенный кран решёткой
    e = group_(lambda: ([bar((a, b, 0), (a, b, h), .12, .12, m) for a in (-.7, .7) for b in (-.7, .7)], [(bar((-.7 * s, -.7, z), (.7 * s, -.7, z + 1.4), .06, .06, m), bar((-.7, -.7 * s, z), (-.7, .7 * s, z + 1.4), .06, .06, m), bar((-.7, -.7, z), (.7, -.7, z), .06, .06, m)) for i, z in enumerate(np.arange(0, h - 1, 1.4)) for s in ((1,) if i % 2 else (-1,))], cu((0, -.9, h + .9), (1.5, 1.8, 1.8), m), [bar((-9, b, h + 2), (26, b, h + 2), .10, .10, m) for b in (-.5, .5)], bar((-9, 0, h + 3), (26, 0, h + 3), .10, .10, m), [bar((q, (-.5, .5)[i % 2], h + 2), (q + 1, 0, h + 3), .05, .05, m) for i, q in enumerate(np.arange(-9, 25, 1))], [bar((q + 1, (-.5, .5)[i % 2], h + 2), (q, 0, h + 3), .05, .05, m) for i, q in enumerate(np.arange(-9, 25, 1))], bar((0, 0, h + 2), (0, 0, h + 7), .3, .3, m), bar((0, 0, h + 7), (18, 0, h + 3), .05, .05, m), bar((0, 0, h + 7), (-8, 0, h + 3), .05, .05, m), cu((-8, 0, h + 1.2), (2, 1.3, 1.8), mt('pvs', (.25, .25, .25), .9)), tube([(15, 0, h + 2), (15, 0, h - 9)], .03, m, 1))); e.location = (x, y, 0); e.rotation_euler = (0, 0, rz); return e
def trava(n, c, look, ok, dry=.35, hs=(.35, 1.0), seed=6):        # живая трава + сухая, сорняки
    R = random.Random(seed); D1 = ((4.6, 5.6, 1.7), (3.4, 4.2, 1.4)); D2 = ((7.5, 5.2, 2.4), (5.4, 3.9, 1.9)); G1 = lib('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, D1); G2 = lib('grass_medium_02', lambda n: n[-2:] in ('_a', '_b', '_c', '_d', '_e'), D2); W_ = lib_('weed_plant_02', lambda n: 'LOD' not in n or n.endswith('LOD0')); a = math.atan2(look[1] - c[1], look[0] - c[0]); k = 0
    while k < n:
        k += 1; d = .9 + 22 * R.random() ** 1.35; t = a + R.uniform(-.75, .75); x, y = c[0] + d * math.cos(t), c[1] + d * math.sin(t)
        if not ok(x, y) or noise.noise(Vector((x / 2.2, y / 2.2, 4))) < -.42 + .25 * R.random(): continue
        q = R.random(); o = link(bpy.data.objects.new('g', R.choice(W_ if q < .02 else G2 if q < dry else G1))); s = R.uniform(*hs) * (1 + .5 * noise.noise(Vector((x / 3, y / 3, 9)))) * (.7 if q < .02 else 1); o.location = (x, y, -.01); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.scale = (s * 1.3, s * 1.3, s)
def ploshadka(fence=True, wall_=True):
    b = beton(); net = cloth('net', (.05, .22, .13)); reb = rust('reb', (.16, .10, .07)); ye = mt('kr', (.62, .30, .03), .5); hazy(ye, HAZE, 20, 170, .7); so = gmat('soil', 'leafy_grass', (.14, .095, .05), (.24, .17, .09), .8); xs = np.concatenate([np.linspace(-90, -15, 14), np.linspace(-14, 14, 120), np.linspace(15, 90, 14)]); ys = np.concatenate([np.linspace(-20, 14, 130), np.linspace(15, 160, 16)]); n = len(xs); h = lambda x, y: .10 * noise.noise(Vector((x / 1.6, y / 1.6, 2))) * min(1, max(0, math.hypot(max(abs(x) - 2.4, 0), max(abs(y - 3) - 4.5, 0)) / 2)) - .03; mesh('so', [(x, y, h(x, y)) for y in ys for x in xs], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], so)
    if wall_: skelet(-23, -9.5, 1, 24, 5, b, net, reb, 1); skelet(9.8, 23, 1, 24, 6, b, net, reb, 2); skelet(-8, 8, 25, 36, 4, b, net, reb, 3); [lamp((x, y, z), 260, (1, .72, .42), .15) for x, y, z in ((-11, 5, 6.0), (11.5, 9, 9.2), (3, 27, 5.8))]
    kran(-17, 40, 30, .35, ye); kran(20, 52, 36, 2.75, ye); R = random.Random(2)
    if fence:
        w_ = worn('fnc', (.20, .15, .10), (.11, .09, .07), .5, 2, .35)
        for i in range(74):
            x = -11 + i * .30
            if -.5 < x < 2.4: continue
            cu((x, -4.4 + R.uniform(-.02, .02), .50 + R.uniform(-.05, .05)), (.125, .024, 1.0), w_, ry=R.gauss(0, .035), rx=R.gauss(0, .02)); cu((x, -4.4, 1.02), (.09, .024, .09), w_, ry=pi / 4)
        [cu(((a + b) / 2, -4.37, z), (b - a, .05, .08), w_) for a, b in ((-11, -.5), (2.4, 11)) for z in (.30, .75)]
@shot
def b_dom():
    global GOLD; light('gold'); houseB(); ploshadka(); glb('out', 6.4, 4.4, 2.4, -.5, z=0); d = glb('dozer', -6.9, -.6, 2.9, -.55, z=0); prop('painted_wooden_bench', -1.05, -.62, .8, 0, z=0); prop('wooden_bucket_01', -2.2, -.6, .36, 0, z=0); c, l = (-3.0, -11.4, 1.35), (.35, 0, 3.75); trava(24000, c, l, lambda x, y: not (abs(x) < 2.3 and y > -.1) and not (2 < x < 4 and y > .8) and abs(x - .95) > .55 + .2 * math.sin(y * 2) and not (abs(x + 6.6) < 2 and abs(y + .6) < 2)); big(); tree(-7.5, 9, 9, .4); lamp((-3.5, -6, 3), 120, (1, .66, .40), 1)
    lamp((-1, -9, 5), 420, (1, .66, .40), 1.5); return (lambda t: cam(c, l, 24, 4, 11.5)), .8
def shary(anchor, C_, n, r, seed=1):                               # шары: плёнка просвечивает, узелок, у каждой грозди свой цвет
    cols = ((.62, .030, .025), (.84, .78, .66), (.86, .40, .02)); R = random.Random(seed); ro = mt('trs', (.10, .09, .08), .6); V, F = [], []; N1, N2 = 26, 18
    for j in range(N2 + 1):
        t = pi * j / N2; z = math.cos(t); rr = math.sin(t) * (1 if z > 0 else (1 - .34 * z * z)); z = z if z > 0 else z * 1.28; V += [(rr * math.cos(2 * pi * i / N1), rr * math.sin(2 * pi * i / N1), z) for i in range(N1)]
    F = [(j * N1 + i, j * N1 + (i + 1) % N1, (j + 1) * N1 + (i + 1) % N1, (j + 1) * N1 + i) for j in range(N2) for i in range(N1)]; k = len(V); V += [(.0, 0, -1.26)] + [(.075 * math.cos(a), .075 * math.sin(a), -1.37) for a in np.linspace(0, 2 * pi, 9)[:-1]]; F += [(k, k + 1 + i, k + 1 + (i + 1) % 8) for i in range(8)]
    for j, (c, rad) in enumerate(C_):
        c = Vector(c); ms = []
        for q in range(4):
            col = tuple(min(1, x * (.70 + .22 * q)) for x in cols[j % 3]); m, T, b = _mat(f'sh{j}{q}', .16, col); b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .06; N, L = T.nodes, T.links; o = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); tr = N.new('ShaderNodeBsdfTranslucent'); tr.inputs[0].default_value = (*col, 1); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .42; L.new(b.outputs[0], x.inputs[1]); L.new(tr.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); me = bpy.data.meshes.new('sh'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.materials.append(m); ms.append(me)
        kn = c - Vector((0, 0, rad * 1.75)); tube([anchor[j], kn], .028, ro); pts = []
        for i in range(n):                                         # гроздь неровная: вытянута вверх, с выбившимися шарами
            u = (i + .5) / n; a = i * 2.39996; z = 1 - 2 * u; q = math.sqrt(1 - z * z); d = Vector((q * math.cos(a), q * math.sin(a), z)); f = rad * (1 + .22 * noise.noise(d * 1.7 + Vector((j * 5, 0, 0)))) * (R.uniform(.88, 1.04) if i % 4 else R.uniform(.6, .8)) * (1.14 if R.random() < .04 else 1); p = c + Vector((d.x, d.y, d.z * (1.22 if d.z > 0 else 1.0))) * f; o = link(bpy.data.objects.new('sh', R.choice(ms))); o.location = p; s = r * R.uniform(.80, 1.15); o.scale = (s, s, s * R.uniform(1.0, 1.12)); o.rotation_euler = ((p - kn).to_track_quat('Z', 'Y').to_euler()); pts.append(p)
        [tube([kn, p], .0045, ro, 1) for p in R.sample(pts, min(150, n)) if p.z < c.z + rad * .3]
@shot
def b_huk():                                                       # хук: дом оторвался, на участке остались яма и туалет
    light('gold', az=-122); e = group_(houseB, False, .9); e.location = (.1, .6, 4.9); e.rotation_euler = (.045, -.075, -.24); bpy.context.view_layer.update(); q = lambda x, y, z: tuple(e.matrix_world @ Vector((x, y, z))); shary([q(-1.6, .8, 6.2), q(1.6, .8, 6.2), q(0, 5, 8.4)], [((-3.5, .3, 20.0), 3.1), ((3.7, 1.2, 19.2), 2.8), ((.2, 3.6, 25.0), 3.7)], 760, .33); ploshadka(fence=False); glb('out', 3.5, -4.6, 2.35, -.55, z=-.02); glb('dozer', -4.9, -2.4, 2.8, -.75, z=0); ea = mt('yam', (.05, .032, .02), 1, bump=1, sc_=7, dist=.08); R = random.Random(5); [cu((x, y, .16), (.42, .42, .42), beton()) for x in (-1.75, 1.75) for y in (.3, 3.2, 6.2)]
    for k in range(70): a = R.uniform(0, 6.28); ball((2.5 * math.cos(a) + R.gauss(0, .2), 3 + 3.6 * math.sin(a) + R.gauss(0, .2), .0), R.uniform(.05, .24), ea)
    for k in range(60): p = Vector((R.uniform(-1.9, 2), R.uniform(0, 3), R.uniform(.6, 4.6))); ball(p, R.uniform(.015, .07), ea)
    c, l = (-1.0, -12.2, 1.0), (.10, 0, 9.4); trava(22000, c, (0, 0), lambda x, y: not (abs(x) < 2.6 and -.6 < y < 7) and not (abs(x - 3.5) < .8 and abs(y + 4.6) < .8) and not (abs(x + 4.9) < 1.9 and abs(y + 2.4) < 1.9)); lamp((-2, -6, 2.5), 160, (1, .68, .42), 1)
    return (lambda t: cam(c, l, 15.5)), .7

def letit(e, k=760): bpy.context.view_layer.update(); q = lambda x, y, z: tuple(e.matrix_world @ Vector((x, y, z))); o = e.location; shary([q(-1.6, .8, 6.2), q(1.6, .8, 6.2), q(0, 5, 8.4)], [((o.x - 3.6, o.y - .3, o.z + 15), 3.1), ((o.x + 3.6, o.y + .6, o.z + 14.3), 2.8), ((o.x + .1, o.y + 3, o.z + 20), 3.7)], k, .33)
def vesh(a, p, h, r): e = prop(a, 0, 0, h, 0, z=-h / 2); k = link(bpy.data.objects.new('v', None)); e.parent = k; k.location = p; k.rotation_euler = r; return k
@shot
def b_vesy():                                                      # полёт: лишний вес летит из окна
    light('day', az=-122, el=34); e = group_(houseB, False, .7); e.location = (0, 0, 60); e.rotation_euler = (.03, .10, -.30); letit(e)
    for a, p, h, r in (('barrel_stove', (-3.3, -3.4, 62.3), 1.15, (.5, .7, .3)), ('sofa_03', (-2.4, -4.6, 60.1), .95, (.9, -.4, .7)), ('painted_wooden_cabinet', (-4.6, -1.6, 59.2), 1.9, (.3, 1.0, .2)), ('painted_wooden_chair_01', (-1.0, -5.0, 62.4), .9, (1.3, .3, 1)), ('vintage_radio_transceiver', (-2.1, -3.4, 63.6), .42, (.4, .5, .6)), ('wall_clock', (-3.6, -4.8, 58.4), .5, (.9, .3, .4)), ('pot_enamel_01', (-1.5, -2.4, 64.6), .30, (1.6, .6, 0)), ('vintage_electric_kettle', (-1.0, -5.9, 59.4), .30, (.6, 1.2, 0)), ('metal_toolbox', (.4, -4.8, 58.9), .34, (.6, .5, .5))): vesh(a, p, h, r)
    mesh('dal', [(-900, -300, 0), (900, -300, 0), (900, 1500, 0), (-900, 1500, 0)], [(0, 1, 2, 3)], hazy(gmat('dalg', 'leafy_grass', (.05, .07, .02), (.13, .12, .05), .02), (.55, .66, .80), 90, 900, .9) or bpy.data.materials['dalg'], False)
    c, l = (-4.4, -13.2, 58.6), (-.55, 0, 65.6); return (lambda t: cam(c, l, 21, 5.6, 11.5)), .3
@shot
def b_krysha():                                                    # ошибка: тянули за крышу — улетела одна крыша
    light('gold', az=-122); houseB(); e = link(bpy.data.objects.new('kr', None))
    for o in ROOF: o.parent = e
    for o in list(sc.objects):
        if o.type == 'EMPTY' and o.parent is None and o != e and abs(o.location.z - 6.55) < .01: o.parent = e
        if o.type == 'MESH' and len(o.data.vertices) == 3 and o.data.materials[0].name.startswith('dkb'): o.parent = e
    for o in list(sc.objects):
        if o.type == 'MESH' and o.parent is None and o.location.z > 5.75 and abs(o.location.y) < .3 and o.location.z < 8.5: o.parent = e
    e.location = (.5, 0, 3.9); e.rotation_euler = (.05, -.16, .10); bpy.context.view_layer.update(); q = lambda x, y, z: tuple(e.matrix_world @ Vector((x, y, z))); shary([q(-1.6, .8, 6.4), q(1.6, .8, 6.4), q(0, 5, 8.4)], [((-2.7, .3, 21), 3.0), ((4.3, 1.2, 20), 2.7), ((1.0, 3.6, 25.4), 3.5)], 620, .33); ploshadka(); R = random.Random(8); pi_ = worn('shc', (.35, .24, .14), rnd=.3)
    [cu((R.uniform(-2.2, 2.6), R.uniform(-.8, 4), R.uniform(6.2, 9.6)), (R.uniform(.05, .14), R.uniform(.3, .9), .022), pi_, *[R.uniform(0, 3) for _ in range(3)]) for _ in range(34)]; prop('sofa_03', .2, 2.2, .9, .2, z=5.75); prop('GothicCabinet_01', -1.1, 4.4, 1.7, 0, z=5.75)
    c, l = (-2.6, -11.6, 1.2), (.4, 0, 8.4); trava(22000, c, (0, 0), lambda x, y: not (abs(x) < 2.3 and y > -.1) and not (2 < x < 4 and y > .8) and abs(x - .95) > .55); lamp((-2, -6, 2.5), 160, (1, .68, .42), 1); return (lambda t: cam(c, l, 16)), .55

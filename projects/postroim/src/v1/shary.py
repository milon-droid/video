"""Дом B: узкий зелёный дом бабы Нюры с жестяной крышей и кривой пристройкой, три грозди шаров на тросах от каркаса."""
def houseB(z=0, base=True):
    e = link(bpy.data.objects.new('domB', None)); b0 = set(sc.objects); g = ph('grn', 'oak_veneer_01', (.13, .30, .15), .9, .6, .3); g2 = ph('grn2', 'oak_veneer_01', (.17, .37, .19), .9, .6, .3); tin = mt('tinr', (.50, .16, .10), .38, 0, .7, .3, 3); wh = mt('whb', (.82, .78, .68), .55); gl = mt('glb', (1, .55, .22), .2, .8); br = ph('brb', 'red_brick_03', (1, .8, .7), .8); pi_ = ph('pib', 'oak_veneer_01', (1.2, .85, .5), .9); R = random.Random(4)
    def planks(x0, x1, y, z0, z1, H_=(), top=None):
        n = int((z1 - z0) / .15)
        for i in range(n):
            zz = z0 + (i + .5) * .15; a, b = (x0, x1) if top is None or zz < top[0] else ((lambda k: (x0 + (x1 - x0) / 2 * k, x1 - (x1 - x0) / 2 * k))((zz - top[0]) / (top[1] - top[0]))); S = [(a, b)]
            for cx, cz, w, h in H_:
                if abs(zz - cz) < h / 2 + .05: S = [q for p, r in S for q in ((p, min(r, cx - w / 2)), (max(p, cx + w / 2), r)) if q[1] - q[0] > .04]
            [bx(((p + r) / 2, y, zz), (r - p, .035, .165), R.choice((g, g, g2)), rx=.12, bev=.004) for p, r in S]
    W_ = [(-1.05, 1.75, .85, 1.35), (-1.05, 4.35, .8, 1.2), (.95, 4.35, .8, 1.2), (0, 6.35, .7, .8)]; D = (.95, 1.45, 1.0, 2.15)
    planks(-2, 2, 0, .3, 8.0, W_ + [D], (5.5, 8.05)); bx((0, 3.2, 2.9), (3.92, 6.3, 5.2), g); prism([(-1.95, 5.5), (1.95, 5.5), (0, 7.95)], .05, 6.3, g)
    for q in (-1, 1):
        for i in range(36): bx((q * 2.0, .1 + 3.2, .37 + i * .15), (.035, 6.4, .165), R.choice((g, g2)), ry=q * .12, bev=.004) if i < 34 else 0
        L_ = math.hypot(2.35, 2.95); a = math.atan2(2.95, 2.35); bx((q * 1.13, 3.0, 6.78), (L_, 7.0, .05), tin, ry=q * a); [bar((0, -.45 + i * .6, 8.25), (q * 2.33, -.45 + i * .6, 5.30), .05, .05, tin) for i in range(12)]; bar((0, -.52, 8.22), (q * 2.35, -.52, 5.24), .20, .05, wh); [bx((q * 1.98, .0, 2.9), (.16, .09, 5.3), wh)]
    [window((x, 0, zz), w, h, wh, gl, (2, 2), -.04) for x, zz, w, h in W_]; bx((.95, -.02, 1.4), (.95, .06, 2.1), ph('drb', 'oak_veneer_01', (.95, .62, .10), .9, .5)); [bx((.95 + q * .54, -.05, 1.42), (.11, .09, 2.25), wh) for q in (-1, 1)]; bx((.95, -.05, 2.56), (1.25, .10, .13), wh); ball((.62, -.09, 1.35), .04, mt('hb', (.8, .55, .2), .25, 0, 1))
    planks(2.05, 3.7, .9, .3, 2.6, [(2.9, 1.6, .6, .7)]); bx((2.9, 2.6, 1.5), (1.6, 3.3, 2.3), g2, ry=.02); window((2.9, .9, 1.6), .6, .7, wh, gl, (2, 2), -.04); bx((2.95, 2.5, 2.78), (1.95, 3.9, .05), tin, ry=.24)       # кривая пристройка
    bx((-.95, 4.0, 8.2), (.6, .6, 2.2), br, rz=.0, ry=.05); bx((-1.0, 4.0, 9.33), (.75, .75, .12), br); bx((0, 3.1, .16), (4.2, 6.5, .28), pi_); [bx((.95, -.55 - i * .3, .22 - i * .16), (1.3, .32, .06), pi_) for i in range(2)]; [ball((-1.05 + d, -.24, .98 + .05), .09, mt(f'fl{int(d * 100)}', c, .7)) for d, c in ((-.28, (.8, .06, .1)), (0, (.9, .5, .05)), (.27, (.8, .06, .1)))]; bx((-1.05, -.22, .90), (.9, .2, .16), pi_)
    if not base:                                                   # снизу: лаги, обрывки труб, комья земли
        [bx((-1.9 + i * .42, 3.1, -.08), (.09, 6.4, .2), pi_) for i in range(10)]; ea = mt('earth', (.11, .065, .035), 1, bump=1, sc_=5); [ball((R.uniform(-1.9, 1.9), R.uniform(0, 6), -.25 - R.random() * .12), (R.uniform(.2, .5), R.uniform(.2, .5), R.uniform(.08, .26)), ea) for _ in range(30)]; tube([(1.2, 2, -.1), (1.2, 2, -1.0), (1.45, 2, -1.25)], .05, mt('pip', (.3, .3, .32), .3, 0, 1)); tube([(-1.2, 1, -.1), (-1.25, 1, -.7), (-1.0, .9, -1.4), (-1.2, .9, -1.9)], .022, BRK)
    for o in set(sc.objects) - b0:
        if o.parent is None: o.parent = e
    return e
def balloons(anchor, C_, n, seed=1, r=.21, squash=(1, 1, 1.15)):  # три грозди своих цветов: красная, белая, жёлтая
    cols = ((.72, .045, .035), (.86, .82, .74), (.92, .52, .03)); R = random.Random(seed); ro = mt('rp', (.42, .33, .22), .9); bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=1); o0 = bpy.context.object; me = o0.data; bpy.ops.object.shade_smooth()
    for v in me.vertices:
        if v.co.z < 0: k = 1 + .22 * v.co.z ** 2 * (1 if v.co.z < 0 else 0); v.co.z *= k; q = 1 - .30 * v.co.z ** 2 / k ** 2; v.co.x *= q; v.co.y *= q
    bpy.data.objects.remove(o0)
    for j, (c, rad) in enumerate(C_):
        c = Vector(c); ms = []
        for k in range(3): m, T, b = _mat(f'bl{j}{k}', .22, tuple(min(1, x * (.82 + .18 * k)) for x in cols[j % 3])); b.inputs['Subsurface Weight'].default_value = .25; b.inputs['Subsurface Radius'].default_value = (.2, .1, .1); m2 = me.copy(); m2.materials.clear(); m2.materials.append(m); ms.append(m2)
        for i in range(n):                                         # равномерно по поверхности и немного внутри
            u = (i + .5) / n; a = i * 2.39996; z = 1 - 2 * u; q = math.sqrt(1 - z * z); f = rad * (R.uniform(.90, 1.02) if i % 5 else .72); p = c + Vector((q * math.cos(a) * squash[0], q * math.sin(a) * squash[1], z * squash[2])) * f; o = link(bpy.data.objects.new('bl', R.choice(ms))); o.location = p; s = r * R.uniform(.88, 1.12); o.scale = (s, s, s * 1.12); o.rotation_euler = (Vector(p) - Vector(anchor[j])).to_track_quat('Z', 'Y').to_euler()
        kn = c - Vector((0, 0, rad * squash[2] * 1.35)); tube([anchor[j], kn], .035, ro); [tube([kn, c + Vector((rad * .75 * math.cos(a), rad * .75 * math.sin(a), -rad * squash[2] * .55))], .007, ro) for a in np.linspace(0, 6.28, 26)[:-1]]
@shot
def b_huk():                                                       # хук: дом летит, внизу двор с туалетом и фундаментом
    sky('kloofendal_48d_partly_cloudy_puresky', .75, 75, 5); sun(-118, 24, 5, (1, .78, .54)); e = houseB(base=False); e.location = (0, 0, 6.4); e.rotation_euler = (.03, -.06, -.28); q = lambda x, y, z: tuple(e.matrix_basis @ Vector((x, y, z)))
    bpy.context.view_layer.update(); balloons([q(-1.4, 1, 7), q(1.4, 1, 7), q(0, 5, 8)], [((-3.4, 0, 20.8), 2.9), ((3.6, .8, 20.0), 2.7), ((.3, 3, 24.6), 3.2)], 420, r=.36); town(); [o for o in [glb('out', 3.1, -7.6, 2.35, -.35, z=0)] ]
    bx((0, 3, .15), (4.6, 6.8, .34), mt('fnd', (.36, .35, .33), .9, bump=.6)); bx((0, 3, .30), (3.7, 5.9, .08), mt('fndi', (.10, .065, .04), 1, bump=1)); glb('dozer', -4.6, -4.6, 2.8, -.9, z=0)
    return (lambda t: cam((-1.2, -16.2, 1.35), (.15, 0, 9.4), 15)), .45
FENCE = 1
def town():                                                        # стены торгового центра вокруг участка
    con = mt('con', (.46, .46, .47), .85, bump=.25, sc_=2); gls = mt('gls', (.10, .16, .20), .06, 0, .4); a = ph('soil', 'brown' if 0 else 'leafy_grass', (.75, .72, .5), .35, 1); X = np.linspace(-90, 90, 60); bx((0, 40, -.15), (260, 190, .3), a, bev=0); bx((0, -16, .02), (120, 9, .06), mt('asph', (.07, .07, .075), .9, bump=.5, sc_=20), bev=0)
    for x, y, w, d, h in ((-19, 9, 17, 24, 12), (19.5, 9, 17, 24, 14.5), (0, 29, 56, 12, 10)):
        bx((x, y, h / 2), (w, d, h), con, bev=.05); [bx((x + (w / 2 + .02) * (1 if x < 0 else -1) * (abs(x) > 1), y - 0, z), (.06 if abs(x) > 1 else w * .94, d * .92 if abs(x) > 1 else d + .06, 1.5), gls) for z in np.arange(2.4, h - 1, 3.1)]; [bx((x, y - d / 2 - .02, z), (w * .92, .06, 1.5), gls) for z in np.arange(2.4, h - 1, 3.1)]; bx((x, y, h + .2), (w + .5, d + .5, .4), con)
    y_ = mt('crane', (.85, .48, .04), .5)
    for x, y, h, q in ((-31, 48, 44, 1), (34, 55, 50, -1)): bx((x, y, h / 2), (1.1, 1.1, h), y_); bx((x + q * 10, y, h), (34, 1, 1.1), y_); bar((x, y, h + 6), (x + q * 25, y, h), .15, .15, y_); bx((x, y, h + 3), (.8, .8, 6), y_)
    w_ = ph('fen', 'weathered_planks', (.95, .82, .66), .8); FENCE and [bx((-8.6 + i * .30, -5.6, .72), (.24, .04, 1.4 + .07 * math.sin(i * 7)), w_, ry=.03 * math.sin(i * 3)) for i in range(58) if not 20 < i < 33]
@shot
def b_dom():                                                       # дом B на земле, зажат стройкой, раннее утро
    sky('belfast_sunset_puresky', .75, 128, 12, (1, .86, .74)); sun(-135, 13, 3.6, (1, .66, .40)); houseB(); town(); glb('out', 6.9, 3.4, 2.4, -.35, z=0); glb('dozer', -7.2, -4.0, 2.9, -.75, z=0); prop('painted_wooden_bench', -1.05, -.75, .8, 0, z=0); glb('dach', -.6, -6.6, .45, .4, z=.0); [prop('shrub_04', x, y, h, x, z=0) for x, y, h in ((-2.9, .5, 1.2), (4.6, .4, 1.1), (-3.0, 2.4, 1.5))]; lamp((.95, -.5, 2.9), 25, (1, .7, .4), .1)
    return (lambda t: cam((-3.4, -12.6, 1.4), (.45, 0, 3.7), 23)), .55
@shot
def b_vesy():
    global FENCE; FENCE = 0; #чик веса: дом на тросах в метре от земли, вещи летят из окна
    sky('scythian_tombs_2', .30, 150, 3, (.62, .72, 1.15)); sun(-125, 20, 1.6, (.62, .74, 1), .04); e = houseB(base=False); e.location = (0, 0, 1.6); e.rotation_euler = (0, .07, -.15); q = lambda x, y, z: tuple(e.matrix_basis @ Vector((x, y, z))); balloons([q(-1.4, 1, 7), q(1.4, 1, 7), q(0, 5, 8)], [((-2.6, 0, 15.2), 2.3), ((2.8, .6, 14.6), 2.1), ((.2, 3, 18.4), 2.6)], 330, r=.28); town(); glb('dach', -1.6, -6.6, .5, .5, z=0)
    c = prop('GothicCabinet_01', 0, 0, 1.7, 0, z=0); c.location = (-2.1, -2.7, 4.2); c.rotation_euler = (.6, .9, .4); a = prop('ArmChair_01', 0, 0, .95, 0, z=0); a.location = (-3.0, -3.0, .05); a.rotation_euler = (0, .35, .7); k = prop('dining_chair_02', 0, 0, 1.0, 0, z=0); k.location = (-1.1, -2.9, 2.2); k.rotation_euler = (1.2, .4, .2); prop('brass_pot_01', -2.0, -5.0, .3, 0, z=0)
    lamp((-3.5, -7, 5), 900, (1, .70, .42), .8); lamp((3.5, -5, 1.2), 260, (1, .72, .45), .6)
    return (lambda t: cam((-3.6, -11.8, 1.25), (-.1, 0, 7.2), 16.5)), .75

@shot
def b_krysha():                                                    # беда: тянули за крышу, улетела одна крыша
    sky('scythian_tombs_2', .30, 150, 3, (.70, .72, 1.05)); sun(-125, 16, 2.4, (1, .70, .48), .03); e = houseB(); up = link(bpy.data.objects.new('up', None))
    for o in list(e.children):
        if o.data and getattr(o.data, 'materials', None) and o.data.materials and o.data.materials[0].name.startswith('tinr') and o.location.x < 2.4: o.parent = up
    up.location = (.9, 0, 3.3); up.rotation_euler = (.05, .13, .12); w = lambda x, y, z: tuple(up.matrix_basis @ Vector((x, y, z))); balloons([w(-1.2, 1, 7), w(1.2, 1, 7), w(0, 5, 8.2)], [((-1.7, 0, 16.4), 1.9), ((3.6, .6, 15.6), 1.8), ((1.2, 3, 19.0), 2.1)], 300, r=.25); global FENCE; FENCE = 0; town(); glb('dach', -1.7, -7.2, .5, .4, z=0); lamp((-3, -7, 4.5), 700, (1, .72, .46), .7)
    return (lambda t: cam((-3.3, -11.6, 1.2), (.6, 0, 6.9), 16.5)), .7
@shot
def b_fin():                                                       # финал: дом криво сел в огороде у сестры
    sky('belfast_sunset_puresky', .85, 128, 12, (1, .86, .74)); sun(-135, 15, 4.2, (1, .68, .42)); e = houseB(base=False); e.location = (.6, 2, .15); e.rotation_euler = (.02, .10, -.2); gr = ph('gra', 'leafy_grass', (.8, .95, .5), .35, 1); bx((0, 40, -.15), (300, 200, .3), gr, bev=0); so = mt('so', (.10, .06, .035), 1, bump=1.2, sc_=7); ca = mt('cab', (.22, .42, .16), .6, bump=.5, sc_=12); R = random.Random(8)
    for j in range(5):
        bx((-5.2 + j * 1.15 - 0, -3.2, .06), (.72, 5.6, .16), so, bev=.06)
        for i in range(8):
            x, y = -5.2 + j * 1.15, -5.6 + i * .68; ball((x, y, .24), .17 * R.uniform(.8, 1.1), ca); [ball((x + .17 * math.cos(a), y + .17 * math.sin(a), .19), (.15, .15, .035), ca, rot=(.6 * math.sin(a), -.6 * math.cos(a), 0)) for a in np.linspace(0, 6.28, 7)[:-1]]
    ph2 = ph('hs', 'oak_veneer_01', (.60, .22, .16), .9); bx((6.8, 5.0, 1.6), (4.2, 5, 3.2), ph2); wh = mt('whc', (.85, .82, .74), .5); gl = mt('glc', (1, .6, .25), .2, 1.4); [window((x, 2.5, 1.8), .9, 1.1, wh, gl, (2, 2), -.05) for x in (5.7, 7.6)]; tn = mt('tinc', (.32, .34, .37), .35, 0, .7); [bx((6.8 + q * 1.25, 5.0, 4.1), (3.0, 5.6, .06), tn, ry=q * .72) for q in (-1, 1)]; prism([(4.75, 3.2), (8.85, 3.2), (6.8, 4.95)], 2.5, 7.5, ph2)
    w_ = ph('fen', 'weathered_planks', (.95, .82, .66), .8); [bx((-7 + i * .30, 11, .6), (.24, .04, 1.2), w_) for i in range(60)]; ph3 = [prop('jacaranda_tree' if 0 else 'shrub_04', x, y, h, x, z=0) for x, y, h in ((3.8, 1.2, 1.2), (-6.5, 9, 2.2), (9.6, 1.6, 1.3))]; glb('dach', .6, -6.4, .5, .3, z=0); q = lambda x, y, z: tuple(e.matrix_basis @ Vector((x, y, z))); balloons([q(-1.4, 1, 7), q(1.4, 1, 7), q(0, 5, 8)], [((-2.2, 1, 11.6), 1.2), ((2.8, 1.6, 10.9), 1.0), ((1.2, 4, 13.2), 1.3)], 90, r=.24)
    return (lambda t: cam((-3.2, -12.8, 1.7), (.9, 1, 4.3), 20)), .5

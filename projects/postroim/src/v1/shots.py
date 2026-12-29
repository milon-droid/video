"""«Построим и проверим»: два своих дома. A — кирпичный дом под Рождество (осада воров), B — узкий зелёный дом бабы Нюры (полёт на шарах).
Запуск: SHOTS=.../shots.py python3 ../yurta/src/film.py <план> <папка> 1. Метры, фасад смотрит на -y."""
SH = {}
def shot(f): SH[f.__name__] = f; return f
RN = random.Random(5)
def mt(n, col, r=.7, em=0, metal=0, bump=0, sc_=6):
    m, T, b = _mat(n, r, col, metal)
    if em: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = em
    if bump: N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = sc_; z.inputs['Detail'].default_value = 7; L.new(g.outputs['Position'], z.inputs['Vector']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .05; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal'])
    return m
def ph(n, img, tint, k=.6, r=.8, bump=.5):                          # снимок материала × оттенок, по мировым координатам
    m, T, b = _mat(n, r); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/{img}_d.jpg', True); i.projection = 'BOX'; i.projection_blend = .06; L.new(mp.outputs[0], i.inputs[0])
    v = N.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = tint; L.new(i.outputs[0], v.inputs[0]); L.new(v.outputs[0], b.inputs['Base Color']); w = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], w.inputs[0]); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .012; L.new(w.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal']); return m
def bx(c, s, m, rz=0, rx=0, ry=0, bev=.01): o = box(c, s, m, 0, bev); o.rotation_euler = (rx, ry, rz); return o
def bar(a, b, w, d, m):                                            # брус между точками
    a, b = Vector(a), Vector(b); o = box((a + b) / 2, (w, d, (b - a).length), m, 0, .008); o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); return o
def poly(V, F, m, name='pl'): return mesh(name, V, F, m, False)
def prism(P2, y0, y1, m):                                          # фигура (x,z), вытянутая по y
    n = len(P2); return poly([(x, y0, z) for x, z in P2] + [(x, y1, z) for x, z in P2], [tuple(range(n))[::-1], tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], m)
def wall(a, b, z0, z1, H_, m, th=.3):                              # стена от a до b с проёмами H_ = [(центр вдоль, центр z, ширина, высота)]
    a, b = Vector((*a, 0)), Vector((*b, 0)); L_ = (b - a).length; d = (b - a).normalized(); rz = math.atan2(d.y, d.x); xs = sorted({0, L_, *[q for c, _, w, _ in H_ for q in (c - w / 2, c + w / 2)]})
    for p, q in zip(xs, xs[1:]):
        hs = sorted((z - h / 2, z + h / 2) for c, z, w, h in H_ if c - w / 2 < (p + q) / 2 < c + w / 2); e = z0
        for l, u in hs + [(z1, z1)]:
            if l - e > .01: k = a + d * (p + q) / 2; box((k.x, k.y, (e + l) / 2), (q - p, th, l - e), m, rz, .001)
            e = u
def window(c, w, h, fr, gl, n=(2, 3), y=-.16, sill=None):          # окно лицом на -y
    x, yy, z = c; bx((x, yy + .05, z), (w, .02, h), gl); [bx((x + s * w / 2, yy + y, z), (.09, .10, h + .18), fr) for s in (-1, 1)]; [bx((x, yy + y, z + s * h / 2), (w + .18, .11, .09), fr) for s in (-1, 1)]
    [bx((x - w / 2 + w * i / n[0], yy + y + .08, z), (.035, .05, h), fr) for i in range(1, n[0])]; [bx((x, yy + y + .08, z - h / 2 + h * i / n[1]), (w, .05, .035), fr) for i in range(1, n[1])]; bx((x, yy + y - .05, z - h / 2 - .07), (w + .3, .22, .06), sill or fr)
def snowground(H2, m, r=60, n=170): X = np.linspace(-r, r, n); Y = np.linspace(-r * .7, r * 1.6, n); mesh('sn', [(x, y, H2(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], m)
def spruce(x, y, h, g, s, seed=0):                                 # ёлка: ярусы лап со снегом
    R = random.Random(seed); tube([(x, y, 0), (x, y, h * .95)], .05 * h / 4, BRK)
    for i in range(int(h * 5.5)):
        u = i / (h * 5.5); r = (1 - u) ** .9 * h * .27 + .08; z = h * (.10 + .88 * u); n = int(9 + 12 * (1 - u)); V, F = [], []
        for j in range(n):
            a = 2 * pi * (j + R.random()) / n; q = r * R.uniform(.75, 1.12); w = .17 * r + .06; k = len(V); V += [(x, y, z + .12), (x + math.cos(a - w / r * .8) * q * .7, y + math.sin(a - w / r * .8) * q * .7, z - .16 * r), (x + math.cos(a) * q, y + math.sin(a) * q, z - .34 * r), (x + math.cos(a + w / r * .8) * q * .7, y + math.sin(a + w / r * .8) * q * .7, z - .16 * r)]; F += [(k, k + 1, k + 2, k + 3)]
        poly(V, F, g); V2 = [(p[0] * .985 + x * .015, p[1] * .985 + y * .015, p[2] + .035) for p in V]; R.random() < .8 and poly([(x + (p[0] - x) * .82, y + (p[1] - y) * .82, p[2]) for p in V2], [f for f in F if R.random() < .62], s)
def bulbs(P_, m, r=.045):                                          # гирлянда вдоль ломаной
    for a, b in zip(P_, P_[1:]):
        a, b = Vector(a), Vector(b); n = max(2, int((b - a).length / .34)); W = []
        for i in range(n + 1):
            u = i / n; p = a.lerp(b, u) - Vector((0, 0, .10 * math.sin(pi * ((i % 4) / 4)))); W.append(p)
            if i < n: bpy.ops.mesh.primitive_uv_sphere_add(segments=8, ring_count=6, radius=r, location=p); o = bpy.context.object; o.data.materials.append(m[i % len(m)])
        tube(W, .008, BRK)
BRK = mt('dark', (.045, .03, .022), .8)
def ball(c, s, m, sub=3, rot=(0, 0, 0)): bpy.ops.mesh.primitive_uv_sphere_add(segments=36, ring_count=20, radius=1, location=c, rotation=rot); o = bpy.context.object; o.scale = s if isinstance(s, tuple) else (s,) * 3; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
# ---------- вор: круглый, в шапке с помпоном (свой персонаж «Пончик»)
def thief(x, y, z, rz=0, lean=0., arms='up', s=1.):
    e = link(bpy.data.objects.new('vor', None)); b = set(sc.objects); co = mt('coat', (.05, .10, .19), .9, bump=.5, sc_=30); sk = mt('skin', (.70, .40, .27), .5); hat = mt('hat', (.62, .20, .03), .95, bump=.8, sc_=45); bl = mt('boot', (.03, .025, .02), .4); wh = mt('eye', (.9, .9, .88), .2); sf = mt('scarf', (.70, .55, .12), .95, bump=.7, sc_=40)
    ball((0, 0, .72), (.40, .34, .46), co); ball((0, -.02, 1.36), (.25, .24, .25), sk); ball((0, .01, 1.47), (.268, .262, .20), hat); bpy.ops.mesh.primitive_torus_add(major_radius=.245, minor_radius=.05, location=(0, 0, 1.43)); o = bpy.context.object; o.data.materials.append(hat); ball((0, .02, 1.71), .085, wh); bpy.ops.mesh.primitive_torus_add(major_radius=.21, minor_radius=.075, location=(0, 0, 1.13)); bpy.context.object.data.materials.append(sf)
    for q in (-1, 1):
        ball((q * .095, -.215, 1.375), .062, wh); ball((q * .09, -.268, 1.375), .026, bl); bar((q * .15, -.255, 1.475 + .02), (q * .045, -.27, 1.46 - .0 + (.03 if arms == 'up' else -.02)), .022, .022, bl)
        tube([(q * .17, 0, .38), (q * .19, -.02, .10)], .105, bl); ball((q * .20, -.09, .06), (.105, .19, .075), bl)
        A_ = [(q * .33, 0, .98), (q * .60, -.06, 1.16), (q * .66, -.12, 1.50)] if arms == 'up' else [(q * .33, 0, .98), (q * .47, -.16, .74), (q * .26, -.38, .78)]; tube(A_, .085, co); [ball(p, .088, co) for p in A_[:2]]; ball(A_[2], .10, hat)
    ball((0, -.265, 1.31), .048, mt('nose', (.75, .22, .15), .4)); ball((0, -.225, 1.225), (.055, .03, .045 if arms == 'up' else .012), bl)
    for o in set(sc.objects) - b:
        if o.parent is None: o.parent = e
    e.location = (x, y, z); e.rotation_euler = (lean, 0, rz); e.scale = (s,) * 3; return e
# ---------- ДОМ A
def houseA(cut=False, stage=9):
    br = ph('br', 'red_brick_03', (1.25, .92, .62), .7); gr = ph('gr', 'oak_veneer_01', (.10, .26, .19), .8, .5, .2); cr = mt('cream', (.80, .72, .56), .85, bump=.35, sc_=14); sl = ph('sl', 'roof_slates_02', (.55, .60, .70), .5); st_ = ph('st', 'rustic', (1, 1, 1)) if 0 else mt('stone', (.42, .40, .37), .9, bump=.7, sc_=5); sn = SNOW(); gl = mt('gl', (1, .50, .16), .3, 1.05); wh = mt('wh', (.78, .75, .66), .5); dr = ph('dr', 'oak_veneer_01', (.55, .10, .06), .9, .4, .3)
    G = [(1.35, 1.75, 1.3, 1.6), (3.5, 1.75, 1.3, 1.6)]; U = [(1.35, 4.65, 1.1, 1.35), (3.5, 4.65, 1.1, 1.35)]
    bx((0, 3.5, .12), (11.6, 7.6, .5), st_)
    if not cut:                                                    # главный корпус x -1..5.5
        wall((-1, 0), (5.5, 0), .3, 6, [(4.5, 1.75, 1.3, 1.6), (1.95, 4.65, 1.1, 1.35), (4.5, 4.65, 1.1, 1.35)], br); [window((x, 0, z), w, h, wh, gl) for x, z, w, h in ((3.5, 1.75, 1.3, 1.6), (.95, 4.65, 1.1, 1.35), (3.5, 4.65, 1.1, 1.35))]
    [wall(a, b, .3, 6, [], br) for a, b in (((5.5, 0), (5.5, 7)), ((-5.5, 7), (5.5, 7)), ((-5.5, -1.2), (-5.5, 7)))]
    # крыша главного корпуса: конёк вдоль x
    for q in (-1, 1): L_ = math.hypot(4.1, 3.9); a = math.atan2(3.9, 4.1); bx((2.4, 3.5 + q * 2.05, 7.85), (7.4, L_ + .3, .16), sl, rx=-q * a); (q < 0 or 1) and bx((2.4, 3.5 + q * 1.95, 8.06), (7.1, L_ * .86, .20), sn, rx=-q * a, bev=.09)
    prism([(-.35, 6), (7.35, 6), (3.5, 9.65)], 0, .01, br) if 0 else poly([(5.5, -.2, 6), (5.5, 7.2, 6), (5.5, 3.5, 9.6)], [(0, 1, 2)], br)
    # левый фронтон x -5.5..-1, выступает вперёд
    if not cut:
        wall((-5.5, -1.2), (-1, -1.2), .3, 3.2, [(2.25, 1.7, 2.5, 1.7)], br); wall((-5.5, -1.2), (-1, -1.2), 3.2, 6, [(2.25, 4.6, 1.7, 1.4)], cr); window((-3.25, -1.2, 4.6), 1.7, 1.4, gr, gl, (3, 3)); poly([(-5.7, -1.34, 6), (-.8, -1.34, 6), (-3.25, -1.34, 10.0)], [(0, 1, 2)], cr)
        for q in (-1, 0, 1): a = q * .75; c = (-3.25 + q * 1.02, -1.75 + abs(q) * .28, 1.7); bx(c, (1.05, .04, 1.6), gl, rz=a); [bx((c[0] + s * .5 * math.cos(a), c[1] + s * .5 * math.sin(a) - .03, 1.7), (.09, .09, 1.75), wh) for s in (-1, 1)]; [bx((c[0], c[1] - .03, 1.7 + k), (1.05, .06, .05), wh, rz=a) for k in (-.8, .25, .8)]; bx((c[0], c[1] + .05, .58), (1.12, .25, .62), br, rz=a)
        prism([(-5.0, 2.62), (-1.5, 2.62), (-2.0, 3.25), (-4.5, 3.25)], -2.05, -1.1, sl); bx((-3.25, -1.75, 3.0), (3.1, .75, .16), sn, rx=.5, bev=.07)
        for a, b in (((-5.4, 3.25), (-1.1, 3.25)), ((-5.4, 6.0), (-1.1, 6.0)), ((-5.4, 3.2), (-5.4, 6)), ((-1.1, 3.2), (-1.1, 6)), ((-4.35, 3.2), (-4.35, 6)), ((-2.15, 3.2), (-2.15, 6)), ((-5.4, 3.3), (-4.4, 5.9)), ((-1.1, 3.3), (-2.1, 5.9)), ((-3.25, 6), (-3.25, 9.7)), ((-4.5, 7.4), (-2.0, 7.4)), ((-4.4, 6), (-3.3, 7.4)), ((-2.1, 6), (-3.2, 7.4))): bar((a[0], -1.38, a[1]), (b[0], -1.38, b[1]), .17, .08, gr)
    for q in (-1, 1): L_ = math.hypot(2.45, 4.0); a = math.atan2(4.0, 2.45); bx((-3.25 + q * 1.35, 2.9, 7.95), (L_ + .45, 8.9, .15), sl, ry=q * a); bx((-3.25 + q * 1.42, 2.9, 8.05), (L_ * .85, 8.6, .18), sn, ry=q * a, bev=.08); cut or bar((-3.25, -1.62, 10.15), (-3.25 + q * 2.75, -1.62, 5.65), .24, .10, gr)
    # труба, крыльцо с круглой дверью
    bx((5.95, 3.2, 5.2), (.9, 1.5, 10.4), br); bx((5.95, 3.2, 10.5), (1.1, 1.7, .22), st_); bx((5.95, 3.2, 10.68), (1.05, 1.6, .14), sn, bev=.06); [tube([(5.95, 3.2 + q * .35, 10.6), (5.95, 3.2 + q * .35, 11.2)], .16, st_) for q in (-1, 1)]
    return gl, wh, gr, br, sn, dr, st_
def SNOW(): return mt('snow', (.80, .84, .92), .75, bump=.35, sc_=2.2)
def night(e=1.):                                                   # синий вечер: небо, луна
    sky('belfast_sunset_puresky', .16 * e, 128, 3, (.42, .62, 1.25)); sun(-60, 34, .9 * e, (.55, .70, 1), .03)
HS = lambda x, y: .16 * noise.noise(Vector((x / 4, y / 4, 2))) + .35 * noise.noise(Vector((x / 17, y / 17, 5))) * min(max((math.hypot(x, y - 3) - 9) / 6, 0), 1) - .02
def yardA(gl):
    sn = SNOW(); snowground(HS, sn); g = mt('fir', (.018, .055, .035), .9); [spruce(x, y, h, g, sn, i) for i, (x, y, h) in enumerate(((-9.5, 2, 8), (10.2, 1.5, 9.5), (-13.5, 9, 11), (14, 10, 12), (8.4, -5.8, 3.4), (-8.2, -5.2, 2.6), (-19, 16, 13), (20, 18, 13), (1, 22, 13), (-7, 19, 12), (9, 20, 14)))]
    C4 = [mt(f'g{i}', c, .3, 9) for i, c in enumerate(((1, .10, .05), (1, .62, .15), (.10, .55, 1), (.15, .85, .25)))]; return sn, C4
def porch(gl, wh, gr, br, sn, dr, st_, open_=0):                   # арка справа от фронтона
    X = -.0
def hookA(kind):
    night(); m = houseA(); sn, C4 = yardA(m[0]); gl, wh, gr, br, _, dr, st_ = m
    bx((5.0, -.5, .2), (.01, .01, .01), st_); [lamp((x, -2.4, 1.6), 55, (1, .55, .25), .5) for x in (-3.2, 1, 3.6)]
    bulbs([(-6.0, -1.75, 5.75), (-3.25, -1.75, 10.1), (-.5, -1.75, 5.75)], C4, .062); bulbs([(-.6, -.55, 5.95), (5.7, -.55, 5.95)], C4, .062)
    return gl, wh, gr, br, sn, dr, st_, C4
def door(x, y, wh, dr, gr, st_, ang=0, w=1.15):                    # дверь: низ прямой, верх полукругом
    P2 = [(-w / 2, 0), (w / 2, 0)] + [(w / 2 * math.cos(a), 1.65 + w / 2 * math.sin(a)) for a in np.linspace(0, pi, 14)]; o = prism(P2, -.04, .04, dr); o.location = (x, y, .38); o.rotation_euler = (0, 0, ang)
    for i in range(15): a = pi * i / 14; bx((x + (w / 2 + .15) * math.cos(a), y - .05, .38 + 1.65 + (w / 2 + .15) * math.sin(a)), (.26, .3, .19), st_, ry=-a, bev=.03)
    [bx((x + q * (w / 2 + .15), y - .05, .38 + .13 + k * .27), (.27, .3, .25), st_, bev=.03) for q in (-1, 1) for k in range(6)]; ball((x + .4, y - .09, 1.35), .05, mt('br', (.8, .5, .15), .25, 0, 1)); return o
@shot
def a_dom():                                                       # дом A снаружи
    gl, wh, gr, br, sn, dr, st_, C4 = hookA(0); door(.95, -.2, wh, dr, gr, st_); [bx((.95, -.75 - i * .36, .30 - i * .13), (2.1, .42, .16), sn, bev=.05) for i in range(3)]; wreath((.95, -.30, 1.95), .24, C4); thief(-4.9, -6.6, -.02, 2.75, .10, 'x', 1.0)
    for i in range(16): ball((-9.5 + i * .30 - .0, -10.6 + i * .26 + (.13 if i % 2 else -.13), HS(-9.5 + i * .3, -10.6 + i * .26) + .03), (.10, .17, .04), mt('st', (.30, .36, .50), .9))
    return (lambda t: cam((-5.6, -17.5, 1.6), (.15, 0, 4.75), 29)), .9
def wreath(c, r, C4):
    g = mt('wr', (.02, .08, .035), .9, bump=1, sc_=60); bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.07, location=c, rotation=(pi / 2, 0, 0)); bpy.context.object.data.materials.append(g); [ball((c[0] + r * math.cos(a), c[1] - .07, c[2] + r * math.sin(a)), .03, C4[0]) for a in np.linspace(0, 6.28, 9)[:-1]]
@shot
def a_huk():                                                       # хук: с крутой крыши на вора съезжает снег
    gl, wh, gr, br, sn, dr, st_, C4 = hookA(1); door(.95, -.2, wh, dr, gr, st_); wreath((.95, -.30, 2.0), .22, C4); [bx((.95, -.95 - i * .5, .26 - i * .10), (2.6, .6, .16), sn, bev=.05) for i in range(3)]
    thief(.85, -1.75, .33, .35, .16, 'up', 1.05); lamp((2.4, -3.6, 3.4), 160, (1, .62, .32), .3); lamp((.2, -3.8, 2.6), 60, (.5, .7, 1), .6)
    R = random.Random(3); [ball((.98 + R.gauss(0, .42) * (1.25 - .1 * k / 8), -1.75 + R.gauss(0, .25), 2.45 + k * .062 + R.uniform(-.05, .05)), (R.uniform(.05, .13 + .004 * k), R.uniform(.05, .13 + .004 * k), R.uniform(.05, .12 + .003 * k)), sn) for k in range(58)]; ball((.72, -1.76, 2.26), (.36, .34, .17), sn); [ball((.85 + math.cos(a) * R.uniform(.5, 1.1), -1.9 + math.sin(a) * R.uniform(.3, .7), .42 + R.random() * 1.3), R.uniform(.02, .06), sn) for a in np.linspace(0, 6.28, 26)]
    return (lambda t: cam((-.75, -5.35, 1.15), (.98, -1.5, 1.78), 27)), .9
@shot
def a_razrez():                                                    # разрез: комнаты
    night(1.2); gl, wh, gr, br, sn, dr, st_ = houseA(cut=True); snowground(HS, sn); fl = ph('fl', 'wood_floor_deck', (.95, .62, .38), .8, .4); W_ = [mt(f'w{i}', c, .9) for i, c in enumerate(((.50, .16, .10), (.13, .30, .27), (.62, .47, .24), (.20, .27, .42), (.46, .33, .42), (.34, .33, .30)))]
    X = [-5.35, -1.6, 1.9, 5.35]
    for j, z in enumerate((.36, 3.15)):
        for i in range(3):
            a, b = X[i], X[i + 1]; k = j * 3 + i; bx(((a + b) / 2, 3.4, z), (b - a, 6.9, .14), fl); bx(((a + b) / 2, 6.8, z + 1.38), (b - a, .06, 2.66), W_[k]); [bx((q, 3.4, z + 1.38), (.12, 6.9, 2.66), W_[k]) for q in (a, b)]; lamp(((a + b) / 2, 2.2, z + 2.1), 420, (1, .68, .40), .3); bx(((a + b) / 2, 6.74, z + .5), (b - a - .1, .05, .85), wh if k % 2 else gr)
    bx((0, 3.4, 5.98), (11, 7, .16), fl); [bx((0, -.02, z), (11.0, .10, .20), wh) for z in (.36, 3.15, 5.98)]; [bx((q, -.02, 3.15), (.16, .10, 5.8), wh) for q in X]
    prop('Sofa_01', -3.6, 4.8, .95, 0, z=.43); prop('ArmChair_01', -2.3, 2.6, 1.0, -.8, z=.43); bx((-4.9, 3.0, 1.05), (.6, 1.6, 1.25), br); bx((-4.58, 3.0, .85), (.05, .9, .7), gl); spruce(-2.6, 5.4, 2.4, mt('fir2', (.03, .13, .06), .9), sn, 3) if 0 else None
    prop('dining_table', 3.6, 3.6, .8, 0, z=.43); [prop('dining_chair_02', x, y, 1.0, r, z=.43) for x, y, r in ((2.7, 2.6, 0), (4.5, 2.6, 0), (2.7, 4.7, 3.14), (4.5, 4.7, 3.14))]
    for i in range(12): bx((-1.0 + i * .22, 5.6, .55 + i * .225), (.24, 1.3, .06), fl); bx((-1.0 + i * .22, 4.93, .95 + i * .225), (.035, .035, .85), wh)
    bar((-1.1, 4.93, 1.35), (1.55, 4.93, 4.05), .06, .06, dr); prop('vintage_grandfather_clock_01', -1.0, 4.0, 2.0, .3, z=.43)
    prop('GothicCabinet_01', -4.4, 6.2, 2.1, 0, z=3.22); bed((-2.8, 4.4, 3.22), wh, W_[0]); bed((3.7, 4.4, 3.22), wh, W_[3]); prop('wooden_bookshelf_worn', .1, 6.3, 2.0, 0, z=3.22); prop('Rockingchair_01', .8, 3.4, 1.0, .5, z=3.22)
    [bx((-3.25, 6.6, 7.2 + i * .28), (4.0 - i * .42, .06, .27), fl) for i in range(9)]; lamp((-3.25, 2.5, 7.4), 260, (1, .68, .40), .2); prop('treasure_chest', -3.9, 2.2, .6, .4, z=6.08); prop('wooden_ladder', -2.6, 3.6, 1.5, .4, z=6.08)
    thief(-.5, 1.1, .43, .5, 0, 'x', .95); prop('wooden_bucket_01', 1.15, 4.6, .34, 0, z=3.23); lamp((0, -7, 4), 260, (.55, .7, 1), 2)
    return (lambda t: cam((-1.9, -17.5, 4.3), (.15, 2, 4.95), 30)), 1.0
def bed(p, wh, m): x, y, z = p; bx((x, y, z + .25), (1.35, 2.1, .3), wh, bev=.03); bx((x, y - .15, z + .48), (1.42, 1.8, .24), m, bev=.09); ball((x, y + .75, z + .58), (.42, .24, .13), wh); bx((x, y + 1.08, z + .65), (1.45, .08, 1.1), wh, bev=.03)
@shot
def a_stroy():                                                     # стройка: слои стены
    night(2.6); sn = SNOW(); snowground(HS, sn); pi_ = ph('pine', 'oak_veneer_01', (1.35, .95, .55), .9); ply = ph('ply', 'plywood', (1, .78, .5), .4); br = ph('br', 'red_brick_03', (1.25, .92, .62), .7); wrap = mt('wrap', (.55, .66, .74), .5, bump=.5, sc_=3); wool = mt('wool', (.85, .52, .20), 1, bump=1, sc_=22); stn = mt('stone', (.42, .40, .37), .9, bump=.7, sc_=5); gy = mt('gyp', (.72, .70, .66), .8)
    bx((0, .1, .10), (6.6, 1.3, .55), stn); [bx((-2.95 + i * .4, .35, 1.75), (.05, .15, 2.7), pi_) for i in range(16)]; [bx((0, .35, z), (6.1, .15, .06), pi_) for z in (.42, 3.08)]; [bx((-2.55 + i * .4 - .2 + .0, .36, 1.75), (.345, .12, 2.6), wool, bev=.03) for i in range(6, 14)]
    bx((1.05, .25, 1.6), (4.0, .03, 2.35), ply) if 0 else [bx((x, .255, z), (1.2, .025, h), ply) for x, z, h in ((.3, 1.0, 1.2), (1.52, 1.0, 1.2), (2.4, 1.0, 1.2), (.9, 2.2, 1.15), (2.1, 2.2, 1.15))]; bx((1.75, .23, 1.35), (2.4, .012, 1.9), wrap); R = random.Random(2)
    for r in range(17):
        x = 3.05 - (.12 if r % 2 else 0)
        while x > 1.15 + r * .055 + R.uniform(-.1, .1): bx((x, .08, .44 + r * .083), (.225, .10, .070), br, bev=.006); x -= .24
    bx((-.2, -1.6, .30), (1.2, .9, .12), pi_); [bx((-.65 + (i % 5) * .23, -1.9 + (i // 5 % 6) * .115, .40 + (i // 30) * .076), (.215, .10, .068), br, bev=.006) for i in range(150)]; thief(-1.95, -.95, 0, .35, 0, 'up', .92); lamp((-2, -5, 4), 420, (1, .74, .48), .8); lamp((3, -4, 1.5), 120, (1, .7, .42), .5)
    return (lambda t: cam((-1.6, -6.6, 1.7), (.25, 0, 1.55), 24)), .7
@shot
def a_fin():                                                       # финал: вор в сугробе вниз головой, таймер дотикал
    gl, wh, gr, br, sn, dr, st_, C4 = hookA(2); door(.95, -.2, wh, dr, gr, st_); wreath((.95, -.30, 2.0), .24, C4); e = thief(-.9, -5.4, 1.42, .4, 0, 'up', 1.); e.rotation_euler = (pi - .15, .12, .4); ball((-.9, -5.4, .05), (1.25, 1.1, .62), sn); ball((-.2, -5.7, .0), (.7, .6, .35), sn); ball((-1.75, -5.2, .0), (.6, .6, .3), sn)
    [ball((-.9 + math.sin(i * 2.4) * 1.5, -5.9 + math.cos(i * 2.4) * .9, .06), .05 + .05 * (i % 3), sn) for i in range(22)]; lamp((-3, -8, 2.5), 240, (1, .66, .36), .4)
    return (lambda t: cam((-2.2, -9.4, .95), (-.55, -3, 1.95), 25)), .9
exec(open(os.path.dirname(os.environ['SHOTS']) + '/shary.py').read())

"""Дом A: кирпич поштучно, тёмно-зелёный фахверк, круглая дверь, эркер с ёлкой. Зимний вечер."""
FEET = []
def Hs(x, y):                                                      # снег: наст, надувы у стен, расчищенная дорожка, следы
    h = .05 * noise.noise(Vector((x / 1.3, y / 1.3, 2))) + .14 * noise.noise(Vector((x / 4.5, y / 4.5, 5))) + .34 * math.exp(-((y + .9) / 1.1) ** 2) * (abs(x) < 7) * (.7 + .5 * noise.noise(Vector((x / 1.7, 1, 1)))) + .10
    p = math.exp(-((x - .95 - .5 * math.sin(y * .28)) / .62) ** 4) * (y < 0); h = h * (1 - .92 * p) + .02 * p * noise.noise(Vector((x * 5, y * 5, 0))) + .16 * math.exp(-((abs(x - .95 - .5 * math.sin(y * .28)) - .95) / .25) ** 2) * (y < -.6)
    for fx, fy, a in FEET:
        dx, dy = x - fx, y - fy
        if abs(dx) < .3 and abs(dy) < .3: u = dx * math.cos(a) + dy * math.sin(a); v = -dx * math.sin(a) + dy * math.cos(a); d = (u / .17) ** 2 + (v / .075) ** 2; h += -.10 * math.exp(-d ** 2) + .025 * math.exp(-(d - 2.2) ** 2)
    return h
def snowmat():
    m, T, b = _mat('snow', .62, (.80, .85, .93)); N, L = T.nodes, T.links; b.inputs['Subsurface Weight'].default_value = .22; b.inputs['Subsurface Radius'].default_value = (.05, .08, .12); b.inputs['Subsurface Scale'].default_value = .5; g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 16; z.inputs['Detail'].default_value = 10; z.inputs['Roughness'].default_value = .7; L.new(g.outputs['Position'], z.inputs['Vector']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = .55; p.inputs['Distance'].default_value = .035; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal']); return m
def slab(A_, B_, C_, D_, th, m, n=70, k=46, seed=0, lip=.10):      # снежная шапка на скате ABCD (AB — нижний край), край свисает и рваный
    A_, B_, C_, D_ = map(Vector, (A_, B_, C_, D_)); N_ = (B_ - A_).cross(D_ - A_).normalized(); N_ = N_ if N_.z > 0 else -N_; V = []
    for j in range(k + 1):
        for i in range(n + 1):
            u, v = i / n, j / k; q = noise.noise(Vector((u * 9, seed, 3))) + .5 * noise.noise(Vector((u * 26, seed, 8))); vv = v - (1 - v) ** 6 * lip * (1 + 1.1 * q); p = (A_.lerp(B_, u)).lerp(D_.lerp(C_, u), vv); e = min(1, min(u, 1 - u) * 26, v * 15, (1 - v) * 30); t = th * (max(e, 0) ** .45) * (1 + .5 * noise.noise(p * .8 + Vector((seed, 0, 0))) + .18 * noise.noise(p * 3)); V.append(p + N_ * (t + .004) - Vector((0, 0, .05 * (1 - v) ** 10)))
    return poly(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)], m, True)
def cap(x, y, z, w, d, th, m): n = 14; V = [(x + (i / n - .5) * w, y + (j / 5 - .5) * d, z + th * (max(0, min(1, min(i, n - i) / 1.6, min(j, 5 - j) / 1.1)) ** .5) * (1 + .35 * noise.noise(Vector((x + i * .3, y + j, z))))) for j in range(6) for i in range(n + 1)]; return poly(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(5) for i in range(n)], m, True)
def icicles(a, b, m, n=40, seed=1, L_=.34):
    R = random.Random(seed); a, b = Vector(a), Vector(b)
    for _ in range(n): p = a.lerp(b, R.random()); l = L_ * R.random() ** 1.8 + .04; r = .008 + .022 * l / L_; V = [(p.x + r * math.cos(t), p.y + r * math.sin(t), p.z) for t in np.linspace(0, 2 * pi, 7)[:-1]] + [(p.x, p.y, p.z - l)]; poly(V, [(i, (i + 1) % 6, 6) for i in range(6)], m, True)
def brickmat(n, tints):                                            # кирпич: у каждого свой оттенок обжига
    m, T, b = _mat(n, .86); N, L = T.nodes, T.links; oi = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements; e[0].color = (*tints[0], 1); e[1].position = 1 / len(tints); e[1].color = (*tints[1 % len(tints)], 1)
    for i, c in enumerate(tints[2:], 2): z = e.new(i / len(tints)); z.color = (*c, 1)
    L.new(oi.outputs['Random'], r.inputs[0]); g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 22; z.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], z.inputs['Vector']); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .3; mr.inputs[2].default_value = .7; mr.inputs[3].default_value = .6; mr.inputs[4].default_value = 1.3; L.new(z.outputs[0], mr.inputs[0]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(r.outputs[0], s.inputs[0]); L.new(mr.outputs[0], s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = .7; p.inputs['Distance'].default_value = .012; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal']); return m
def bmesh_brick(m):                                                # кирпич с побитыми рёбрами
    if 'br' not in CU: o = box((0, 0, 0), (.222, .11, .066), m, 0, .007); bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); me.use_fake_user = True; bpy.data.objects.remove(o); CU['br'] = me
    return CU['br']
def masonry(x0, x1, y, z0, z1, H_, m, mor, seed=1, arch=()):       # перевязка вполкирпича; над окнами ряд стоймя
    R = random.Random(seed); xs = sorted({x0, x1, *[q for c, _, w, _ in H_ for q in (c - w / 2, c + w / 2)]}); bm = bmesh_brick(m)
    for p, q in zip(xs, xs[1:]):
        e = z0
        for l, u in sorted((z - h / 2, z + h / 2) for c, z, w, h in H_ if c - w / 2 < (p + q) / 2 < c + w / 2) + [(z1, z1)]:
            if l - e > .01: cu(((p + q) / 2, y + .16, (e + l) / 2), (q - p, .24, l - e), mor)
            e = u
    N_ = max(2, round((x1 - x0) / .234)); st_ = (x1 - x0) / N_; f = st_ / .234
    for r in range(int((z1 - z0) / .077)):
        z = z0 + .038 + r * .077
        for x, k in ([(x0 + (i + .5) * st_, 1) for i in range(N_)] if r % 2 == 0 else [(x0 + st_ / 4, .47)] + [(x0 + i * st_, 1) for i in range(1, N_)] + [(x1 - st_ / 4, .47)]):
            ok = not any(abs(x - c) < w / 2 + .10 and abs(z - cz) < h / 2 + .03 for c, cz, w, h in H_) and not any(abs(x - c) < w / 2 + .16 and 0 < z - (cz + h / 2) < .25 for c, cz, w, h in H_) and not any(math.hypot(x - ax, max(z - az, 0)) < ar for ax, az, ar in arch)
            if ok: o = link(bpy.data.objects.new('k', bm)); o.location = (x, y + R.uniform(-.006, .006), z); o.rotation_euler = (R.uniform(-.012, .012), R.uniform(-.006, .006), R.uniform(-.012, .012)); o.scale = (k * f, 1, 1)
    for c, cz, w, h in H_:
        if h > 2: continue
        n = int((w + .3) / .077)
        for i in range(n): o = link(bpy.data.objects.new('k', bm)); a = (i - (n - 1) / 2) * .012; o.location = (c + (i - (n - 1) / 2) * .077, y - .012, cz + h / 2 + .13); o.rotation_euler = (0, pi / 2 + a, 0)
def slates(A_, B_, D_, m, rows=5, seed=3):                         # нижние ряды сланца на скате
    R = random.Random(seed); A_, B_, D_ = map(Vector, (A_, B_, D_)); X = (B_ - A_).normalized(); U = (D_ - A_).normalized(); N_ = X.cross(U); N_ = N_ if N_.z > 0 else -N_; W_ = (B_ - A_).length; M_ = Matrix((X, U, N_)).transposed() if X.cross(U).z > 0 else Matrix((-X, U, N_)).transposed()
    for r in range(rows):
        x = -.1 * (r % 2)
        while x < W_: w = R.uniform(.19, .30); o = cu(A_ + X * (x + w / 2) + U * (r * .21 + .10 + R.uniform(-.012, .012)) + N_ * (.012 + .008 * R.random()), (w - .012, .34, .016), m); o.rotation_euler = (M_ @ Matrix.Rotation(-.02, 3, 'X')).to_euler(); x += w
def lights(P_, C4, dark, r=.035, step=.26):
    for a, b in zip(P_, P_[1:]):
        a, b = Vector(a), Vector(b); n = max(2, int((b - a).length / step)); W_ = [a.lerp(b, i / n) - Vector((0, 0, .055 * math.sin(pi * ((i % 5) / 5)))) for i in range(n + 1)]; tube(W_, .007, dark); [(ball(p - Vector((0, 0, .05)), (r * .8, r * .8, r * 1.35), C4[i % 4]), ball(p, (.014, .014, .022), dark)) for i, p in enumerate(W_)]
def fir(x, y, h, seed=0, snow=None, z0=0, C4=None):               # ель: ветки с хвоей из тонких лезвий, снег лежит на лапах
    R = random.Random(seed); g = FIR[0]; V, F, V2, F2 = [], [], [], []; tube([(x, y, z0), (x, y, z0 + h)], .028 * h / 2, FIR[1])
    n = int(150 + 34 * h) if snow else 150
    for i in range(n):
        u = (i / n) ** .8; l = (1 - u) ** .85 * h * .31 + .05; z = z0 + h * (.07 + .92 * u); a = i * 2.39996 + R.uniform(-.2, .2); d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0)); q = lambda t: Vector((x, y, z)) + d * l * t + Vector((0, 0, -.34 * l * t + .16 * l * t * t))
        for k in range(int(9 + l * 13)):
            t = .10 + .90 * R.random(); p = q(t); sd = R.choice((-1, 1)); L_ = (.10 + .20 * l * (1 - t * .7)) * R.uniform(.7, 1.15); e = p + s * sd * L_ + d * L_ * .75 + Vector((0, 0, -.25 * L_ + R.uniform(-.03, .03))); w = .020 + .016 * h / 6; j = len(V); mid = (p + e) / 2; pp = (e - p).cross(Vector((0, 0, 1))).normalized() * w * 1.6; V += [p, mid + pp, e, mid - pp]; F.append((j, j + 1, j + 2, j + 3))
        if snow and R.random() < .8:
            j = len(V2); m_ = 5
            for t in range(m_ + 1): t /= m_; p = q(.25 + .78 * t); w = l * .20 * math.sin(pi * (.12 + .80 * t)); V2 += [p + s * w - Vector((0, 0, .04 * l)), p + Vector((0, 0, .035 + .06 * l * math.sin(pi * t))), p - s * w - Vector((0, 0, .04 * l))]
            F2 += [(j + 3 * t + c, j + 3 * t + c + 1, j + 3 * t + c + 4, j + 3 * t + c + 3) for t in range(m_) for c in (0, 1)]
        if C4 and i % 4 == 0: p = q(.95); ball(p, .022 if h < 3 else .05, C4[(i // 4) % 4])
    poly(V, F, g); snow and poly(V2, F2, snow, True)
FIR = [mt('hv', (.020, .052, .030), .85), mt('stv', (.05, .032, .02), .9)]
def zima(lit=1.):
    m = {}; m['sn'] = snowmat(); br = m['br'] = brickmat('brk', [(.24, .085, .05), (.31, .12, .07), (.19, .062, .042), (.36, .16, .095), (.27, .10, .055), (.13, .055, .045), (.33, .13, .065)]); mor = m['mor'] = mt('mor', (.34, .31, .27), .95, bump=.5, sc_=30, dist=.01); gr = m['gr'] = worn('tim', (.028, .085, .058), (.12, .10, .07), .60, 1.2, .2); pl = m['pl'] = mt('pla', (.66, .58, .43), .92, bump=.55, sc_=5, dist=.03); wh = m['wh'] = worn('whw', (.70, .67, .58), (.40, .32, .22), .66, 2, .05, .5); sl = m['sl'] = worn('slt', (.085, .095, .115), (.13, .13, .14), .5, 5, .35, .55); st = m['st'] = brickmat('stn', [(.36, .33, .29), (.28, .26, .24), (.42, .38, .32), (.32, .31, .30)]); m['dark'] = mt('dk', (.015, .013, .012), .5); m['ice'] = mt('ice', (.62, .74, .84), .08); gw = m['gw'] = glowwall(1.5 * lit); gl = m['gl'] = glass(); cl = m['cl'] = cloth('cur', (.62, .16, .09)); cl2 = m['cl2'] = cloth('cur2', (.68, .55, .36)); C4 = m['C4'] = [mt(f'l{i}', c, .3, 14) for i, c in enumerate(((1, .22, .06), (1, .55, .16), (1, .70, .30), (.95, .12, .06)))]
    Y = -.0; HM = [(3.55, 1.85, 1.15, 1.55), (1.05, 4.55, 1.0, 1.35), (3.55, 4.55, 1.0, 1.35)]; D = (.95, 1.35, 1.3, 2.2)
    masonry(-1.0, 5.5, 0, .45, 6.0, HM + [D], br, mor, 1, [(.95, 2.05, .98)]); [window(x, -.03, z, w, h, wh, gw, c, gl) for (x, z, w, h), c in zip(HM, (cl, cl2, cl))]; [cap(x, -.17, z - h / 2 - .008, w + .3, .2, .075, m['sn']) for x, z, w, h in HM]; [cap(x, -.14, z + h / 2 + .20, w + .36, .16, .06, m['sn']) for x, z, w, h in HM]
    cu((0, 3.75, 3.2), (10.9, 6.2, 5.6), mor); R = random.Random(9)                                                                  # тело дома
    for x0, x1, y in ((-1, 5.6, -.06), (-5.6, -1.0, -1.28)):       # цоколь из камня
        x = x0
        while x < x1: w = R.uniform(.3, .6); [cu((x + w / 2, y + R.uniform(-.02, .02), z), (w - .02, .3, .22), st) for z in (.08, .32)]; x += w
    for i in range(9): a = pi * i / 8; cu((.95 + .85 * math.cos(a), -.06, 2.05 + .85 * math.sin(a)), (.34, .24, .29), st, ry=-a)      # арка двери
    [cu((.95 + s * .85, -.06, .50 + k * .30), (.34 if k % 2 else .42, .24, .285), st) for s in (-1, 1) for k in range(5)]
    dr = worn('dvr', (.30, .035, .025), (.2, .1, .06), .68, 2, .12, .38); [cu((.95 + (i - 3) * .19, .03, 1.2 + .5 * math.sqrt(max(0, 1 - ((i - 3) * .19 / .69) ** 2)) * 1.36 + .02), (.184, .06, 1.6 + math.sqrt(max(0, 1 - ((i - 3) * .19 / .69) ** 2)) * 1.36 - .4), dr) for i in range(7)]; [bar((.33, -.02, z), (1.1, -.02, z), .05, .02, m['dark']) for z in (.95, 2.05)]; ball((1.42, -.05, 1.42), .045, mt('lat', (.8, .5, .16), .22, 0, 1))
    g = FIR[0]; V, F = [], []                                       # венок
    for i in range(900): a = R.uniform(0, 2 * pi); p = Vector((.95 + .27 * math.cos(a), -.08, 2.0 + .27 * math.sin(a))); e = p + Vector((R.gauss(0, 1), -abs(R.gauss(0, .7)), R.gauss(0, 1))).normalized() * .10; q = Vector((.006, 0, .006)); j = len(V); V += [p - q, p + q, e]; F.append((j, j + 1, j + 2))
    poly(V, F, g); [ball((.95 + .27 * math.cos(a), -.16, 2.0 + .27 * math.sin(a)), .022, C4[i % 2]) for i, a in enumerate(np.linspace(0, 6.28, 10)[:-1])]
    for i in range(3): cu((.95, -.45 - i * .36, .34 - i * .14), (2.0 + i * .2, .40, .16), st); cap(.95 - .75, -.45 - i * .36, .42 - i * .14, .6, .38, .10, m['sn']); cap(.95 + .78, -.45 - i * .36, .42 - i * .14, .55, .38, .10, m['sn'])
    for s in (-1, 1): x = .95 + s * 1.38; cu((x, -.22, 2.35), (.17, .17, .30), C4[1] if 0 else m['gw2'] if 'gw2' in m else mt('fon', (1, .55, .2), .3, 5)); [cu((x + a, -.22 + b, 2.35), (.022, .022, .36), m['dark']) for a in (-.09, .09) for b in (-.09, .09)]; cu((x, -.22, 2.55), (.26, .26, .05), m['dark']); cu((x, -.10, 2.62), (.04, .3, .04), m['dark']); cap(x, -.22, 2.575, .26, .26, .07, m['sn']); lamp((x, -.45, 2.3), 22, (1, .55, .22), .08)
    # левое крыло: низ кирпич и эркер, верх фахверк
    masonry(-5.5, -1.0, -1.2, .45, 3.05, [(-3.25, 1.75, 2.5, 1.9)], br, mor, 2); cu((-3.25, 1.0, 3.2), (4.4, 4, 5.8), mor)
    cu((-3.25, -1.12, 4.55), (4.4, .1, 2.9), pl); poly([(-5.62, -1.18, 5.95), (-.88, -1.18, 5.95), (-3.25, -1.18, 9.8)], [(0, 1, 2)], pl)
    bm = lambda a, b, w=.19: bar((a[0] + R.uniform(-.015, .015), -1.23, a[1]), (b[0] + R.uniform(-.015, .015), -1.23, b[1]), w * R.uniform(.92, 1.08), .13, gr)
    for a, b in (((-5.55, 3.15), (-.95, 3.15)), ((-5.55, 5.95), (-.95, 5.95)), ((-5.42, 3.1), (-5.42, 6)), ((-1.08, 3.1), (-1.08, 6)), ((-4.32, 3.1), (-4.32, 6)), ((-2.18, 3.1), (-2.18, 6)), ((-5.35, 3.25), (-4.42, 5.85)), ((-1.15, 3.25), (-2.08, 5.85)), ((-3.25, 6), (-3.25, 9.5)), ((-4.58, 7.35), (-1.92, 7.35)), ((-4.35, 6), (-3.32, 7.3)), ((-2.15, 6), (-3.18, 7.3)), ((-3.9, 8.45), (-2.6, 8.45)), ((-5.4, 4.0), (-4.35, 4.0)), ((-2.15, 4.0), (-1.1, 4.0))): bm(a, b)
    window(-3.25, -1.24, 4.62, 1.55, 1.45, wh, gw, cl2, gl, .055, (3, 3)); cap(-3.25, -1.40, 3.87, 1.8, .2, .08, m['sn'])
    def elka(deep): pass
    for q in (-1, 0, 1): a = q * .72; w = (1.0, 1.35, 1.0)[q + 1]; c = (-3.25 + q * 1.08, -1.88 + abs(q) * .32); window(c[0], c[1], 1.85, w, 1.75, wh, gw if q else gw, cl2, gl, .55 if q == 0 else .18, (2, 3), a); [cu((c[0] + .0, c[1] + .06, .17 + k * .22), (w + .12, .26, .21), st, rz=a) for k in range(4)]
    fir(-3.25, -1.55, 1.75, 5, None, 1.0, C4); lamp((-3.25, -1.35, 2.55), 16, (1, .6, .28), .1)
    V = [(-4.75, -1.25, 3.18), (-4.35, -1.95, 2.86), (-3.95, -2.12, 2.82), (-2.55, -2.12, 2.82), (-2.15, -1.95, 2.86), (-1.75, -1.25, 3.18)]; poly(V + [(-3.25, -1.2, 3.32)], [(0, 1, 6), (1, 2, 6), (2, 3, 6), (3, 4, 6), (4, 5, 6)], sl); slab((-4.6, -2.16, 2.84), (-1.9, -2.16, 2.84), (-1.95, -1.25, 3.26), (-4.55, -1.25, 3.26), .17, m['sn'], 40, 20, 4, .05); icicles((-4.4, -2.10, 2.82), (-2.1, -2.10, 2.82), m['ice'], 34, 4, .30)
    # крыши
    an = math.atan2(3.75, 3.95); slt = [((-1.2, -.55, 5.78), (6.1, -.55, 5.78), (6.1, 3.5, 9.62), (-1.2, 3.5, 9.62))]; A_, B_, C_, D_ = slt[0]; poly([A_, B_, C_, D_], [(0, 1, 2, 3)], sl); slates(A_, B_, D_, sl, 4); slab((A_[0], A_[1] + .22, A_[2] + .21), (B_[0], B_[1] + .22, B_[2] + .21), C_, D_, .30, m['sn'], 90, 46, 1, .06); poly([(5.52, -.1, 5.95), (5.52, 7.1, 5.95), (5.52, 3.5, 9.5)], [(0, 1, 2)], mor); cu((2.4, -.50, 5.74), (7.3, .06, .20), wh); icicles((-.7, -.56, 5.70), (6.0, -.56, 5.70), m['ice'], 90, 1, .42); tube([(-1.0, -.62, 5.72), (6.1, -.62, 5.66)], .055, m['dark']); tube([(5.35, -.6, 5.6), (5.35, -.14, 5.2), (5.35, -.14, .5)], .045, m['dark'])
    for s in (-1, 1): p = [(-3.25 + s * 2.78, -1.62, 5.52), (-3.25 + s * 2.78, 5.5, 5.52), (-3.25, 5.5, 10.05), (-3.25, -1.62, 10.05)]; poly(p, [(0, 1, 2, 3)], sl); slates(p[0], p[1], p[3], sl, 5, 7 + s); slab((p[0][0] - s * .12, -1.60, 5.72), (p[1][0] - s * .12, 5.5, 5.72), p[2], p[3], .32, m['sn'], 60, 46, 6 + s, .05); bar((-3.25 + s * 2.80, -1.66, 5.42), (-3.25 - s * .04, -1.66, 10.02), .26, .09, gr); bar((-3.25 + s * 2.72, -1.60, 5.36), (-3.25, -1.60, 9.86), .14, .05, wh)
    masonry(5.55, 6.45, 2.3, 0, 10.4, [], br, mor, 5); ch = group_(masonry, -.70, .70, 0, 5, 10.4, [], br, mor, 6); ch.location = (5.60, 3.0, 0); ch.rotation_euler = (0, 0, -pi / 2); cu((6.0, 3.0, 5.2), (.85, 1.3, 10.4), mor); [cu((6.0, 2.95, z), (1.1 + e, 1.55 + e, .14), st) for z, e in ((10.42, 0), (10.55, .12))]; [tube([(6.0, 2.95 + s * .32, 10.6), (6.0, 2.95 + s * .32, 11.15)], .15, mt('pot', (.36, .15, .08), .8)) for s in (-1, 1)]; cap(6.0, 2.95, 10.62, 1.2, 1.6, .16, m['sn'])
    lights([(-6.02, -1.74, 5.45), (-3.25, -1.74, 10.0), (-.48, -1.74, 5.45)], C4, m['dark'], .046); lights([(-.4, -.66, 5.62), (6.05, -.66, 5.60)], C4, m['dark'], .046); return m
def dvor(m, near=(0, -9), feet=True):
    if feet:
        for i in range(20): u = i / 19; FEET.append((-3.7 + 3.4 * u + (.12 if i % 2 else -.12), -12.6 + 9.8 * u, 1.24))
    xs = np.concatenate([np.linspace(-80, -11, 34), np.linspace(-10.8, 10.8, 330), np.linspace(11, 80, 34)]); ys = np.concatenate([np.linspace(-17, .4, 290), np.linspace(1, 110, 46)]); n = len(xs); mesh('sn', [(x, y, Hs(x, y)) for y in ys for x in xs], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m['sn'])
    [fir(x, y, h, i, m['sn'], Hs(x, y) - .1) for i, (x, y, h) in enumerate(((-9.2, 1.5, 9.5), (9.6, 1.0, 10.5), (-13, 8, 13), (13.5, 7, 13), (7.7, -3.6, 2.6), (-7.3, -3.9, 2.1), (-18, 14, 14), (18.5, 13, 15)))]
    R = random.Random(12); far = [(x, 34 + R.uniform(-5, 9), R.uniform(10, 17)) for x in np.arange(-48, 49, 3.4)]; [poly([(x + r * math.cos(a) * .5, y, z) for r, z, a in ((h * .24, 0, 0), (h * .24, 0, pi), (0, h, 0))], [(0, 1, 2)], FARM) for x, y, h in far]
    for x0, x1 in ((-6.9, -.4), (2.5, 7.4)):                       # живая изгородь под снегом
        S_ = lib_('shrub_04', lambda n: True, ((.35, .55, .30), (.22, .38, .22)))
        for i in range(int((x1 - x0) * 5)): o = link(bpy.data.objects.new('sh', R.choice(S_))); x = R.uniform(x0, x1); y = (-2.75 if x < -.9 else -.85) - R.uniform(0, .35); bb_ = np.array(o.bound_box); z = R.uniform(.5, .8) / max((bb_.max(0) - bb_.min(0)).max(), .01); o.location = (x, y, Hs(x, y) - .05); o.scale = (z * 1.2, z * 1.2, z); o.rotation_euler = (0, 0, R.uniform(0, 6)); R.random() < .6 and ball((x, y, Hs(x, y) + .42 + R.uniform(0, .12)), (R.uniform(.10, .2), R.uniform(.09, .16), .055), m['sn'])
FARM = mt('farm', (.035, .06, .10), 1)
def vecher(e=1.):                                                  # синие сумерки с тёплой полосой у горизонта
    sky('belfast_sunset_puresky', .5 * e, 128, 4); T = sc.world.node_tree; N, L = T.nodes, T.links; bg = next(n for n in N if n.type == 'BACKGROUND'); q = bg.inputs[0].links[0].from_socket; g = N.new('ShaderNodeTexCoord'); x = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Generated'], x.inputs[0]); r = N.new('ShaderNodeValToRGB'); c = r.color_ramp.elements; c[0].position, c[0].color = 0, (.62, .34, .30, 1); c[1].position, c[1].color = .75, (.035, .075, .23, 1)
    for p, k in ((.10, (.46, .32, .42, 1)), (.28, (.16, .22, .48, 1))): z = c.new(p); z.color = k
    L.new(x.outputs[2], r.inputs[0]); m = N.new('ShaderNodeVectorMath'); m.operation = 'MULTIPLY'; L.new(q, m.inputs[0]); L.new(r.outputs[0], m.inputs[1]); L.new(m.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.5 * e; sun(-48, 26, .75 * e, (.50, .64, 1), .05)
def sneg(c, look, n=420, seed=2):                                  # падающий снег: рядом крупный и размытый, дальше мелкий
    R = random.Random(seed); f = mt('flk', (.85, .9, 1), .6, .25); c, d = Vector(c), (Vector(look) - Vector(c)).normalized(); s = d.cross(Vector((0, 0, 1))).normalized(); u = s.cross(d)
    for _ in range(n): t = 2.2 + 15 * R.random(); p = c + d * t + s * R.uniform(-.36, .36) * t * 1.1 + u * R.uniform(-.62, .62) * t * 1.1; k = R.uniform(.005, .012) * (1 + t * .05); ball(p, (k, k, k * 1.2), f)
@shot
def a_dom():
    vecher(.62); m = zima(1.5); dvor(m); c, l = (-4.3, -14.2, .95), (-.15, 0, 4.25); sneg(c, l); lamp((-3.2, -3.2, 1.9), 60, (1, .56, .24), .4)
    return (lambda t: cam(c, l, 26, 2.8, 13)), .75
@shot
def a_huk():                                                       # хук: лавина с крыши накрыла вора, торчат сапоги и лом, фонарик светит в снег
    vecher(.62); m = zima(1.5); dvor(m, feet=False); R = random.Random(3); sn = m['sn']; n = 90; V = []
    for j in range(n + 1):
        for i in range(n + 1): x, y = -1.2 + 4.2 * i / n, -4.3 + 3.6 * j / n; d = math.hypot((x - .9) / 1.45, (y + 2.35) / 1.15); h = 1.02 * math.exp(-d ** 3) * (1 + .55 * noise.noise(Vector((x * 1.6, y * 1.6, 3))) + .30 * noise.noise(Vector((x * 4, y * 4, 1))) + .16 * noise.noise(Vector((x * 11, y * 11, 1)))); V.append((x, y, Hs(x, y) - .03 + h))
    poly(V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], sn, True)
    def lump(p, s): q = bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=1); o = bpy.context.object; [setattr(v, 'co', v.co * (1 + .55 * noise.noise(v.co * 1.7 + Vector(p)) + .2 * noise.noise(v.co * 5 + Vector(p)))) for v in o.data.vertices]; o.data.materials.append(sn); bpy.ops.object.shade_smooth(); o.location = p; o.scale = (s, s * .9, s * .75); o.rotation_euler = (R.uniform(0, 6),) * 3; return o
    [lump((.9 + R.gauss(0, .8), -2.6 + R.gauss(0, .6), .35 + R.random() * .35), R.uniform(.05, .17)) for _ in range(46)]; [lump((.95 + R.gauss(0, .55), -1.1 + R.gauss(0, .3), 1.9 + R.random() * 3.6), R.uniform(.03, .20) * (1 if i % 3 else .5)) for i in range(60)]
    le = mt('leath', (.035, .022, .015), .42, bump=.4, sc_=25, dist=.01); so = mt('sole', (.012, .012, .012), .8); jn = mt('jean', (.045, .06, .10), .95, bump=.5, sc_=60, dist=.004)
    for s, tilt in ((-1, -.20), (1, .26)):                         # сапоги вверх подошвой
        b0 = set(sc.objects); tube([(0, 0, -.75), (0, 0, -.12)], .095, jn, 6); tube([(0, 0, -.30), (0, 0, .02)], .088, le, 6); ball((0, 0, .02), (.092, .098, .085), le); ball((0, -.13, .055), (.082, .165, .058), le); bpy.ops.mesh.primitive_torus_add(major_radius=.09, minor_radius=.016, location=(0, 0, -.29)); bpy.context.object.data.materials.append(le); ball((0, -.085, .112), (.086, .20, .020), so); [cu((0, .06 - k * .036, .128), (.13, .016, .02), so) for k in range(9)]; cu((0, .055, .13), (.14, .10, .035), so); e = link(bpy.data.objects.new('bt', None))
        for o in set(sc.objects) - b0:
            if o.parent is None and o != e: o.parent = e
        e.location = (.62 + s * .19, -2.75, 1.52 + .05 * s); e.rotation_euler = (.28, tilt, .35 * s)
    ir = mt('lom', (.16, .17, .18), .3, bump=.3, metal=1); tube([(1.65, -3.0, .55), (1.95, -3.05, 1.36), (2.0, -3.06, 1.46), (1.93, -3.07, 1.54), (1.84, -3.07, 1.51)], .017, ir, 4); lamp((1.0, -4.3, 2.4), 45, (1, .62, .32), .4); lamp((-.9, -3.8, .9), 26, (.55, .72, 1), .5); c, l = (-.55, -7.0, 1.15), (.92, -1.5, 1.95); sneg(c, l, 260)
    return (lambda t: cam(c, l, 27, 2.8, 4.4)), .75

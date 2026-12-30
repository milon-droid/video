"""Море, скала Тевеннек и маяк. more(шторм) → функция tick(секунды) и vys(x, y) (высота воды); skala() — остров 60×26 м, макушка H0; mayak(...) — дом-маяк по чертежу 1869 года."""
H0 = 10.6                                                                         # площадка маяка над водой, вся скала ≈14 м
GRM = lambda: mm('gran', lambda: img('gran', 'granite_wall', .35, (1.15, 1.10, 1.02), .10, bump=.7))
BELm = lambda: mm('belm', lambda: img('belm', 'white_plaster_02', .22, (1.02, 1.0, .95), .06, bump=.2, rough=.9))
SLAN = lambda: mm('slan', lambda: img('slan', 'roof_slates_03', .35, (.62, .74, .78), .08, bump=.8, rough=.6))
KVA = lambda: mm('kva', lambda: img('kva', 'granite_wall', .9, (.74, .76, .78), .05, obj=True, bump=.3))
def more(sila=1., seed=3, col=(.004, .016, .022), size=64, tiles=7, res=13, cx=0, cy=0, pena=.05, kamen=None):
    """sila: .15 штиль, .5 волна, 1 шторм. kamen=(x, y, rx, ry): вокруг него пена прибоя."""
    me = bpy.data.meshes.new('more'); me.from_pydata([(0, 0, 0), (1, 0, 0), (1, 1, 0)], [], [(0, 1, 2)]); o = link(bpy.data.objects.new('more', me)); q = o.modifiers.new('o', 'OCEAN'); q.geometry_mode = 'GENERATE'; q.repeat_x = q.repeat_y = tiles; q.resolution = q.viewport_resolution = res; q.spatial_size = size; q.size = 1; q.wave_scale = 4.6 * sila; q.choppiness = min(1.35, .7 + .7 * sila); q.wind_velocity = 9 + 13 * sila; q.wave_scale_min = .01; q.wave_alignment = .35; q.wave_direction = .5; q.random_seed = seed; q.use_foam = True; q.foam_layer_name = 'foam'; q.foam_coverage = pena
    o0 = ((tiles - 1) / 2) * size; o.location = (cx - o0, cy - o0, 0)
    m = bpy.data.materials.new('voda'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = .08; b.inputs['IOR'].default_value = 1.33
    def ma(op, a, c, d=None):
        n = N.new('ShaderNodeMath'); n.operation = op
        for i, v in enumerate((a, c, d)):
            if v is not None: L.new(v, n.inputs[i]) if hasattr(v, 'links') else setattr(n.inputs[i], 'default_value', v)
        return n.outputs[0]
    g = N.new('ShaderNodeNewGeometry'); nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .55; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .72; L.new(g.outputs['Position'], nz.inputs['Vector']); at_ = N.new('ShaderNodeAttribute'); at_.attribute_name = 'foam'; f = ma('MULTIPLY', at_.outputs['Fac'], ma('MULTIPLY', ma('SUBTRACT', nz.outputs[0], .47), 7.))
    if kamen:
        s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); x, y, rx, ry = kamen; e = ma('SQRT', ma('ADD', ma('POWER', ma('ABSOLUTE', ma('DIVIDE', ma('SUBTRACT', s.outputs[0], x), rx), 0), 2), ma('POWER', ma('ABSOLUTE', ma('DIVIDE', ma('SUBTRACT', s.outputs[1], y), ry), 0), 2)), 0)
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .16; n2.inputs['Detail'].default_value = 10; n2.inputs['Roughness'].default_value = .68; n2.inputs['Distortion'].default_value = 1.4; L.new(g.outputs['Position'], n2.inputs['Vector']); k = ma('SUBTRACT', 1.42, e); k2 = ma('ADD', ma('MULTIPLY', k, 1.15), ma('MULTIPLY', ma('SUBTRACT', n2.outputs[0], .5), 5.2)); f = ma('MAXIMUM', f, ma('MULTIPLY', k2, ma('MINIMUM', ma('MAXIMUM', ma('MULTIPLY', ma('SUBTRACT', 1.75, e), 2.), 0), 1)))
    f = ma('MINIMUM', ma('MAXIMUM', f, 0), 1); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(f, mx.inputs[0]); q0 = [i for i in mx.inputs if i.type == 'RGBA']; q0[0].default_value = (*col, 1); q0[1].default_value = (.78, .84, .87, 1); L.new(mx.outputs[2], b.inputs['Base Color']); L.new(ma('ADD', ma('MULTIPLY', f, .75), .07), b.inputs['Roughness'])
    n3 = N.new('ShaderNodeTexNoise'); n3.inputs['Scale'].default_value = 1.1; n3.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], n3.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .30; bp.inputs['Distance'].default_value = .35; L.new(n3.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); me.materials.append(m); o['m'] = 1
    half = size * tiles / 2; far = mesh('dal', [(-6000, -6000, -2.2 - 5 * sila), (6000, -6000, -2.2 - 5 * sila), (6000, 6000, -2.2 - 5 * sila), (-6000, 6000, -2.2 - 5 * sila)], [(0, 1, 2, 3)], m, False); far.location = (cx, cy, 0)
    K = {}
    def tick(sec):
        q.time = sec; bpy.context.view_layer.update(); K.clear()
    def vys(x, y, r=1.5):
        if 'P' not in K: e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); d = e.data; P = np.empty(len(d.vertices) * 3, 'f'); d.vertices.foreach_get('co', P); K['P'] = P.reshape(-1, 3) + np.array((cx - o0, cy - o0, 0), 'f')
        P = K['P']; s = P[(abs(P[:, 0] - x) < r) & (abs(P[:, 1] - y) < r)]; return float(s[:, 2].mean()) if len(s) else 0.
    def lodka(e, x, y, rz, L_=5., k=1., dz=0):                                       # предмет качается на волне
        dx, dy = math.sin(rz) * L_ / 2, -math.cos(rz) * L_ / 2; a, b_ = vys(x + dx, y + dy), vys(x - dx, y - dy); c1, c2 = vys(x - dy * .5, y + dx * .5), vys(x + dy * .5, y - dx * .5); e.location = (x, y, (a + b_ + c1 + c2) / 4 + dz); e.rotation_mode = 'XYZ'; e.rotation_euler = (math.atan2(b_ - a, L_) * k, math.atan2(c1 - c2, L_ * .5) * k * .8, rz)
    return tick, vys, lodka
ROVNO = [1]
def skh(x, y):                                                                    # высота скалы: гребень вдоль x, макушка слева, хвост вправо, площадка под дом
    a = max(0., 1 - ((x + 2) / 31) ** 2 - (y / (12.5 + 2.5 * math.sin(x * .2))) ** 2); top = 13.2 * math.exp(-((x + 5) / 13) ** 2) + 6.4 * math.exp(-((x - 14) / 10) ** 2) + 2.2; h = top * a ** .62 - 3.2 * (1 - a)
    v = Vector((x * .11, y * .11, 3.)); r = noise.hetero_terrain(v, .9, 2.1, 7, .6) ; c = abs(noise.noise(Vector((x * .30 + y * .16, y * .10, 7)))) * 2.6; h += (r - .9) * 2.4 * min(1, a * 3) - c * min(1, a * 4) + min(1, a * 4) * (1.5 * (noise.ridged_multi_fractal(Vector((x * .16, y * .22, 5)), .9, 2.2, 6, 1, 2) - 1.1) + .5 * noise.noise(Vector((x * .9, y * .9, 1))) + .35 * noise.noise(Vector((x * 2.1, y * 2.1, 4))))
    d = max(abs(x + 6) / 8.2, abs(y) / 6.2); u = (1 - ss(d, .92, 1.25)) * ROVNO[0]; return h * (1 - u) + H0 * u
def skala(x0=0, det=.42, tochka=False):
    m = mm('sk', lambda: None) or MT.__setitem__('sk', skmat()) or MT['sk']; X = np.arange(-38, 36, det); Y = np.arange(-19, 19, det); n = len(X); V = [(x + .5 * noise.noise(Vector((x * .4, y * .4, 11))), y + .7 * noise.noise(Vector((x * .4, y * .4, 21))), skh(x, y)) for y in Y for x in X]
    glyby(m); return mesh('sk', V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True)
def glyby(m, n=110, seed=5):                                                       # настоящие отсканированные глыбы, утопленные в скалу
    R = random.Random(seed); K = [q for a in ('namaqualand_boulder_02', 'namaqualand_boulder_03', 'coast_rocks_01', 'coast_rocks_03') for q in lib_(a, lambda s: 'LOD' not in s or s.endswith('LOD0'))][:8]
    for me in K: me.materials.clear(); me.materials.append(m)
    D = [max(max(abs(v.co[i]) for i in range(3)) for v in list(me.vertices)[::7]) for me in K]; k = 0
    while k < n:
        x, y = R.uniform(-31, 27), R.uniform(-13, 13); h = skh(x, y)
        if h < -.5 or abs(x + 6) < 9.4 and abs(y) < 6.5: continue
        i = R.randrange(len(K)); s = R.uniform(1.6, 4.6); o = link(bpy.data.objects.new('gl', K[i])); o.scale = (s / D[i],) * 3; o.location = (x, y, h - s * .42); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 6.3)); k += 1
def skmat():                                                                      # камень: снимок скалы, у воды чёрный и мокрый, выше светлее, лишайник
    m, T, b = _mat('sk', .85); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); O = []
    for a, s in (('rock_face_03', .16), ('seaside_rock', .30)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (s,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); d = f'{B}/ph/{a}/textures/'; i.image = tex(d + next(x for x in os.listdir(d) if 'diff' in x), True); i.projection = 'BOX'; i.projection_blend = .35; L.new(mp.outputs[0], i.inputs[0]); O.append(i.outputs[0])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = .35; nz.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], nz.inputs['Vector']); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = .42, .58; L.new(nz.outputs[0], r.inputs[0]); L.new(r.outputs[0], mx.inputs[0]); q = [i for i in mx.inputs if i.type == 'RGBA']; L.new(O[0], q[0]); L.new(O[1], q[1])
    s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); w = N.new('ShaderNodeMath'); w.operation = 'MULTIPLY_ADD'; w.inputs[1].default_value = 3.5; L.new(nz.outputs[0], w.inputs[0]); L.new(s.outputs[2], w.inputs[2]); rp = N.new('ShaderNodeValToRGB'); e = rp.color_ramp.elements; z = N.new('ShaderNodeMath'); z.operation = 'MULTIPLY'; z.inputs[1].default_value = 1 / 16; L.new(w.outputs[0], z.inputs[0]); L.new(z.outputs[0], rp.inputs[0]); e[0].position, e[0].color = .10, (.07, .08, .10, 1); e[1].position, e[1].color = .70, (.70, .82, 1.05, 1); k = e.new(.30); k.color = (.17, .20, .24, 1); k = e.new(.48); k.color = (.46, .52, .55, 1)
    mu = N.new('ShaderNodeMix'); mu.data_type = 'RGBA'; mu.blend_type = 'MULTIPLY'; mu.inputs[0].default_value = 1; q = [i for i in mu.inputs if i.type == 'RGBA']; L.new(mx.outputs[2], q[0]); L.new(rp.outputs[0], q[1]); L.new(mu.outputs[2], b.inputs['Base Color']); rr_ = N.new('ShaderNodeMapRange'); rr_.inputs[1].default_value, rr_.inputs[2].default_value, rr_.inputs[3].default_value, rr_.inputs[4].default_value = 1.5, 5.5, .28, .92; L.new(w.outputs[0], rr_.inputs[0]); L.new(rr_.outputs[0], b.inputs['Roughness'])
    bw = N.new('ShaderNodeRGBToBW'); L.new(mx.outputs[2], bw.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .9; bp.inputs['Distance'].default_value = .35; L.new(bw.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def rify():                                                                       # мелкие скалы вокруг
    m = MT.get('sk') or skmat(); MT['sk'] = m
    for x, y, r, h in ((-46, 26, 9, 4.2), (-58, 34, 6, 2.6), (-40, -6, 4, 1.6), (44, 12, 5, 1.8), (30, -24, 3.5, 1.3), (-30, -26, 3, 1.4)):
        n = 40; V = [(x + r * 1.7 * (i / n - .5) * 2, y + r * (j / n - .5) * 2, h * max(0, 1 - (2 * i / n - 1) ** 2 - (2 * j / n - 1) ** 2) ** .5 * (1 + 1.1 * noise.noise(Vector((i * .16 + x, j * .16, 2)))) - 1.0) for j in range(n + 1) for i in range(n + 1)]; mesh('rf', V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], m, True)
def mayak(etap=None, x=-6., y=0., z=H0, okna=0., ogon=0., belyi=True, krysha=True):
    """Дом 8,8×7,3 м, башня 2,9×2,9 м высотой 11 м у торца −x. Возвращает список слоёв стройки снизу вверх: [(имя, предметы)]. okna — свет в окнах, ogon — сила огня."""
    MT['stn'] = BELm() if belyi else GRM(); MT['ugl_'] = KVA(); MT['gr_'] = mm('ter', lambda: img('ter', 'stacked_stone_wall', .30, (.86, .88, .90), .08, bump=.9)); SLAN(); MT['tem'] = _mat('tem', .6, (.012, .012, .014))[0]; MT['okn'] = emi('okn', (1, .62, .25), okna) if okna else _mat('okn', .12, (.02, .03, .04))[0]; MT['zhel'] = _mat('zhel', .45, (.05, .10, .09), .6)[0]; S_ = []; L_, W_, ST, KN = 8.8, 7.3, 3.7, 6.35; xt = -L_ / 2 - 1.45; P = lambda px, py, pz: (x + px, y + py, z + pz)
    def sl(nm, f): b = MB2(); f(b); S_.append((nm, b.done('mk')))
    def terr(b):
        b.box('gr_', P(-.6, 0, -.55), (L_ + 6.4, W_ + 4.6, 1.3)); hx, hy = (L_ + 6.4) / 2, (W_ + 4.6) / 2
        for a, c, e, f in ((0, -hy + .2, 2 * hx, .4), (0, hy - .2, 2 * hx, .4), (hx - .2, 0, .4, 2 * hy), (-hx + .2, 0, .4, 2 * hy)): b.box('gr_', P(-.6 + a, c, .55), (e, f, .95)); b.box('ugl_', P(-.6 + a, c, 1.06), (e + .12, f + .12, .12))
    sl('terr', terr); n = 7; hs = ST / n; OK = lambda q: [(-2.55, .95), (2.55, .95)]
    for i in range(n):
        def f(b, i=i):
            z0, z1 = i * hs, (i + 1) * hs; zc = (z0 + z1) / 2
            for s in (-1, 1):                                                      # длинные стены: дверь по центру спереди, по окну с боков
                D = [(q, w_) for q, w_, a, c in ((-2.55, 1.05, 1.0, 2.75), (2.55, 1.05, 1.0, 2.75), (0, 1.2, 0, 2.6)) if a < zc < c and not (q == 0 and s == 1)]; X_ = [-L_ / 2] + [v for q, w_ in sorted(D) for v in (q - w_ / 2, q + w_ / 2)] + [L_ / 2]
                for a, c in zip(X_[::2], X_[1::2]): b.box('stn', P((a + c) / 2, s * (W_ / 2 - .3), zc), (c - a, .6, z1 - z0))
            for s in (-1, 1): b.box('stn', P(s * (L_ / 2 - .3), 0, zc), (.6, W_ - 1.2, z1 - z0))
            for sx in (-1, 1):
                for sy in (-1, 1): b.box('ugl_', P(sx * (L_ / 2 - .24), sy * (W_ / 2 - .24), zc), (.62 if i % 2 else .82, .82 if i % 2 else .62, (z1 - z0) * .94))
        sl(f'dom{i}', f)
    N_ = 14; ht = 10.2 / N_
    for i in range(N_):
        def f(b, i=i):
            zc = (i + .5) * ht; w_ = 2.9; b.box('stn', P(xt, 0, zc), (w_, w_, ht))
            for sx in (-1, 1):
                for sy in (-1, 1): b.box('ugl_', P(xt + sx * (w_ / 2 - .22), sy * (w_ / 2 - .22), zc), (.52 if i % 2 else .72, .72 if i % 2 else .52, ht * .94))
            if i in (4, 9): [b.box('okn', P(xt, s * (w_ / 2 + .012), zc), (.55, .03, ht * .8)) for s in (-1, 1)]
        sl(f'bash{i}', f)
    def okn(b):
        for s in (-1, 1):
            for q in (-2.55, 2.55): b.box('okn', P(q, s * (W_ / 2 - .28), 1.87), (1.05, .05, 1.75)); [b.box('zhel', P(q + u, s * (W_ / 2 - .24), 1.87), (.05, .05, 1.75)) for u in (-.5, 0, .5)]; [b.box('zhel', P(q, s * (W_ / 2 - .24), 1.87 + u), (1.05, .05, .05)) for u in (-.85, -.28, .28, .85)]; b.box('ugl_', P(q, s * (W_ / 2), .94), (1.4, .24, .16)); b.box('ugl_', P(q, s * (W_ / 2), 2.86), (1.4, .16, .22))
        b.box('zhel', P(0, -W_ / 2 + .30, 1.3), (1.2, .08, 2.6)); b.box('ugl_', P(0, -W_ / 2, 2.72), (1.6, .16, .24)); [b.box('ugl_', P(s * .7, -W_ / 2, 1.3), (.2, .12, 2.6)) for s in (-1, 1)]; b.box('ugl_', P(0, -W_ / 2 - .4, -.02), (1.8, .8, .2))
    sl('okna', okn)
    if krysha:
        def balki(b):
            for i in range(8): q = -L_ / 2 + .5 + i * (L_ - 1) / 7; [b.q('brus', [P(q - .08, s * (W_ / 2 + .2), ST - .05), P(q + .08, s * (W_ / 2 + .2), ST - .05), P(q + .08, 0, KN - .12), P(q - .08, 0, KN - .12)][::s]) for s in (-1, 1)]; b.box('brus', P(q, 0, ST), (.14, W_, .16))
        sl('balki', balki)
        def kry(b):
            for s in (-1, 1): e = W_ / 2 + .45; b.q('slan', [P(-L_ / 2 - .05, s * e, ST - .12), P(L_ / 2 + .35, s * e, ST - .12), P(L_ / 2 + .35, 0, KN), P(-L_ / 2 - .05, 0, KN)][::s], [(0, 0), (9, 0), (9, 5), (0, 5)][::s]); b.box('ugl_', P(0, s * (W_ / 2 + .08), ST - .10), (L_ + .3, .34, .26))
            for a in (-L_ / 2 + .3, L_ / 2 - .02): sg = 1 if a > 0 else -1; b.q('stn', [P(a, -W_ / 2, ST - .02), P(a, W_ / 2, ST - .02), P(a, .04, KN - .08), P(a, -.04, KN - .08)][::sg], [(-W_ / 2, ST), (W_ / 2, ST), (.04, KN), (-.04, KN)][::sg])  # торец одной гранью и без двойной точки: иначе камень чёрный
            b.box('ugl_', P(0, 0, KN + .02), (L_ + .3, .28, .14)); b.box('stn', P(L_ / 2 - .5, 0, KN + .35), (.85, 1.0, 1.5)); b.box('ugl_', P(L_ / 2 - .5, 0, KN + 1.12), (1.0, 1.15, .14)); [b.box('terr_', P(L_ / 2 - .5, s * .25, KN + 1.4), (.24, .24, .45)) for s in (-1, 1)]
        MT['terr_'] = _mat('terr_', .8, (.42, .15, .07))[0]; sl('krysha', kry)
    def ver(b):                                                                    # верх башни: карниз, площадка с перилами, фонарь
        for w_, a, c in ((3.1, 10.2, .18), (3.45, 10.36, .18), (3.85, 10.55, .20)): b.box('ugl_', P(xt, 0, a), (w_, w_, c))
        r = 1.85
        for i in range(9):
            q = -r + 2 * r * i / 8
            for a, c in ((q, -r), (q, r), (-r, q), (r, q)): b.box('zhel', P(xt + a, c, 11.1), (.045, .045, 1.0))
        for h in (11.15, 11.6): [b.box('zhel', P(xt + a, c, h), (e, f, .06)) for a, c, e, f in ((0, -r, 2 * r, .05), (0, r, 2 * r, .05), (-r, 0, .05, 2 * r), (r, 0, .05, 2 * r))]
    sl('verh', ver)
    def fon():                                                                     # фонарь: восьмигранник, стекло, купол
        st_ = mm('stek', lambda: None) or MT.__setitem__('stek', _mat('stek', .05, (.6, .7, .7))[0]) or MT['stek']; Z = MT['zhel']; b0 = set(sc.objects); r = .78; ug = [2 * pi * (i + .5) / 8 for i in range(8)]
        [rod(P(xt + r * math.cos(a), r * math.sin(a), 10.6), P(xt + r * math.cos(a), r * math.sin(a), 12.6), .045, Z) for a in ug]
        for h in (10.75, 11.3, 12.6): [rod(P(xt + r * math.cos(a), r * math.sin(a), h), P(xt + r * math.cos(c), r * math.sin(c), h), .05, Z) for a, c in zip(ug, ug[1:] + ug[:1])]
        V = [P(xt + q * math.cos(a), q * math.sin(a), h) for q, h in ((.98, 12.6), (.72, 13.0), (.30, 13.35), (.06, 13.5)) for a in ug]; mesh('kup', V, [(j * 8 + i, j * 8 + (i + 1) % 8, (j + 1) * 8 + (i + 1) % 8, (j + 1) * 8 + i) for j in range(3) for i in range(8)], Z, False); rod(P(xt, 0, 13.4), P(xt, 0, 14.4), .03, Z); MT['_zh'] = Z; ball_(P(xt, 0, 13.65), (.14,) * 3, '_zh')
        mesh('cok', [P(xt + r * math.cos(a), r * math.sin(a), h) for h in (10.6, 11.3) for a in ug], [(i, (i + 1) % 8, 8 + (i + 1) % 8, 8 + i) for i in range(8)], Z, False); MT['linz'] = emi('linz', (1, .80, .48), 26 * ogon) if ogon else _mat('linz', .05, (.5, .6, .55))[0]; ball_(P(xt, 0, 11.95), (.36, .36, .5), 'linz')
        if ogon: lamp(P(xt, 0, 12.0), 2600 * ogon, (1, .74, .42), .5)
        return [o for o in sc.objects if o not in b0]
    S_.append(('fonar', fon())); return S_
_mbq = MB.q
def _q(s, m, P, uv=None): return _mbq(s, m, [tuple(p) for p in P], uv or [(p[0] + p[1], p[2]) for p in P])
MB2.q = _q
def krest(x=-19.5, y=2.0, z=None, h=2.6):
    z = skh(x, y) - .1 if z is None else z; m = _mat('krs', .6, (.80, .79, .74))[0]; e = group(lambda: (bxx((0, 0, h / 2), (.17, .17, h), m), bxx((0, 0, h * .70), (h * .52, .17, .17), m))); e.location = (x, y, z); return e
class Bryzgi:                                                                     # брызги: капли россыпью и клубы водяной пыли; at(t 0..1)
    def __init__(s, c, r=10., h=16., n=16000, seed=1, puffs=26, vx=0., vy=0., razm=1.):
        R = np.random.RandomState(seed); s.c = np.array(c, float); a = R.uniform(0, 2 * pi, n); q = R.uniform(0, 1, n) ** .6; st = R.randint(0, 46, n); a = a * .25 + (st * 2.399) % (2 * pi); q = q * .35 + .65 * ((st * .618) % 1); s.v = np.stack([np.cos(a) * q * r * .55 + vx, np.sin(a) * q * r * .35 + vy, h * (1.15 - .75 * q) * R.uniform(.55, 1.05, n)], 1); s.p0 = np.stack([np.clip(R.normal(0, .42, n), -1.3, 1.3) * r * .5, R.uniform(-1, 1, n) * r * .18, np.zeros(n)], 1); s.s = razm * .055 * R.uniform(.35, 1.2, n) ** 2 * 1.6; s.d = R.uniform(0, .22, n); s.n = n; s.h = h
        m = mm('kap', lambda: None) or MT.__setitem__('kap', _mat('kap', .35, (.82, .88, .92))[0]) or MT['kap']; T = np.array([(1, 0, -.7), (-1, 0, -.7), (0, 1, .7), (0, -1, .7)]); s.T = T; F = [(4 * i + a, 4 * i + b_, 4 * i + c_) for i in range(n) for a, b_, c_ in ((0, 1, 2), (0, 3, 1), (0, 2, 3), (1, 3, 2))]; s.o = mesh('br', [(0, 0, -200)] * (4 * n), F, m, True)
        s.P = [(R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(.3, 1), R.uniform(.6, 1.3), voda_puff()) for _ in range(puffs)]; s.r = r
    def at(s, t):                                                                  # подъём, замирание, падение
        u = np.clip((t - s.d) / (1 - s.d), 0, 1.2)[:, None]; g = 4 * u * (1 - u * .98); X = s.c + s.p0 + s.v * np.concatenate([u * 1.5, u * 1.5, np.zeros_like(u)], 1); X[:, 2] = s.c[2] + s.v[:, 2] * g[:, 0] / 1.0; k = s.s * .75 * (u[:, 0] > 0) * (u[:, 0] < 1.15); V = X[:, None, :] + s.T[None] * k[:, None, None]; s.o.data.vertices.foreach_set('co', V.astype('f').ravel()); s.o.data.update(); s.o.hide_render = not 0 < t < 1.2
        for a, b_, c_, z, o in s.P:
            v = min(max((t - .08 * c_) / .92, 0), 1); o.hide_render = not 0 < v < 1; e = 1 - (1 - v) ** 2; o.location = (s.c[0] + a * s.r * (.30 + .5 * e), s.c[1] + b_ * s.r * .25, s.c[2] + s.h * c_ * .75 * 4 * e * (1 - .72 * e)); q = s.r * .20 * z * (.4 + .9 * e); o.scale = (q, q, q); o.rotation_euler = CAM[0].rotation_euler if CAM[0] else (0, 0, 0); o.color = (1, 1, 1, .30 * (1 - v) ** .8 * min(1, v * 9))
_VP = []
def voda_puff():
    if not _VP: _VP.append(puffmat((.60, .69, .76), .75))
    o = mesh('vp', [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], _VP[0], False); o.visible_shadow = False; return o
def grom(k=.10, az=-120, el=34, col=(.55, .68, .95), e=1.0):                       # штормовая ночь: тёмное небо, холодный верхний свет; возвращает вспышку молнии(сила)
    globals()['HZ'] = (.02, .03, .045); sky(NEBO, k, 60, 6, (.62, .80, 1.05)); s = sun(az, el, e, col, .25); z = sun(70, 28, 0, (.75, .85, 1), .05); b = next(n for n in sc.world.node_tree.nodes if n.type == 'BACKGROUND')
    def blesk(q): z.data.energy = 9 * q; b.inputs[1].default_value = k * (1 + 5 * q)
    return blesk
MOLN = lambda t, L: max([0] + [math.exp(-(t - a) * 22) * f for a, f in L if t >= a])          # вспышки: (момент, сила)

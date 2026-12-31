# Долина Гленфиннан по настоящему рельефу (Terrain Tiles, AWS open data): высоты от подножия моста, шаг 20 м, +y — север
_GF = np.load(_ek + '/../assets/karta/glenfinnan.npz')['H']; _glo = GL
def gfr(x, y):
    u, v = min(max((x + 3600) / 20, 0), 359.99), min(max((y + 900) / 20, 0), 344.99); a, b = int(u), int(v); p, q = u - a, v - b; return float((_GF[b, a] * (1 - p) + _GF[b, a + 1] * p) * (1 - q) + (_GF[b + 1, a] * (1 - p) + _GF[b + 1, a + 1] * p) * q)
def GL(x, y):                                                                      # у моста — пойма и насыпи, дальше настоящие горы
    d = abs(x) / 160; m = noise.noise(Vector((x * .02, y * .02, 7))); a = 31 * ss(d, .72, 1.12) * (1 - ss(abs(y - 20), 60, 260)) + 4 * m * min(1, .25 + d) + .25 * noise.noise(Vector((x * .3, y * .3, 1))); w = ss(math.hypot(x * .8, y + 20), 170, 560); r = max(gfr(x, y), -2) + (5 * noise.noise(Vector((x * .012, y * .012, 2))) + 2 * m); return a * (1 - w) + max(r, a * .2) * w
def dolmat():                                                                      # осень в горах: рыжая трава, вереск, зелень внизу, скала на кручах
    m, T, b = _mat('dolm', 1.); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry')
    def nz(sc_, d, lo, hi):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc_; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = .66; L.new(g.outputs['Position'], n.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; L.new(n.outputs[0], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value = lo, hi; return r.outputs[0]
    def mx(k, a, c, md='MIX'):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = md; (L.new(k, x.inputs[0]) if hasattr(k, 'links') else setattr(x.inputs[0], 'default_value', k)); q = [i for i in x.inputs if i.type == 'RGBA']
        for i, v in zip(q, (a, c)): L.new(v, i) if hasattr(v, 'links') else setattr(i, 'default_value', (*v, 1))
        return x.outputs[2]
    c = mx(nz(.006, 12, .44, .58), (.190, .125, .048), (.085, .085, .030)); c = mx(nz(.016, 12, .52, .64), c, (.070, .042, .030)); c = mx(nz(.12, 9, .50, .66), c, (.060, .055, .022)); c = mx(nz(1.1, 6, .52, .72), c, (.045, .036, .016))
    s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], s.inputs[0]); r = N.new('ShaderNodeMapRange'); L.new(s.outputs[2], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[3].default_value, r.inputs[4].default_value = .74, .88, 1, 0; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(r.outputs[0], k.inputs[0]); L.new(nz(.03, 12, .35, .58), k.inputs[1]); c = mx(k.outputs[0], c, (.115, .112, .108)); L.new(c, b.inputs['Base Color'])
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .05; n.inputs['Detail'].default_value = 14; n.inputs['Roughness'].default_value = .7; L.new(g.outputs['Position'], n.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value = 14; bp.inputs['Strength'].default_value = .55; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def dolina(tint=(.72, .84, .48), derev=900, trav=5000, c=(0, -80), hz=(.60, .68, .74), hk=.75):
    noch = sum(tint) < 1.2; m = dolmat(); hazy(m, hz, 260, 4200, hk * .85); fa = lambda a, b_, s: np.arange(a, b_, s); X = np.concatenate([fa(-3500, -900, 50.), fa(-900, -240, 15.), fa(-240, 240, 3.), fa(240, 900, 15.), fa(900, 3501, 50.)]); Y = np.concatenate([fa(-640, -170, 14.), fa(-170, 120, 3.), fa(120, 900, 12.), fa(900, 5900, 50.)]); n = len(X)
    Z_ = lambda x, y: min(GL(x, y), pm(RM * math.asin(max(-1, min(1, x / RM))))[2] - 1.2) if abs(x) < 236 and abs(y - pm(RM * math.asin(x / RM))[1]) < 7 and abs(x) > 145 else GL(x, y)
    mesh('dol', [(x, y, Z_(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True)
    R = random.Random(8); T_ = trees_(); K = 0; my = lambda x: RM - math.sqrt(max(1, RM * RM - min(x * x, RM * RM - 1))) - 40
    if 'TRo' not in MT:                                                            # листва своим материалом: рыжая берёза и тёмный дуб, без синевы
        MT['TRo'] = []
        for g in T_:
            for li, (nm, co) in enumerate((('list_r', (.20, .105, .022)), ('list_z', (.060, .068, .018)), ('list_o', (.13, .095, .025)))):
                q = g.copy(); mt = [m.name.lower() for m in q.materials]; q.materials.clear(); [q.materials.append(mm('kora_', lambda: _mat('kora_', 1., (.060, .050, .040))[0]) if 'bark' in n_ else mm(nm, lambda nm=nm, co=co: _mat(nm, 1., co)[0])) for n_ in mt]; MT['TRo'].append(q)
    T_ = MT['TRo']
    for _ in range(derev * 9):
        x, y = R.uniform(-520, 520), R.uniform(-170, 900) if R.random() < .7 else R.uniform(-170, 120)
        if K >= derev: break
        z = GL(x, y)
        if z > 95 or noise.noise(Vector((x * .013, y * .013, 5))) < .10 + (.3 if abs(x) < 90 and y < -30 else 0) or abs(y - my(x)) < 16: continue
        o = link(bpy.data.objects.new('dr', R.choice(T_))); h = R.uniform(4, 11); o.location = (x, y, z - .2); o.scale = (h * R.uniform(.8, 1.2), h * R.uniform(.8, 1.2), h); o.rotation_euler = (0, 0, R.uniform(0, 6.3)); K += 1
    for _ in range(int(trav * 2.4)):                                               # трава, осока и вереск у камеры
        r = 2 + 62 * R.random() ** 1.3; a = R.uniform(0, 6.3); x, y = c[0] + r * math.cos(a), c[1] + r * math.sin(a); b_ = noise.noise(Vector((x * .06, y * .06, 11))); posad('ver' if b_ > .16 else 'osok' if b_ < -.12 else R.choice(('trav', 'trav', 'zel', 'osok')), x, y, R.uniform(1.4, 2.8), R, GL(x, y))
    for _ in range(26): r = 6 + 60 * R.random(); a = R.uniform(0, 6.3); x, y = c[0] + r * math.cos(a), c[1] + r * math.sin(a); valun(x, y, .3 + 1.3 * R.random() ** 2, R, GL(x, y))

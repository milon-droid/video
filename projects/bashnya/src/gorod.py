# Город, горы, Париж
def fasad(n, wall, glass=(.05, .07, .10), px=3.1, pz=3.0, x=(.24, .76), z=(.28, .80), lit=0.):   # сетка окон прямо в материале, стены по осям
    m, T, b = _mat(n, .85); N, L = T.nodes, T.links; tc = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Position'], s.inputs[0])
    def op(k, a, c=None, c2=None):
        q = N.new('ShaderNodeMath'); q.operation = k
        for i, v in enumerate((a, c, c2)):
            if v is None: continue
            if isinstance(v, (int, float)): q.inputs[i].default_value = v
            else: L.new(v, q.inputs[i])
        return q.outputs[0]
    u = op('FRACT', op('DIVIDE', op('ADD', s.outputs[0], s.outputs[1]), px)); v = op('FRACT', op('DIVIDE', s.outputs[2], pz)); k = op('MULTIPLY', op('MULTIPLY', op('GREATER_THAN', u, x[0]), op('LESS_THAN', u, x[1])), op('MULTIPLY', op('GREATER_THAN', v, z[0]), op('LESS_THAN', v, z[1]))); ns = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Normal'], ns.inputs[0]); k = op('MULTIPLY', k, op('LESS_THAN', op('ABSOLUTE', ns.outputs[2]), .5))
    oi = N.new('ShaderNodeObjectInfo'); r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .72; r.inputs[4].default_value = 1.15; L.new(oi.outputs['Random'], r.inputs[0]); w = N.new('ShaderNodeVectorMath'); w.operation = 'SCALE'; w.inputs[0].default_value = wall; L.new(r.outputs[0], w.inputs['Scale'])
    x_ = N.new('ShaderNodeMix'); x_.data_type = 'RGBA'; L.new(k, x_.inputs[0]); L.new(w.outputs[0], x_.inputs[6]); x_.inputs[7].default_value = (*glass, 1); L.new(x_.outputs[2], b.inputs['Base Color']); L.new(op('SUBTRACT', .85, op('MULTIPLY', k, .72)), b.inputs['Roughness']); return m
def dal(m, col=(.56, .66, .80), a=120, b=5200, k=.75): hazy(m, col, a, b, k); return m
def gory(y=3600, sc_=5.2, zk=1.25, hz=.52, x0=0):                    # снежная стена за городом
    mountains(y, sc_, .01, (.55, .66, .82), 0, zk, x0); m = bpy.data.materials['mt']; hazy(m, (.55, .67, .86), 0, 9000, hz * 2)
def zem(n, img, a, b_, half=2500, z=0): g = gmat(n, img, a, b_, .03); dal(g); return mesh(n, [(-half, -half, z), (half, -half, z), (half, half, z), (-half, half, z)], [(0, 1, 2, 3)], g, False)
def almaty(ok, seed=3, n=1, y0=-700, y1=2300, step=95):               # кварталы: панели, новостройки, деревья
    R = random.Random(seed); F = [dal(fasad(f'fa{i}', c, g, *p)) for i, (c, g, p) in enumerate((((.62, .56, .46), (.06, .08, .10), (3.1, 3.0)), ((.70, .67, .62), (.05, .07, .09), (3.4, 2.9)), ((.50, .30, .20), (.05, .06, .08), (3.0, 3.1)), ((.55, .60, .64), (.05, .10, .16), (2.2, 3.4, (.08, .92), (.12, .90))), ((.66, .60, .50), (.06, .08, .10), (3.6, 3.0))))]; ro = dal(mt('krov', (.30, .29, .28), .9)); big()
    for y in range(y0, y1, step):
        for x in range(-1500, 1501, step):
            if not ok(x, y): continue
            if R.random() < .84:
                h = R.choice((12, 15, 15, 27, 27, 30, 36)) * (1.6 if R.random() < .07 else 1); w, d = R.uniform(44, 70), R.uniform(13, 18)
                if R.random() < .5: w, d = d, w
                px, py = x + R.uniform(-9, 9), y + R.uniform(-9, 9); m = R.choice(F); cu((px, py, h / 2), (w, d, h), m); cu((px, py, h + .5), (w * .97, d * .9, 1), ro); cu((px + w * .2, py, h + 1.8), (4, 4, 3), ro)
            for _ in range(5 if y < 900 else 2): tree(x + R.uniform(-46, 46), y + R.uniform(-46, 46), R.uniform(9, 17), R.uniform(0, 6), 'far')
def dorozhka(x, y, w, d, tint=(3.6, 3.3, 2.9), z=.05):
    m = bpy.data.materials.get('grav')
    if not m: m = phmat('brown_mud_dry', tint); m.name = 'grav'; dal(m)
    return mesh('dor', [(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z), (x - w / 2, y + d / 2, z)], [(0, 1, 2, 3)], m, False, uv=[(0, 0), (w / 3, 0), (w / 3, d / 3), (0, d / 3)])
def parizh():                                                        # Марсово поле: газон, аллеи, османовские дома
    zem('gaz', 'leafy_grass', (.055, .085, .022), (.11, .13, .04)); pe = dal(mt('pesok', (.52, .44, .32), .95, 0, 0, .4, 1.5, .05)); dorozhka(0, 0, 150, 150); [dorozhka(s * 52, -330, 16, 560) for s in (-1, 1)]; R = random.Random(4); big()
    for s in (-1, 1):
        for i in range(24):
            for k in (72, 88, 104): tree(s * (k + R.uniform(-2, 2)), -95 - i * 17 + R.uniform(-3, 3), R.uniform(12, 17), R.uniform(0, 6), 'far')
    f = dal(fasad('osm', (.66, .59, .47), (.06, .07, .09), 2.6, 3.5, (.30, .70), (.16, .78))); kr = dal(mt('cink', (.20, .23, .27), .5, 0, .3)); bk = dal(mt('balk', (.10, .10, .11), .6))
    def dom(x, y, w, d, h):
        cu((x, y, h / 2), (w, d, h), f); [cu((x, y, z), (w + .9, d + .9, .3), f) for z in (3.6, h - 3.5, h)]; cu((x, y, h - 3.0), (w + 1.1, d + 1.1, .7), bk); V = [(x + a * (w / 2 - k), y + b * (d / 2 - k), h + z) for k, z in ((0, .1), (1.6, 4.4), (4.5, 6)) for a, b in SGN]; poly(V, [(k * 4 + i, k * 4 + (i + 1) % 4, k * 4 + 4 + (i + 1) % 4, k * 4 + 4 + i) for k in range(2) for i in range(4)] + [(8, 9, 10, 11)], kr); [cu((x + R.uniform(-.4, .4) * w, y + R.uniform(-.3, .3) * d, h + 7), (2.6, .9, 3), f) for _ in range(3)]
    for s in (-1, 1):
        for i in range(17): dom(s * (142 + R.uniform(0, 2)), 220 - i * 41, 24, 38, R.choice((22, 24, 25)))
    for row, y in enumerate((330, 390, 460, 540)):
        for i in range(24): dom(-480 + i * 41 + row * 9, y, 38, 24, R.choice((21, 24, 25, 27)))
    for i in range(120): tree(R.uniform(-420, 420), R.uniform(120, 300), R.uniform(12, 18), 0, 'far')

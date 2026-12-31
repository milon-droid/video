"""v4: вывеска «Рейлвью» точь-в-точь как в сериале, план вывески под дождём."""
def _shch(f, n):
    if n not in MT:
        m, T, b = _mat(n, .42); m['kino'] = 1; t = T.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(_MK + f, check_existing=True); T.links.new(t.outputs[0], b.inputs['Base Color']); q = T.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(_MK + f.replace('.jpg', '_m.png'), check_existing=True); q.image.colorspace_settings.name = 'Non-Color'; bu = T.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .5; bu.inputs['Distance'].default_value = .012; T.links.new(q.outputs[0], bu.inputs['Height']); T.links.new(bu.outputs[0], b.inputs['Normal']); mu = T.nodes.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .55; T.links.new(q.outputs[0], mu.inputs[0]); T.links.new(mu.outputs[0], b.inputs['Metallic']); MT[n] = m
    return MT[n]
NEON = {}
def krm(n, c, ro=.4, me=0.): return _mat(n, ro, c, me)[0]
def vyveska():
    k = mm('vkol', lambda: krm('vkol', (.020, .034, .038), .55, .2)); F = bpy.data.fonts.load(_MK + 'neon.ttf', check_existing=True)
    def shit(f, n, z, w, h): bxx((0, .02, z), (w + .05, .07, h + .05), k); mesh('sh', [(-w / 2, -.022, z - h / 2), (w / 2, -.022, z - h / 2), (w / 2, -.022, z + h / 2), (-w / 2, -.022, z + h / 2)], [(0, 1, 2, 3)], _shch(f, n), False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
    def tx(s, x, z_, sz, m, al='LEFT'): cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.font = F; cu.size = sz; cu.align_x = al; cu.fill_mode = 'NONE'; cu.bevel_depth = .011; o = link(bpy.data.objects.new('t', cu)); o.location = (x, -.10, z_); o.rotation_euler = (pi / 2, 0, 0); cu.materials.append(m); return o
    NEON['m'] = ne = emi('neon', (1, .03, .015), 5); ga, T, b = _mat('stk', .12, (.42, .40, .44)); b.inputs['Alpha'].default_value = .42; po = mm('pogas', lambda: _mat('pogas', .3, (.34, .33, .36))[0])
    def f():
        for s in (-1, 1): bxx((s * 1.16, 0, 1.95), (.17, .19, 4.1), k); bxx((s * 1.16, 0, 4.03), (.23, .25, .10), k)
        for z in (3.88, 3.66): bxx((0, 0, z), (2.2, .12, .11), k)
        shit('shchit1.jpg', 'sh1', 3.0, 2.1, 1.076); shit('shchit2.jpg', 'sh2', 1.05, 2.1, .814); bxx((0, -.03, 1.94), (1.72, .05, .36), ga); [rod((x, -.03, 2.12), (x, -.03, 2.46), .008, k) for x in (-.7, .7)]; tx('NO', -.80, 1.85, .27, po); tx('VACANCIES', -.36, 1.85, .245, ne); n = 28; em = mm('emal', lambda: krm('emal', (.10, .17, .16), .35, .15)); V = [(r * math.cos(6.283 * i / n), -.50 + r * math.sin(6.283 * i / n), z) for r, z in ((.44, 3.78), (.43, 3.83), (.30, 3.96), (.12, 4.02), (.09, 4.16), (0, 4.17)) for i in range(n)]; mesh('abz', V, [(a * n + i, a * n + (i + 1) % n, (a + 1) * n + (i + 1) % n, (a + 1) * n + i) for a in range(5) for i in range(n)], em, True); mesh('abv', [(.41 * math.cos(6.283 * i / n), -.50 + .41 * math.sin(6.283 * i / n), 3.80) for i in range(n)], [tuple(range(n))], emi('vlm', (1, .62, .28), 5), False); [rod(a, b_, .022, k) for a, b_ in (((0, -.50, 4.15), (0, -.42, 4.5)), ((0, -.42, 4.5), (0, 0, 4.42)), ((0, 0, 4.42), (0, 0, 3.88)))]
    g = group(f); l = lamp((0, -.52, 3.62), 38, (1, .68, .36), .16); l.parent = g; n = lamp((.2, -.45, 1.94), 16, (1, .06, .04), .25); n.parent = g; NEON['l'] = n; return g
def dozhdik(c, n=500, r=4.5, h=6., seed=3):                                        # капли-чёрточки вокруг точки
    R = random.Random(seed); m, T, b = _mat('kap', .05, (.75, .84, .95)); b.inputs['Alpha'].default_value = .38; D = [(rod((0, 0, 0), (.02, .01, R.uniform(.12, .22)), .0022, m), R.uniform(-r, r), R.uniform(-r, r), R.random()) for _ in range(n)]
    def go(T0):
        for o, x, y, p in D: v = (p + T0 * 1.35) % 1; o.location = (c[0] + x - v * .5, c[1] + y, c[2] + h * (1 - v))
    return go
@shot
def znak():                                                                        # вывеска крупно: неон мигает, дождь, за ней отель
    sumerki(); otel(); g = next(o for o in sc.objects if o.name.startswith('abz')).parent; w = g.matrix_basis.copy() if g else Matrix(); w = Matrix.LocRotScale(g.location, g.rotation_euler, g.scale); C = w @ Vector((0, 0, 2.55)); do = dozhdik((C.x, C.y, 0), 420, 3.2, 4.5); q = next(x for x in NEON['m'].node_tree.nodes if x.type in ('EMISSION', 'BSDF_PRINCIPLED')); ks = 'Strength' if q.type == 'EMISSION' else 'Emission Strength'; e0 = q.inputs[ks].default_value
    def step(t):
        T0 = t * 4; do(T0); f = .15 if (T0 % 1.7) < .10 or .18 < (T0 % 1.7) < .24 else 1; q.inputs[ks].default_value = e0 * f; NEON['l'].data.energy = 16 * f; P = w @ Vector((1.1 - 1.5 * t, -6.2 + 1.1 * t, 2.2 + .35 * t)); cam(P, w @ Vector((.10, 0, 2.62)), 34, f=2.6)
    return step, 1.15

"""Шато-Гайар по описанию (Википедия): гребень мела над Сеной, внешний двор-пятиугольник, средний двор, волнистая внутренняя стена, донжон, сухие рвы. Метры, y — север, осада с юга (−y)."""
exec(open(os.path.dirname(os.environ['SHOTS']) + '/../../vitok/src/krep.py').read())
OUT = [(0, -80), (18, -57), (15, -33), (-15, -33), (-18, -57)]; MID = [(-19, -20), (19, -20), (31, 6), (27, 40), (0, 54), (-27, 40), (-31, 6)]; IC, IRX, IRY = (0, 18), 17., 22.; KEEP = (-4, 22); WH = 11.
def pdist(P, x, y):                                                                # расстояние до многоугольника, внутри < 0
    d, ins = 1e9, False; n = len(P)
    for i in range(n):
        ax, ay = P[i]; bx, by = P[(i + 1) % n]; ex, ey = bx - ax, by - ay; t = min(max(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0), 1); d = min(d, math.hypot(x - ax - t * ex, y - ay - t * ey))
        if (ay > y) != (by > y) and x < ex * (y - ay) / ey + ax: ins = not ins
    return -d if ins else d
sm = lambda a, b, v: (lambda q: q * q * (3 - 2 * q))(min(max((v - a) / (b - a), 0), 1)); DIG = [1.]
RIV = -190.
def Hz(x, y):
    n = noise.noise(Vector((x / 170, y / 170, 2.2))); z = .25 * noise.noise(Vector((x / 4, y / 4, 0)))
    w = 40 + 5 * noise.noise(Vector((y / 14, 1, 0))) + 2 * noise.noise(Vector((y / 4, 6, 0))); z -= 58 * sm(w, w + 95, -x) ** .7 * (1 - .0); z -= 30 * sm(44, 150, x); z -= 34 * sm(62, 150, y)
    z += 16 * sm(-125, -260, y) * sm(-60, 0, x) + 5 * n * sm(60, 130, math.hypot(x, y)); z += sm(-330, -640, x) * (62 + 40 * n) + sm(200, 600, x) * (44 + 40 * n) + sm(240, 700, y) * (40 + 40 * n)
    if math.hypot(x, y + 10) < 115:
        a, b = pdist(OUT, x, y), pdist(MID, x, y); dd = min(a, b)
        if dd > 0: z -= 7.5 * DIG[0] * sm(1.5, 3.8, dd) * (1 - sm(10, 13, dd))
        elif b < 0: e = (math.hypot((x - IC[0]) / IRX, (y - IC[1]) / IRY) - 1) * 18; z -= 4.5 * DIG[0] * sm(2.2, 3.4, e) * (1 - sm(6.5, 8, e))
    return z
LB.H = globals()['H'] = globals()['Hk'] = Hz
MT['wall'] = img('wall', 'large_sandstone_blocks_01', 1 / 4.5, (1.55, 1.42, 1.18), .16); MT['stone'] = img('stone', 'sandstone_cracks', .5, (.95, .98, .88), obj=True, bump=.45); MT['roof'] = img('roof', 'clay_roof_tiles_02', .25, (.34, .62, 1.0), .2)
def terra():                                                                       # земля: трава на пологом, белый мел на крутом
    m, T, b = _mat('terra', .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.22,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); d = f'{B}/ph/brown_mud_dry/textures/'; i.image = tex(d + next(x for x in os.listdir(d) if '_diff' in x), True); i.projection = 'BOX'; i.projection_blend = .3; L.new(mp.outputs[0], i.inputs[0]); bw = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], bw.inputs[0])
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .045; ns.inputs['Detail'].default_value = 10; L.new(g.outputs['Position'], ns.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = .36, .66; e[0].color, e[1].color = (.10, .15, .035, 1), (.30, .27, .10, 1); L.new(ns.outputs[0], r.inputs[0])
    sx = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], sx.inputs[0]); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .35; n2.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], n2.inputs['Vector']); ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = .30; L.new(n2.outputs[0], ad.inputs[0]); L.new(sx.outputs[2], ad.inputs[2]); st = N.new('ShaderNodeMapRange'); st.inputs[1].default_value = .90; st.inputs[2].default_value = 1.03; L.new(ad.outputs[0], st.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(st.outputs[0], mx.inputs['Factor']); q = [s for s in mx.inputs if s.type == 'RGBA']; q[0].default_value = (.72, .68, .58, 1); L.new(r.outputs[0], q[1]); k = N.new('ShaderNodeMapRange'); k.inputs[1].default_value = .05; k.inputs[2].default_value = .4; k.inputs[3].default_value = .6; k.inputs[4].default_value = 1.35; L.new(bw.outputs[0], k.inputs[0]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new([o for o in mx.outputs if o.type == 'RGBA'][0], s.inputs[0]); L.new(k.outputs[0], s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .25; L.new(bw.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); hazy(m, HZ, 160, 1300, .8); return m
HZ = (.60, .66, .76)
def earth(trees=380, hz=None):
    m = MT.get('terra') or MT.setdefault('terra', terra()); ax = lambda c, a: np.concatenate([np.linspace(-900, c - a - 12, 55), np.linspace(c - a, c + a, 150), np.linspace(c + a + 12, 900, 55)]); xs, ys = ax(0, 60), ax(-12, 92); o = grid(xs, ys, m, 'land', 5.)
    w, T, b = _mat('seine', .08, (.035, .075, .085)); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = .5; z.inputs['Detail'].default_value = 6; L.new(g.outputs['Position'], z.inputs['Vector']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = .12; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal']); hazy(w, HZ, 200, 1400, .7); mesh('seine', [(-370, -900, -54), (-150, -900, -54), (-150, 900, -54), (-370, 900, -54)], [(0, 1, 2, 3)], w, False)
    if trees:
        G = trees_(); D = [max(max(abs(v) for v in me.vertices[i].co) for i in range(0, len(me.vertices), 40)) for me in G]; R = random.Random(4); k = 0
        while k < trees:
            x, y = R.uniform(-420, 330), R.uniform(-330, 420)
            if min(pdist(OUT, x, y), pdist(MID, x, y)) < 26 or -385 < x < -138 or (abs(x) < 46 and y < 0 and y > -230) or noise.noise(Vector((x / 50, y / 50, 7))) < -.02 or Hz(x - 2, y) - Hz(x + 2, y) > 3: continue
            i = R.randrange(len(G)); s = R.uniform(6, 11) / D[i]; q = link(bpy.data.objects.new('t', G[i])); q.location = (x, y, Hz(x, y) - .3); q.scale = (s,) * 3; q.rotation_euler = (0, 0, R.uniform(0, 6)); k += 1
    k = MB(); R = random.Random(9)                                                 # городок Пти-Андели у реки
    for i in range(46): x, y = -134 + R.uniform(-3, 16), -70 + R.uniform(0, 150); z = Hz(x, y); b0 = len(k.d); hs(k, x, y, z, R.uniform(6, 9), R.uniform(5, 6.5), R.uniform(4, 6), R.choice((0, pi / 2)) + R.uniform(-.2, .2), R)
    k.done(); return o
def hs(k, x, y, z, w, d, h, rz, R):
    t = MB(); house(t, 0, 0, w, d, h, rz, LIT[0], R)
    for m, (V, F, U) in t.d.items():
        a, b, c = k.d.setdefault(m, ([], [], [])); n = len(a); a += [(p[0] + x, p[1] + y, p[2] + z) for p in V]; b += [tuple(i + n for i in f) for f in F]; c += U
LIT = [0.]
def lawn(c, a, n=2600, far=34, spread=.75):                                        # трава перед камерой
    G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, ((4.0, 4.6, 1.5), (2.4, 3.2, .9))); R = random.Random(8)
    for _ in range(n):
        d = 1.6 + far * R.random() ** 1.5; t = a + R.uniform(-spread, spread); x, y = c[0] + d * math.cos(t), c[1] + d * math.sin(t)
        if min(pdist(OUT, x, y), pdist(MID, x, y)) < 13.5: continue
        s = R.uniform(.8, 1.7) * (1 + d / 40); o = link(bpy.data.objects.new('g', R.choice(G))); o.location = (x, y, Hz(x, y) - .03); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.scale = (s,) * 3
def run(k, P, h, th=2.6, closed=True, bat=1.4, cren=True, z=None, seg=3.):          # стена по точкам: скос, верх, зубцы; h — число или h(доля пути)
    n = len(P); Ls = [math.dist(P[i], P[(i + 1) % n]) for i in range(n if closed else n - 1)]; tot = sum(Ls); s0 = 0; area = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)); sg = 1 if area > 0 else -1
    for i, l in enumerate(Ls):
        a, b = P[i], P[(i + 1) % n]; dx, dy = (b[0] - a[0]) / l, (b[1] - a[1]) / l; nx, ny = dy * sg, -dx * sg; m = max(int(l / seg), 1)
        for j in range(m):
            q0, q1 = l * j / m, l * (j + 1) / m; hh = h((s0 + (q0 + q1) / 2) / tot) if callable(h) else h
            if hh < .1: continue
            zz = -9. if z is None else z; bt = min(hh, 4); wb = bat * (1 - bt / 4); f = lambda q, o, zq: (a[0] + dx * q + nx * o, a[1] + dy * q + ny * o, zq); pr = [(th / 2 + bat, zz, zz), (th / 2 + wb, bt, bt), (th / 2, hh, hh), (-th / 2, hh, hh + th), (-th / 2, zz, 2 * hh + th)]
            for (o0, z0, v0), (o1, z1, v1), mt_ in zip(pr, pr[1:], ('wall', 'wall', 'top', 'wall')): k.q(mt_, [f(q0, o0, z0), f(q1, o0, z0), f(q1, o1, z1), f(q0, o1, z1)], [(s0 + q0, v0), (s0 + q1, v0), (s0 + q1, v1), (s0 + q0, v1)])
            for q, s_ in ((q0, -1), (q1, 1)): k.q('wall', [f(q, o, zq) for o, zq, _ in pr], [(o, zq) for o, zq, _ in pr])
        if cren:
            c = .9
            while c < l - .4:
                hh = h((s0 + c) / tot) if callable(h) else h
                if hh > CR[0]: p = f2(a, dx, dy, nx, ny, c, th / 2 - .28); k.box('wall', (*p, hh + .95), (1.5, .55, 1.9), math.atan2(dy, dx)); p = f2(a, dx, dy, nx, ny, c + 1.2, th / 2 - .28); k.box('wall', (*p, hh + .4), (.9, .45, .8), math.atan2(dy, dx))
                c += 2.4
        s0 += l
CR = [WH - .4]
f2 = lambda a, dx, dy, nx, ny, q, o: (a[0] + dx * q + nx * o, a[1] + dy * q + ny * o)
def tower(x, y, r, h, roof=False, win=False, z0=0):
    k = MB(); [k.q('wall', [(x + q * math.cos(2 * pi * j / 28), y + q * math.sin(2 * pi * j / 28), z0 + z) for j, q, z in ((i, r + 1.7, -9), (i + 1, r + 1.7, -9), (i + 1, r + 1.6, -.45), (i, r + 1.6, -.45))], [(i * r * .23, -9), ((i + 1) * r * .23, -9), ((i + 1) * r * .23, -.5), (i * r * .23, -.5)]) for i in range(28)]; k.done()
    drum(x, y, r, h, roof, z0, win); V = [(x + r * 1.05 * math.cos(2 * pi * i / 24), y + r * 1.05 * math.sin(2 * pi * i / 24), z0 + h - .3) for i in range(24)]; mesh('disc', V, [tuple(range(24))], M('top'), False, uv=[(v[0] / 3, v[1] / 3) for v in V])
def ring(k, P, h, th=3.):                                                          # волнистая стена одним куском: общие вершины, без щелей
    n = len(P); N_ = []; S0 = [0]
    for i in range(n): a, b = Vector(P[i - 1]), Vector(P[(i + 1) % n]); d = (b - a).normalized(); N_.append((d.y, -d.x)); S0.append(S0[-1] + math.dist(P[i], P[(i + 1) % n]))
    for i in range(n):
        j = (i + 1) % n; hh = h(i / n); R_ = lambda q: 1 - (th / math.hypot(P[q][0] - IC[0], P[q][1] - IC[1])); inn = lambda q, z: (IC[0] + (IRX - th + .6) / 17. * 17 * math.cos(2 * pi * q / n), IC[1] + (IRY - th + .6) * math.sin(2 * pi * q / n), z); o = lambda q, e, z: (P[q][0] + N_[q][0] * e, P[q][1] + N_[q][1] * e, z)
        if hh < .1: continue
        u0, u1 = S0[i], S0[i + 1]
        for (e0, z0), (e1, z1) in (((.7, -9), (0, 4)), ((0, 4), (0, hh))):
            if hh > 4 or z0 < 0: z1_ = min(z1, hh); k.q('wall', [o(i, e0, z0), o(j, e0, z0), o(j, e1, z1_), o(i, e1, z1_)], [(u0, z0), (u1, z0), (u1, z1_), (u0, z1_)])
        k.q('top', [o(i, 0, hh), o(j, 0, hh), inn(j, hh), inn(i, hh)], [(u0, 0), (u1, 0), (u1, 3), (u0, 3)]); k.q('wall', [inn(j, -1), inn(i, -1), inn(i, hh), inn(j, hh)], [(u1, 0), (u0, 0), (u0, hh), (u1, hh)])
        if hh > WH + 2.5 and i % 7 in (1, 3, 5): m = [(P[i][q] + P[j][q]) / 2 - N_[i][q] * .3 for q in (0, 1)]; k.box('wall', (*m, hh + .95), (1.05, .55, 1.9), math.atan2(P[j][1] - P[i][1], P[j][0] - P[i][0]))
def scallop(n=17, br=2.1, a0=0, a1=2 * pi):                                        # волнистая стена: полукруглые выступы вплотную
    P = []
    for i in range(n):
        for j in range(7): t = (i + j / 7) / n; a = 2 * pi * t; b = br * math.sin(pi * j / 7) ** .75; P.append((IC[0] + (IRX + b) * math.cos(a), IC[1] + (IRY + b) * math.sin(a)))
    return P
def keep(h=24, roof=False):                                                        # донжон: круг с острым «клювом» и навесными бойницами
    k = MB(); n = 40; x, y = KEEP; pr = [(9.2, -1), (7.2, 5), (7.0, h - 3), (8.3, h - 1.2), (8.3, h)]; pt = lambda i, r, z: (lambda a: (lambda q: (x + q * math.cos(a), y + q * math.sin(a), z))(r * (1 + .42 * max(1 - abs((a - pi / 5 + pi) % (2 * pi) - pi) / .62, 0))))(2 * pi * i / n)
    for i in range(n):
        for (a, za), (b, zb) in zip(pr, pr[1:]): k.q('wall', [pt(i, a, za), pt(i + 1, a, za), pt(i + 1, b, zb), pt(i, b, zb)], [(i * 1.15, za), (i * 1.15 + 1.15, za), (i * 1.15 + 1.15, zb), (i * 1.15, zb)])
        if i % 2 == 0: p = pt(i + .5, 7.9, h + .9); a = 2 * pi * (i + .5) / n; k.box('wall', p, (.6, 1.0, 1.9), a); p = pt(i, 7.55, h - 3.0); k.box('wall', p, (1.5, .42, 3.2), 2 * pi * i / n)
        if i % 5 == 1: p = pt(i, 7.12, h * .6); k.box('win' if LIT[0] else 'dark', p, (.35, .7, 1.9), 2 * pi * i / n)
    k.q('top', [pt(i, 7.6, h - .2) for i in range(n)], [(math.cos(i) * 2, math.sin(i) * 2) for i in range(n)]); return k.done()
TO = [(0, -80, 5.4), (18, -57, 3.6), (15, -33, 3.4), (-15, -33, 3.4), (-18, -57, 3.6)]; TM = [(-19, -20, 3.6), (19, -20, 3.6), (31, 6, 3.4), (27, 40, 3.4), (0, 54, 3.4), (-27, 40, 3.4), (-31, 6, 3.4)]
def bridge(k, a, b, z, w=3.4, rail=True):
    a, b = Vector(a), Vector(b); l = (b - a).length; rz = math.atan2((b - a).y, (b - a).x); n = int(l / .45)
    for i in range(n): p = a.lerp(b, (i + .5) / n); k.box('wood', (p.x, p.y, z), (.40, w, .18), rz)
    for s in (-1, 1): p = (a + b) / 2; o = Vector((-math.sin(rz), math.cos(rz))) * s * w * .42; k.box('wood', (p.x + o.x, p.y + o.y, z - .3), (l, .3, .4), rz)
def castle(q=1., front=True, city_=True):                                          # q — доля готовности 0..1
    k = MB(); g = lambda d: (lambda t: WH * min(max(q * 1.5 - d - .10 * math.sin(t * 40) - .05 * math.sin(t * 90), 0) / .5, 1) if q < 1 else WH); run(k, OUT, g(.0)); run(k, MID, g(.25)); ring(k, scallop(), lambda t: (WH + 3) * (min(max(q * 1.5 - .45, 0) / .5, 1)))
    if q > .95:
        bridge(k, (0, -34.5), (0, -18), .2); bridge(k, (18.2, 18), (26, 18), .1); chapel(k)
        [hs(k, x, y, 0, w, d, h, rz, random.Random(int(x))) for x, y, w, d, h, rz in ((-10, -10, 8, 5, 4.5, .1), (22, 0, 7, 5, 4, 1.4), (6, 45, 8, 5, 4, .1), (-9, -52, 7, 5, 4, .1), (7, -46, 6, 4.5, 4, 1.5))]
    k.done()
    for i, (x, y, r) in enumerate(TO + TM): h = (WH + 4.5) * min(max(q * 1.5 - (.0 if i < 5 else .25), 0) / .5, 1); (front or i) and h > 2.5 and (tower(x, y, r, h, i in (5, 6, 8, 10) and q > .95, LIT[0] > 0) if h > 7 else stub(x, y, r, h))
    h = 24 * min(max(q * 1.5 - .5, 0), 1); h > 6 and keep(h)
def stub(x, y, r, h): k = MB(); n = 24; [k.q('wall', [(x + r * math.cos(2 * pi * j / n), y + r * math.sin(2 * pi * j / n), z) for j, z in ((i, -9), (i + 1, -9), (i + 1, h), (i, h))], [(i * r * .26, -3), ((i + 1) * r * .26, -3), ((i + 1) * r * .26, h), (i * r * .26, h)]) for i in range(n)]; k.q('top', [(x + r * math.cos(2 * pi * i / n), y + r * math.sin(2 * pi * i / n), h) for i in range(n)], [(0, 0)] * n); k.done()
CH = (-25.5, -4)                                                                   # часовня у западной стены среднего двора
def chapel(k): x, y = CH; hs(k, x + 5.5, y, 0, 11, 6.5, 8, 0.0, random.Random(1)); k.box('wall', (x + 5.5, y, 4), (11.3, 6.7, 8)); k.box('win' if LIT[0] else 'dark', (x - .3, y, 6.3), (.3, 1.3, 2.6))

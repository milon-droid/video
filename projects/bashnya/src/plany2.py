# Планы v2: парижское кафе, живая степь, поток с новыми машинами, толчок. t 0..1 внутри плана, метры
# ---------- поток: новые машины, нос всегда по ходу движения
_N2 = {}
def mash2():
    if not _N2:
        with bpy.data.libraries.load(f'{GD}/cars2.blend') as (a, t): t.meshes = [n for n in a.meshes if n.startswith('N_')]
        for m in t.meshes: _N2[m.name.split('.')[0][2:]] = m
    return _N2
VES = dict(rx=5, gs=4, suv=3, shc=2, w212=4, g=2, spr=1, b1=2, crown=1, es=3)       # какие машины чаще
def mash():                                                                         # подменяет старые машины во всех планах
    M_ = mash2(); return [M_[k] for k, n in VES.items() for _ in range(n)], None
class Kach:                                                                         # толчок: машины прыгают на рессорах, фонари и деревья качаются
    def __init__(s, P, c, r=130):
        s.P = P; R = RND(5); f = lambda o: math.hypot(o.location.x - c[0], o.location.y - c[1]) < r; s.F = [(o, o.rotation_euler.copy(), R.uniform(0, 6), .035 if o.name.startswith('fon') else .05) for o in sc.objects if o.name.split('.')[0] in ('fon', 't') and f(o)]; s.c = [(q[0], R.uniform(0, 6), R.uniform(.8, 1.2)) for q in P.c if f(q[0])]; s.a = []; am = mt('avar', (1, .34, .02), .4, 9)
        for o, p, k in s.c:
            if math.hypot(o.location.x - c[0], o.location.y - c[1]) < 60 and R.random() < .75:
                y = np.ptp([v[1] for v in o.bound_box]) / 2 - .16; L = [ball((x, sy * y, .74), (.10, .07, .05), am) for x in (-.74, .74) for sy in (-1, 1)]; [setattr(q, 'parent', o) for q in L]; s.a.append((L, p))
    def at(s, T, j):                                                                # T секунды, j сила
        for o, e, p, k in s.F: o.rotation_euler = (e.x + k * j * math.sin(T * 13 + p), e.y + k * j * math.sin(T * 11 + p * 2), e.z)
        for o, p, k in s.c: q = abs(math.sin(T * 12 * k + p)); o.location.z = .07 + .17 * j * q; o.rotation_euler.x = .035 * j * math.sin(T * 12 * k + p); o.rotation_euler.y = .045 * j * math.sin(T * 10 * k + p * 2)
        for L, p in s.a: [setattr(q, 'hide_render', not (j > .15 and (T * 2.2 + p) % 1 < .5)) for q in L]
# ---------- Париж, столик кафе
def kruassan(x, y, z, l=.17, rz=0): e = prop('croissant', x, y, l * .3, rz, z=z); return e
def baursaki(O, s=1.):
    b0 = set(sc.objects); glb('bowl2', 0, 0, .12, z=0); bk = mt('baur', (.62, .26, .055), .5, 0, 0, .3, 90, .002); R = RND(4)
    for i in range(34):
        a = i * 2.4; lay = 0 if i < 19 else 1 if i < 30 else 2; j = i - (0, 19, 30)[lay]; q = (.031, .030, .02)[lay] * math.sqrt(j); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.036); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .16 * noise.noise(v.co * 40 + Vector((i, 0, 0)))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.materials.append(bk); o.scale = (1.15, .95, .8); o.location = (q * math.cos(a), q * math.sin(a), (.108, .148, .185)[lay]); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 6))
    e = empt(set(sc.objects) - b0, 'BAU'); e.location = O; e.scale = (s,) * 3; return e
KF = (0, -352)                                                                      # где стоит столик
def kafe(chairs=True, pigeon=True):                                                 # столик, круассан, кофе, меловая доска
    x, y = KF; b0 = set(sc.objects); pl = dal(mt('plit', (.42, .39, .34), .8, 0, 0, .5, 5, .02)); cu((x, y - 2, .03), (26, 12, .06), pl); [cu((x - 13 + i * .8, y - 2, .062), (.02, 12, .004), mt('shov', (.16, .15, .13), .9)) for i in range(33)]; [cu((x, y - 8 + i * .8, .062), (26, .02, .004), mt('shov2', (.16, .15, .13), .9)) for i in range(15)]
    with bpy.data.libraries.load(f'{B}/ph/outdoor_table_chair_set_01/outdoor_table_chair_set_01_1k.blend') as (q, t): t.objects = [n for n in q.objects if 'LOD' not in n]
    P = {o.name.split('_01_')[-1][:8]: o for o in t.objects if o and o.type == 'MESH'}
    for k, o in P.items():
        if k.startswith('table'): st = o
    def pos(o, X, Y, rz): link(o); o.parent = None; o.matrix_world = Matrix(); bpy.context.view_layer.update(); c = np.array([v for v in o.bound_box]); m = (c.max(0) + c.min(0)) / 2; R_ = Matrix.Rotation(rz, 3, 'Z'); q = R_ @ Vector((m[0], m[1], 0)); o.rotation_euler = (0, 0, rz); o.location = (X - q.x, Y - q.y, .064 - c.min(0)[2]); return c.max(0)[2] - c.min(0)[2]
    H_ = pos(st, x, y, .2) + .064
    if chairs:
        for k, o in P.items():
            if k.startswith('chair'): pos(o, x + (-.86 if '02' in o.name else .92), y + .16, 1.2 if '02' in o.name else -1.4)
    kruassan(x + .11, y - .12, H_ + .012, .17, .5); cu((x + .11, y - .12, H_ + .006), (.0, .0, .0), pl); bl = mt('far', (.86, .85, .82), .18, 0, 0); bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.115, depth=.012, location=(x + .11, y - .12, H_ + .006)); bpy.context.object.data.materials.append(bl); bpy.ops.object.shade_auto_smooth()
    glb('cup2', x - .15, y - .10, .075, 2.4, z=H_)
    if pigeon: glb('golub', x + 1.9, y + 2.2, .30, 2.6, z=.07)
    d = prop('standing_chalkboard_01', x + 2.3, y + 3.4, 1.25, -.35, z=.06); return H_
def pal(b, f):                                                                      # разлёт башни: f(z, нога, i) → (сдвиг, поворот, видно)
    for i, (z, k, q, L) in enumerate(b.p):
        d, r, on = f(z, q if isinstance(k, tuple) and k[0] < 4 else None, i)
        for o in L: b0 = b.b[o]; o.hide_render = not on; o.location = b0 + Vector(d); o.rotation_euler = r
def _razlet(b, t, a=.0, dl=.42, w=.5, up=420, out=130):
    R = RND(9); K = [(R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(.7, 1.3)) for _ in b.p]
    def f(z, q, i):
        if z < 0: return (0, 0, 0), (0, 0, 0), True
        u = (t - a - dl * (1 - min(z, 330) / 330) ** .8) / w; u = min(max(u, 0), 1); sx, sy = SGN[q] if q is not None else (K[i][0], K[i][1]); e = u ** 1.8; return (out * e * sx * K[i][2], out * e * sy * K[i][2], up * e * K[i][2]), (0, 0, 0), u < .97
    pal(b, f)
@shot
def n_kafe():                                                                       # хук: башня разлетается за столиком, кофе дрожит
    light('day', az=-118, el=38); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0); x, y = KF; h = kafe(); C_ = [o for o in sc.objects if o.name.startswith('cup2')][0]; c0 = C_.rotation_euler.copy()
    def st(t): _razlet(b, t, .26, .30, .42, 330, 60); j = ss(t, .22, .34) * (1 - ss(t, .8, 1)); C_.rotation_euler = (c0.x + .03 * j * math.sin(t * 90), c0.y + .03 * j * math.sin(t * 77), c0.z); q = .010 * j; cam((x - .16 + .10 * t + q * math.sin(t * 60), y - 1.42 + .22 * t, 1.22 + q * math.sin(t * 73)), (x + .5, y + 30, lin(9.6, 11.4, t)), 20.5, 7.1, 6)
    return st, .3
@shot
def n_vverh():                                                                      # снизу: ноги и ярусы расходятся над головой
    light('day', az=-128, el=44); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0)
    def st(t):
        def f(z, q, i):
            if z < 0: return (0, 0, 0), (0, 0, 0), True
            u = ss(t, .10, 1.) * (.25 + z / 330); sx, sy = SGN[q] if q is not None else (0, 0); return (42 * u * sx, 42 * u * sy, 170 * u * u + 34 * u), (0, 0, .5 * u * (1 if (q or 0) % 2 else -1) * 0), True
        pal(b, f); a = .5 * t; cam((-14 + 4 * t, -92 + 22 * t, 2), (0, -6, lin(92, 116, t)), 15, roll=.25 * t)
    return st, .3
@shot
def n_almat():                                                                      # Алматы: части падают с неба и собираются
    P = almata(gap=(12, 40), v=14); b = Bsh(zhelezo())
    def st(t): P.at(t * 2.6); b.vid(lin(-6, 470, ss(t, 0, .92) ** .9), 120, up=330); u = ss(t); cam((lin(-215, -95, u), lin(-430, -500, u), lin(38, 118, u)), (-13, 41, lin(70, 150, u)), 22, roll=lin(-.05, 0, u))
    return st, .4
def pechat(w, h, m, img, z=.002):                                                   # картинка на бумаге
    i, T, b = _mat('pf' + os.path.basename(img)[:6], .45); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(img, True); T.links.new(q.outputs[0], b.inputs['Base Color']); cu((0, 0, 0), (w + .012, h + .012, .0022), m); return mesh('pf', [(-w / 2, -h / 2, z), (w / 2, -h / 2, z), (w / 2, h / 2, z), (-w / 2, h / 2, z)], [(0, 1, 2, 3)], i, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
@shot
def n_foto():                                                                       # снимок 1888 на столике; за ним башня на той же высоте
    light('day', az=-118, el=38); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0); b.vid(150, net=('e3',)); x, y = KF; h = kafe(False, False); bm = mt('bumf', (.80, .74, .62), .7); b0 = set(sc.objects); W_ = .215; HF = W_ * 1.30; pechat(W_, HF, bm, HERE + '/../ui/1888.jpg'); e = empt(set(sc.objects) - b0, 'FOTO'); e.location = (x - .13, y + .02, h + HF / 2 * .97); e.rotation_euler = (1.36, 0, .16)
    def st(t): u = ss(t, 0, .9); cam((x + lin(.42, .06, u), y + lin(-1.25, -.82, u), h + lin(.42, .21, u)), (x + lin(-.02, .03, u), y, h + lin(.20, .185, u)), lin(27, 31, u), 7.1)
    return st, .3
# ---------- «дано»
@shot
def n_zhel():                                                                       # железо вблизи: камера вдоль фермы
    light('day', az=-120, el=36); parizh(); m = zhelezo(); _sklad(m); o = seg((3, 2, 0), m); leg(o, -4, -309, .72, .3)
    def st(t): u = ss(t); cam((lin(-13, 1.5, u), lin(-323, -320, u), lin(1.5, 5.2, u)), (lin(-6, -3, u), -309, lin(3.4, 2.6, u)), 24, 4)
    return st, .32
@shot
def n_vzryv():                                                                      # взрыв-схема: башня разобрана в воздухе по ярусам
    light('day', az=-128, el=36); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0)
    def st(t):
        u = ss(t, 0, .75) * (1 + .04 * t)
        def f(z, q, i):
            if z < 0: return (0, 0, 0), (0, 0, 0), True
            sx, sy = SGN[q] if q is not None else (0, 0); return (30 * u * sx, 30 * u * sy, .85 * z * u), (0, 0, 0), True
        pal(b, f); a = -1.95 + .62 * t; cam((640 * math.cos(a), 640 * math.sin(a), lin(60, 190, t)), (0, 0, lin(150, 285, u)), 27)
    return st, .3
@shot
def n_instr():                                                                      # инструкция на ящике, голубь читает
    light('day', az=-118, el=40); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0); b.vid(120, net=('e3',)); br = worn('brus', (.42, .29, .16), rnd=.25); x, y = -6, -262; [cu((x, y + (i - 3) * .165, .80), (1.30, .155, .035), br) for i in range(7)]; cu((x, y, .39), (1.15, 1.0, .77), br); bm = mt('bumi', (.88, .85, .78), .7); b0 = set(sc.objects)
    for s in (-1, 1): b1 = set(sc.objects); pechat(.30, .42, bm, f'{B}/instr{(s + 1) // 2}.png'); e = empt(set(sc.objects) - b1, 'I'); e.location = (s * .153, 0, .012); e.rotation_euler = (0, -s * .10, 0)
    e = empt([o for o in set(sc.objects) - b0 if o.parent is None], 'IN'); e.location = (x - .05, y - .10, .83); e.rotation_euler = (0, 0, .12); prop('cross_pein_hammer', x - .46, y - .20, .05, .5, z=.818); g = glb('golub', x + .36, y + .16, .27, -2.3, z=.818); g0 = g.rotation_euler.z; [prop('cross_pein_hammer', x - .48, y + .22, .05, 1.1, z=.818)]
    def st(t): u = ss(t); g.rotation_euler = (.16 * ss(t, .35, .5) * (1 - ss(t, .62, .8)), 0, g0 + .2 * math.sin(t * 5)); cam((x + lin(.42, .02, u), y + lin(-1.35, -.78, u), lin(1.62, 1.66, u)), (x - .02, y + lin(.10, -.04, u), lin(.98, .86, u)), lin(30, 33, u), 7)
    return st, .32
# ---------- степь: холмы, река, маки, табун, юрты, столбы
def _hol(x, y):
    d = min(max((abs(x) - 26) / 90, 0), 1); r = abs(x + 78 - 24 * math.sin(y / 95)); k = min(max((r - 10) / 26, 0), 1); return (d * d * (17 * max(noise.noise(Vector((x / 120, y / 120, 3))) + .12, -.1) + 4.2 * noise.noise(Vector((x / 38, y / 38, 7))) + 2.4)) * k - 1.5 * (1 - k)
def _polya(m):                                                                      # пятна маков и рапса прямо в цвете земли, вдали читаются как поля
    T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); q = b.inputs['Base Color'].links[0].from_socket; g = N.new('ShaderNodeNewGeometry')
    for sc_, off, col, lo in ((.018, 0, (.30, .035, .012), .60), (.013, 40, (.36, .24, .02), .62), (.02, 90, (.05, .10, .02), .50)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (off, off, 0); mp.inputs['Scale'].default_value = (sc_, sc_ * .45, 0); L.new(g.outputs['Position'], mp.inputs[0]); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1; ns.inputs['Detail'].default_value = 4; L.new(mp.outputs[0], ns.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = lo; r.inputs[2].default_value = lo + .08; r.inputs[4].default_value = .8; L.new(ns.outputs[0], r.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(r.outputs[0], x.inputs[0]); L.new(q, x.inputs[6]); x.inputs[7].default_value = (*col, 1); q = x.outputs[2]
    L.new(q, b.inputs['Base Color'])
def step2(car=74, gr=True, c=(9.6, -36), look=(2, 30), seed=1, zoom=False):
    vecher(30, .85); m = zhelezo(); xs = np.unique(np.concatenate([np.linspace(-900, -150, 26), np.linspace(-150, 150, 150), np.linspace(150, 900, 26)])); ys = np.unique(np.concatenate([np.linspace(-160, 420, 170), np.linspace(420, 3200, 60)])); g = gmat('step2', 'leafy_grass', (.055, .085, .022), (.19, .165, .062), .045); _polya(g); dal(g, a=250, b=6500, k=.7); n = len(xs); V = [(x, y, _hol(x, y) if abs(x) > 9 else -.02) for y in ys for x in xs]; mesh('st', V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], g); dem(.5)
    a = asf(); cu((0, 1400, .06), (11, 3200, .12), a); w = mt('raz', (.8, .8, .75), .7); [cu((0, -60 + i * 9, .125), (.16, 3.4, .02), w) for i in range(190)]; [cu((s * 5.1, 1400, .125), (.16, 3200, .02), w) for s in (-1, 1)]
    vo, T, q = _mat('reka', .05, (.035, .10, .12)); ns = T.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .6; ge = T.nodes.new('ShaderNodeNewGeometry'); T.links.new(ge.outputs['Position'], ns.inputs['Vector']); bu = T.nodes.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = .25; bu.inputs['Distance'].default_value = .2; T.links.new(ns.outputs[0], bu.inputs['Height']); T.links.new(bu.outputs[0], q.inputs['Normal']); mesh('reka', [(-190, -200, -.75), (-30, -200, -.75), (-30, 1500, -.75), (-190, 1500, -.75)], [(0, 1, 2, 3)], vo, False)
    big(); R = RND(seed); HX = lambda o, x, y, dz=0: setattr(o.location, 'z', _hol(x, y) + dz)
    for i in range(150):                                                            # тополя и кусты вдоль реки, редкие деревья на холмах
        y = -100 + i * 6 + R.uniform(-3, 3); s = R.choice((-1, 1)); x = -78 + 24 * math.sin(y / 95) + s * R.uniform(13, 26); o = tree(x, y, R.uniform(5, 13), R.uniform(0, 6), 'far'); HX(o, x, y, -.3); o.scale.x *= .8; o.scale.y *= .8
    for i in range(46): x, y = R.choice((-1, 1)) * R.uniform(34, 260), R.uniform(20, 900); o = tree(x, y, R.uniform(5, 11), R.uniform(0, 6), 'far'); HX(o, x, y, -.2)
    L_ = lambda q: 'LOD' not in q or q.endswith('LOD0'); KU = lib_('shrub_04', lambda n: True) + lib_('shrub_01', L_); KA = lib_('rock_moss_set_01', L_)
    def vesh(me, x, y, h, dz=0): o = link(bpy.data.objects.new('v', me)); bb_ = np.array(o.bound_box); s = h / max(np.ptp(bb_, 0).max(), .01); o.scale = (s,) * 3; o.location = (x, y, _hol(x, y) + dz); o.rotation_euler = (0, 0, R.uniform(0, 6)); return o
    for i in range(420): x = R.choice((-1, 1)) * (7.5 + 60 * R.random() ** 1.6); vesh(R.choice(KU), x, R.uniform(-50, 260), R.uniform(.6, 1.9), -.06)
    for i in range(130): x = R.choice((-1, 1)) * (7.5 + 40 * R.random() ** 1.4); vesh(R.choice(KA), x, R.uniform(-45, 160), R.uniform(.3, 1.5), -.12)
    G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, ((4.4, 4.2, 1.5), (3.2, 3.2, 1.2))) + lib_('grass_medium_02', lambda n: n[-2:] in ('_a', '_b', '_c', '_d', '_e'), ((6.6, 4.8, 1.9), (4.8, 3.6, 1.5)))
    a_ = math.atan2(look[1] - c[1], look[0] - c[0])
    for i in range(30000 if gr else 14000):
        d = 1.2 + 62 * R.random() ** 1.55; t_ = a_ + R.uniform(-.8, .8); x, y = c[0] + d * math.cos(t_), c[1] + d * math.sin(t_)
        if abs(x) < 6.2 or noise.noise(Vector((x / 2.6, y / 2.6, 4))) < -.34: continue
        o = link(bpy.data.objects.new('g', R.choice(G))); s = R.uniform(.55, 1.2) * (1 + d / 42); o.location = (x, y, _hol(x, y) - .02 if abs(x) > 9 else -.03); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.scale = (s * 1.35, s * 1.35, s)
    mk = [_mak(c_) for c_ in ((.78, .03, .012), (.86, .07, .02), (.88, .50, .04))]
    for i in range(5200):                                                           # маки полосами
        d = 3.0 + 60 * R.random() ** 1.25; t_ = a_ + R.uniform(-.8, .8); x, y = c[0] + d * math.cos(t_), c[1] + d * math.sin(t_); q_ = noise.noise(Vector((x / 7, y / 11, 21)))
        if abs(x) < 6.4 or q_ < .02: continue
        o = link(bpy.data.objects.new('mak', mk[2 if q_ < .10 else R.randrange(2)])); s = R.uniform(.62, 1.0) * (1 + d / 34); o.location = (x, y, _hol(x, y) - .02 if abs(x) > 9 else -.03); o.rotation_euler = (R.uniform(-.2, .2), R.uniform(-.2, .2), R.uniform(0, 6)); o.scale = (s, s, s)
    st_ = mt('stolb2', (.20, .14, .09), .9); wr = mt('prov', (.03, .03, .03), .5); [(bar((8.6, y, 0), (8.6, y, 8.4), .24, .24, st_), bar((7.7, y, 7.8), (9.5, y, 7.8), .13, .13, st_)) for y in range(-60, 420, 38)]; [tube([(8.6 + dx, y + 38 * u, 7.95 - 1.1 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 9)], .018, wr) for dx in (-.8, 0, .8) for y in range(-60, 380, 38)]
    F = [fura(2.7, -70 + i * 21.5, pi, .12, i, m) for i in range(car)]; return m, F, R
def _mak(col):                                                                      # мак: стебель, четыре лепестка-чаши
    k = 'mak%s' % (col,)
    if k in _F: return _F[k]
    p = mt('mk' + str(col), col, .55); s = mt('steb', (.06, .10, .02), .8); c = mt('serd', (.03, .02, .02), .8); V, F, M_ = [], [], []
    def quad(P, m): i = len(V); V.extend(P); F.append(tuple(range(i, i + len(P)))); M_.append(m)
    for a in (0, pi / 2): w = .006; quad([(-w * math.cos(a), -w * math.sin(a), 0), (w * math.cos(a), w * math.sin(a), 0), (w * math.cos(a) * .7, w * math.sin(a) * .7, .46), (-w * math.cos(a) * .7, -w * math.sin(a) * .7, .46)], 1)
    for j in range(5):
        a = j * 2 * pi / 5; e = lambda r, z, d: (r * math.cos(a + d), r * math.sin(a + d), .46 + z); quad([e(.004, 0, 0), e(.045, .018, -.55), e(.075, .052, -.5), e(.084, .050, 0), e(.075, .052, .5), e(.045, .018, .55)], 0)
    me = bpy.data.meshes.new(k); me.from_pydata(V, [], F); [me.materials.append(q) for q in (p, s, c)]; me.polygons.foreach_set('material_index', M_); _F[k] = me; return me
KON = []
def tabun(R, P, n=9, h=1.72):                                                       # лошади в галопе: 12 поз из готовой анимации, у каждой своя фаза
    b0 = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/kon.glb'); N_ = [o for o in sc.objects if o not in b0]; M_ = [o for o in N_ if o.type == 'MESH' and len(o.data.vertices) > 300]; A_ = bpy.data.actions[-1].frame_range; f0 = sc.frame_current
    for j in range(12):
        sc.frame_set(int(A_[0] + (A_[1] - A_[0]) * j / 12)); dg = bpy.context.evaluated_depsgraph_get(); Q = []
        for o in M_: me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.transform(o.matrix_world); Q.append(link(bpy.data.objects.new('q', me)))
        bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in Q]; bpy.context.view_layer.objects.active = Q[0]; len(Q) > 1 and bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; me = o.data; me.use_fake_user = True; bpy.data.objects.remove(o); KON.append(me)
    sc.frame_set(f0); [bpy.data.objects.remove(o) for o in N_]; X = [np.array([v.co for v in me.vertices]) for me in KON]; k = h / np.ptp(X[0][:, 2]); turn = KRZ
    for me, x in zip(KON, X): x = (x - [X[0][:, 0].mean(), X[0][:, 1].mean(), min(q[:, 2].min() for q in X)]) * k; x = x @ np.array(Matrix.Rotation(turn, 3, 'Z')).T; me.vertices.foreach_set('co', x.astype('f4').ravel()); me.update()
    O_ = []
    for i in range(n): o = link(bpy.data.objects.new('kon', KON[i % 12])); x, y = P(i, R); o.location = (x, y, _hol(x, y) if abs(x) > 9 else 0); q = R.uniform(.88, 1.06); o.scale = (q,) * 3; O_.append(o)
    return O_
KRZ = 0.
def aul(L):                                                                         # юрты и дымок
    for x, y, s, r in L: e = yurta_kassa(x, y, r, s); e.location.z = _hol(x, y) + .05
def _ed2(F, x): [setattr(e, 'location', (2.7, -70 + i * 21.5 + x, .12)) for i, e in enumerate(F)]
@shot
def n_kol():                                                                        # хук: фуры мимо камеры у самой земли, маки
    m, F, R = step2(40, c=(7.4, -34), look=(1, 20))
    def st(t): _ed2(F, 30 * t); cam((7.3, -36 + 5 * t, lin(.95, 1.3, t)), (lin(1.6, 2.4, t), 10, 4.6), 21, roll=.03)
    return st, .5
@shot
def n_365():                                                                        # «фур 365»: от кабины вверх, хвост до гор
    m, F, R = step2(120, c=(7, -44), look=(2, 40))
    def st(t): _ed2(F, 14 * t); u = ss(t, 0, .95); cam((lin(6.6, 15, u), lin(-39, -66, u), lin(2.2, 27, u)), (lin(2.4, -4, u), lin(0, 60, u), lin(3.2, 9, u)), 23)
    return st, .5
@shot
def n_tabun():                                                                      # дорога: табун бежит рядом с колонной, юрты, река
    m, F, R = step2(40, c=(17, -24), look=(4, 20)); K = tabun(R, lambda i, R: (11.5 + 2.1 * (i % 3) + R.uniform(-.5, .5), -9 + 4.0 * i + R.uniform(-1, 1)), 9); K0 = [(o.location.copy(), R.uniform(0, 6)) for o in K]; aul([(-30, 74, 1.5, .3), (-41, 92, 1.5, .9), (34, 96, 1.4, 1.)])
    def st(t):
        _ed2(F, 22 * t)
        for i, (o, (p, f)) in enumerate(zip(K, K0)): y = p.y + 19 * t; o.location = (p.x, y, (_hol(p.x, y) if abs(p.x) > 9 else 0)); o.data = KON[int(t * 48 + f * 2) % 12]
        cam((lin(20.5, 18.5, t), lin(-20, -4, t), lin(2.6, 3.8, t)), (lin(4, 2, t), lin(12, 34, t), 3.4), 21)
    return st, .5
@shot
def n_vozd():                                                                       # с воздуха: река, аул, колонна к горам
    m, F, R = step2(110, c=(10, 0), look=(-6, 80)); aul([(-31, 40, 1.5, .3), (-40, 56, 1.5, .9), (-27, 66, 1.4, 1.6)]); tabun(R, lambda i, R: (20 + R.uniform(0, 16), 40 + R.uniform(0, 40)), 10)
    def st(t): _ed2(F, 26 * t); u = ss(t); cam((lin(26, 2, u), lin(-52, -24, u), lin(12, 40, u)), (lin(-4, -14, u), lin(40, 130, u), lin(6, 4, u)), 22, roll=lin(.05, -.03, u))
    return st, .5
@shot
def n_stoyat():                                                                     # «365 фур»: стоят носом к зрителю, водители ждут
    m, F, R = step2(60, c=(7, -44), look=(2, 20)); [setattr(e, 'rotation_euler', (0, 0, 0)) for e in F]; [setattr(e, 'location', (2.7 - (i % 2) * 5.0, -36 + i * 9.5, .12)) for i, e in enumerate(F)]
    def st(t): u = ss(t); cam((lin(3.4, .4, u), lin(-46, -58, u), lin(1.7, 8, u)), (0, 0, lin(3.0, 7, u)), 24)
    return st, .5
# ---------- проспект
def _pr(gap=(6.6, 11), v=2.): return almata((-60, 60), 330, gap, v)
@shot
def n_prosp():                                                                      # едем в потоке, поднимаемся: впереди ноги башни
    P = _pr((6.8, 10.5), 3.2); b = Bsh(prizrak(k=.24, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): P.at(t * 3.6); u = ss(t); cam((lin(-196, -160, u), lin(47.2, 52, u), lin(1.9, 8.5, u)), (-13, 70, lin(13, 22, u)), 20)
    return st, .4
@shot
def n_mon():                                                                        # облёт монумента, над ним призрак первого этажа
    P = almata((-30, 0), 300, (8, 22)); kontur(); b = Bsh(prizrak(k=.22, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): P.at(t * 3); a = -1.95 + .75 * t; cam((-13 + 62 * math.cos(a), 41 + 62 * math.sin(a), lin(2.2, 7, t)), (-13, 41, lin(24, 30, t)), 17)
    return st, .4
def _sila(T): return min(max((T - .25) / .3, 0), 1) * (1 - .35 * min(max((T - 2.2) / 1.5, 0), 1))
@shot
def n_tryas():                                                                      # толчок: поток встал, машины прыгают, аварийки мигают
    P = _pr((6.8, 11), 5.); b = Bsh(zhelezo()); K = Kach(P, (-150, 52)); D_ = 2.0
    def st(t):
        T = t * D_; P.at(min(T, .35) - .5 * max(0, min(T, .35)) ** 2); j = _sila(T); K.at(T, j); b.kach(3.4 * j * math.sin(T * 7)); q = .10 * j; cam((lin(-182, -174, t) + q * math.sin(T * 37), 49.5 + q * math.sin(T * 43), 2.5 + q * math.sin(T * 51)), (-20, 68, 27 + 2.2 * j * math.sin(T * 29)), 20, roll=.022 * j * math.sin(T * 31))
    return st, .38
@shot
def n_tryas2():                                                                     # крупно: «Гелик» и RX прыгают на месте, башня качается за ними
    P = _pr((9, 16), 0.); [P.c.remove(q) or bpy.data.objects.remove(q[0]) for q in list(P.c) if math.hypot(q[0].location.x + 140, q[0].location.y - 52) < 13]; M_ = mash2(); t0 = (.996, .087); L = []
    for k, x, o_, d, col in (('g', -141, 1.2, 1, (.75, .75, .74)), ('rx', -135.5, 4.8, 1, (1, 1, 1)), ('crown', -134, -2.6, -1, (.04, .04, .045)), ('w212', -146, -3.2, -1, (.22, .02, .025))): o = link(bpy.data.objects.new('car', M_[k])); o.color = (*col, 1); o.location = (x, 52 - o_ + (x + 140) * .087, .07); o.rotation_euler = (0, 0, (-pi / 2 if d > 0 else pi / 2) + .087); P.c.append((o,)); L.append(o)
    b = Bsh(zhelezo()); K = Kach(P, (-140, 52), 90); D_ = 1.7; PF = Puffs(10, (.62, .58, .52), .45, 7)
    def st(t): T = .8 + t * D_; j = _sila(T); K.at(T, j); b.kach(4.5 * j * math.sin(T * 6)); q = .035 * j; cam((-153 + 2 * t + q * math.sin(T * 41), 52.6 + q * math.sin(T * 47), .95 + q * math.sin(T * 53)), (-60, 58, 21 + 1.4 * j * math.sin(T * 33)), 18, roll=-.05 + .02 * j * math.sin(T * 37)); PF.at((-138, 51, .1), t * .9, 2.2, 5)
    return st, .38
# ---------- концовка в Париже
@shot
def n_yurta():                                                                      # то же кафе: вместо башни юрта, вместо круассана баурсаки рядом
    light('day', az=-118, el=38); parizh(); st_ = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); [cokol(q, st_) for q in range(4)]; x, y = KF; h = kafe(); yurta_kassa(x + .2, y + 13.5, .08, 1.5); baursaki((x + .05, y + .16, h), .85); glb('golub', x - .75, y + 1.7, .30, -2.2, z=.07)
    def st(t): u = ss(t); cam((x + lin(-.50, -.12, u), y - lin(1.62, 1.95, u), lin(1.12, 1.36, u)), (x + .05, y + 12, lin(1.1, 2.2, u)), 23, 6.3, 6)
    return st, .3

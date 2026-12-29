"""Крепость «Виток»: одна стена-спираль. Метры. Свой замысел. Стена = сетка с развёрткой (длина, высота), зубцы, башни, город."""
import colorsys
R0, STEP, TURNS, HW, TH = 24., 26., 2.5, 14., 3.; A0 = pi * .5                     # начало спирали, шаг витка, витков, высота, толщина
sr = lambda u: R0 + STEP * TURNS * u                                              # u: 0 центр … 1 ворота
def sp(u, off=0): a = A0 - 2 * pi * TURNS * (1 - u); r = sr(u) + off; return r * math.cos(a), r * math.sin(a)
_U = np.linspace(0, 1, 2001); _XY = np.array([sp(u) for u in _U]); _S = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(_XY, axis=0).T))]); LEN = float(_S[-1])
us = lambda s: float(np.interp(s, _S, _U)); su = lambda u: float(np.interp(u, _U, _S))
def Hk(x, y):
    d = math.hypot(x, y); f = min(max((d - 120) / 260, 0), 1); n = noise.fractal(Vector((x / 210, y / 210, 5.2)), 1.1, 2.1, 6)
    return .12 * noise.noise(Vector((x / 5, y / 5, 0))) + f * f * (18 + 60 * n + 26 * max(math.sin(math.atan2(y, x) * 1.5 + .6), 0))
LB.H = globals()['H'] = Hk
def img(name, a, k=1., tint=(1, 1, 1), var=.25, obj=False, bump=.6, rough=.9):      # снимок материала + крупные пятна; obj — разброс тона по предмету
    m, T, b = _mat(name, rough); N, L = T.nodes, T.links; d = f'{B}/ph/{a}/textures/'; fs = os.listdir(d); f = lambda q: d + next(x for x in fs if q in x)
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k,) * 3; src = N.new('ShaderNodeTexCoord') if obj else N.new('ShaderNodeUVMap'); L.new(src.outputs['Object' if obj else 'UV'], mp.inputs[0])
    def ti(p, c):
        i = N.new('ShaderNodeTexImage'); i.image = tex(p, c); L.new(mp.outputs[0], i.inputs[0])
        if obj: i.projection = 'BOX'; i.projection_blend = .2
        return i
    c = ti(f('_diff'), True); g = N.new('ShaderNodeNewGeometry'); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .07 if not obj else .5; ns.inputs['Detail'].default_value = 9; L.new(g.outputs['Position'], ns.inputs['Vector'])
    r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = 1 - var; r.inputs[4].default_value = 1 + var; L.new(ns.outputs[0], r.inputs[0]); q = r.outputs[0]
    if obj: oi = N.new('ShaderNodeObjectInfo'); r2 = N.new('ShaderNodeMapRange'); r2.inputs[3].default_value = .72; r2.inputs[4].default_value = 1.25; L.new(oi.outputs['Random'], r2.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; L.new(q, mu.inputs[0]); L.new(r2.outputs[0], mu.inputs[1]); q = mu.outputs[0]
    t = N.new('ShaderNodeVectorMath'); t.operation = 'MULTIPLY'; t.inputs[1].default_value = tint; L.new(c.outputs[0], t.inputs[0]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(t.outputs[0], s.inputs[0]); L.new(q, s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color'])
    bw = N.new('ShaderNodeRGBToBW'); L.new(c.outputs[0], bw.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .06; L.new(bw.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
MT = {}
def M(k):
    if k not in MT:
        MT[k] = dict(wall=lambda: img('wall', 'large_sandstone_blocks_01', 1 / 6., (1.35, 1.08, .74)), top=lambda: img('top', 'cobblestone_floor_08', .3, (1.2, 1.0, .75)), stone=lambda: img('stone', 'sandstone_cracks', .5, (.74, .74, .56), obj=True, bump=.45), rub=lambda: img('rub', 'sandstone_cracks', .8, (.48, .47, .38), obj=True),
            roof=lambda: img('roof', 'clay_roof_tiles_02', .25, (.13, .85, 1.9), .2), wood=lambda: img('woodk', 'medieval_wood', .5, (1.5, 1.05, .65), obj=True), plas=lambda: _mat('plas', .9, (.62, .50, .34))[0], dark=lambda: _mat('dk', .9, (.02, .016, .012))[0], iron=lambda: _mat('iron', .5, (.05, .05, .055), .8)[0],
            lime=lambda: _mat('lime', .95, (.36, .30, .21))[0], soil=lambda: img('soil', 'brown_mud_dry', .35, (.95, .68, .42), obj=True), rock=lambda: img('rock', 'rock_wall_08', .2, (.75, .70, .66), obj=True), cloak=lambda: _mat('cloak', .95, (.09, .07, .05))[0], ban=lambda: _mat('ban', .8, (.30, .03, .015))[0], win=lambda: emi('win', (1, .55, .18), 5), fire=lambda: emi('fire', (1, .30, .05), 7), rope=lambda: _mat('rp', .95, (.36, .26, .14))[0])[k]()
    return MT[k]
def emi(n, col, k): m, T, b = _mat(n, .8, col); b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = k; return m
class MB:                                                                          # копилка граней → одна сетка на материал
    def __init__(s): s.d = {}
    def q(s, m, P, uv): V, F, U = s.d.setdefault(m, ([], [], [])); n = len(V); V += P; U += uv; F.append(tuple(range(n, n + len(P))))
    def box(s, m, c, e, rz=0, uv=1.):
        ca, sa = math.cos(rz), math.sin(rz); x, y, z = (q / 2 for q in e); g = lambda a, b, h: (c[0] + a * ca - b * sa, c[1] + a * sa + b * ca, c[2] + h)
        for P, w, h in (([(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z)], 2 * x, 2 * z), ([(x, y, -z), (-x, y, -z), (-x, y, z), (x, y, z)], 2 * x, 2 * z), ([(x, -y, -z), (x, y, -z), (x, y, z), (x, -y, z)], 2 * y, 2 * z), ([(-x, y, -z), (-x, -y, -z), (-x, -y, z), (-x, y, z)], 2 * y, 2 * z), ([(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)], 2 * x, 2 * y)): s.q(m, [g(*p) for p in P], [(0, 0), (w * uv, 0), (w * uv, h * uv), (0, h * uv)])
    def done(s): return [mesh('k_' + m, V, F, M(m), False, uv=U) for m, (V, F, U) in s.d.items()]
def wall(ht, u0=0., u1=1., crown=True, n=520):                                     # ht(u) — высота стены в точке; скос снизу 2 м
    k = MB(); G = np.linspace(u0, u1, max(int(n * (u1 - u0)), 24)); prev = None
    for u in G:
        h = max(ht(u), 0); a = A0 - 2 * pi * TURNS * (1 - u); s = su(u); f = lambda off, z: ((sr(u) + off) * math.cos(a), (sr(u) + off) * math.sin(a), z); b = min(h, 4.5); w = 2.0 * (1 - b / 4.5)
        row = [(f(TH / 2 + 2.0, -.5), 0), (f(TH / 2 + w, b), b), (f(TH / 2, h), h), (f(-TH / 2, h), h + 3), (f(-TH / 2, -.5), 2 * h + 3)], s, h
        if prev and (h > .05 or prev[2] > .05):
            for j in range(4): p, q = prev[0], row[0]; k.q('top' if j == 2 else 'wall', [p[j][0], q[j][0], q[j + 1][0], p[j + 1][0]], [(prev[1], p[j][1]), (s, q[j][1]), (s, q[j + 1][1]), (prev[1], p[j + 1][1])])
        prev = row, s, h; prev = (row[0], s, h)
    if ht(u1) > .1: r = prev[0]; k.q('wall', [r[0][0], r[1][0], r[2][0], r[3][0], r[4][0]], [(2, 0), (2, 4.5), (3, HW), (6, HW), (6, 0)])
    if crown:
        s = su(u0) + 1
        while s < su(u1) - 1:
            u = us(s); h = ht(u)
            if h > HW - .3: a = A0 - 2 * pi * TURNS * (1 - u); x, y = sp(u, TH / 2 - .30); k.box('wall', (x, y, h + 1.0), (.62, 1.75, 2.0), a, 1); x, y = sp(us(s + 1.35), TH / 2 - .30); k.box('wall', (x, y, h + .45), (.5, 1.0, .9), a, 1)
            s += 2.7
    return k.done()
def drum(x, y, r, h, roof=True, z0=0, win=False):                                  # башня: конус-подошва, барабан, зубцы, бирюзовая крыша
    k = MB(); n = 28; pr = [(r + 1.6, -.5), (r, 4.5), (r, h - 1.6), (r + .7, h - .8), (r + .7, h + .8)]; c = lambda i, q, z: (x + q * math.cos(2 * pi * i / n), y + q * math.sin(2 * pi * i / n), z0 + z)
    for i in range(n):
        for (a, za), (b, zb) in zip(pr, pr[1:]): k.q('wall', [c(i, a, za), c(i + 1, a, za), c(i + 1, b, zb), c(i, b, zb)], [(i * r * .23, za), ((i + 1) * r * .23, za), ((i + 1) * r * .23, zb), (i * r * .23, zb)])
        if roof: k.q('roof', [c(i, r + 1.5, h + 2.4), c(i + 1, r + 1.5, h + 2.4), c(i, 0.01, h + 2.4 + r * 2.1)], [(i * r * .23, 0), ((i + 1) * r * .23, 0), ((i + .5) * r * .23, r * 2.4)]); k.q('dark', [c(i, r + .2, h + .7), c(i + 1, r + .2, h + .7), c(i + 1, r + .2, h + 2.6), c(i, r + .2, h + 2.6)], [(0, 0)] * 4)
        if i % 2 == 0: a = 2 * pi * (i + .5) / n; k.box('wall', (x + (r + .5) * math.cos(a), y + (r + .5) * math.sin(a), z0 + h + 1.6), (.5, r * .26, 1.7), a)
        if i % 7 == 3: a = 2 * pi * i / n; k.box('win' if win else 'dark', (x + r * math.cos(a), y + r * math.sin(a), z0 + h * .66), (.12, .5, 1.7), a)
    return k.done()
def house(k, x, y, w, d, h, rz, lit=0, R=random):
    ca, sa = math.cos(rz), math.sin(rz); g = lambda a, b, z: (x + a * ca - b * sa, y + a * sa + b * ca, z); k.box('plas', (x, y, h / 2), (w, d, h), rz); rh = d * .62; e = .45
    for sg in (-1, 1): k.q('roof', [g(-w / 2 - e, sg * (d / 2 + e), h - .3), g(w / 2 + e, sg * (d / 2 + e), h - .3), g(w / 2 + e, 0, h + rh), g(-w / 2 - e, 0, h + rh)], [(0, 0), (w, 0), (w, d * .8), (0, d * .8)]); k.q('plas', [g(sg * w / 2, -d / 2, h), g(sg * w / 2, d / 2, h), g(sg * w / 2, 0, h + rh - .1)], [(0, 0)] * 3)
    for sg in (-1, 1):
        for i in range(max(int(w / 2.1), 1)):
            a = -w / 2 + (i + .5) * w / max(int(w / 2.1), 1)
            for z in ([h * .3, h * .74] if h > 4.5 else [h * .55]): p = g(a, sg * (d / 2 + .02), z); k.box('win' if R.random() < lit else 'dark', p, (.75, .08, 1.0), rz); k.box('wood', g(a, sg * (d / 2 + .05), z - .58), (1.0, .14, .12), rz)
            k.box('wood', g(a - w / max(int(w / 2.1), 1) / 2, sg * (d / 2 + .03), h / 2), (.18, .12, h), rz)
        k.box('wood', g(0, sg * (d / 2 + .04), h * .52), (w, .12, .18), rz)
    k.box('stone', g(w * .28, d * .16, h + rh * .8), (.8, .8, 2.2), rz)
def city(lit=0., seed=5):                                                          # город в середине и ряд домов: круг R0
    R = random.Random(seed); k = MB(); drum(0, 4, 4.6, 25, win=lit > .3)
    for r, n, off in ((11.5, 7, .3), (18.3, 12, .1)):
        for i in range(n):
            a = 2 * pi * (i + off) / n + R.uniform(-.05, .05)
            if abs((a + pi / 2 + pi) % (2 * pi) - pi) < .24: continue
            house(k, r * math.cos(a), r * math.sin(a) + 1, R.uniform(4.6, 6.2), R.uniform(3.8, 4.8), R.uniform(3.6, 7.0), a + pi / 2, lit, R)
    k.done(); well(2.2, -7.6)
def well(x, y):
    for j in range(4):
        for i in range(14): a = 2 * pi * (i + .5 * (j % 2)) / 14; stone_((x + 1.15 * math.cos(a), y + 1.15 * math.sin(a), .14 + j * .27), (.32, .50, .26), a)
    for s in (-1, 1): rod((x + s * 1.2, y, 0), (x + s * 1.2, y, 2.7), .08, M('wood'))
    rod((x - 1.35, y, 2.2), (x + 1.35, y, 2.2), .10, M('wood')); rod((x, y, 2.2), (x, y, 1.35), .02, M('rope')); k = MB()
    for s in (-1, 1): k.q('roof', [(x - 1.7, y + s * 1.2, 2.55), (x + 1.7, y + s * 1.2, 2.55), (x + 1.7, y, 3.5), (x - 1.7, y, 3.5)], [(0, 0), (3.4, 0), (3.4, 1.5), (0, 1.5)])
    k.done(); prop('wooden_bucket_01', x, y, .42, .4).location.z = 1.0
_CB = {}
def stone_(c, e, rz=0, m='stone', j=.02, R=random):                                # один тёсаный камень со сбитыми рёбрами
    if m not in _CB:
        L_ = []
        for q in range(6):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -99)); o = bpy.context.object; b = o.modifiers.new('b', 'BEVEL'); b.width = .055; b.segments = 2; s = o.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = s.render_levels = 2; tx_ = bpy.data.textures.new('t', 'CLOUDS'); tx_.noise_scale = .4 + .1 * q; d = o.modifiers.new('d', 'DISPLACE'); d.texture = tx_; d.strength = .07; d.mid_level = .5
            dg = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); me.materials.clear(); me.materials.append(M(m)); me.use_fake_user = True; bpy.data.objects.remove(o); L_.append(me)
        _CB[m] = L_
    o = link(bpy.data.objects.new('st', R.choice(_CB[m]))); o.location = c; o.scale = e; o.rotation_euler = (R.uniform(-j, j), R.uniform(-j, j), rz + R.uniform(-j, j)); return o
def land(near=(0, 0), n=2500, dry=1., clear=None, far=60, look=None, haze=(.62, .62, .66), hz=.75):
    gx = np.concatenate([np.linspace(-900, -190, 50), np.linspace(-180, 180, 150), np.linspace(190, 900, 50)]); m = M('ground') if 'ground' in MT else None
    if m is None: m = MT['ground'] = img('ground', 'brown_mud_dry', .5, (.92, .90, .50), .45); hazy(m, haze, 150, 1100, hz)
    grid(gx, gx, m, 'land', 5.)
    G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, ((4.6, 3.6, 1.3), (3.0, 2.8, .9))); R = random.Random(8); a = math.atan2(look[1] - near[1], look[0] - near[0]) if look else 0
    for _ in range(n):
        d = 1.5 + far * R.random() ** 1.6; t = a + R.uniform(-.7, .7); x, y = near[0] + d * math.cos(t), near[1] + d * math.sin(t)
        if clear and clear(x, y): continue
        s = R.uniform(.8, 1.6) * (1 + d / 40); o = link(bpy.data.objects.new('g', R.choice(G))); o.location = (x, y, Hk(x, y) - .02); o.rotation_euler = (0, 0, R.uniform(0, 6)); o.scale = (s, s, s)
def onwall(x, y, pad=1.2):                                                         # точка под стеной?
    a = math.atan2(y, x); r = math.hypot(x, y); return any(abs(r - sr(u)) < TH / 2 + 2 + pad for k in range(4) for u in [1 - ((A0 - a) % (2 * pi) + 2 * pi * k) / (2 * pi * TURNS)] if 0 <= u <= 1)
TW = [.0, .16, .30, .43, .55, .66, .76, .86, 1.]
def fort(ht=None, lit=0., tw=1.):
    wall(ht or (lambda u: HW)); [drum(*sp(u), 4.4 if u < 1 else 5.4, HW + 5, win=lit > 0) for u in TW if tw]; gate(); city(lit)
def gate():                                                                        # ворота: проём между концом стены и прошлым витком
    x, y = sp(1); x2, y2 = sp(1, -STEP); drum(x2, y2 + 0, 5.0, HW + 5); k = MB(); cx, cy = (x + x2) / 2, (y + y2) / 2; L_ = math.hypot(x - x2, y - y2); a = math.atan2(y - y2, x - x2)
    k.box('wall', (cx, cy, HW - 1.6), (L_, 3.2, 6), a, 1)
    for i in range(int(L_ / 2.7)): t = -L_ / 2 + 1.4 + i * 2.7; k.box('wall', (cx + t * math.cos(a), cy + t * math.sin(a), HW + 2.4), (1.7, 3.2, 2.0), a)
    k.done()
CL = ((.20, .11, .05), (.30, .20, .09), (.10, .13, .17), (.24, .07, .04), (.16, .15, .08)); _HD = [0]
def hood(x, y, z=0, s=1., rz=0, lean=0, tool=None):                                # человек: рубаха с поясом, плечи, руки, ноги, капюшон (лицо в тени)
    e = link(bpy.data.objects.new('hood', None)); b0 = set(sc.objects); _HD[0] += 1; c = CL[_HD[0] % 5]; n = 20; key = f'cl{_HD[0] % 5}'
    if key not in MT: MT[key] = _mat(key, .95, c)[0]; MT[key + 'h'] = _mat(key + 'h', .95, tuple(q * .6 for q in c))[0]
    MT.setdefault('skin', _mat('skin', .6, (.50, .28, .17))[0]) if 'skin' not in MT else None
    def lathe(pr, m, cut=None):
        V = [(dx + d * math.cos(2 * pi * i / n) * (1 + .05 * math.sin(i * 1.9)), w * math.sin(2 * pi * i / n) * (1 + .04 * math.sin(i * 2.6 + 1)), h) for d, w, h, dx in pr for i in range(n)]; F = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(pr) - 1) for i in range(n)]; return mesh('cl', V, F, m)
    lathe([(.17, .25, .52, 0), (.15, .22, .80, 0), (.125, .185, 1.0, 0), (.14, .20, 1.15, 0), (.15, .235, 1.32, 0), (.12, .21, 1.42, 0), (.07, .09, 1.49, 0), (.01, .01, 1.5, 0)], MT[key]); lathe([(.132, .195, .98, 0), (.136, .198, 1.04, 0)], M('dark'))
    lathe([(.17, .23, 1.36, 0), (.13, .15, 1.47, 0), (.125, .12, 1.58, -.01), (.13, .125, 1.68, -.015), (.10, .10, 1.78, -.03), (.01, .01, 1.83, -.06)], MT[key + 'h']); ball_((.055, 0, 1.63), (.085, .078, .10), 'dark')
    for sg in (-1, 1):
        rod((0, sg * .09, .56), (.02 * sg, sg * .10, .08), .068, M('dark')); ball_((.05, sg * .10, .05), (.13, .055, .06), 'dark'); el = (.10, sg * .29, 1.10); hd = (.34, sg * .17, 1.12); rod((0, sg * .215, 1.36), el, .058, MT[key]); rod(el, hd, .048, MT[key]); ball_(el, (.055,) * 3, 'dark'); ball_(hd, (.045,) * 3, 'skin')
    if tool: rod((.62, .34, .25), (.10, -.34, 1.75), .022, M('wood')); ball_((.68, .39, .12), (.10, .09, .16), 'iron')
    for o in set(sc.objects) - b0:
        if o.parent is None and o != e: o.parent = e
    e.location = (x, y, z); e.scale = (s,) * 3; e.rotation_euler = (0, lean, rz); return e
_BL = {}
def ball_(c, s, m):
    if m not in _BL: bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1, location=(0, 0, -99)); o = bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(M(m)); _BL[m] = o.data; o.data.use_fake_user = True; bpy.data.objects.remove(o)
    o = link(bpy.data.objects.new('bl', _BL[m])); o.location = c; o.scale = s; return o
def trees_(): return lib_('tree_small_02', lambda n: n == 'tree_small_02_LOD1') + lib_('island_tree_02', lambda n: n == 'island_tree_02_LOD1')
def around(n=900, seed=3):                                                         # вокруг: рощи, поля полосами, дорога к воротам, деревня
    R = random.Random(seed); G = trees_(); gx, gy = sp(1, -STEP / 2); a0 = math.atan2(gy, gx); k = MB()
    if 'f1' not in MT:
        for q, c in (('f1', (.42, .31, .09)), ('f2', (.16, .19, .05)), ('f3', (.24, .15, .07)), ('road', (.46, .36, .22))): MT[q] = _mat(q, .95, c)[0]
    D = [max(o.dimensions) if 0 else max(max(abs(v) for v in c) for c in [me.vertices[i].co for i in range(0, len(me.vertices), 40)]) for me in G]; put_ = 0; dv = Vector((GX, GY)) + Vector((_d.x, _d.y)) * 0
    onroad = lambda x, y, w=7: (Vector((x - GX, y - GY, 0)).dot(_d) > -5 and abs(Vector((x - GX, y - GY, 0)).dot(_n)) < w)
    while put_ < n:
        a, r = R.uniform(0, 2 * pi), 108 + 230 * R.random() ** 1.3; x, y = r * math.cos(a), r * math.sin(a)
        if onroad(x, y) or noise.noise(Vector((x / 46, y / 46, 2))) < .02: continue
        i = R.randrange(len(G)); s = R.uniform(5, 9.5) / D[i]; o = link(bpy.data.objects.new('b', G[i])); o.location = (x, y, Hk(x, y) - .2); o.scale = (s, s, s * 1.2); o.rotation_euler = (0, 0, R.uniform(0, 6)); put_ += 1
    for i in range(40):
        a, r = R.uniform(0, 2 * pi), R.uniform(122, 210); x, y = r * math.cos(a), r * math.sin(a); rz = a + R.uniform(-.2, .2); w, d = R.uniform(9, 15), R.uniform(14, 26)
        if onroad(x, y, 22) or noise.noise(Vector((x / 46, y / 46, 2))) > .0: continue
        for j in range(7): u = -w / 2 + (j + .5) * w / 7; c = (x + u * math.cos(rz), y + u * math.sin(rz)); z = max(Hk(c[0] + p * math.cos(rz + pi / 2) * d / 2, c[1] + p * math.sin(rz + pi / 2) * d / 2) for p in (-1, 0, 1)); k.box(R.choice(('f1', 'f2')) if j == 0 else ('f1', 'f2', 'f3')[(i + j % 2) % 3], (*c, z + .1), (w / 7 * .9, d, .3), rz)
    for i in range(60): q = _d * (i * 4 - 4); x, y = GX + q.x, GY + q.y; k.box('road', (x, y, Hk(x, y) - .02), (4.4, 5.2, .22), math.atan2(_d.y, _d.x))
    for i in range(12): q = _d * (62 + 13 * (i // 2)) + _n * ((-1) ** i * R.uniform(24, 32)); house(k, GX + q.x, GY + q.y, 6, 4.6, 3.4, math.atan2(_d.y, _d.x) + R.uniform(-.2, .2), .5, R)
    k.done()
GX, GY = sp(1, -STEP / 2); _q = sp(.99, -STEP / 2); _d = Vector((GX - _q[0], GY - _q[1], 0)).normalized(); _n = Vector((-_d.y, _d.x, 0))      # ворота: середина, наружу, вбок

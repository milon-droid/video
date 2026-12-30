"""Варианты интро формата: a — город из построек, b — буквы из материалов, v — кирпичики, g — из экрана. SHOTS=этот файл, съёмка yurta/src/film.py"""

from mathutils import Matrix
_src = open(os.path.dirname(os.environ['SHOTS']) + '/../../vitok/src/krep.py').read(); exec('_mat = LB.mat\n' + _src[_src.index('def img('):_src.index('MT = {}')]); LB.H = lambda x, y: 0
SH = {}; R = random.Random(7); F_ = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'); cl = lambda v: min(max(v, 0), 1)
def shot(f): SH[f.__name__] = f; return f
_pm = {}
def P(c, r=.55, metal=0, em=0):
    k = (c, r, metal, em)
    if k not in _pm:
        h = c.lstrip('#'); q = tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)); m, t, b = mat('p' + c, r, q, metal); _pm[k] = m
        if em: b.inputs['Emission Color'].default_value = (*q, 1); b.inputs['Emission Strength'].default_value = em
    return _pm[k]
def cyl(c, r0, r1, h, m, n=40):
    V = [(r * math.cos(2 * pi * i / n), r * math.sin(2 * pi * i / n), z) for r, z in ((r0, 0), (max(r1, .001), h)) for i in range(n)]; o = mesh('c', V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m, False); o.location = c; b = o.modifiers.new('b', 'BEVEL'); b.width = .012; b.limit_method = 'ANGLE'; return o
def sph(c, r, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=r, location=c); o = bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def prism(c, w, d, h, m): V = [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (0, -d / 2, h), (-w / 2, d / 2, 0), (w / 2, d / 2, 0), (0, d / 2, h)]; o = mesh('pr', V, [(0, 1, 2), (5, 4, 3), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)], m, False); o.location = c; return o
class Dom:                                                                         # постройка: детали снизу вверх; u 0..1 — сколько построено
    def __init__(s, f, c, k=1., rz=0):
        b = set(sc.objects); f(); s.L = sorted([o for o in sc.objects if o not in b], key=lambda o: o.location.z); s.e = link(bpy.data.objects.new('dom', None)); s.e.location = c; s.e.scale = (k,) * 3; s.e.rotation_euler.z = rz; s.H = [(o, o.location.copy(), o.scale.copy()) for o in s.L]
        for o in s.L: o.parent = s.e
    def __call__(s, u, up=2.2):
        n = len(s.L)
        for i, (o, l, q) in enumerate(s.H): p = cl((u * 1.45 - i / n) / .45); e = 1 - (1 - p) ** 3; k = max(e * (1 + .35 * math.sin(p * pi)), .001); o.location = l + Vector((0, 0, up * (1 - e))); o.scale = q * k; o.hide_render = p <= 0
def piramida():
    for i in range(8):
        w = 3.2 - i * .4; z = .15 + i * .3; n = max(1, 5 - i // 2)
        for a in range(n):
            for b in range(n): (a in (0, n - 1) or b in (0, n - 1)) and box(((a + .5) / n * w - w / 2, (b + .5) / n * w - w / 2, z), (w / n - .02, w / n - .02, .29), P(('#e8c27a', '#dcb268', '#f0cf8c')[(a * 3 + b + i) % 3], .8), 0, .025)
    o = cyl((0, 0, 2.55), .30, 0, .42, P('#ffc21a', .25, .9), 4); o.rotation_euler.z = pi / 4
def yurta():
    cyl((0, 0, 0), 1.62, 1.62, .12, P('#7a4a26')); [cyl((0, 0, .12 + i * .24), 1.5, 1.5, .235, P('#f4ecdc', .95)) for i in range(4)]; cyl((0, 0, 1.0), 1.53, 1.53, .22, P('#c8322b', .8)); cyl((0, 0, 1.06), 1.545, 1.545, .05, P('#ffc83d', .6)); cyl((0, 0, 1.15), 1.545, 1.545, .03, P('#ffc83d', .6))
    q = [(1.60, 1.22), (1.22, 1.62), (.78, 1.92), (.36, 2.10)]; [cyl((0, 0, z), r, r1, z1 - z + .001, P('#ece0c8' if i % 2 else '#f7f0e2', .95)) for i, ((r, z), (r1, z1)) in enumerate(zip(q, q[1:]))]; cyl((0, 0, 2.10), .38, .34, .10, P('#a33a22')); box((0, -1.52, .62), (.72, .14, 1.05), P('#8c2f1c')); box((-.17, -1.61, .60), (.28, .05, .86), P('#e29a2e')); box((.17, -1.61, .60), (.28, .05, .86), P('#e29a2e'))
def krepost():
    st, st2, rf = P('#d9ccb4', .85), P('#c7b89d', .85), P('#c5452f', .7)
    for x, y in ((-1.3, -1.3), (1.3, -1.3), (-1.3, 1.3), (1.3, 1.3)): [cyl((x, y, i * .45), .46, .46, .44, st if i % 2 else st2) for i in range(4)]; cyl((x, y, 1.80), .55, .55, .16, st2); cyl((x, y, 1.97), .60, 0, .85, rf)
    for a in range(4):
        d = a * pi / 2; c, s_ = math.cos(d), math.sin(d); [box((1.3 * s_, -1.3 * c, .25 + i * .42), (2.0, .34, .41), st2 if i % 2 else st, d) for i in range(3)]; [box((1.3 * s_ + q * c, -1.3 * c + q * s_, 1.42), (.20, .34, .22), st, d) for q in (-.75, -.38, 0, .38, .75)]
    [box((0, .1, .4 + i * .55), (1.15, 1.15, .54), st if i % 2 else st2) for i in range(4)]; [box((x, y, 2.42), (.24, .24, .24), st2) for x in (-.45, 0, .45) for y in (-.35, .55)]; rod((0, .1, 2.3), (0, .1, 3.35), .03, P('#5b3a20')); box((.33, .1, 3.17), (.62, .03, .32), P('#ffb21a')); box((0, -1.49, .42), (.56, .08, .82), P('#4a2d18'))
def dom():
    box((0, 0, .08), (2.6, 2.2, .16), P('#8d8a86')); [box((0, .1, .32 + i * .3), (2.2, 1.8, .29), P('#ffd35a' if i % 2 else '#ffdb74', .7)) for i in range(4)]; prism((0, .1, 1.52), 2.6, 2.1, 1.0, P('#2f8f8a', .7)); box((.65, .35, 2.25), (.3, .3, .7), P('#b4482f')); box((0, -.83, .58), (.5, .08, .86), P('#d8463a'))
    for x in (-.72, .72): box((x, -.82, .85), (.46, .08, .46), P('#ffffff')); box((x, -.87, .85), (.36, .05, .36), P('#7fd0f5', .1))
    W = R.getstate(); R.seed(3); C_ = ('#ff4d4d', '#ffb21a', '#37b6ff', '#5fd35f', '#ff7ac8', '#a06bff', '#ffe14d')
    for i in range(46): a, h, r = R.uniform(0, 2 * pi), R.uniform(-1, 1), R.random() ** .4; q = math.sqrt(1 - h * h); p = (1.15 * r * q * math.cos(a), .1 + .8 * r * q * math.sin(a), 4.3 + .95 * r * h); sph(p, .235, P(C_[i % 7], .22)); i % 4 == 0 and rod((0, .1, 2.5), p, .008, P('#ffffff'))
    R.setstate(W)
def bukvy(s, mats, z, shir, h, y=0, dep=.24, gap=.11, sy=1.):                       # строка каменных букв: [(объект, x, z)]
    L = []; x = 0
    for n, ch in enumerate(s):
        if ch == ' ': x += .32; continue
        cu = bpy.data.curves.new('b', 'FONT'); cu.body = ch; cu.font = F_; cu.size = 1; cu.extrude = dep; cu.bevel_depth = .02; cu.bevel_resolution = 2; o = link(bpy.data.objects.new('b', cu)); bpy.context.view_layer.update(); B_ = [Vector(c) for c in o.bound_box]; a, b = min(c.x for c in B_), max(c.x for c in B_); lo, hi = min(c.y for c in B_), max(c.y for c in B_)
        me = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o); me.transform(Matrix.Translation((-(a + b) / 2, -lo, 0))); me.transform(Matrix.Rotation(pi / 2, 4, 'X')); o = link(bpy.data.objects.new('b', me)); me.materials.clear(); me.materials.append(mats[n % len(mats)]); L.append((o, x + (b - a) / 2, hi - lo)); x += b - a + gap
    k = shir / (x - gap); O = []
    for o, c, hh in L: o.scale = (k, sy, h / max(hh, .5)); O.append((o, (c - (x - gap) / 2) * k, z, y))
    return O
def pad(O, T, t0, dt, up=9, tl=.28):                                               # буквы падают с отскоком
    for i, (o, x, z, y) in enumerate(O): a = t0 + i * dt; u = cl((T - a + tl) / tl); d = max(T - a, 0); w = (u >= 1); o.location = (x, y, z + up * (1 - u * u) + .12 * abs(math.sin(d * 15)) * math.exp(-d * 10) * w); o.rotation_euler = (0, (.4 if i % 2 else -.4) * (1 - u) + .06 * math.exp(-d * 9) * math.cos(d * 30) * w * (1 if i % 2 else -1), 0); o.hide_render = u <= 0
def oskol(pts, m, n=5, v=1.):                                                      # осколки: pts — (x, y, z, момент)
    L = [(box((0, 0, -9), (r, r * .8, r * .7), m[j % len(m)], R.random() * 6), p, R.uniform(-2.4, 2.4) * v, R.uniform(-3.2, -.6) * v, R.uniform(1.6, 4.4) * v) for p in pts for j in range(n) for r in (R.uniform(.05, .16),)]
    def f(T):
        for o, (x, y, z, a), vx, vy, vz in L: d = T - a; o.location = (x + vx * d, y + vy * d, max(z + vz * d - 4.9 * d * d, .06)) if d > 0 else (0, 0, -9); o.rotation_euler = (d * vx * 3, d * vy * 2, 0) if d > 0 else (0, 0, 0)
    return f
def studio(col, floor, k=.55, az=-125, el=42, e=3.6): sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5); sun(az, el, e, (1, .92, .80), .03); mesh('pol', [(-60, -60, 0), (60, -60, 0), (60, 24, 0), (-60, 24, 0)], [(0, 1, 2, 3)], P(floor, .8), False); mesh('zad', [(-60, 24, -1), (60, 24, -1), (60, 24, 60), (-60, 24, 60)], [(0, 1, 2, 3)], P(col, 1, 0, .55), False)
def drozh(T, L, k=.07): q = sum(math.exp(-(T - a) * 9) for a in L if T >= a) * k; return (q * math.sin(T * 61), 0, q * math.cos(T * 73))
e3 = lambda u: 1 - (1 - cl(u)) ** 3
def put3(keys, T):                                                                 # камера по точкам: (время, глаз, цель)
    for (a, p, q), (b, p1, q1) in zip(keys, keys[1:]):
        if T <= b: u = cl((T - a) / (b - a)); u = u * u * (3 - 2 * u); return mix(p, p1, u), mix(q, q1, u)
    return keys[-1][1:]
add3 = lambda a, b: tuple(x + y for x, y in zip(a, b))
@shot
def a():                                                                           # «Построим и проверим»: город из построек, 3,2 с
    studio('#1f86cf', '#8bd05a'); D = [Dom(yurta, (-1.95, -1.2, .0), .95), Dom(piramida, (1.95, -1.2, .0), .92, .25), Dom(krepost, (-1.95, 3.4, .9), .98), Dom(dom, (1.95, 3.4, .9), .82)]; box((0, 3.6, .45), (8.6, 4.4, .9), P('#79bd4c', .9)); box((0, -4.0, .01), (30, 1.6, .03), P('#e9d9b0', .9)); [cyl((x, y, z), r, 0, r * 2.1, P('#2f8f3e', .9), 14) for x, y, z0, r in ((-4.6, 1.2, .0, .7), (4.7, .8, .0, .8), (0, 1.0, 0, .55), (-4.2, 5.4, .9, .8), (4.3, 5.4, .9, .7), (0, 5.2, .9, .8), (-3.6, -5.6, 0, .45), (3.9, -5.4, 0, .5)) for z in (z0 + .2, z0 + .2 + r * .8)]; [sph((x + q * .9, 21, z + .35 * math.sin(q * 2)), r, P('#ffffff', 1, 0, .5)) for x, z, r in ((-8, 18, 1.1), (5, 20, 1.3), (-9, 8.5, .9), (9, 8, .9)) for q in range(-2, 3)]; [sph((x, 22, -3), r, P('#6fc14a', .9)) for x, r in ((-9, 7), (2, 6), (11, 8))]; T0 = (.0, .5, 1.0, 1.5)
    A1 = bukvy('ПОСТРОИМ', [P('#ffffff', .4)], 6.75, 8.4, 1.75, 3.4); A2 = bukvy('И ПРОВЕРИМ', [P('#ffc21a', .35)], 5.05, 8.4, 1.5, 3.2); [setattr(o, 'location', (0, 0, -9)) for o, *_ in A1 + A2]
    K = [(0, (-1.9, -8.2, 2.2), (-1.95, -1.2, 1.1)), (.42, (-1.7, -7.6, 2.2), (-1.95, -1.2, 1.1)), (.55, (1.8, -7.9, 2.4), (1.95, -1.2, 1.2)), (.92, (2.0, -7.4, 2.4), (1.95, -1.2, 1.2)), (1.05, (-1.8, -5.6, 3.4), (-1.95, 3.4, 2.4)), (1.42, (-1.6, -5.2, 3.4), (-1.95, 3.4, 2.4)), (1.55, (1.8, -6.2, 3.6), (1.95, 3.4, 3.2)), (1.90, (1.9, -6.0, 3.6), (1.95, 3.4, 3.2)), (2.15, (0, -12.4, 3.4), (0, 1.2, 3.5)), (3.2, (0, -11.4, 3.3), (0, 1.2, 3.55))]
    def step(t):
        T = t * 3.2; [d((T - a) / .42) for d, a in zip(D, T0)]; pad(A1, T, 2.10, .03, 7, .2); pad(A2, T, 2.35, .03, 7, .2); p, q = put3(K, T); cam(add3(p, drozh(T, (2.2, 2.5), .05)), q, 27)
    return step, .1
@shot
def b():                                                                           # «ПОСТРОИМ?» — каждая буква из своего материала
    studio('#0f6f73', '#17898a', .42, -120, 46, 3.4); I_ = lambda n, a, k, c, v=.15: img(n, a, k, c, v, obj=True)
    m = dict(kam=I_('m1', 'medieval_blocks_05', .5, (1.3, 1.3, 1.25)), der=I_('m2', 'medieval_wood', .5, (1.9, 1.3, .75)), kir=I_('m3', 'castle_brick_02_white', .55, (1.5, .50, .34)), zol=P('#ffbe2e', .22, 1.), led=P('#8fdcff', .08), cher=I_('m4', 'clay_roof_tiles_02', .6, (1.3, .8, .7)), sin=P('#1f6fe0', .3), pes=I_('m5', 'large_sandstone_blocks_01', .5, (2.3, 1.8, 1.1)), voi=P('#c8322b', .95))
    A = [bukvy('ПОС', [m['kam'], m['der'], m['kir']], 5.72, 6.6, 2.65, 0, .3), bukvy('ТРО', [m['zol'], m['led'], m['cher']], 2.92, 6.6, 2.65, 0, .3), bukvy('ИМ?', [m['sin'], m['pes'], m['voi']], .06, 6.6, 2.65, 0, .3)]; Z = [(.42, 2), (.95, 1), (1.48, 0)]; M_ = [[m['kam'], m['der'], m['kir']], [m['zol'], m['led'], m['cher']], [m['sin'], m['pes'], m['voi']]]
    TT = [[(x, y - .4, z + .2, a + .11 * i) for i, (o, x, z, y) in enumerate(A[r])] for r, a in ((2, .35), (1, .85), (0, 1.35))]; OS = [oskol(q, mm, 7, 1.2) for q, mm in zip(TT, (M_[2], M_[1], M_[0]))]; lamp((-4, -7, 8), 900, (1, .75, .45), .6); lamp((5, -6, 2), 420, (.5, .7, 1), .6)
    def step(t):
        T = t * 2.8; [pad(A[r], T, a, .11, 10, .26) for r, a in ((2, .35), (1, .85), (0, 1.35))]; [f(T) for f in OS]; u = e3(T / 2.6); cam(add3(mix((-3.4, -10.8, 1.2), (.4, -12.6, 3.2), u), drozh(T, (.35, .85, 1.35, 1.57), .06)), mix((0, 0, 2.6), (0, 0, 3.9), e3(T / 1.7)), 27)
    return step, .55
@shot
def v():                                                                           # «С НУЛЯ» — кирпичики слетаются в слово
    from PIL import Image as PI, ImageDraw as PD, ImageFont as PF
    studio('#ff8a3c', '#ffb26b', .5, -120, 48, 3.4); fn = PF.truetype('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf', 19); C1 = [P(c, .7) for c in ('#ffffff', '#f3efe8', '#fffaf0')]; C2 = [P(c, .7) for c in ('#c8322b', '#d6453a', '#b82a24', '#cf3a30')]; B_ = []; k = .235
    for s, z0, cs in (('С', 5.0, C1), ('НУЛЯ', .1, C2)):
        im = PI.new('L', (60, 24), 0); PD.Draw(im).text((2, 2), s, 255, font=fn); im = im.crop(im.getbbox()); w, h = im.size; kx = k * (1.0 if s != 'С' else 1.45); kz = kx * (1.3 if s != 'С' else 1.)
        if s != 'С': kx = 7.6 / w; kz = 4.6 / h
        for x in range(w):
            for y in range(h):
                if im.getpixel((x, y)) > 120: B_.append((((x + .5 - w / 2) * kx, 0, z0 + (h - y - .5) * kz), (kx * .95, .62, kz * .93), cs[(x * 7 + y * 3) % len(cs)]))
    print('кирпичей', len(B_)); mx = max(b[0][2] for b in B_); O = [(box(p, s, m, 0, .02), p, Vector((R.uniform(-13, 13), R.uniform(-13, 5), R.uniform(3, 16))), .15 + 1.25 * (p[2] / mx) + R.uniform(0, .25), R.uniform(-5, 5)) for p, s, m in B_]
    def step(t):
        T = t * 2.6
        for o, p, w, a, r in O: u = cl((T - a + .55) / .55); q = u * u * (3 - 2 * u); o.location = Vector(p).lerp(w, 1 - q) + Vector((0, 0, 1.6 * math.sin(pi * q))); o.rotation_euler = (r * (1 - q), r * .7 * (1 - q), r * .5 * (1 - q))
        cam(add3(mix((3.6, -9.6, 2.2), (-.3, -12.0, 4.0), e3(T / 2.4)), drozh(T, (1.62,), .06)), (0, 0, 4.4), 26)
    return step, .15
@shot
def g():                                                                           # «ИЗ КИНО — В ЖИЗНЬ»: крепость выходит из экрана
    studio('#2b1230', '#5a2430', .12, -100, 60, .7); q = mat('ekr', .5); m, T_, b_ = q; ti = T_.nodes.new('ShaderNodeTexImage'); ti.image = tex(os.environ['EKR'], True); T_.links.new(ti.outputs[0], b_.inputs['Emission Color']); T_.links.new(ti.outputs[0], b_.inputs['Base Color']); b_.inputs['Emission Strength'].default_value = 1.7
    mesh('ek', [(-3.5, 5, 2.3), (3.5, 5, 2.3), (3.5, 5, 7.0), (-3.5, 5, 7.0)], [(0, 1, 2, 3)], m, False, [(0, 0), (1, 0), (1, 1), (0, 1)]); [box(c, s, P('#15090f', .5)) for c, s in (((0, 5, 2.15), (7.4, .4, .3)), ((0, 5, 7.15), (7.4, .4, .3)), ((-3.6, 5, 4.65), (.3, .4, 5.2)), ((3.6, 5, 4.65), (.3, .4, 5.2)))]
    vel = P('#b3182b', .9); [cyl((s * (3.95 + j * .34), 4.6 + .12 * (j % 2), 0), .24, .24, 9.5, vel, 16) for s in (-1, 1) for j in range(6)]; [cyl((x, 4.4, 7.55 + .12 * (i % 2)), .3, .3, 2.0, vel, 16) for i, x in enumerate(np.linspace(-6, 6, 24))]; box((0, 4.2, .5), (12, 3.4, 1.0), P('#7a4426', .6))
    K = Dom(krepost, (0, 0, 0), 1.0); K(1); A1 = bukvy('ИЗ КИНО', [P('#ffffff', .4, 0, .35)], 8.6, 7.6, 1.75, 1.5); A2 = bukvy('В ЖИЗНЬ', [P('#ffc21a', .35, 0, .35)], 6.7, 7.6, 1.75, 1.0); OS = oskol([(x, 4.4, z, .72) for x in (-1.6, 0, 1.6) for z in (3.4, 4.8, 6.0)], [P('#fff0c0', .3, 0, 2.), P('#8fdcff', .2, 0, 2.)], 8, 1.7); sp = lamp((0, -5, 9), 0, (1, .86, .62), .8); ek = lamp((0, 3.6, 4.6), 260, (.75, .85, 1), 1.2)
    def step(t):
        T = t * 2.9; u = cl((T - .62) / .50); w = u * u * (3 - 2 * u); K.e.location = mix((0, 5.6, 4.0), (0, -.6, .0), w); K.e.location.z += 1.5 * math.sin(pi * w); d = max(T - 1.12, 0); s_ = mix((.02,), (1.5,), w)[0]; sq = .16 * math.exp(-d * 9) * math.cos(d * 28) * (u >= 1); K.e.scale = (s_ * (1 + sq * .5), s_ * (1 + sq * .5), s_ * (1 - sq)); K.e.rotation_euler.z = .55 * (1 - w) + .30 * d * .5 + .2
        for o in K.L: o.hide_render = T < .62
        sp.data.energy = 4200 * w; OS(T); pad(A1, T, 1.35, .045, 7, .22); pad(A2, T, 1.72, .045, 7, .22); cam(add3(mix((0, -7.6, 4.4), (0, -12.4, 3.6), e3((T - .35) / 1.1)), drozh(T, (.72, 1.12, 1.4), .09)), mix((0, 5, 4.6), (0, 0, 4.5), e3((T - .35) / 1.1)), 26)
    return step, .4

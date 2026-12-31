"""Планы v3 (31.12): дорога по-настоящему, отель, подробная стройка. Помощники — pustosh.py"""
KR = lambda y: 6.5 * math.sin(y / 23 + .4) + 1.2 * math.sin(y / 8.3)                   # изгиб дороги
def pasm(az=-62, el=17, k=.62, s=3.4): globals()['HZ'] = (.50, .47, .44); sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5, (.92, .96, 1.05)); sun(az, el, s, (1, .78, .52), .02)     # низкое солнце после дождя
def edet(g, y, XR=KR, pol=1.25, d=1.5): x = XR(y) + pol; a = math.atan2(XR(y - d) - XR(y + d), 2 * d); g.location = (x, y, doz(y) + .075); g.rotation_euler = (math.atan2(doz(y + d) - doz(y - d), 2 * d), .02 * math.sin(y * 1.9), a)           # машина едет к −y носом вперёд
@shot
def d1a():                                                                         # погоня сбоку-сзади: камера летит за машиной вдоль стенки
    pasm(); pust(KR, 0, 0, 24, 1.0, vdol=(-62, 34)); doroga(KR); g = mash(.5); W_ = pisma(46, 3)
    def step(t):
        y = 18 - 44 * t; edet(g, y); vet(t); cam((KR(y + 7) - 2.6 + 1.5 * t, y + 8.2 - 1.5 * t, doz(y) + 2.1 + 1.2 * t), (KR(y - 2) + .8, y - 2, doz(y) + .8), 25, roll=.05 * math.sin(t * 5))
        for i, (o, p, u, v, q, s) in enumerate(W_): d = 2.2 + 7 * p - 1.2 * t; yy = y + d; o.location = (KR(yy) + 1.2 + u * (.9 + .2 * d) + .4 * math.sin(t * 15 + q), yy, doz(yy) + .9 + 1.7 * abs(v) + .5 * math.sin(t * 13 + q * 2)); o.scale = (.26 * s,) * 3; o.rotation_euler = (q + t * 17 * v, u * 2 + t * 11, q * 2 + t * 6)
    return step, .35
@shot
def d1b():                                                                         # высоко: дорога петляет через пустошь, машина маленькая
    pasm(); P_['gora'] = 46; pust(KR, 0, 0, 40, .5, vdol=(-60, 60), val=120); doroga(KR, -150, 200); g = mash(.6)
    def step(t): y = 34 - 40 * t; edet(g, y); cam((KR(y) - 12 + 10 * t, y + 27 - 4 * t, 15 - 4 * t), (KR(y - 14), y - 16, 0), 24, roll=.04)
    return step, .3
@shot
def d1c():                                                                         # навстречу: машина несётся на камеру и пролетает мимо
    pasm(-140, 15); pust(KR, 0, -10, 20, 1.2, vdol=(-36, 60)); doroga(KR); g = mash(.8); W_ = pisma(60, 8)
    def step(t):
        y = 30 - 48 * t; edet(g, y); vet(t); cam((KR(-19) - 1.0, -19, doz(-19) + .62 + .2 * t), (KR(y) + 1.2 - .8 * t, max(y, -14), doz(y) + .95), 34 - 10 * t)
        for i, (o, p, u, v, q, s) in enumerate(W_): d = 2.4 + 13 * p; yy = y + d; o.location = (KR(yy) + 1.2 + u * (1. + .2 * d), yy, doz(yy) + 1.1 + 2.2 * abs(v) + .5 * math.sin(t * 13 + q * 2)); o.scale = (.27 * s,) * 3; o.rotation_euler = (q + t * 17 * v, u * 2 + t * 11, q * 2 + t * 6)
    return step, .3

# ---- отель «Рейлвью» = трактир Уоррен-Хаус-Инн по фото: белёный кирпич, сланец, две трубы на торцах, крыльцо-домик, пристройка под скатом
OW, OD, OS, OK_ = 13.0, 6.2, 4.7, 7.3                                                    # длина, глубина, карниз, конёк
FO = [(-4.9, .95, .95, 2.15), (-2.6, .95, .95, 2.15), (2.4, 1.3, .95, 2.15), (4.8, 1.3, .95, 2.15), (-4.9, .9, 3.0, 4.15), (-2.1, .9, 3.0, 4.15), (.7, .9, 3.0, 4.15), (3.0, .9, 3.0, 4.15), (5.1, .9, 3.0, 4.15)]
def beli(): return mm('blk', lambda: img('blk', 'stacked_stone_wall', .55, (1.0, 1.0, 1.0), .06, bump=.9, rough=.85) and cvet(MT.get('blk') or img('blk', 'stacked_stone_wall', .55, (1, 1, 1), .06, bump=.9, rough=.85), .12, 3.2, (1.0, .985, .95)))
def _slm(): return mm('sla', lambda: _slan())
def _slan():
    m = img('sla', 'rock_face_03', .9, (.44, .50, .56), .15, obj=True, bump=.5, rough=.55); return cvet(m, .3, .95, (.85, .95, 1.12))
def slanec(b, P0, dx, dn, L_, H_, seed=1, w=.36, h=.30, nm='sla', upto=1.):                          # скат из отдельных плиток: P0 — нижний угол, dx — вдоль, dn — вверх по скату
    dx, dn = Vector(dx).normalized(), Vector(dn).normalized(); nr = dx.cross(dn).normalized(); R = random.Random(seed); n = int(H_ / h) + 1; k = 0; tot = n * int(L_ / w)
    for j in range(n):
        for i in range(-1, int(L_ / w) + 1):
            k += 1; a0 = max(0, i * w + (j % 2) * w / 2 + .006); a1 = min(L_, (i + 1) * w + (j % 2) * w / 2 - .006)
            if a1 - a0 < .05 or k > tot * upto: continue
            u0 = j * h + R.uniform(-.012, .012); u1 = min(H_, u0 + h * 1.5); t = R.uniform(.012, .022); e0 = .035 + t; p = lambda a, u, e: Vector(P0) + dx * a + dn * u + nr * e
            A, B_, C, D = p(a0, u0, e0), p(a1, u0, e0 + R.uniform(-.004, .004)), p(a1, u1, .012), p(a0, u1, .012); lo = [q - nr * t * 1.4 for q in (A, B_)]; uv = R.uniform(0, 9); b.q(nm, [A, B_, C, D], [(a0 + uv, u0), (a1 + uv, u0), (a1 + uv, u1), (a0 + uv, u1)]); b.q(nm, [lo[0], lo[1], B_, A], [(a0, 0), (a1, 0), (a1, .05), (a0, .05)])
def okno_(b, q, y, z0, z1, w, gl='okn', nap=-1):                                          # подъёмное окно: глубоко в стене, белая рама, каменный подоконник, штора
    h = z1 - z0; b.box(gl, (q, y + .24, (z0 + z1) / 2), (w, .02, h)); [b.box('ram', (q + u, y + .19, (z0 + z1) / 2), (t, .06, h)) for u, t in ((-w / 2 + .04, .08), (w / 2 - .04, .08), (0, .035))]; [b.box('ram', (q, y + .19, z0 + v), (w, .06, t)) for v, t in ((.04, .08), (h - .04, .08), (h / 2, .06), (h * .25, .03), (h * .75, .03))]; b.box('gr_', (q, y - .02, z0 - .07), (w + .24, .34, .13))
def otel4(svet=5.5, vz=True):
    mats4(); MT['kam_'] = beli(); MT['gr_'] = GRM(); MT['ram'] = _mat('ram', .5, (.72, .71, .66))[0]; MT['sla'] = _slm(); MT['okn'] = emi('okn', (1, .52, .19), svet); MT['chr'] = _mat('chr', .5, (.02, .022, .025))[0]; MT['dv4'] = _mat('dv4', .45, (.045, .012, .010))[0]; MT['ter4'] = _mat('ter4', .85, (.36, .13, .07))[0]; b = MB2(); W, D = OW, OD; y0 = -D / 2
    X = sorted({-W / 2, W / 2} | {q + s * w / 2 for q, w, a, c in FO for s in (-1, 1)} | {-.35, .95}); Z = sorted({0, OS} | {v for q, w, a, c in FO for v in (a, c)} | {2.3})
    for x0, x1 in zip(X, X[1:]):
        for z0, z1 in zip(Z, Z[1:]):
            xc, zc = (x0 + x1) / 2, (z0 + z1) / 2
            if any(abs(xc - q) < w / 2 and a < zc < c for q, w, a, c in FO) or (-.35 < xc < .95 and zc < 2.3): continue
            b.box('kam_', (xc, y0 + .3, zc), (x1 - x0, .6, z1 - z0))
    [okno_(b, q, y0, a, c, w) for q, w, a, c in FO]; b.box('kam_', (0, D / 2 - .3, OS / 2), (W, .6, OS)); sl = math.atan2(OK_ - OS, D / 2 + .3)
    for s in (-1, 1):
        x = s * (W / 2 - .3); b.box('kam_', (x, 0, OS / 2), (.6, D - 1.2, OS)); q = s * W / 2
        for xx, sg in ((q, s), (q - s * .6, -s)): b.q('kam_', [(xx, y0, OS), (xx, D / 2, OS), (xx, .05, OK_ + .02), (xx, -.05, OK_ + .02)][::sg], [(y0, OS), (D / 2, OS), (.05, OK_), (-.05, OK_)][::sg])
        b.box('kam_', (s * (W / 2 - .55), 0, OK_ + .55), (1.0, 1.25, 1.9)); b.box('gr_', (s * (W / 2 - .55), 0, OK_ + 1.52), (1.2, 1.45, .12)); [b.box('ter4', (s * (W / 2 - .55), v, OK_ + 1.78), (.24, .24, .42)) for v in (-.32, .32)]
        slanec(b, (-s * (W / 2 + .15), s * (y0 - .3) * 1, OS - .08), (s, 0, 0), (0, -s * (y0 - .3), OK_ - OS + .12), W + .3, math.hypot(D / 2 + .3, OK_ - OS + .1), 4 + s)
    [b.q('dub', [(-W / 2, s * (y0 - .25), OS - .12), (W / 2, s * (y0 - .25), OS - .12), (W / 2, 0, OK_ - .04), (-W / 2, 0, OK_ - .04)]) for s in (-1, 1)]; b.box('chr', (0, y0 - .30, OS - .10), (W + .3, .12, .10)); [b.box('chr', (x, y0 - .10, OS / 2), (.08, .08, OS - .1)) for x in (-W / 2 + .15, W / 2 - .15)]; [b.box('sla', (-W / 2 + .3 + i * .5, 0, OK_ + .10), (.49, .26, .08)) for i in range(26)]
    b.box('kam_', (-.45, y0 - .75, 1.15), (.24, 1.5, 2.3)); b.box('kam_', (1.05, y0 - .75, 1.15), (.24, 1.5, 2.3)); b.q('kam_', [(-.57, y0 - 1.5, 2.3), (1.17, y0 - 1.5, 2.3), (.3, y0 - 1.5, 3.1)], [(0, 0), (1.7, 0), (.85, .8)]); b.box('kam_', (.3, y0 - 1.42, 2.2), (1.5, .16, .24)); b.box('dv4', (.3, y0 - .05, 1.1), (1.1, .08, 2.2)); b.box('okn', (.3, y0 - .10, 1.75), (.5, .03, .5)); b.box('gr_', (.3, y0 - 1.75, .06), (1.7, .6, .14))
    for s in (-1, 1): slanec(b, (.3 + s * 1.05, y0 - (1.6 if s > 0 else 0) + 0, 2.22), (0, s, 0), (-s, 0, .95), 1.6, 1.42, 9 + s, .3, .24)
    b.box('kam_', (W / 2 + 2.0, .5, 1.25), (4.0, 5.0, 2.5)); b.q('kam_', [(W / 2 + 4.0, -2., 2.5), (W / 2 + 4.0, 3., 2.5), (W / 2 + 4.0, .5, 4.1)], [(0, 0), (5, 0), (2.5, 1.6)]); [slanec(b, (W / 2 + 2 - s * 2.15, .5 - s * 2.75, 2.42), (s, 0, 0), (0, s * 2.75, 1.72), 4.3, 3.2, 14 + s) for s in (1, -1)]; okno_(b, W / 2 + 2.0, -2.0, .95, 2.05, 1.5); b.q('kam_', [(W / 2, -2., 2.5), (W / 2 + 4, -2., 2.5), (W / 2 + 4, -1.99, 2.5), (W / 2, -1.99, 2.5)], [(0, 0)] * 4)
    b.done('ot'); lamp((.3, y0 - 2.0, 2.75), 45, (1, .66, .34), .08); [lamp((x, y0 - .6, 3.0), 22, (1, .66, .34), .08) for x in (-3.8, 3.6)]
    if vz: g = vyveska(); g.location = (-7.4, -6.7, .0); g.rotation_euler = (0, 0, -.50); g.scale = (.78,) * 3
OR = lambda x: -8.6 + .012 * (x + 4) ** 2 * .5
def dor_otel(): return OR
def mesto_ot(gust=1., r=26):                                                      # пустошь вокруг дома; дорога идёт вдоль x — местность строим повёрнутой
    P_['xr'] = None; P_['pol'] = [(0, -2, 13, 24, 0.)]; pust(None, 0, 6, r, gust, val=60, skip=lambda x, y: (abs(x - 1.5) < 11.5 and -6.2 < y < 4.2) or abs(y - OR(x)) < 3.1 or (abs(x) < 9 and -9 < y < 0))
    P = [(x, OR(x)) for x in np.arange(-60, 60, .6)]; f = globals()['bolh']; globals()['bolh'] = hp
    try: lenta_(P, 5.4, mm('as2', lambda: img('as2', 'asphalt_02', 1.4, (.55, .60, .68), .2, bump=.7, rough=.45)), .10); razm(P); lenta_([(x, -5.4) for x in np.arange(-9, 12, .6)], 3.6, mm('dv2', lambda: img('dv2', 'gravel_floor_02', 1., (.55, .52, .48), .3, bump=1.)), .05)
    finally: globals()['bolh'] = f
@shot
def o1():                                                                          # Дурсли у отеля: сумерки, туман, лампы
    sumerki(); mesto_ot(); otel4(); g = mash(.8); T_ = tuman(16, (-40, 40, 12, 50), .10, (.30, .42, .58))
    def step(t): x = 12 - 17 * (1 - (1 - t) ** 2.2); g.location = (x, OR(x) + 1.3, .16 + hp(x, OR(x))); g.rotation_euler = (0, 0, -pi / 2); vet(t); cam((-11.5 + 1.8 * t, -19.5 + 1.2 * t, 1.6 + .5 * t), (-.6, -1.5, 3.35), 24); T_(t)
    return step, 1.15
# ---- крупная стройка: настоящие неровные камни
def kbl(w, d, h, seed=0, m='grk', gr=.055, n=7):                                           # один камень: брусок со сбитыми углами и сколами
    R = Vector((seed * 3.7, seed * 1.3, 0)); V = []; F = []; ix = {}
    def v(a, b_, c):
        k = (a, b_, c)
        if k not in ix:
            p = Vector((a / n * 2 - 1, b_ / n * 2 - 1, c / n * 2 - 1)); q = Vector([math.copysign(abs(t) ** .9, t) for t in p]); L_ = max(1, (abs(q.x) ** 14 + abs(q.y) ** 14 + abs(q.z) ** 14) ** (1 / 14)); q /= L_; s = Vector((q.x * w / 2, q.y * d / 2, q.z * h / 2)); e = noise.noise(s * 4.5 + R) * gr + noise.noise(s * 13 + R) * gr * .45; s += s.normalized() * e; ix[k] = len(V); V.append(tuple(s))
        return ix[k]
    for i in range(n):
        for j in range(n):
            for s in (0, n): f = [(i, j, s), (i + 1, j, s), (i + 1, j + 1, s), (i, j + 1, s)][::1 if s else -1]; F.append([v(*q) for q in f]); F.append([v(q[0], s, q[1]) for q in f[::-1]]); F.append([v(s, q[0], q[1]) for q in f])
    me = bpy.data.meshes.new('kb'); me.from_pydata(V, [], F); me.materials.append(MT[m]); me.polygons.foreach_set('use_smooth', [True] * len(F)); return link(bpy.data.objects.new('kb', me))
def cvet(m, sat=1., val=1., tint=(1, 1, 1)):                                          # обесцветить и подкрасить готовый материал
    if m.get('cv'): return m
    m['cv'] = 1; T = m.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); i = b.inputs['Base Color']; f = i.links[0].from_socket; h = T.nodes.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val; T.links.new(f, h.inputs['Color']); v = T.nodes.new('ShaderNodeVectorMath'); v.operation = 'MULTIPLY'; v.inputs[1].default_value = tint; T.links.new(h.outputs[0], v.inputs[0]); T.links.new(v.outputs[0], i); return m
def mats4():
    MT['grk'] = mm('grk', lambda: img('grk', 'rock_face_03', .55, (.92, .92, .92), .16, obj=True, bump=.55)); MT['zmk'] = mm('zmk', lambda: img('zmk', 'seaside_rock', .7, (.52, .74, .60), .25, obj=True, bump=.5)); cvet(MT['grk'], .22, 1.75, (.98, .99, 1.03)); cvet(MT['zmk'], .55, 1.2, (.86, 1.05, .92)); MT['grt'] = mm('grt', lambda: img('grt', 'concrete_wall_004', .8, (.86, .87, .90), .12, obj=True, bump=.35)); MT['dub'] = mm('dub', lambda: img('dub', 'medieval_wood', .9, (.80, .62, .45), .15, obj=True, bump=.7)); MT['rst'] = mm('rst', lambda: img('rst', 'brown_mud_dry', .8, (1.35, 1.2, 1.0), .2, bump=.8)); MT['rst2'] = mm('rst2', lambda: img('rst2', 'brown_mud_dry', .8, (1.35, 1.2, 1.0), .2, obj=True, bump=.8)); mats2()
def pad(o, t, a, H=1.6, dl=.05):                                                    # камень опускается сверху и встаёт (a — момент посадки)
    if '_z' not in o: o['_z'] = o.location.z
    u = min(max((t - a + dl) / dl, 0), 1); o.hide_render = u <= .02; o.location.z = o['_z'] + H * (1 - u) ** 2
def ryad(x0, x1, y, z, h, d, seed, w=(.30, .95), m='grk', skip=()):                     # ряд камней одной стороны стены
    R = random.Random(seed); L_ = []; x = x0
    while x < x1 - .12:
        q = min(R.uniform(*w), x1 - x); q = x1 - x if x1 - x - q < .2 else q; c = x + q / 2; x += q
        if any(a < c < b_ for a, b_ in skip): continue
        o = kbl(q - .025, d * R.uniform(.92, 1.08), h - .02, seed * 31 + len(L_), m); o.location = (c, y, z + h / 2); o.rotation_euler = (0, R.uniform(-.015, .015), R.uniform(-.03, .03)); L_.append(o)
    return L_
def telo(L_, y=.0, z=0): g = link(bpy.data.objects.new('tg', None)); [setattr(o, 'parent', g) for o in L_]; g.location = (0, y, z); return g
def pole(gust=1., r=15, skip=lambda x, y: False, cy=6, val=40): P_['xr'] = None; P_['pol'] = [(0, 0, 9, 18, 0.)]; pust(None, 0, cy, r, gust, val=val, skip=skip)
@shot
def s1():                                                                          # гранит собирают прямо с болота: валун поддевают ломом, грузят на телегу
    pasm(-50, 20); mats4(); pole(1., 17, lambda x, y: abs(x - .4) < 2.2 and -2.4 < y < 1.2 or abs(x) < 1.0 and y < -1); b = valun(.5, -.5, .95, random.Random(2), 0.32); b0 = b.rotation_euler.copy()
    A_ = Man('muzh', -1.0, -.35, 0, pi / 2 + .1, 0); B_ = Man('robe', 1.75, .55, 0, -pi / 2 - .5, 1); C_ = Man('peas', -2.6, 2.4, 0, 2.6, 3); ir = _mat('lom', .4, (.10, .10, .11), 1)[0]; lm = link(bpy.data.objects.new('lm', None)); rod((-.95, 0, .85), (.55, 0, -.1), .022, ir, lm); lm.location = (.0, -.45, .22)
    T_ = model('telega', 1.5, 3.4, 5.2, hp(3.4, 5.2), 1.9); H_ = model('horse', 1.75, 5.6, 6.4, hp(5.6, 6.4), 1.9); R = random.Random(5); [valun(3.4 + R.uniform(-.6, .6), 5.2 + R.uniform(-.4, .4), R.uniform(.25, .42), R, 1.0 + .16 * (i % 3), 0) for i in range(9)]
    def step(t):
        k = .5 - .5 * math.cos(t * 12.6); b.rotation_euler = (b0.x, b0.y + .26 * k, b0.z); b.location.z = .30 + .16 * k; lm.rotation_euler = (0, .20 - .34 * k, 0); vet(t, .25)
        A_.pose(sh=(1.0 - .35 * k, 1.05 - .35 * k), el=(.35, .3), lean=.45 + .18 * k, hip=(.5, -.3), knee=(.5, .25), dz=-.06); B_.pose(sh=(.95, .95), el=(.25, .25), lean=.85 - .25 * k, hip=(.9, .6), knee=(.9, .8), dz=-.22); C_.pose(**walkp(t * 2.5, .4)); C_.at(-2.6 + 1.2 * t, 2.4 + 1.6 * t, hp(-2.6 + 1.2 * t, 2.4 + 1.6 * t)); cam((-2.6 + .9 * t, -5.0 + .7 * t, .95 + .2 * t), (.5, .2, .82), 27)
    return step, .25
@shot
def s2():                                                                          # стена в разрезе: крупные камни снаружи, мелочь внутрь
    pasm(-50, 26); mats4(); pole(.8, 15, lambda x, y: abs(x) < 5 and abs(y) < 2.0, val=20); R = random.Random(4); E = []; H = [.42, .38, .36, .34]; z = 0
    for j, h in enumerate(H):
        a = .04 + .22 * j; F_ = ryad(-1.0, 4.2, -.42, z, h, .42, 5 + j); G_ = ryad(-1.0, 4.2, .42, z, h, .42, 15 + j); [E.append((o, a + .010 * i)) for i, o in enumerate(F_)]; [E.append((o, a + .02 + .010 * i)) for i, o in enumerate(G_)]
        for i in range(70): o = kbl(*(R.uniform(.09, .20) for _ in range(3)), i, 'grk', .02, 3); o.location = (R.uniform(-.96, 2.2), R.uniform(-.2, .2), z + R.uniform(.05, h - .03)); o.rotation_euler = [R.uniform(0, 3) for _ in range(3)]; E.append((o, a + .10 + .0011 * i))
        z += h
    q = Man('muzh', 2.5, -1.35, 0, pi - .2, 4); q.hold(molot(), 1); w = Man('robe', .9, 1.45, 0, .1, 1)
    def step(t): [pad(o, t, a, 1.1) for o, a in E]; q.pose(**karp(t * 4)); w.pose(**karp(t * 3.4 + .4)); vet(t); cam((-3.3 + .9 * t, -2.7 + .5 * t, 1.35 + .55 * t), (.15 + .4 * t, 0, .55 + .35 * t), 26)
    return step, .3
def stena(okno=True, m='grk', H=(.40, .36, .36, .36, .36), y=0, x=2.9, seed=3, d=.62, ok=(-.62, .62, 1)):           # лицевая стена с проёмом: [(камень, ряд)]
    E = []; z = 0
    for j, h in enumerate(H): E += [(o, j) for o in ryad(-x, x, y, z, h, d, seed + j, m=m, skip=[(ok[0] + .05, ok[1] - .05)] if okno and j >= ok[2] else ())] if not (okno and j >= ok[2]) else [(o, j) for a, b_ in ((-x, ok[0]), (ok[1], x)) for o in ryad(a, b_, y, z, h, d, seed + j + int(a * 7), m=m)]; z += h
    return E, z
def strela(p, q, m, r=.035): e = link(bpy.data.objects.new('str', None)); p, q = Vector(p), Vector(q); d = (q - p).normalized(); rod(p, q - d * .16, r, m, e); [rod(q - d * (.20 - .04 * i), q - d * (.16 - .04 * i), r * (2.6 - .55 * i), m, e) for i in range(5)]; return e
@shot
def s3():                                                                          # дубовая балка над окном: держит камни сверху
    pasm(-55, 24); mats4(); pole(.8, 14, lambda x, y: abs(x) < 4.6 and abs(y) < 1.6, val=20); E, z = stena(); b = bxx((0, -.02, z + .11), (1.95, .60, .22), MT['dub']); b.rotation_euler = (0, .008, 0); V_ = []
    V_ += [(o, .44 + .02 * i) for i, o in enumerate(ryad(-2.9, -.99, 0, z, .24, .62, 50) + ryad(.99, 2.9, 0, z, .24, .62, 51))]; z2 = z + .24
    for j in range(3): V_ += [(o, .52 + .09 * j + .012 * i) for i, o in enumerate(ryad(-2.9, 2.9, 0, z2 + .32 * j, .32, .62, 60 + j))]
    g = emi('stre', (1, .50, .08), 5); S_ = [strela((x, -.42, z2 + .95), (x, -.42, z2 + .10), g) for x in (-.45, 0, .45)] + [strela((s * .55, -.42, z2 - .02), (s * 1.15, -.42, z2 - .75), g) for s in (-1, 1)]; q = Man('muzh', -1.75, -.95, 0, pi - .35, 2)
    q2 = Man('robe', 1.75, -.95, 0, pi + .35, 1)
    def step(t):
        pad(b, t, .40, 1.5, .28); [pad(o, t, a, 1.2) for o, a in V_]; vet(t); [setattr(c, 'hide_render', t < .80) for e in S_ for c in e.children_recursive]; [setattr(e, 'location', (0, 0, -.05 * math.sin(t * 40))) for e in S_]; k = ss(t, .1, .42); [m_.pose(sh=(2.1 - .75 * k, 2.1 - .75 * k), el=(.3, .3), lean=.05, hip=(.15, -.1), knee=(.1, .1)) for m_ in (q, q2)] if t < .5 else [m_.pose(sh=(.2, .2), el=(.4, .4), lean=0) for m_ in (q, q2)]
        cam((-1.9 + 1.7 * t, -7.0 + 1.1 * t, 1.5 + .3 * t), (0, 0, 1.65), 27)
    return step, .3
def rejki(L_=6, n=9, y0=0, z0=0, a=.72, sh=.24):                                        # кусок крыши: стропила и рейки; вдоль x, вверх по скату
    up = Vector((0, math.cos(a), math.sin(a))); nr = Vector((0, -math.sin(a), math.cos(a))); O = Vector((0, y0, z0))
    for i in range(int(L_ / .75) + 1): x = -L_ / 2 + i * .75; q = O + Vector((x, 0, 0)); rod(q - nr * .10 - up * .3, q - nr * .10 + up * (n * sh + .5), .055, MT['dub'])
    for j in range(n + 1): p = O + up * (j * sh + .20); o = bxx(tuple(p + nr * .005), (L_ + .2, .045, .022), MT['dub']); o.rotation_euler = (a, 0, 0)
    return O, up, nr
def plitka(w, h, seed, tol=.016):                                                    # сланцевая плитка: сколотые края, дырка с колышком у верхнего края
    R = random.Random(seed); n = 9; P = []
    for a, b_, k in (((-w / 2, 0), (w / 2, 0), n), ((w / 2, 0), (w / 2, h), n), ((w / 2, h), (-w / 2, h), n), ((-w / 2, h), (-w / 2, 0), n)):
        for i in range(k): u = i / k; P.append((a[0] + (b_[0] - a[0]) * u + R.uniform(-.006, .006), a[1] + (b_[1] - a[1]) * u + R.uniform(-.006, .006)))
    m = len(P); V = [(x, y, 0) for x, y in P] + [(x * .985, y * .985 + .004, tol) for x, y in P]; o = mesh('pt', V, [tuple(range(m))[::-1], tuple(range(m, 2 * m))] + [(i, (i + 1) % m, m + (i + 1) % m, m + i) for i in range(m)], MT['slt'], False); k = link(bpy.data.objects.new('kl', None)); rod((0, h - .06, -.05), (0, h - .06, .024), .009, MT['kol']); c = [q for q in sc.objects if q.type == 'MESH'][-1]; c.parent = o; return o
def sltm(): MT['slt'] = mm('slt', lambda: img('slt', 'rock_face_03', 1.1, (.42, .50, .60), .22, obj=True, bump=.45, rough=.42)); cvet(MT['slt'], .25, 1.25, (.80, .95, 1.18)); MT['kol'] = _mat('kol', .8, (.42, .27, .13))[0]
@shot
def s4():                                                                          # крыша крупно: плитки вешают на рейки ряд за рядом
    pasm(-40, 30, .7); mats4(); sltm(); pole(.5, 12, val=10); O, up, nr = rejki(6, 9, -1.2, 1.2); R = random.Random(3); E = []; w, h, sh = .34, .56, .24; a = .72
    for j in range(8):
        for i in range(-7, 9):
            o = plitka(w - .012 + R.uniform(-.012, .008), h, j * 40 + i); e = .030 + .004 * R.random(); p = O + Vector((i * w + (j % 2) * w / 2 - .1, 0, 0)) + up * (j * sh - .30) + nr * e; o.location = p; o.rotation_euler = (a - .036, 0, R.uniform(-.012, .012)); E.append((o, p.copy(), .03 + .112 * j + .0055 * (i + 7)))
    q = Man('muzh', 1.55, .55, .95, -.55, 4)
    def step(t):
        for o, p, a_ in E: u = min(max((t - a_ + .045) / .045, 0), 1); o.hide_render = u <= .02; k = (1 - u) ** 2; o.location = p + nr * (.75 * k) + up * (.35 * k); o.rotation_euler.x = a - .036 - .9 * k
        q.pose(sh=(.9 + .25 * math.sin(t * 25), 1.0), el=(.5, .5), lean=.5); cam((-1.9 + 1.1 * t, -3.1 + .7 * t, 2.55 + .75 * t), (.05 + .15 * t, -.55 + .55 * t, 1.55 + .5 * t), 27)
    return step, .25
@shot
def s4b():                                                                         # макро: колышек входит в дырку, плитка повисает на рейке, по камню бежит дождь
    pasm(-40, 26, .55, 2.2); mats4(); sltm(); pole(.3, 10, val=6); O, up, nr = rejki(4, 5, -.6, 1.2); R = random.Random(5); w, h, sh = .34, .56, .24; a = .72; Q = []
    for j in range(4):
        for i in range(-5, 6):
            if j == 3 and i > -1 or j == 2 and i > 2: continue
            o = plitka(w - .012, h, j * 40 + i + 7); o.location = O + Vector((i * w + (j % 2) * w / 2 - .1, 0, 0)) + up * (j * sh - .30) + nr * (.031 + .003 * R.random()); o.rotation_euler = (a - .036, 0, R.uniform(-.012, .012))
    o = plitka(w - .012, h, 777); p = O + Vector((.0 * w + w / 2 - .1, 0, 0)) + up * (3 * sh - .30) + nr * .033; k_ = o.children[0]; kz = k_.matrix_basis.copy(); vm = _mat('vod', .05, (.75, .85, .9))[0]; DR = [(ball_((0, 0, -9), (.0035, .030, .0025), 'val'), R.uniform(-1.3, .9), R.random(), R.uniform(.7, 1.4)) for _ in range(320)]
    for d_, *_ in DR: d_.data.materials.clear(); d_.data.materials.append(vm)
    def step(t):
        u = ss(t, .30, .62); v = ss(t, .05, .26); k = 1 - u; o.location = p + nr * (.34 * k) + up * (.16 * k); o.rotation_euler = (a - .036 - .55 * k, .25 * k, .3 * k); k_.matrix_basis = Matrix.Translation((0, 0, .22 * (1 - v))) @ kz
        for d_, x, f, s in DR: g = (t * 2.6 * s + f) % 1; d_.hide_render = t < .60; r = 1.05 * (1 - g); d_.location = O + Vector((x, 0, 0)) + up * r + nr * (.058 - .010 * ((r + .06) / .24 % 1)); d_.rotation_euler = (a, 0, 0)
        cam((-.85 + .35 * t, -1.55 + .15 * t, 2.15 + .1 * t), (.08, -.10, 1.60 - .05 * t), 32)
    return step, .3

# ---- трактир целиком и внутри
def sneg(sila=1.):                                                                 # всё под снегом: белый слой на верхних гранях каждого материала
    for m in bpy.data.materials:
        if not m.use_nodes or m.get('sn') or m.name.startswith(('okn', 'emi', 'puff', 'vlm', 'neon', 'sp')): continue
        T = m.node_tree; o = next((n for n in T.nodes if n.type == 'OUTPUT_MATERIAL'), None)
        if not o or not o.inputs[0].is_linked: continue
        m['sn'] = 1; f = o.inputs[0].links[0].from_socket; g = T.nodes.new('ShaderNodeNewGeometry'); x = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['Normal'], x.inputs[0]); r = T.nodes.new('ShaderNodeMapRange'); T.links.new(x.outputs[2], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value, r.inputs[4].default_value = .30, .55, sila; d = T.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.80, .84, .90, 1); k = T.nodes.new('ShaderNodeMixShader'); T.links.new(r.outputs[0], k.inputs[0]); T.links.new(f, k.inputs[1]); T.links.new(d.outputs[0], k.inputs[2]); T.links.new(k.outputs[0], o.inputs[0])
class Sneg:
    def __init__(s, c, box=(14, 14, 9), n=900, r=.022, seed=1): s.c = c; s.b = box; R = random.Random(seed); m = _mat('snx', .9, (.95, .97, 1))[0]; q = ball_((0, 0, -90), (1, 1, 1), 'val').data.copy(); q.materials.clear(); q.materials.append(m); s.E = [(link(bpy.data.objects.new('sn', q)), R.random(), R.random(), R.random(), R.uniform(.6, 1.5)) for _ in range(n)]; [setattr(o, 'scale', (r * k,) * 3) for o, *_, k in s.E]
    def at(s, t, v=7., w=5.): [setattr(o, 'location', (s.c[0] + ((a + t * w * k / s.b[0]) % 1 - .5) * s.b[0], s.c[1] + (b_ - .5) * s.b[1] + .3 * math.sin(t * 9 + a * 20), s.c[2] + ((z - t * v * k / s.b[2]) % 1 - .5) * s.b[2])) for o, a, b_, z, k in s.E]
@shot
def s6():                                                                          # зима 1963: трактир занесло по окна
    globals()['HZ'] = (.42, .47, .53); sky(NEBO, .8, 60, 4, (.86, .95, 1.1)); sun(-60, 24, .9, (1, .9, .8), .3); mats4(); mesto_ot(.35); otel4(3.5, False); R = random.Random(3); m = _mat('sug', .9, (.80, .85, .92))[0]
    X = np.arange(-24, 24, .5); Y = np.arange(-30, 6.1, .5); n = len(X); f = lambda x, y: hp(x, y) + .5 + 1.25 * math.exp(-((y + 3.6) / 2.1) ** 2) * (.75 + .5 * noise.noise(Vector((x * .22, y * .2, 3)))) + .5 * noise.noise(Vector((x * .16, y * .16, 6))); mesh('sug', [(x, y, f(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True); sneg(); S_ = Sneg((-4, -10, 4), (18, 14, 10), 1100)
    M_ = [Man('peas', -3.4 + 1.2 * i, -6.4 - .5 * i, f(-3.4 + 1.2 * i, -6.4 - .5 * i) - .5, .3 * i, i) for i in range(2)]; [q.hold(lopata_(), 1) for q in M_]
    def step(t): S_.at(t); [q.pose(**digp(t * 3 + .4 * i)) for i, q in enumerate(M_)]; cam((-10 + 1.6 * t, -18.5 + 1.8 * t, 2.7 + .5 * t), (-.4, -1.5, 3.2), 25)
    return step, .15
def komn():                                                                        # комната наверху: ночь, метель за окном, кровать, сундук
    globals()['HZ'] = (.0, .0, .0); sky(NEBO, .02, 60, 2); mats4(); MT['pol'] = img('pol', 'dark_wooden_planks', .5, (.8, .65, .5), bump=.5); MT['stv_'] = mm('stv', lambda: img('stv', 'white_plaster_rough_01', .5, (.90, .84, .72), .15, bump=.6)); MT['ram'] = _mat('ram', .5, (.30, .24, .18))[0]; MT['pst'] = mm('pst', lambda: img('pst', 'velour_velvet', 1.5, (.75, .55, .45), .2, bump=.4)); b = MB2(); b.box('pol', (0, 0, -.05), (5, 6, .1)); b.box('pol', (0, 0, 2.55), (5, 6, .1)); b.box('stv_', (-2.4, 0, 1.25), (.3, 6, 2.6)); b.box('stv_', (2.4, 0, 1.25), (.3, 6, 2.6))
    for p, s in (((-1.6, 2.6, 1.25), (1.6, .4, 2.6)), ((1.4, 2.6, 1.25), (2.0, .4, 2.6)), ((-.2, 2.6, .45), (1.3, .4, 1.0)), ((-.2, 2.6, 2.3), (1.3, .4, .7))): b.box('stv_', p, s)
    MT['noch'] = emi('noch', (.10, .17, .30), 1.1); b.box('noch', (-.2, 2.75, 1.45), (1.4, .02, 1.2)); [b.box('ram', (-.2 + u, 2.55, 1.45), (.05, .06, 1.1)) for u in (-.55, 0, .55)]; [b.box('ram', (-.2, 2.55, 1.45 + v), (1.1, .06, .05)) for v in (-.5, 0, .5)]; [b.box('brus', (0, y, 2.42), (5, .2, .2)) for y in (-1.5, .4, 2.)]
    b.box('dub', (1.45, 1.2, .3), (1.3, 2.3, .14)); [b.box('dub', (1.45 + u, 1.2 + v, .4), (.1, .1, .8)) for u in (-.62, .62) for v in (-1.12, 1.12)]; b.box('dub', (1.45, 2.32, .85), (1.3, .08, .8)); b.done('kn')
    for c, s in (((1.45, 1.05, .50), (1.25, 1.95, .30)),): o = kbl(*s, 3, 'pst', .03, 9); o.location = c
    o = kbl(.8, .42, .20, 5, 'stv_', .02, 7); o.location = (1.45, 1.95, .72); o.rotation_euler = (.3, 0, 0)
def sunduk(x, y, rz=0, W=1.5, D=.72, H=.62):                                          # сундук: возвращает крышку, угол открытия — rotation_euler.x
    e = link(bpy.data.objects.new('sun', None)); e.location = (x, y, 0); e.rotation_euler = (0, 0, rz); m = MT['dub']; ir = _mat('irs', .5, (.05, .05, .055), .9)[0]; A_ = [bxx((0, s * (D / 2 - .03), H / 2 + .05), (W, .06, H), m) for s in (-1, 1)] + [bxx((s * (W / 2 - .03), 0, H / 2 + .05), (.06, D, H), m) for s in (-1, 1)] + [bxx((0, 0, .08), (W, D, .06), m)] + [bxx((s * W * .32, -D / 2 - .008, H / 2 + .05), (.07, .02, H + .02), ir) for s in (-1, 1)] + [bxx((0, -D / 2 - .015, H - .06), (.16, .03, .18), ir)]
    k = link(bpy.data.objects.new('kr', None)); k.parent = e; k.location = (0, D / 2, H + .06); K = [bxx((0, -D / 2, .05), (W + .06, D + .06, .09), m)] + [bxx((s * W * .32, -D / 2, .10), (.07, D + .07, .02), ir) for s in (-1, 1)]; [setattr(o, 'parent', e) for o in A_]; [setattr(o, 'parent', k) for o in K]; return e, k
def sol(W=1.3, D=.55, z=.40, seed=2):                                                  # соль горкой: крупные белые кристаллы
    m = _mat('sol4', .35, (.88, .87, .83))[0]; R = random.Random(seed); f = lambda x, y: z + .10 * noise.noise(Vector((x * 3, y * 3, 5))) + .015 * noise.noise(Vector((x * 30, y * 30, 5))); X = np.linspace(-W / 2, W / 2, 60); Y = np.linspace(-D / 2, D / 2, 26); n = 60; L_ = [mesh('sl', [(x, y, f(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(25) for i in range(n - 1)], m, False)]
    q = bxx((0, 0, -9), (1, 1, 1), m)
    for i in range(1400): o = link(bpy.data.objects.new('sk', q.data)); x, y = R.uniform(-W / 2, W / 2), R.uniform(-D / 2, D / 2); s = R.uniform(.006, .017); o.location = (x, y, f(x, y)); o.scale = (s / 1,) * 3 if max(q.dimensions) < 1.01 else (s,) * 3; o.rotation_euler = [R.uniform(0, 3) for _ in range(3)]; L_.append(o)
    return L_
@shot
def s7():                                                                          # путник открывает сундук у кровати: соль и сапоги
    komn(); e, k = sunduk(-.35, .25, -.12); [setattr(o, 'parent', e) for o in sol(z=.50)]; lamp((-.5, -.5, 1.9), 34, (1, .72, .42), .25); sp = _mat('sap', .55, (.028, .020, .016))[0]
    for s in (0, 1): q = link(bpy.data.objects.new('sp', None)); q.parent = e; q.location = (.30 + .17 * s, .02, .47); q.rotation_euler = (0, 0, .15 - .3 * s); rod((0, .02, -.1), (0, .0, .20), .062, sp, q); a = ball_((0, -.06, .25), (.056, .15, .058), 'val'); a.data.materials.clear(); a.data.materials.append(sp); a.parent = q; a.location = (0, .02, .30); a.rotation_euler = (1.15, 0, 0)
    m = Man('robe', -1.42, -.42, 0, 2.2, 1, .97); L = prop('Lantern_01', -1.0, -.75, .34, 0, z=.0); la = lamp((-1.0, -.62, .95), 26, (1, .58, .24), .06); lamp((-.2, 2.2, 1.7), 10, (.45, .62, 1), .4); lamp((1.9, -2., 2.1), 9, (1, .6, .3), .3); L.location.z = .78 if hasattr(L, 'location') else 0
    def step(t): u = ss(t, .12, .55); k.rotation_euler = (-1.75 * u, 0, 0); j = ss(t, .60, .72); m.pose(sh=(.55 + .9 * u * (1 - j) + 1.2 * j, .6 + .9 * u * (1 - j) + 1.3 * j), el=(.5 + 1.3 * j, .5 + 1.3 * j), lean=.55 * (1 - .4 * u) * (1 - j) - .22 * j, hip=(.35, .1), knee=(.3, .3), head=.25 * (1 - j)); m.at(-1.42 - .30 * j, -.42 - .28 * j, 0); la.data.energy = 26 + 3 * math.sin(t * 40); cam((1.5 - .55 * t, -2.15 + .35 * t, 1.75 + .15 * t), (-.80 + .10 * t, .05, .82 - .06 * t), 21)
    return step, 1.3
@shot
def s8():                                                                          # разрез трактира: очаг, зал, лестница, комнаты
    pasm(-45, 28); mats4(); mesto_ot(.7); otel4(4.0, False); F = [o for o in sc.objects if o.name.startswith('ot_')]; bm_ = []
    import bmesh
    for o in F:                                                                    # срезать переднюю половину дома
        b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, -1.0, 0), plane_no=(0, -1, 0), clear_outer=True); b.to_mesh(o.data); b.free()
    MT['pol'] = img('pol', 'dark_wooden_planks', .5, (.95, .78, .6), bump=.5); MT['stv_'] = mm('stv', lambda: img('stv', 'white_plaster_rough_01', .5, (1.0, .92, .78), .12, bump=.6)); b = MB2(); b.box('pol', (0, .9, .06), (11.8, 3.8, .12)); b.box('pol', (0, .9, 2.55), (11.8, 3.8, .16)); b.box('pol', (0, .9, 4.72), (11.8, 3.8, .10)); [b.box('dub', (x, .9, 2.42), (.18, 3.8, .2)) for x in np.arange(-5.2, 5.3, 1.3)]; [b.box('stv_', (x, .9, 3.65), (.16, 3.8, 2.1)) for x in (-1.9, 1.9)]; b.box('stv_', (0, 2.45, 1.3), (11.8, .1, 2.4)); b.box('stv_', (0, 2.45, 3.65), (11.8, .1, 2.1)); b.box('grk', (5.15, .9, 1.25), (1.5, 2.2, 2.4)); b.box('okn', (4.38, .9, .5), (.04, 1.3, .75)); b.box('dub', (4.30, .9, 1.15), (.2, 1.9, .2)); b.box('dub', (-4.6, 1.4, .60), (.7, 2.2, 1.0)); b.box('dub', (-4.6, 1.4, 1.14), (.95, 2.4, .08))
    for i in range(9): b.box('dub', (-1.6 + .26 * i, 2.05, .22 + .26 * i), (.28, .8, .07))
    for x in (-4, 0, 4): b.box('dub', (x, 1.5, 2.95), (1.1, 1.8, .14)); b.box('stv_', (x, 1.5, 3.12), (1.0, 1.7, .22)); b.box('dub', (x, 2.36, 3.3), (1.1, .07, .8))
    b.done('nu'); [prop('wine_barrel_01', x, 1.9, .9, x, z=.12) for x in (-3.6, -2.9)]; [prop('wooden_stool_01', x, y, .46, x, z=.12) for x, y in ((2.2, .4), (3.4, 1.8), (.7, .6))]; model('stol', .74, 2.4, 1.3, .12); lamp((3.9, .9, .9), 160, (1, .45, .14), .3); [lamp((x, .2, 2.2), 40, (1, .66, .36), .1) for x in (-3.8, 0)]; [lamp((x, .3, 4.3), 34, (1, .70, .42), .1) for x in (-4, 0, 4)]; E = [Ch(i, x, y, .12, r) for i, (x, y, r) in enumerate(((2.9, .1, 1.4), (1.5, 1.6, -.9), (-3.4, .5, 1.4), (-5.2, 1.6, -1.6)))]; [q.hold(_kru(), 1) for q in E]
    def step(t): [q.pose(sh=(.3, 1.4 + .2 * math.sin(t * 9 + i)), el=(.5, 1.2), lean=.04) for i, q in enumerate(E)]; vet(t); cam((-2.5 + 4.2 * t, -11.5 + 3.6 * t, 3.3 - .8 * t), (-.6 + 3.0 * t, .6, 3.0 - .4 * t), 27)
    return step, .5
@shot
def s9():                                                                          # макро: горячий торф хоронят в золе, утром раздувают
    og = zal(False); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.name.startswith('pl') or o.type == 'LIGHT' or o.type == 'MESH' and o.data.materials and o.data.materials[0].name.startswith('ugz')]; lamp((-1.2, 2.6, 1.9), 16, (1, .70, .45), .4); zl = _mat('zola', .95, (.33, .31, .29))[0]; R = random.Random(2); T_ = [kbl(.30, .15, .10, i, 'trf', .02, 5) for i in range(9)] if MT.setdefault('trf', _mat('trf', .95, (.030, .018, .011))[0]) else 0; jm = emi('jar', (1, .16, .02), 5); J_ = [ball_((R.uniform(-.42, .42), R.uniform(4.55, 5.0), R.uniform(.12, .24)), (R.uniform(.010, .030),) * 3, 'val') for _ in range(160)]
    for o in J_: o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(jm)
    for i, o in enumerate(T_): o.location = (-.40 + .20 * (i % 5), 4.62 + .20 * (i // 5), .20 + .09 * (i // 5)); o.rotation_euler = (R.uniform(-.2, .2), R.uniform(-.2, .2), R.uniform(-.6, .6))
    X = np.linspace(-.75, .75, 60); Y = np.linspace(4.35, 5.2, 34); z_ = mesh('zl', [(x, y, .12 + .30 * math.exp(-(x / .45) ** 2 - ((y - 4.75) / .28) ** 2) + .03 * noise.noise(Vector((x * 9, y * 9, 2)))) for y in Y for x in X], [(j * 60 + i, j * 60 + i + 1, (j + 1) * 60 + i + 1, (j + 1) * 60 + i) for j in range(33) for i in range(59)], zl, True); lj = lamp((0, 4.55, .55), 30, (1, .30, .08), .2); IS = [ball_((0, 0, -9), (.005,) * 3, 'val') for _ in range(70)]; Q = [(R.uniform(-.3, .3), R.uniform(4.5, 4.9), R.random(), R.uniform(.6, 1.4)) for _ in IS]
    for o in IS: o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(jm)
    def step(t):
        a = ss(t, .0, .28); c = ss(t, .52, .78); z_.location.z = -.42 + .42 * a - .34 * c; lj.data.energy = 5 * (1 - a) + .4 + 9 * c * (1 + .25 * math.sin(t * 60)); jm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 2.2 + 5 * c
        for o, (x, y, f, s) in zip(IS, Q): g = (t * 3 * s + f) % 1; o.hide_render = c < .1; o.location = (x + .1 * math.sin(g * 9 + f * 6), y, .3 + g * .9); o.scale = (.005 * (1 - g),) * 3
        cam((.65 - .35 * t, 3.05 + .25 * t, .95 - .1 * t), (0, 4.75, .30), 30)
    return step, 1.1

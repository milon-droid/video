# Оазис (правка 01.01.2027: «озеленение не очень, слишком плоско»): трава во дворах, зелёные холмы с рощами и озёра вокруг города, горы выше
OZ_R = (404., 780.); OZERA = ((-250, -430, 95, 48, .35), (235, -455, 80, 42, -.4), (150, 520, 150, 62, .1), (-430, 210, 62, 110, .2), (480, 120, 60, 120, -.15))   # x, y, полуоси, поворот (от центра)
def _oz(X, Y):                                                                 # <1 — внутри озера
    q = np.full(np.shape(X), 9.)
    for x, y, a, b, u in OZERA: dx, dy = X - CEN[0] - x, Y - CEN[1] - y; q = np.minimum(q, np.hypot((dx * math.cos(u) + dy * math.sin(u)) / a, (-dx * math.sin(u) + dy * math.cos(u)) / b))
    return q
def ozelenit(seed=9, derev=3000):
    if _Z.get('oz') or 'z' not in _Z: return
    o = bpy.data.objects.get('zemlya')
    if not o: return
    me = o.data; n = len(me.vertices); P = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); X, Y = P[:, 0], P[:, 1]; dx, dy = X - CEN[0], Y - CEN[1]; r = np.hypot(dx, dy); ss_ = lambda a, b, v: (lambda k: k * k * (3 - 2 * k))(np.clip((v - a) / (b - a), 0, 1))
    hol = (.5 + .5 * np.sin(dx / 74 + 1.3 * np.sin(dy / 118))) * (.5 + .5 * np.sin(dy / 83 + 1.1 * np.sin(dx / 97 + 2))); koridor = np.where(dy < 0, ss_(22, 110, np.abs(dx)), 1); oz = ss_(1.0, 1.7, _oz(X, Y))
    gora = np.abs(np.sin(dx / 410 + 1.7 * np.sin(dy / 620))) * np.abs(np.cos(dy / 470 + 1.2 * np.sin(dx / 530))); hr = .55 * np.abs(np.sin(dx / 97 + dy / 141 + 2 * np.sin(dy / 190))) + .45 * np.abs(np.sin(dx / 51 - dy / 67))
    P[:, 2] = P[:, 2] * (1 + .9 * ss_(900, 2400, r)) + 34 * hol * ss_(412, 640, r) * (1 + .35 * ss_(640, 1100, r)) * koridor * oz + (230 * gora ** 1.5 + 46 * hr * gora) * ss_(1150, 2600, r) * (1 - .6 * ss_(5000, 9000, r)) * np.where(dy < 0, ss_(60, 420, np.abs(dx)), 1)
    P[:, 2] = np.where(_oz(X, Y) < 1.25, P[:, 2] - 4 * ss_(1.25, .9, _oz(X, Y)) if False else np.minimum(P[:, 2], -.02 - 4 * (1 - ss_(.8, 1.25, _oz(X, Y)))), P[:, 2])
    me.vertices.foreach_set('co', P.ravel()); me.update(); _Z['z'] = P[:, 2].reshape(len(_Z['y']), -1); _Z.pop('i', None); _Z['oz'] = 1
    m = me.materials[0]; N, L = m.node_tree.nodes, m.node_tree.links; b = next(q for q in N if q.type == 'BSDF_PRINCIPLED'); src = b.inputs['Base Color'].links[0].from_socket; g = N.new('ShaderNodeNewGeometry')   # трава: сплошная у города, дальше островами
    def op(k, *a): q = N.new('ShaderNodeMath'); q.operation = k; [(setattr(q.inputs[i], 'default_value', v) if isinstance(v, (int, float)) else L.new(v, q.inputs[i])) for i, v in enumerate(a)]; return q.outputs[0]
    def nz(s, d=6): q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = s; q.inputs['Detail'].default_value = d; L.new(g.outputs['Position'], q.inputs['Vector']); return q.outputs[0]
    d = N.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; fl = N.new('ShaderNodeVectorMath'); fl.operation = 'MULTIPLY'; fl.inputs[1].default_value = (1, 1, 0); L.new(g.outputs['Position'], fl.inputs[0]); L.new(fl.outputs[0], d.inputs[0]); d.inputs[1].default_value = (CEN[0], CEN[1], 0)
    k = N.new('ShaderNodeMapRange'); k.inputs[1].default_value, k.inputs[2].default_value = -.06, .06; L.new(op('SUBTRACT', op('MULTIPLY', nz(.011), 1.5), op('DIVIDE', op('SUBTRACT', d.outputs['Value'], 330.), 1050.)), k.inputs[0])
    c = N.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].position, e[0].color = .34, (.022, .050, .010, 1); e[1].position, e[1].color = .66, (.230, .215, .085, 1); z_ = e.new(.50); z_.color = (.080, .120, .028, 1); L.new(op('ADD', op('MULTIPLY', nz(.05), .6), op('MULTIPLY', nz(.9, 3), .4)), c.inputs[0])
    dd = N.new('ShaderNodeVectorMath'); dd.operation = 'DISTANCE'; L.new(fl.outputs[0], dd.inputs[0]); dd.inputs[1].default_value = (CEN[0] - 120, CEN[1] - 575, 0); dk = N.new('ShaderNodeMapRange'); dk.inputs[1].default_value, dk.inputs[2].default_value = 40, 95; L.new(op('ADD', dd.outputs['Value'], op('MULTIPLY', nz(.06), 30.)), dk.inputs[0]); k_ = op('MULTIPLY', k.outputs[0], dk.outputs[0])
    x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(k_, x.inputs[0]); L.new(src, x.inputs[6]); L.new(c.outputs[0], x.inputs[7]); L.new(x.outputs[2], b.inputs['Base Color'])
    vo = bpy.data.materials.get('ozero') or mt('ozero', (.010, .085, .095), .045, 0, 0, .25, .35, .03); be = mt('plyazh', (.62, .50, .34), .95)
    for i, (x0, y0, a, b_, u) in enumerate(OZERA):
        V = [(CEN[0] + x0, CEN[1] + y0, .10)] + [(CEN[0] + x0 + a * 1.06 * math.cos(t) * math.cos(u) - b_ * 1.06 * math.sin(t) * math.sin(u), CEN[1] + y0 + a * 1.06 * math.cos(t) * math.sin(u) + b_ * 1.06 * math.sin(t) * math.cos(u), .10) for t in np.linspace(0, 2 * pi, 73)[:-1]]; V = [(p[0] - 0, p[1], -.35) for p in V]; mesh('oz', V, [(0, j + 1, (j + 1) % 72 + 1) for j in range(72)], vo, False)
    R = RND(seed); pm = palma_me(); K_ = lib_('searsia_lucida', KUST); Jk, Is = _krona(); G_K = [(R.uniform(0, 2 * pi), 418 + 900 * R.random() ** 1.7) for _ in range(190)]     # рощи
    def put(me_, x, y, h=None, s=None): o = link(bpy.data.objects.new('oaz', me_)); q = np.array(o.bound_box); s = s or h / max(np.ptp(q[:, 2]), .01); o.scale = (s,) * 3; o.location = (x, y, zz(x, y) - (0 if h is None else q[:, 2].min() * s) - .1); o.rotation_euler = (0, 0, R.uniform(0, 6.3))
    def ok(x, y, hi):                                                           # вода — нет; перед камерами (юг-запад бульвара) высоких деревьев нет
        u, v = x - CEN[0], y - CEN[1]; return _oz(np.array(x), np.array(y)) > 1.15 and not (v < 0 and abs(u) < 17) and not (abs(u + 118) < 11 and -600 < v < -440) and not (hi and v < -395 and -215 < u < 95) and not (hi and math.hypot(u, v) < 410)
    for i in range(derev):
        a, r0 = R.choice(G_K); x, y = CEN[0] + r0 * math.cos(a) + R.gauss(0, 17), CEN[1] + r0 * math.sin(a) + R.gauss(0, 17)
        if ok(x, y, True):
            q = R.random(); put(pm, x, y, s=R.uniform(.75, 1.35)) if q < .45 else put(Is[0], x, y, h=R.uniform(6, 12)) if q < .88 else put(Jk[0], x, y, h=R.uniform(9, 14))
    for i in range(420):                                                       # живая стена деревьев сразу за последними домами: город не кончается забором
        a, r0 = R.uniform(0, 2 * pi), R.uniform(412, 470); x, y = CEN[0] + r0 * math.cos(a), CEN[1] + r0 * math.sin(a)
        if ok(x, y, True): put(Is[0] if R.random() < .7 else pm, x, y, **(dict(h=R.uniform(7, 12))))
    for x0, y0, a, b_, u in OZERA:                                             # пальмы по берегу
        for t in np.linspace(0, 2 * pi, 26)[:-1]:
            k_ = R.uniform(1.18, 1.42); x, y = CEN[0] + x0 + k_ * (a * math.cos(t) * math.cos(u) - b_ * math.sin(t) * math.sin(u)), CEN[1] + y0 + k_ * (a * math.cos(t) * math.sin(u) + b_ * math.sin(t) * math.cos(u))
            if ok(x, y, True): put(pm, x, y, s=R.uniform(.8, 1.2))
    for i in range(3200):
        a, r0 = R.uniform(0, 2 * pi), 408 + 620 * R.random() ** 1.5; x, y = CEN[0] + r0 * math.cos(a), CEN[1] + r0 * math.sin(a)
        if ok(x, y, False): put(R.choice(K_), x, y, h=R.uniform(1.2, 3.4))
_gorod2 = gorod2
def gorod2(gr=True):
    O = _gorod2(gr); z = bpy.data.materials.get('gzn') or gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25)
    for o in O:
        if o and o.type == 'MESH':
            for s in o.material_slots:
                if s.material and s.material.name.startswith('dvor_s'): s.material = z
    ozelenit(); return O

CEL = lambda *a: (lambda n: n in a)                                              # только целое дерево: в наборах лежат и отдельные листья/ветки
def _krona(): return lib_('jacaranda_tree', CEL('jacaranda_tree_LOD1')), lib_('island_tree_02', CEL('island_tree_02_LOD1'))
KUST = lambda n: n.startswith('searsia_lucida') and n.endswith('LOD2')
# ---------- раскидистые деревья: джакаранда (цветёт сиреневым) и зелёные
def derevya(r0, r1, n, seed=1, a0=0, a1=2 * pi, ok=None, h=(6.5, 11)):
    R = RND(seed); Jk, Is = _krona(); P = []
    for _ in range(n * 12):
        if len(P) >= n: break
        a, r = R.uniform(a0, a1), math.sqrt(R.uniform(r0 * r0, r1 * r1)); x, y = r * math.cos(a), r * math.sin(a)
        if (ok and not ok(x, y)) or any(math.hypot(x - u, y - v) < 7.5 for u, v in P): continue
        P.append((x, y)); o = link(bpy.data.objects.new('der', R.choice(Jk if R.random() < .3 else Is))); q = np.array(o.bound_box); s = R.uniform(*h) / max(np.ptp(q[:, 2]), .01); o.scale = (s,) * 3; o.location = (CEN[0] + x, CEN[1] + y, .05 - q[:, 2].min() * s); o.rotation_euler = (0, 0, R.uniform(0, 6.3))
_sady = sady
def sady(r0, r1, seed=3, n=12, palm=True):
    L = _sady(r0, r1, seed, n, palm); w = 2 * pi / n
    if palm: derevya(r0 + 6, r1 - 6 if r1 - r0 > 20 else r1 - 5, int(n * (r1 - r0) / 5.5), seed + 40, ok=lambda x, y: .10 < (math.atan2(y, x) % w) / w < .90)
    return L
def yuzhny_sad():                                                              # пустая половина маленького двора → сад, три площадки под краденое свободны
    zl = bpy.data.materials.get('gzn'); bo = bpy.data.materials.get('borg') or mt('borg', (.56, .52, .46), .85); pz = [(-78, -96, 25), (2, -128, 29), (82, -96, 25)]; n = 7; A0, A1 = math.radians(-176), math.radians(-4); w = (A1 - A0) / n
    for k in range(n):
        a = A0 + k * w
        for r0, r1 in ((52, 76), (80, 109)): krug(CEN[0], CEN[1], r0, r1, zl, .085, a + 1.6 / r0, a + w - 1.6 / r0, 14); [krug(CEN[0], CEN[1], r, r + .5, bo, .14, a + 1.6 / r0, a + w - 1.6 / r0, 14) for r in (r0, r1 - .5)]
    pk = plitka(); [krug(CEN[0] + x, CEN[1] + y, .01, r - 3, pk, .17) for x, y, r in pz]; dr = lambda x, y: .06 < ((math.atan2(y, x) - A0) / w) % 1 < .94 and all(math.hypot(x - u, y - v) > r + 1 for u, v, r in pz)
    derevya(55, 73, 46, 61, A0, A1, dr); derevya(84, 105, 62, 62, A0, A1, dr)
@shot
def oz_sad():                                                                  # проверка: деревья вблизи
    gorod_mal()
    def st(t): cam((CEN[0] - 30, CEN[1] - 104, 5), (CEN[0] + 10, CEN[1] - 20, 8), 22)
    return st, .4
@shot
def oz_ozero():                                                                # проверка: пояс с озёрами сверху
    almata(); Bsh(zhelezo())
    def st(t): cam((CEN[0] - 620, CEN[1] - 760, 190), (CEN[0] - 60, CEN[1] - 140, 70), 20)
    return st, .4
_dvor = dvor_mal
def dvor_mal(pl=True): P = _dvor(pl); derevya(22, 39, 15, 77, ok=lambda x, y: not (-24 < x < 4 and y < 4), h=(5, 8)); return P

# ---------- парк вблизи (g_park): густая трава, живая изгородь, клумбы, большие деревья у камеры, дорожка плиткой
def gazon_i(x, y, m=.07): r, f = math.hypot(x, y - 4), math.atan2(y - 4, x) % (pi / 3); return 17.2 < r < 41.8 and .10 + m < f < pi / 3 - .10 - m
def park_blizko():
    b0 = set(sc.objects); ok = lambda a, b: gazon_i(a - CEN[0], b - CEN[1], .012)
    G = np.random.default_rng(5)
    def kloch(nm, P, H, W, mats, naklon=.35):                                   # облако листьев/травинок одной сеткой: P (n,3), высота H, ширина W
        n = len(P); u = G.uniform(0, 2 * pi, n); d = np.stack([np.cos(u), np.sin(u), 0 * u], 1); e = G.normal(0, naklon, (n, 3)); e[:, 2] = 1; h = H * G.uniform(.55, 1.1, (n, 1)); V = np.concatenate([P - d * W, P + d * W, P + e * h], 0); o = mesh(nm, V.tolist(), [(i, i + n, i + 2 * n) for i in range(n)], mats[0]); [o.data.materials.append(m) for m in mats[1:]]; o.data.polygons.foreach_set('material_index', G.integers(0, len(mats), n)); o.data.update(); return o
    zt = [mt(f'trz{i}', c, .6) for i, c in enumerate(((.060, .115, .018), (.085, .15, .028), (.12, .17, .04)))]; zi = [mt(f'izg{i}', c, .55) for i, c in enumerate(((.018, .055, .010), (.030, .085, .015), (.055, .12, .022)))]
    d = .6 + 21 * G.random(260000) ** 1.5; t = math.atan2(60, 14) + G.uniform(-.8, .8, len(d)); X, Y = -17 + d * np.cos(t), -35 + d * np.sin(t); r, f = np.hypot(X, Y - 4), np.arctan2(Y - 4, X) % (pi / 3); q = (r > 17.2) & (r < 41.8) & (f > .101) & (f < pi / 3 - .101); P = np.stack([CEN[0] + X[q], CEN[1] + Y[q], 0 * X[q] + .08], 1); kloch('trv', P, .085, .0045, zt)
    R = RND(21); L = []
    for k in range(6):                                                          # стриженая изгородь вдоль дорожек
        bl = k in (3, 4); n = 42000 if bl else 9000
        for s in (1, -1): r = G.uniform(20.6, 41, n); w = np.clip(G.normal(0, .3, n), -.36, .36); z = .1 + .72 * G.random(n) ** .6; a0 = k * pi / 3 + (.10 if s > 0 else pi / 3 - .10); a = a0 + s * (2.1 + w) / r; L.append(np.stack([CEN[0] + r * np.cos(a), CEN[1] + 4 + r * np.sin(a), z], 1))
    kloch('izg', np.concatenate(L), .085, .035, zi, 1.2)
    ze = mt('klz', (.05, .035, .02), .95); cv = [mt(f'klc{i}', c, .6) for i, c in enumerate(((.75, .04, .06), (.90, .48, .03), (.50, .10, .55), (.85, .80, .72)))]; zl = mt('kll', (.04, .10, .015), .7); V, Fc, M = [], [], []
    for k in range(6):                                                          # клумбы у круглой площадки: цветы полосами по цвету
        a0, a1 = k * pi / 3 + .16, (k + 1) * pi / 3 - .16; krug(CEN[0], CEN[1] + 4, 17.5, 19.7, ze, .13, a0, a1, 20)
        for j_ in range(900 + (9000 if k in (3, 4) else 2500)):
            a, r = R.uniform(a0, a1), R.uniform(17.6, 19.6)
            if j_ >= 900: r = R.uniform(20.6, 41); s_ = 1 if j_ % 2 else -1; w_ = R.uniform(.75, 1.6); a = k * pi / 3 + (.10 if s_ > 0 else pi / 3 - .10) + s_ * w_ / r
            x, y, z, s = CEN[0] + r * math.cos(a), CEN[1] + 4 + r * math.sin(a), R.uniform(.28, .46), R.uniform(.05, .085) * (.62 if j_ >= 900 else 1); c = (int((r - 17.6) / .67) + (k + 1) % 2) % 4 if j_ < 900 else (0 if w_ < 1.03 else 3 if w_ < 1.32 else 2); n = len(V); u = R.uniform(0, 6)
            V += [(x + s * math.cos(u + j * 1.2566), y + s * math.sin(u + j * 1.2566), z + .25 * s) for j in range(5)] + [(x, y, z - .5 * s)]; Fc += [(n + j, n + (j + 1) % 5, n + 5) for j in range(5)]; M += [c] * 5; n = len(V); q = s * .55
            V += [(x - q * math.cos(u), y - q * math.sin(u), .13), (x + q * math.cos(u), y + q * math.sin(u), .13), (x, y, z)]; Fc += [(n, n + 1, n + 2)]; M += [4]
    o = mesh('klumby', V, Fc, cv[0]); [o.data.materials.append(m) for m in cv[1:] + [zl]]; o.data.polygons.foreach_set('material_index', M); o.data.update()
    Jk, Is = _krona()
    for x, y, h, m in ((-1.5, -18.5, 10.5, Jk), (-25, -9.5, 9.5, Is), (9, -24, 11, Is), (-31, 6, 9, Jk), (19, -13, 10, Jk), (26, 9, 9.5, Is)): _st(link(bpy.data.objects.new('der', m[0])), x, y, h, x)
    try: pg = plitka_g(); pl = bpy.data.materials.get('plt'); [setattr(s_, 'material', pg) for o in sc.objects if o.type == 'MESH' for s_ in o.material_slots if s_.material == pl]
    except Exception as e: print('плитка', e)
def _st(o, x, y, h, rz): q = np.array(o.bound_box); s = h / max(np.ptp(q[:, 2]), .01); o.scale = (s,) * 3; o.location = (CEN[0] + x, CEN[1] + y, .06 - q[:, 2].min() * s); o.rotation_euler = (0, 0, rz); return o
def lenta(x0, x1, y0, y1, n=6000, seed=4):                                      # клумба-лента вдоль прямой дорожки: три цвета полосами (c_zhitel)
    R = RND(seed); cv = [mt(f'klc{i}', c, .6) for i, c in enumerate(((.75, .04, .06), (.85, .80, .72), (.50, .10, .55)))] + [mt('kll', (.04, .10, .015), .7)]; V, Fc, M = [], [], []
    for _ in range(n):
        u0 = R.random(); x, y, z, s, u = x0 + (x1 - x0) * u0, R.uniform(y0, y1), R.uniform(.26, .42), R.uniform(.03, .052), R.uniform(0, 6); k = len(V)
        V += [(x + s * math.cos(u + j * 1.2566), y + s * math.sin(u + j * 1.2566), z + .25 * s) for j in range(5)] + [(x, y, z - .5 * s)]; Fc += [(k + j, k + (j + 1) % 5, k + 5) for j in range(5)]; M += [min(int(u0 * 3), 2)] * 5; k = len(V); q = s * .6
        V += [(x - q, y, .05), (x + q, y, .05), (x, y, z), (x - .09, y + .03, .05), (x - .05, y + .03, .05), (x - .12, y, .24), (x + .09, y, .05), (x + .05, y, .05), (x + .11, y, .22)]; Fc += [(k, k + 1, k + 2), (k + 3, k + 4, k + 5), (k + 6, k + 7, k + 8)]; M += [3] * 3
    o = mesh('lenta', V, Fc, cv[0]); [o.data.materials.append(m) for m in cv[1:]]; o.data.polygons.foreach_set('material_index', M); o.data.update(); return o

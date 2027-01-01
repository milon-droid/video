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

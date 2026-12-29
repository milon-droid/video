# Планы ролика. Числа камеры — метры.
def vecher(el=24, k=.8):                                              # Алматы: тёплое низкое солнце, синее небо
    sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5, (1.06, .98, .90)); sun(-128, el, 5.4, (1, .74, .46), .014)
def kr(x, y, h, rz, k='kran'): return glb(k, x, y, h, rz, z=0)
@shot
def g_bash():                                                        # проба башни
    light('day', az=-128, el=36); bashnya(zhelezo()); zem('gaz', 'leafy_grass', (.055, .085, .022), (.11, .13, .04)); return (lambda t: cam((-150, -330, 8), (0, 0, 150), 26)), .3

def empt(objs, name='G'):                                             # собрать новые вещи под один пустой
    e = link(bpy.data.objects.new(name, None)); [setattr(o, 'parent', e) for o in objs if o.parent is None and o != e]; return e
def novoe(f, *a, **k): b0 = set(sc.objects); f(*a, **k); return empt(set(sc.objects) - b0)
def verh(m):                                                          # снятая верхушка: шахта выше 189 м с кабиной
    for i in range(len(Z4) - 1): seg((4, i, 0), m)
    etazh(3, m)
def tros(a, b, r=.12): return tube([a, b], r, mt('tros', (.05, .05, .05), .5, 0, .6))
def bolshoy_kran(x, y, h, rz, gruz=None, top=0):                       # gruz повиснет на крюке: top — высота его верха над нулём
    e = kr(x, y, h, rz); bpy.context.view_layer.update(); P = np.concatenate([np.array([tuple(o.matrix_world @ v.co) for v in o.data.vertices]) for o in e.children_recursive if o.type == 'MESH' and len(o.data.vertices) < 9000]); ax = P[P[:, 2] < h * .3].mean(0); d = np.hypot(P[:, 0] - ax[0], P[:, 1] - ax[1]); Q = P[d > d.max() * .5]; k = Q[Q[:, 2].argmin()]
    if gruz: gruz.location = (k[0], k[1], k[2] - top - h * .012); tros((k[0], k[1], k[2]), (k[0], k[1], k[2] - h * .02), .25)
    return e
@shot
def g_huk():                                                          # хук: Париж, верхушку башни снимает кран
    light('day', az=-128, el=36); parizh(); m = zhelezo(); bashnya(m, top=189); e = novoe(verh, m); e.rotation_euler = (.0, .0, .3); bolshoy_kran(250, 10, 420, pi, e, 330)
    return (lambda t: cam((-54, -350, 2.4), (38, 0, 150), 21)), .3
def leg(o, x, y, s=1., rz=0, z=.12):                                  # положить часть ноги на землю гранью: наклон подбирается
    P = np.array([v.co for v in o.data.vertices]); P -= P.mean(0); best = min((np.ptp((P @ np.array(Matrix.Rotation(pi / 2 + a, 3, 'Y')).T)[:, 2]), a) for a in np.linspace(-.45, .45, 37))[1]; R_ = Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(pi / 2 + best, 3, 'Y'); Q = P @ np.array(R_).T * s; c = np.array([v.co for v in o.data.vertices]).mean(0)
    o.scale = (s,) * 3; o.rotation_euler = R_.to_euler(); o.location = Vector((x, y, z - Q[:, 2].min())) - (R_ @ Vector(c)) * s
_F = {}
def fura(x, y, rz, z=0, load=0, m=None):                              # тягач из библиотеки, платформа и груз — наши
    if 'f' not in _F:
        b0 = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/fura.glb'); N_ = [o for o in sc.objects if o not in b0]; bpy.context.view_layer.update(); ks = []
        for o in N_:
            n = o.data.materials[0].name if o.type == 'MESH' and o.data.materials else ''
            if n.startswith(('AM98', 'Prime', '24_')): me = o.data.copy(); me.transform(o.matrix_world); q = link(bpy.data.objects.new('k', me)); ks.append(q)
        for o in N_: bpy.data.objects.remove(o)
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ks]; bpy.context.view_layer.objects.active = ks[0]; bpy.ops.object.join(); _F['f'] = bpy.context.view_layer.objects.active.data; bpy.data.objects.remove(bpy.context.view_layer.objects.active)
        st = mt('ram', (.06, .065, .07), .5, 0, .5); b = Bars(); [b.add((s * .55, -4.6, .98), (s * .55, 9.2, .98), .16, .34) for s in (-1, 1)]; [b.add((-1.25, y_, 1.12), (1.25, y_, 1.12), .1) for y_ in np.linspace(-4.4, 9, 18)]; [b.add((s * 1.25, y_, 1.2), (s * 1.25, y_, 2.3), .09) for s in (-1, 1) for y_ in np.linspace(-4.2, 9, 6)]; b.add((-1.25, -4.5, 2.0), (1.25, -4.5, 2.0), .12, 1.8); o = b.mesh('ram', st); _F['r'] = o.data; bpy.data.objects.remove(o); o = cu((0, 0, 0), (1, 1, 1), mt('dosk', (.24, .16, .09), .8)); _F['d'] = o.data; bpy.data.objects.remove(o)
        for v in range(3):                                            # груз: решётчатые части башни, стянуты ремнями
            b = Bars(); w, hh = (1.1, 1.0, 1.15)[v], (1.9, 2.4, 1.5)[v]; C_ = [(-w, 1.45), (w, 1.45), (w, 1.45 + hh), (-w, 1.45 + hh)]; y0, y1 = (-4.0, 9.6)[0], (8.8, 10.2, 7.6)[v]
            for j in range(4):
                (x0, z0), (x1, z1) = C_[j], C_[(j + 1) % 4]; b.add((x0, y0, z0), (x0, y1, z0), .2); n = Vector((z1 - z0, 0, x0 - x1)).normalized(); k = 6
                for i in range(k): a, c = y0 + (y1 - y0) * i / k, y0 + (y1 - y0) * (i + 1) / k; b.lat((x0, a, z0), (x1, c, z1), .26, n, .07); b.lat((x1, a, z1), (x0, c, z0), .26, n, .07); b.add((x0, a, z0), (x1, a, z1), .1)
            o = b.mesh('gr', m); _F[v] = o.data; bpy.data.objects.remove(o)
    e = link(bpy.data.objects.new('F', None))
    for k in ('f', 'r', load % 3): o = link(bpy.data.objects.new('f', _F[k])); o.parent = e
    o = link(bpy.data.objects.new('f', _F['d'])); o.parent = e; o.location = (0, 2.3, 1.2); o.scale = (2.5, 13.6, .1); e.location = (x, y, z); e.rotation_euler = (0, 0, rz); return e
def nomer(s, p, h, rot, m):                                           # номер краской
    c = bpy.data.curves.new('n', 'FONT'); c.body = s; c.size = h; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load('/home/user/video/fonts/Oswald.ttf') if os.path.exists('/home/user/video/fonts/Oswald.ttf') else c.font; c.materials.append(m); o = link(bpy.data.objects.new('n', c)); o.location = p; o.rotation_euler = rot; return o
def asf(n='asf', k=.9): return dal(mt(n, (.075, .075, .078), k, 0, 0, .5, 9, .03))
@shot
def g_ryad():                                                         # разобрали: детали рядами, у каждой номер
    light('day', az=-120, el=40); parizh(); m = zhelezo(); bashnya(m, top=60); w = mt('bel', (.85, .84, .78), .6); R = random.Random(2); cu((0, -235, .05), (120, 220, .1), asf()); n = 1
    for j in range(8):
        for i in range(3):
            x, y = -42 + i * 25, -140 - j * 22; f, k = R.choice(((3, R.randrange(7)), (4, R.randrange(9)), (3, R.randrange(7)), (2, R.randrange(4)))); o = seg((f, k, 0), m); P = np.array([v.co for v in o.data.vertices]); leg(o, x, y, 12 / max(np.ptp(P[:, 2]), 10)); n += R.randrange(37, 61); nomer(str(n), (x, y - 10.6, .12), 4.2, (0, 0, 0), w)
    [fura(34, -120 - i * 24, 0, load=i, m=m) for i in range(9)]
    return (lambda t: cam((10, -332, 17), (6, -120, 24), 22)), .3
@shot
def g_fury():                                                         # колонна по степи к горам
    vecher(); m = zhelezo(); zem('step', 'leafy_grass', (.19, .15, .055), (.30, .23, .09)); gory(2600, 4.2, 1.15, .42); a = asf(); cu((0, 1200, .06), (11, 3600, .12), a); w = mt('raz', (.8, .8, .75), .7)
    for i in range(160): cu((0, -60 + i * 9, .125), (.16, 3.4, .02), w)
    [cu((s * 5.1, 1200, .125), (.16, 3600, .02), w) for s in (-1, 1)]; [fura(2.7, -8 + i * 21.5, pi, .12, i, m) for i in range(70)]
    R = random.Random(5); G_ = [(x, y) for x, y in ((R.uniform(-60, 60), R.uniform(-30, 160)) for _ in range(5200)) if abs(x) > 7.5]; big()
    trava(30000, (10.5, -34, 5), (2, 30, 0), lambda x, y: abs(x) > 6.6, .92, (.25, .7)); [tree(-16 - R.uniform(0, 14), 60 + i * 34, R.uniform(9, 15), R.uniform(0, 6), 'far') for i in range(24)]
    return (lambda t: cam((10.5, -34, 5.2), (-.6, 40, 5.4), 26)), .5
def gorodok(ok=lambda x, y: math.hypot(x, y) > 150): almaty(ok); gory(); zem('gz', 'leafy_grass', (.10, .11, .05), (.17, .15, .08))
@shot
def g_stroy():                                                        # Алматы: выросла до половины, краны, таймер
    vecher(); gorodok(lambda x, y: math.hypot(x, y) > 170 and (y > -60 or abs(x + 60) > 330)); m = zhelezo(); pl = None; dorozhka(0, -120, 320, 460, (1.55, 1.6, 1.5), .1)
    bashnya(m, top=152, nado=lambda f, i, q: not (f == 3 and i > 1 and q == 1) and not (f == 3 and i > 0 and q == 0)); o = seg((3, 2, 0), m); g = empt([o]); o.location = (14, 14, 0); bolshoy_kran(-118, -8, 235, .06, g, 151); bolshoy_kran(92, 60, 185, 2.5); [fura(-70 + i * 17, -84 - (i % 2) * 6, 1.35, .2, i, m) for i in range(5)]; glb('ekskav', -62, -196, 5.4, 2.2, z=.2); fura(-84, -208, .9, .2, 1, m); R = random.Random(1)
    for i, (x, y) in enumerate(((-8, -150), (12, -128), (-128, -150), (30, -150))): o = seg((3, i + 1, 0), m); leg(o, x, y, 1, .3 * i, .2)
    return (lambda t: cam((-104, -262, 5), (-10, 0, 118), 21)), .4
def dom_fr(x=0, y=0):                                                 # фасад магазина: три арки с зелёным стеклом (своё, по мотивам фото места)
    kam = mt('kamf', (.62, .53, .40), .8, 0, 0, .4, 2, .03); be = mt('belf', (.78, .73, .62), .7); gl = mt('zst', (.03, .20, .14), .08, 0, .7); b = Bars(); b0 = set(sc.objects)
    cu((0, 9, 7), (62, 16, 14), kam); [cu((0, .75, z), (63, 1.2, .55), be) for z in (.3, 7.2, 14.1)]
    for cx, r_ in ((-19, 7), (0, 9.2), (19, 7)):
        V = [(cx + r_ * math.cos(a), .55, 4 + r_ * math.sin(a)) for a in np.linspace(0, pi, 40)] + [(cx - r_, .55, .4), (cx + r_, .55, .4)]; poly(V, [tuple(range(len(V)))], gl)
        for q in (1, 1.09): P = [(cx + r_ * q * math.cos(a), .3, 4 + r_ * q * math.sin(a)) for a in np.linspace(0, pi, 40)]; tube([(cx + r_ * q, .3, .3)] + P + [(cx - r_ * q, .3, .3)], .3, be)
        for i in range(-4, 5): X = i * r_ / 5; b.add((cx + X, .42, .4), (cx + X, .42, 4 + math.sqrt(r_ * r_ - X * X)), .13)
        for z in (2.5, 4.6, 6.7, 8.8, 10.9): q = math.sqrt(max(r_ * r_ - max(z - 4, 0) ** 2, 0)); q and b.add((cx - q, .42, z), (cx + q, .42, z), .13)
    [cu((s * X, .55, 3.4), (1.5, 1.2, 6.8), be) for s in (-1, 1) for X in (10.7, 27.6)]; b.mesh('per', be); e = empt(set(sc.objects) - b0); e.location = (x, y, 0); return e
@shot
def g_kopia():                                                        # поворот: копия уже стоит, оригинал приехал и встал сзади
    vecher(); gorodok(lambda x, y: y > 110 and math.hypot(x - 198, y - 332) > 125 and not (x > 30 and y < 330 and abs(x - .55 * y - 14) < 95)); m = zhelezo(); e = bashnya(m); e.location = (198, 332, 0); e.rotation_euler = (0, 0, .3)
    k = zhelezo('zhk', (.70, .60, .40)); _PART.clear(); c = bashnya(k); c.scale = (1 / 16,) * 3; c.rotation_euler = (0, 0, .25); d = dom_fr(-22, 24); d.rotation_euler = (0, 0, .12)
    pv = phmat('paving') if os.path.isdir(f'{B}/ph/paving') else mt('plit', (.34, .30, .26), .7, 0, 0, .4, 3, .02); mesh('pl', [(-70, -60, .02), (70, -60, .02), (70, 60, .02), (-70, 60, .02)], [(0, 1, 2, 3)], pv, False, uv=[(-30, -30), (30, -30), (30, 30), (-30, 30)]) ; b = Bars()
    for i in range(60): b.add((-70, -60 + i * 2, .03), (70, -60 + i * 2, .03), .05, .01); b.add((-70 + i * 2.4, -60, .03), (-70 + i * 2.4, 60, .03), .05, .01)
    b.mesh('shov', mt('sh', (.16, .14, .12), .9)); zl = gmat('samsh', 'leafy_grass', (.03, .07, .018), (.06, .10, .03), 1); big()
    for x, y, r_ in ((-7.2, -9, 1.0), (-9.6, -8.2, .8), (9, -7, 1.1), (11.6, -6, .9)): ball((x, y, r_ * .8), r_, zl); ball((x, y, r_ * 2.1), r_ * .62, zl)
    tree(-34, 8, 12, 2, 'near')
    return (lambda t: cam((-5.5, -35, 1.5), (7.6, 2.4, 12.2), 23)), .45
@shot
def g_tolchok():                                                      # проверка: слабый пояс под вторым этажом светится
    vecher(); gorodok(); m = zhelezo(); kr_ = mt('krasn', (1, .05, .015), .4, 2.2); bashnya(m, nado=lambda f, i, q: not (f == 2 and i in (3,)) and not (f == 3 and i == 0)); _PART.clear(); [seg((2, 3, q), kr_) for q in range(4)]; [seg((3, 0, q), kr_) for q in range(4)]
    return (lambda t: cam((-92, -150, 92), (0, 0, 122), 26, roll=.05)), .4
@shot
def g_pesok():                                                        # опора на песке: стальной цилиндр, поршень, струя
    vecher(); m = zhelezo(); dorozhka(0, 0, 60, 60, (1.55, 1.6, 1.5)); zem('gz', 'leafy_grass', (.12, .12, .05), (.20, .17, .08)); gory(); almaty(lambda x, y: y > 260); st = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); pe = mt('pes', (.70, .52, .28), .95, 0, 0, .5, 30, .01); sl = mt('stal', (.20, .22, .24), .35, 0, .8, .15, 12, .01); br = worn('brus', (.42, .29, .16), rnd=.3)
    b = Bars(); n = Vector((0, -1, 0))
    for s in (-1, 1): b.add((s * 1.5, 0, 3.55), (s * 1.5 + 6, 3, 16), .55); b.add((s * 1.5, 2.4, 3.55), (s * 1.5 + 6, 5.4, 16), .55)
    for i in range(6): t0, t1 = i / 6, (i + 1) / 6; p = lambda s, t, y=0: Vector((s * 1.5 + 6 * t, y + 3 * t, 3.55 + 12.45 * t)); b.lat(p(-1, t0), p(1, t1), .42, n, .11); b.lat(p(1, t0), p(-1, t1), .42, n, .11); b.add(p(-1, t0), p(1, t0), .2)
    b.mesh('noga', m); cu((0, 1.2, 3.5), (4.4, 3.8, .35), m); cu((0, 1.2, .35), (6.4, 5.6, .7), st); R = random.Random(3)
    zk = [tuple((s * 1.5 + 6 * t + dx, 3 * t - .29, 3.55 + 12.45 * t)) for s in (-1, 1) for t in np.linspace(.02, .98, 60) for dx in (-.16, .16)]; [ball(p, .045, m) for p in zk]
    for s in (-1, 1):
        x = s * 1.25; bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.72, depth=1.7, location=(x, .3, 1.55)); o = bpy.context.object; o.data.materials.append(sl); bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.58, depth=1.2, location=(x, .3, 2.85)); o = bpy.context.object; o.data.materials.append(mt('porsh', (.5, .5, .5), .22, 0, 1)); [tube([(x + r_ * math.cos(a), .3 + r_ * math.sin(a), z) for a in np.linspace(0, 2 * pi, 60)], .05, sl) for r_, z in ((.74, .8), (.74, 2.36), (.74, 1.55))]
        for i in range(14): a = 2 * pi * i / 14; ball((x + .76 * math.cos(a), .3 + .76 * math.sin(a), 2.28), .04, sl)
        cu((x, -.44, 1.0), (.26, .12, .2), sl); tube([(x, -.5, .97), (x, -1.1, .92), (x, -1.6, .74), (x, -2.0, .48), (x, -2.25, .2)], .055, pe)
        V = [(x + r_ * math.cos(a) * (1 + .1 * math.sin(a * 5)), -2.35 + r_ * math.sin(a), z) for r_, z in ((1.25, 0.02), (.8, .22), (.38, .45), (.05, .60)) for a in np.linspace(0, 2 * pi, 41)[:-1]]
        V = [(vx, vy, vz + .0) for vx, vy, vz in V]; poly(V, [(k * 40 + i, k * 40 + (i + 1) % 40, k * 40 + 40 + (i + 1) % 40, k * 40 + 40 + i) for k in range(3) for i in range(40)], pe, True)
    for s in (-1, 1): bar((s * 3.4, 2.2, 0), (s * 3.4, 2.2, 7.5), .3, .3, br); bar((s * 3.4, 2.2, .5), (-s * .4, 2.2, 7), .2, .2, br)
    [bar((-3.8, 2.2, z), (3.8, 2.2, z), .24, .24, br) for z in (3.9, 7.2)]; prop('shovel', -2.9, -1.2, 1.1, .4, z=0) if os.path.isdir(f'{B}/ph/shovel') else None
    return (lambda t: cam((-3.6, -7.6, 1.5), (.5, .4, 2.7), 24, 5.6)), .45
def yurta_kassa(x, y, rz, s=1.0):
    e = novoe(full); e.location = (x, y, 0); e.rotation_euler = (0, 0, rz); e.scale = (s,) * 3; return e
@shot
def g_final():                                                        # стоит в Алматы, внизу юрта-касса
    vecher(); gorodok(lambda x, y: y > 90 and math.hypot(x - 20, y - 330) > 160 and not (y < 330 and abs(x - .07 * y) < 75)); e = bashnya(zhelezo()); e.location = (20, 330, 0); yurta_kassa(-2.2, 6, .35); c, l = (-6.4, -10.5, 1.5), (2.4, 60, 21); trava(15000, c, (0, 6, 1), lambda x, y: math.hypot(x + 2.2, y - 6) > 3.4, .55, (.2, .6))
    w = mt('vyv', (.86, .80, .62), .6); t = mt('kr', (.45, .04, .03), .6); br = worn('brus', (.42, .29, .16), rnd=.3); cu((-3.4, 1.0, 1.95), (1.7, .07, .62), w); nomer('КАССА', (-3.4, .955, 1.93), .5, (pi / 2, 0, 0), t); [bar((-3.4 + s * .7, 1.05, 0), (-3.4 + s * .7, 1.05, 2.3), .08, .08, br) for s in (-1, 1)]
    return (lambda t: cam(c, l, 21, None)), .45
@shot
def g_paris():                                                        # Париж: пустые опоры, голубю некуда сесть
    light('day', az=-128, el=36); parizh(); st = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); [cokol(q, st) for q in range(4)]; glb('golub', -37.05, -62.3, .33, 2.2, z=4.4); b = mt('zap', (.90, .86, .74), .8); ch = mt('chern', (.03, .03, .03), .7)
    cu((-36.35, -61.3, 5.12), (.86, .025, .5), b); nomer('ВЕРНЁМ', (-36.35, -61.318, 5.23), .19, (pi / 2, 0, 0), ch); nomer('ЧЕСТНО', (-36.35, -61.318, 5.01), .19, (pi / 2, 0, 0), ch); bar((-36.35, -61.27, 4.3), (-36.35, -61.27, 5.3), .05, .05, worn('brus', (.42, .29, .16)))
    return (lambda t: cam((-37.0, -63.75, 4.72), (-36.75, -61, 5.02), 24, 8, 1.6)), .3


@shot
def a_test():
    almata(); bpy_ = Bsh(zhelezo()); return (lambda t: (bpy_.vid(400), cam((-70, -640, 120), (-13, 60, 150), 24))), .4
@shot
def a_low():
    almata((-60, 60), 330, (7, 16)); b_ = Bsh(zhelezo()); return (lambda t: (b_.vid(400), cam((-150, 58, 2.6), (40, 72, 22), 20))), .4

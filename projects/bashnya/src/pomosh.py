# Помощники планов (кран, фура, фасад магазина, юрта)
def vecher(el=24, k=.8):                                              # Алматы: тёплое низкое солнце, синее небо
    sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5, (1.06, .98, .90)); sun(-128, el, 5.4, (1, .74, .46), .014)
def kr(x, y, h, rz, k='kran'): return glb(k, x, y, h, rz, z=0)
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
    c = bpy.data.curves.new('n', 'FONT'); c.body = s; c.size = h; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = bpy.data.fonts.load('/home/user/video/fonts/Oswald-VF.ttf') if os.path.exists('/home/user/video/fonts/Oswald-VF.ttf') else c.font; c.materials.append(m); o = link(bpy.data.objects.new('n', c)); o.location = p; o.rotation_euler = rot; return o
def asf(n='asf', k=.9): return dal(mt(n, (.075, .075, .078), k, 0, 0, .5, 9, .03))
def dom_fr(x=0, y=0):                                                 # фасад магазина: три арки с зелёным стеклом (своё, по мотивам фото места)
    kam = mt('kamf', (.62, .53, .40), .8, 0, 0, .4, 2, .03); be = mt('belf', (.78, .73, .62), .7); gl = mt('zst', (.03, .20, .14), .08, 0, .7); b = Bars(); b0 = set(sc.objects)
    cu((0, 9, 7), (62, 16, 14), kam); [cu((0, .75, z), (63, 1.2, .55), be) for z in (.3, 7.2, 14.1)]
    for cx, r_ in ((-19, 7), (0, 9.2), (19, 7)):
        V = [(cx + r_ * math.cos(a), .55, 4 + r_ * math.sin(a)) for a in np.linspace(0, pi, 40)] + [(cx - r_, .55, .4), (cx + r_, .55, .4)]; poly(V, [tuple(range(len(V)))], gl)
        for q in (1, 1.09): P = [(cx + r_ * q * math.cos(a), .3, 4 + r_ * q * math.sin(a)) for a in np.linspace(0, pi, 40)]; tube([(cx + r_ * q, .3, .3)] + P + [(cx - r_ * q, .3, .3)], .3, be)
        for i in range(-4, 5): X = i * r_ / 5; b.add((cx + X, .42, .4), (cx + X, .42, 4 + math.sqrt(r_ * r_ - X * X)), .13)
        for z in (2.5, 4.6, 6.7, 8.8, 10.9): q = math.sqrt(max(r_ * r_ - max(z - 4, 0) ** 2, 0)); q and b.add((cx - q, .42, z), (cx + q, .42, z), .13)
    [cu((s * X, .55, 3.4), (1.5, 1.2, 6.8), be) for s in (-1, 1) for X in (10.7, 27.6)]; b.mesh('per', be); e = empt(set(sc.objects) - b0); e.location = (x, y, 0); return e
def yurta_kassa(x, y, rz, s=1.0):
    e = novoe(full); e.location = (x, y, 0); e.rotation_euler = (0, 0, rz); e.scale = (s,) * 3; return e

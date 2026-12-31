# Паровоз 5972 (hog.blend, по деталям), тендер, вагоны, рельсы, пар. Нос по −y, рельсы z=0.
def krm(n, col, r=.28, coat=.35):                                                   # крашеный металл с лаком
    m, T, b = _mat(n, r, col); [b.inputs[k].__setattr__('default_value', coat) for k in ('Coat Weight',) if k in b.inputs]; return m
def rzhm():                                                                        # ржавчина: пятна рыжего и бурого, остатки старой краски
    m, T, b = _mat('rzh', .92); N, L = T.nodes, T.links; tc = N.new('ShaderNodeTexCoord'); r = None
    def sh(sc_, a, b_, e0, e1, d=6): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc_; n.inputs['Detail'].default_value = d; L.new(tc.outputs['Object'], n.inputs['Vector']); q = N.new('ShaderNodeValToRGB'); e = q.color_ramp.elements; e[0].position, e[1].position = e0, e1; e[0].color, e[1].color = (*a, 1), (*b_, 1); L.new(n.outputs[0], q.inputs[0]); return q.outputs[0]
    a = sh(2.6, (.045, .020, .012), (.20, .075, .030), .34, .68); c = sh(.8, (0, 0, 0), (1, 1, 1), .50, .60, 9); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(c, x.inputs[0]); L.new(a, x.inputs[6]); x.inputs[7].default_value = (.045, .060, .048, 1); L.new(x.outputs[2], b.inputs['Base Color']); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 22; L.new(tc.outputs['Object'], n.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .02; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
KRAS = lambda: mm('kras_', lambda: krm('kras_', (.30, .012, .018))); CHER = lambda: mm('cher_', lambda: krm('cher_', (.012, .012, .014), .38, .15)); ZOLO = lambda: mm('zolo_', lambda: _mat('zolo_', .22, (.85, .55, .20), 1)[0]); ZELE = lambda: mm('zele_', lambda: krm('zele_', (.018, .085, .040))); STAL = lambda: mm('stal_', lambda: _mat('stal_', .25, (.60, .60, .62), 1)[0])
_HG = {}
def _zag():                                                                        # детали паровоза из файла — один раз; нужны и вагону без паровоза
    if not _HG:
        with bpy.data.libraries.load(f'{B}/himeji/hog.blend') as (f, t): t.objects = list(f.objects)
        for o in t.objects: _HG[o.name] = o
class Lok:                                                                         # паровоз: g — группа, d[этап] — детали, kat(путь) крутит колёса
    def __init__(s, vid_='kras', fara=0., bez=()):
        _zag()
        s.g = link(bpy.data.objects.new('lok', None)); s.d = {}; rz = mm('rzh', rzhm) if vid_ == 'rzh' else None
        for n, q in _HG.items():
            k = n.split('_')[0]
            if k in bez or (rz and k == 'zol'): continue
            o = link(q.copy()); o.parent = s.g; s.d.setdefault(k, []).append(o); mn = q.data.materials[0].name.split('.')[0]
            if (rz and k != 'zol') or mn in ('RedPaint', 'BlackPaintBump', 'Rusted', 'Bronze', 'Messing', 'MetalBars'):
                o.data = q.data.copy(); o.data.materials[0] = rz or (dict(kras=KRAS, zele=ZELE)[vid_]() if mn == 'RedPaint' else CHER() if mn == 'BlackPaintBump' else ZOLO() if mn in ('Bronze', 'Messing') else STAL())
        s.b = {o: o.location.copy() for q in s.d.values() for o in q}; s.sh = [o for o in s.d.get('sha', []) if len(o.data.polygons) > 2000]; s.kr = [o for o in s.d.get('sha', []) if 500 < len(o.data.polygons) < 900]
        if fara:
            f = emi('faro', (1, .80, .48), 14 * fara); L_ = [o for o in s.d.get('ram', []) if 'Lights' in o.data.materials[0].name]; [setattr(o, 'data', o.data.copy()) for o in L_]; [o.data.materials.__setitem__(0, f) for o in L_]
            l = bpy.data.lights.new('fsp', 'SPOT'); l.energy = 9000 * fara; l.color = (1, .80, .52); l.spot_size = .9; l.spot_blend = .9; l.shadow_soft_size = .12; q = link(bpy.data.objects.new('fsp', l)); q.location = (0, -5.2, 1.74); q.rotation_euler = (pi / 2 - .07, 0, pi); q.parent = s.g
    def kat(s, x):
        for k, r in (('kol', .90), ('kom', .465)):
            for o in s.d.get(k, []): o.rotation_euler = (x / r, 0, 0)
        a = x / .90
        for o in s.sh: o.location = s.b[o] + Vector((0, .30 * (math.cos(a) - 1), .30 * math.sin(a)))
def prof(m, P, L_, name='pr', uvk=.4):                                             # профиль (x, z) вытянуть вдоль y на L_, торцы закрыты
    n = len(P); V = [(x, -L_ / 2, z) for x, z in P] + [(x, L_ / 2, z) for x, z in P]; return mesh(name, V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n))[::-1], tuple(range(n, 2 * n))], m, False)
def tender(vid_='kras'):                                                           # тендер: ящик с углём, вода внизу
    _zag()
    m = dict(kras=KRAS, zele=ZELE)[vid_](); c, z_ = CHER(), ZOLO(); ug = mm('ugol', lambda: _mat('ugol', .5, (.012, .012, .013))[0]); R = random.Random(3)
    def f():
        bxx((0, 0, 1.18), (2.5, 6.6, .28), c); bxx((0, 0, 2.22), (2.55, 6.4, 1.85), m); [bxx((s * 1.278, 0, q), (.012, 6.1, .03), z_) for s in (-1, 1) for q in (1.45, 3.0)]; [bxx((s * 1.278, y, 2.22), (.012, .03, 1.56), z_) for s in (-1, 1) for y in (-3.05, 3.05)]; bxx((0, 3.35, 1.2), (2.5, .15, .5), m)
        for i in range(90): o = bxx((R.uniform(-1.0, 1.0), R.uniform(-2.7, 2.2), 3.12 + R.uniform(0, .32)), (R.uniform(.2, .45),) * 3, ug); o.rotation_euler = (R.uniform(0, 3), R.uniform(0, 3), 0)
    g = group(f); W_ = []; me = next(o for n, o in _HG.items() if n.startswith('kom') ).data; k2 = next(o for n, o in _HG.items() if n.startswith('kol') and len(o.data.polygons) > 500).data.copy(); k2.materials[0] = c
    for y in (-2.2, 0, 2.2):
        for s in (-1, 1): o = link(bpy.data.objects.new('kt', k2)); o.scale = (1, .68, .68); o.location = (s * .86, y, .62); o.parent = g; W_.append(o); rod((s * 1.0, y, .62), (s * 1.12, y, .62), .16, c).parent = g
    return g, W_
def vagon(svet=1.6, L_=19.4):                                                      # пассажирский вагон: бордо, золотая черта, тёплые окна
    _zag()
    m, c, z_ = KRAS(), CHER(), ZOLO(); kr = mm('krv', lambda: _mat('krv', .6, (.10, .10, .11))[0]); ok = emi('okv%.1f' % svet, (1, .62, .28), svet); st = mm('ram_', lambda: _mat('ram_', .4, (.55, .42, .22))[0])
    def f():
        prof(m, [(-1.36, 1.0), (1.36, 1.0), (1.41, 1.9), (1.32, 3.1), (-1.32, 3.1), (-1.41, 1.9)], L_, 'vg'); prof(kr, [(1.34, 3.08)] + [(1.36 * math.cos(a), 3.08 + .62 * math.sin(a) ** .8) for a in np.linspace(.05, pi - .05, 11)] + [(-1.34, 3.08)], L_ + .1, 'vk'); bxx((0, 0, .92), (2.5, L_ - .4, .22), c)
        n = 8
        for i in range(n):
            y = (i - (n - 1) / 2) * L_ / (n + .4)
            for s in (-1, 1): a = bxx((s * 1.385, y, 2.40), (.03, 1.62, .92), st); b_ = bxx((s * 1.40, y, 2.40), (.03, 1.50, .80), ok); [setattr(q, 'rotation_euler', (0, -s * .073, 0)) for q in (a, b_)]
        [bxx((s * 1.408, 0, 1.80), (.012, L_ - .3, .035), z_) for s in (-1, 1)]; [bxx((x, s * (L_ / 2 + .12), 2.1), (1.0, .28, 2.1), c) for s in (-1, 1) for x in (0,)]
    g = group(f); W_ = []; k2 = next(o for n, o in _HG.items() if n.startswith('kol') and len(o.data.polygons) > 500).data.copy(); k2.materials[0] = c
    for y in (-L_ / 2 + 2.0, -L_ / 2 + 4.6, L_ / 2 - 4.6, L_ / 2 - 2.0):
        for s in (-1, 1): o = link(bpy.data.objects.new('kv', k2)); o.scale = (1, .52, .52); o.location = (s * .86, y, .47); o.parent = g; W_.append(o)
    [setattr(bxx((s * 1.02, y, .55), (.16, 3.4, .34), c), 'parent', g) for s in (-1, 1) for y in (-L_ / 2 + 3.3, L_ / 2 - 3.3)]
    return g, W_
class Sostav:                                                                      # поезд на пути put(s) → (x, y, z, курс); курс 0 = нос по −y
    def __init__(s, put_, n=4, vid_='kras', fara=0., svet=1.6): s.put = put_; s.l = Lok(vid_, fara); s.t = tender(vid_); s.v = [vagon(svet) for _ in range(n)]
    def na(s, x):                                                                  # x — где стоит паровоз
        for g, d in [(s.l.g, 0), (s.t[0], 9.4)] + [(v[0], 23.2 + 20.1 * i) for i, v in enumerate(s.v)]:
            l = 3.2 if d < 10 else 7; a, b_ = Vector(s.put(x - d + l)[:3]), Vector(s.put(x - d - l)[:3]); c = (a + b_) / 2; q = a - b_; g.location = c; g.rotation_euler = (math.atan2(-q.z, q.xy.length) * 0, 0, math.atan2(q.x, -q.y))
        s.l.kat(x); [setattr(o, 'rotation_euler', (x / .6, 0, 0)) for _, W_ in [s.t] + s.v for o in W_]
    def truba(s): return s.l.g.matrix_basis @ Vector((0, -3.5, 4.0))
class Par:                                                                         # пар: карточки лицом к камере; na(T, точка(T), снос)
    def __init__(s, n=46, col=(.88, .88, .90), k=.85, r=1.1, zh=3.2, seed=1, a=.55): R = random.Random(seed); m = puffmat(col, k); s.a = a; s.r = r; s.zh = zh; s.p = [(mesh('par', [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], m, False), i / n, R.uniform(-1, 1), R.uniform(-1, 1), R.uniform(.7, 1.3), R.uniform(0, 6)) for i in range(n)]; [setattr(q[0], 'visible_shadow', False) for q in s.p]
    def na(s, T_, f, w=(0, 1.2, 1.6)):
        for o, u, a, b_, k, rz in s.p:
            v = (T_ / s.zh + u) % 1; T0 = T_ - v * s.zh; c = Vector(f(T0)); g = v * s.zh; q = s.r * k * (.35 + 2.6 * v ** .75); o.location = c + Vector((w[0] * g + a * .55 * q, w[1] * g + b_ * .55 * q, w[2] * g * (1 - .35 * v) + .3 * q)); o.scale = (q,) * 3; e = CAM[0].rotation_euler.copy(); e.rotate_axis('Z', rz + .4 * g); o.rotation_euler = e; o.color = (1, 1, 1, s.a * (1 - v) ** 1.2 * min(1, v * 14))
GRAV = lambda: mm('grv', lambda: img('grv', 'gravel_floor_02', .5, (.72, .70, .68), .2, bump=1.2)); SHPA = lambda: mm('shpa', lambda: _mat('shpa', .85, (.11, .075, .05))[0])
def relsy(put_, a, b_, sh=.68, nas=True):                                          # рельсы по пути: насыпь, шпалы, два рельса
    S_ = np.arange(a, b_ + .1, 1.5); P = []
    for q in S_: x, y, z, w = put_(q); P.append((Vector((x, y, z)), Vector((math.cos(w), math.sin(w), 0))))
    def lenta(m, L_, nm): n = len(L_); V = [tuple(c + n_ * x + Vector((0, 0, z))) for c, n_ in P for x, z in L_]; U_ = [(x * .5, i * .75) for i in range(len(P)) for x, z in L_]; return mesh(nm, V, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(P) - 1) for j in range(n - 1)], m, False, uv=U_)
    if nas: lenta(GRAV(), [(-3.0, -.75), (-1.75, -.27), (1.75, -.27), (3.0, -.75)], 'nas')
    r = mm('relm', lambda: _mat('relm', .28, (.42, .38, .35), 1)[0]); [lenta(r, [(s * .7525 - .075, -.17), (s * .7525 - .035, -.15), (s * .7525 - .035, 0), (s * .7525 + .035, 0), (s * .7525 + .035, -.15), (s * .7525 + .075, -.17)], 'rel') for s in (-1, 1)]
    b = MB2(); MT['shpa'] = SHPA(); [b.box('shpa', (x, y, z - .24), (2.6, .26, .16), w) for x, y, z, w in (put_(q) for q in np.arange(a, b_, sh))]; b.done('shp')

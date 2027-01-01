# Дорога к покупке и путь башни через океан: лагерь в Бир-Тавиле, Централия, табличка, порт, судно, канал, глобус, ставни в бурю
@shot
def m_lager():                                                                 # Бир-Тавиль вблизи: лагерь старателей, ямы, простреленный знак
    svet_pu(20, -130, .62); zemlya_bt(dune=.7); X, Y = CEN[0], CEN[1] - 300; z0 = zz(X, Y); R = RND(3); tk = [worn(f'tnt{i}', c, (.45, .36, .24), .7) for i, c in enumerate(((.30, .33, .20), (.52, .44, .30), (.12, .22, .34)))]; br = worn('brl', (.40, .27, .15), rnd=.2)
    for i, (x, y, a, s) in enumerate(((-7, 9, .3, 1.), (4, 15, -.4, 1.15), (-15, 20, .9, 1.), (13, 24, .1, 1.1), (-3, 31, 1.2, 1.))):
        b0 = set(sc.objects); w, l, h = 2.1 * s, 2.6 * s, 2.5 * s; mesh('pal', [(-w, -l, 0), (w, -l, 0), (w, l, 0), (-w, l, 0), (0, -l, h), (0, l, h), (-w * .45, -l * 1.0, h * .5), (w * .45, -l, h * .5)], [(0, 3, 5, 4), (1, 4, 5, 2), (3, 2, 5), (0, 4, 1)], tk[i % 3], False); [tube([(0, q * l, 0), (0, q * l, h + .25)], .045, br) for q in (-1, 1)]; mesh('vh', [(-w * .42, -l - .02, 0), (w * .42, -l - .02, 0), (0, -l - .02, h * .78)], [(0, 1, 2)], mt('tma', (.01, .01, .012), .9), False); e = empt(set(sc.objects) - b0, 'PAL'); e.location = (X + x, Y + y, zz(X + x, Y + y)); e.rotation_euler = (0, 0, a)
    ya = mt('yama', (.03, .020, .013), .95); pe = mt('otv', (.50, .34, .20), .95, 0, 0, .8, 2, .1)
    for i in range(9):
        x, y = X + R.uniform(-12, 12), Y + R.uniform(3, 30); krug(x, y, .01, .9, ya, zz(x, y) + .05); [ball((x + 1.25 * math.cos(q), y + 1.25 * math.sin(q), zz(x, y)), R.uniform(.25, .5), pe) for q in np.linspace(0, 5.6, 11)]
    si = mt('zsi', (.62, .05, .03), .5); be = mt('zbe', (.86, .84, .78), .5); x, y = X + .75, Y + 1.2; z = zz(x, y); tube([(x, y, z - .3), (x, y, z + 1.75)], .035, mt('zst_', (.35, .34, .32), .45, 0, .7)); cu((x, y - .04, z + 1.55), (1.10, .025, .74), be); [cu((x, y - .054, z + 1.55 + s * .325), (1.06, .01, .05), si) for s in (-1, 1)]; nomer('STOP', (x, y - .058, z + 1.67), .27, (pi / 2, 0, 0), si); nomer('NO LAW HERE', (x, y - .058, z + 1.41), .135, (pi / 2, 0, 0), mt('zch', (.03, .03, .03), .6))
    dy, kr_ = mt('dyr', (.01, .01, .01), .9), mt('dkr', (.55, .53, .50), .3, 0, .9); [(ball((x + a, y - .056, z + 1.55 + b), .019, dy), krug_v(x + a, y - .0575, z + 1.55 + b, .032, kr_)) for a, b in ((-.40, .06), (.31, .20), (.05, -.27), (.43, -.10), (-.22, .24))]
    for f, a, b, h in (('metal_toolbox', -1.6, 2.4, .28), ('wooden_bucket_01', -.9, 3.0, .40)):
        try: prop(f, X + a, Y + b, h, .5, z=zz(X + a, Y + b))
        except Exception as q: print('НЕТ', f, q)
    kamni((X, Y + 12), 45, 200, 5, .7, ok=lambda a, b: math.hypot(a - X, b - Y + 2) > 3); PF = [Puffs(8, (.70, .52, .36), .5, i) for i in range(3)]
    def st(t): u = ss(t, -.1, 1.1); [p.at((X - 9 + 8 * i, Y + 16 + 4 * i, z0), (t * 1.1 + i / 3) % 1, 3, 7) for i, p in enumerate(PF)]; cam((X - lin(.9, .25, u), Y - lin(3.4, 2.2, u), z0 + lin(1.15, 1.45, u)), (X + lin(-.2, .35, u), Y + 9, z0 + lin(1.75, 1.95, u)), 22, 5, 4.2)
    return st, .4
def krug_v(x, y, z, r, m): V = [(x + q * math.cos(a), y, z + q * math.sin(a)) for a in np.linspace(0, 2 * pi, 15) for q in (r * .62, r)]; return mesh('kv', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(14)], m, False)
def _centr(og):                                                                 # Централия: разорванная дорога, из трещин идёт дым
    sky('kloofendal_48d_partly_cloudy_puresky', .95, 75, 4, (1, .97, .92)); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.type == 'LIGHT']; sun(-35, 30, 4.4, (1, .86, .68), .02); R = RND(6); g = dal(gmat('lugc', 'leafy_grass', (.07, .075, .028), (.16, .13, .055), .35), (.60, .62, .64), 40, 900, .8); n = 90; XS = np.linspace(-160, 160, n); YS = np.linspace(-20, 420, n); hz_ = lambda x, y: -1.6 if abs(x) < 4 else -.03 + max(0, abs(x) - 5) * .05 + .7 * noise.noise(Vector((x / 16, y / 16, 1))) * min(1, max(0, abs(x) - 5) / 8)
    mesh('lg', [(x, y, hz_(x, y)) for y in YS for x in XS], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], g, True)
    am = asf_st('asc', (.085, .085, .088), (.16, .145, .12)); tm = mt('tr_', (.012, .009, .008), .95); ug = mt('ugol', (.02, .005, .002), .9, 0, 0); ug_, T, b = _mat('zhar', .95, (.02, .008, .005)); ns = T.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 3.2; ns.inputs['Detail'].default_value = 8; ge = T.nodes.new('ShaderNodeNewGeometry'); T.links.new(ge.outputs['Position'], ns.inputs['Vector']); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[4].default_value = .50, .66, 3.2; T.links.new(ns.outputs[0], mr.inputs[0]); b.inputs['Emission Color'].default_value = (1, .14, .015, 1); T.links.new(mr.outputs[0], b.inputs['Emission Strength'])
    ce = lambda y: .55 * math.sin(y / 5.1) + .35 * math.sin(y / 2.3 + 1); sh = lambda y: .22 + .13 * math.sin(y / 3.7 + 2) + .12 * math.sin(y * 1.9); YY = np.arange(-12, 190, .35)
    for s in (-1, 1): V = [q for y in YY for q in ((s * 4.4, y, .05), (ce(y) + s * (sh(y) + .9 + .25 * math.sin(y * 1.3 + s)), y, .10), (ce(y) + s * max(sh(y), .1), y, .26 + .10 * math.sin(y / 3.1 + s)), (ce(y) + s * max(sh(y), .1), y, -.9))]; F = [(4 * i + k, 4 * i + k + 1, 4 * i + 5 + k, 4 * i + 4 + k)[::s] for i in range(len(YY) - 1) for k in range(3)]; mesh('dc', V, F, am, False)
    mesh('zh', [q for y in YY for q in ((ce(y) - 1, y, -.62), (ce(y) + 1, y, -.62))], [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(YY) - 1)], ug_, False); ye = mt('zhr', (.62, .42, .06), .8); [cu((s * 2.9, 6 + i * 9, .115), (.13, 5, .015), ye) for s in (-1, 1) for i in range(18)]
    Jk, Is = _krona(); S_ = lib_('searsia_lucida', KUST)
    for i in range(150): s = R.choice((-1, 1)); x, y = s * (8 + 75 * R.random() ** 1.3), 4 + 260 * R.random(); o = link(bpy.data.objects.new('dr', R.choice(Is + Jk))); _st(o, x - CEN[0], y - CEN[1], R.uniform(8, 15), R.uniform(0, 6)); o.location.z += hz_(x, y)
    for i in range(170): s = R.choice((-1, 1)); x, y = s * (4.7 + 9 * R.random() ** 1.5), 1 + 90 * R.random(); o = link(bpy.data.objects.new('ku', R.choice(S_))); _st(o, x - CEN[0], y - CEN[1], R.uniform(.4, 1.5), R.uniform(0, 6)); o.location.z += hz_(x, y) - .1
    L_ = [lamp((ce(y), y, -.25), 9, (1, .30, .06), .2) for y in (3, 6, 9.5, 14)]; PF = [Puffs(5, (.80, .80, .80), .20, i) for i in range(7)]
    def st(t):
        sc.cycles.transparent_max_bounces = 90
        for i, p in enumerate(PF): y = 2.5 + 4.2 * i; v = (t * .7 + i * .37) % 1; p.at((ce(y) + 1.9 * v * (1 + .1 * i), y, .2 + 3.4 * v), .12 + .86 * v, .9 + .12 * i, .7)
        u = ss(t, -.1, 1.1); cam(*(((ce(3.2) + lin(-.55, .10, u), lin(1.2, 3.4, u), lin(.95, .62, u)), (ce(8.5), lin(6.2, 9, u), lin(-.35, -.10, u)), 24) if og else ((lin(-1.3, .5, u), lin(-4.6, -1.0, u), lin(.95, 1.5, u)), (ce(12), 16, lin(1.5, 1.1, u)), 20)))
    return st, .5
@shot
def c_centr(): return _centr(False)                                              # Централия: пустая дорога с трещиной
@shot
def c_ogon(): return _centr(True)                                                 # крупно вдоль трещины: огонь и дым
@shot
def i_tv(): return _tv('i_tv', (1, 1))                                            # «те самые, из новостей»: назад к телевизорам
@shot
def i_znak():                                                                  # табличка «продаётся» у въезда, за ней весь посёлок и горы
    _svi(27, -130, .75); X, Y = g2i(560, -560); zemlya(c=(X, Y), flat=None); z = zz(X, Y); br = worn('zbr', (.55, .50, .42), (.34, .24, .16), .55); be = worn('zbel', (.84, .80, .70), (.50, .42, .32), .35); kr_ = mt('zkr', (.58, .035, .025), .5); ch = mt('zch', (.03, .03, .03), .6); [cu((X + s * 1.15, Y, z + 1.0), (.11, .11, 2.7), br) for s in (-1, 1)]; cu((X, Y - .07, z + 1.72), (2.7, .05, 1.25), be); cu((X, Y - .10, z + 2.04), (2.62, .02, .52), kr_); nomer('FOR SALE', (X, Y - .115, z + 2.035), .46, (pi / 2, 0, 0), be); nomer('EAGLE MOUNTAIN', (X, Y - .10, z + 1.60), .25, (pi / 2, 0, 0), ch); nomer('CALIFORNIA', (X, Y - .10, z + 1.31), .18, (pi / 2, 0, 0), ch); zhizn_((X, Y - 5), (X, Y + 40), 130, 120, 0, 2.6, 8, 6)
    b0 = set(sc.objects); cu((0, 0, 0), (2.25, .03, .56), kr_); nomer('SOLD', (0, -.02, 0), .52, (pi / 2, 0, 0), be); S_ = empt(set(sc.objects) - b0, 'SOLD'); a = slo('i_znak', 'ruk', .6); PF = Puffs(8, (.72, .56, .40), .5, 3)
    def st(t): q = min(max((t - a) / .10, 0), 1); S_.location = (X + .05, Y - .15 - 1.6 * (1 - q) ** 2, z + 1.62); S_.rotation_euler = (0, -.20, 0); S_.scale = (1 + 1.2 * (1 - q),) * 3; [setattr(o, 'hide_render', t < a) for o in S_.children]; PF.at((X, Y - .2, z + 1.5), (t - a - .08) * 2.4, .5, 1.3); u = ss(t, -.1, 1.1); cam((X - lin(2.4, 1.3, u), Y - lin(5.8, 4.5, u), z + lin(2.1, 2.5, u)), (X + lin(.1, .2, u), Y + 5, z + lin(1.9, 1.6, u)), 23)
    return st, .5
# ---------- трасса в настоящей долине
VGEO = (2900., -2900., math.atan2(.72, .69))                                   # место трассы на равнине, смотрим на северо-запад
def kolonna(n, c, look, el=26, az=-60, gruz=None):
    global IGC; svet_pu(el, az, .7); IGC = list(VGEO); m = zhelezo(); zemlya_igl(c=(0, 40), flat=None, cor=True, gorod=False, R_=8000, n=520); a = asf('asp', .9); cu((0, 1500, .06), (11, 3600, .12), a); w = mt('raz', (.8, .8, .75), .7); ye = mt('razh', (.75, .50, .05), .7); [cu((0, -60 + i_ * 9, .125), (.16, 3.4, .02), ye) for i_ in range(150)]; [cu((s * 5.1, 1500, .125), (.16, 3600, .02), w) for s in (-1, 1)]; kamni((c[0], c[1] + 30), 75, 200, 3, .5, ok=lambda x, y: abs(x) > 8.5 and math.hypot(x - c[0], y - c[1]) > 3); zhizn_(c, look, 330, 420, 0, 9.5 + abs(c[0]), 7, 40); zhizn_((0, c[1]), (0, c[1] + 60), 330, 420, 0, 9.5, 8, 50)
    F = [fura(2.7, -70 + i_ * 21.5, pi, .12, i_, m) for i_ in range(n)]
    if gruz:
        for e in F:
            for o in [o for o in e.children if o.data in [_F.get(k) for k in range(3)]]: bpy.data.objects.remove(o)
            b0 = set(sc.objects); [pan(k % 3, 0, 0, 0) for k in range(4)]; N_ = [o for o in sc.objects if o not in b0]; [(setattr(o, 'parent', e), setattr(o, 'location', (-.75 + .5 * k, -1.2 + 0 * k, 1.3)), setattr(o, 'rotation_euler', (0, 0, pi / 2))) for k, o in enumerate(N_)]; b0 = set(sc.objects); [pan(k % 3, 0, 0, 0) for k in range(4)]; N_ = [o for o in sc.objects if o not in b0]; [(setattr(o, 'parent', e), setattr(o, 'location', (-.75 + .5 * k, 3.6, 1.3)), setattr(o, 'rotation_euler', (0, 0, pi / 2))) for k, o in enumerate(N_)]
    return F, m
@shot
def d_pust():                                                                  # фуры с башней по долине, впереди настоящие горы
    F, m = kolonna(60, (11, -32), (0, 30), 24, -125)
    def st(t): _ed2(F, 34 * t); u = ss(t); cam((lin(11.5, 14, u), lin(-27, -22, u), lin(1.6, 7.5, u)), (lin(4.0, 1, u), lin(14, 30, u), lin(4.0, 5.2, u)), 21)
    return st, .4
@shot
def d_postavka():                                                              # панели для домов едут из города за сто километров
    F, m = kolonna(40, (-10, -36), (0, 30), 30, -60, True)
    def st(t): _ed2(F, 30 * t); u = ss(t); cam((lin(-8.5, -7, u), lin(-30, -25, u), lin(1.2, 3.2, u)), (lin(2.5, 3, u), lin(6, 22, u), lin(3.4, 4.2, u)), 22)
    return st, .4
# ---------- море
def more(r=1, sila=1.6, veter=11, seed=3, size=260, rep=9):                    # волны: модификатор Ocean, дальше ровная вода
    m, T, b = _mat('more', .06, (.006, .030, .048)); N, L = T.nodes, T.links; b.inputs['IOR'].default_value = 1.33; g = N.new('ShaderNodeNewGeometry'); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .55; ns.inputs['Detail'].default_value = 7; L.new(g.outputs['Position'], ns.inputs['Vector']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .30; bp.inputs['Distance'].default_value = .35; L.new(ns.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .22; n2.inputs['Detail'].default_value = 10; L.new(g.outputs['Position'], n2.inputs['Vector']); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 2.6; L.new(n2.outputs[0], a.inputs[0]); L.new(s.outputs[2], a.inputs[2]); r_ = N.new('ShaderNodeMapRange'); r_.inputs[1].default_value, r_.inputs[2].default_value = 2.1 + sila * .55, 3.0 + sila * .75; L.new(a.outputs[0], r_.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value, x.inputs[7].default_value = (.006, .032, .050, 1), (.62, .68, .70, 1); L.new(r_.outputs[0], x.inputs[0]); L.new(x.outputs[2], b.inputs['Base Color']); hazy(m, (.60, .70, .80), 300, 6500, .78)
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.data.materials.append(m); q = o.modifiers.new('oc', 'OCEAN'); q.geometry_mode = 'GENERATE'; q.repeat_x = q.repeat_y = rep; q.spatial_size = size; q.size = 1; q.resolution = q.viewport_resolution = 11; q.wave_scale = sila; q.wind_velocity = veter; q.choppiness = 1.1; q.random_seed = seed; q.wave_alignment = .25; w = size * rep; o.location = (-w / 2, -w / 2, 0); mesh('dal_', [(-20000, -20000, -1.6), (20000, -20000, -1.6), (20000, 20000, -1.6), (-20000, 20000, -1.6)], [(0, 1, 2, 3)], m, False); return q
def sudno(gruz=True):                                                          # полупогружное судно 275 × 70 м: плоская палуба во всю длину, рубка сбоку впереди; на палубе башня
    kr_ = worn('sdk', (.52, .060, .030), (.24, .09, .05), .45); ch = worn('sdc', (.022, .035, .060), (.10, .07, .05), .35); pa = worn('sdp', (.20, .11, .075), (.11, .09, .08), .6); be = mt('sdb', (.80, .80, .76), .45); st_ = mt('sds', (.03, .05, .065), .08, 0, .4); zh = mt('sdzh', (.78, .50, .04), .5); b0 = set(sc.objects); n = 24
    def obv(z, k): P = [(-35 * k, -128), (-26 * k, -137), (26 * k, -137), (35 * k, -128), (35 * k, 100), (29 * k, 124), (15 * k, 137), (-15 * k, 137), (-29 * k, 124), (-35 * k, 100)]; return [(x, y, z) for x, y in P]
    V = obv(-6, .93) + obv(1.4, 1.) + obv(6.5, 1.); mesh('bort', V, [(i, (i + 1) % 10, 10 + (i + 1) % 10, 10 + i) for i in range(10)], kr_, False); mesh('bort2', V, [(10 + i, 10 + (i + 1) % 10, 20 + (i + 1) % 10, 20 + i) for i in range(10)], ch, False); mesh('palub', obv(6.5, 1.), [tuple(range(10))], pa, False)
    cu((-31, 112, 19), (11, 20, 25), be); [cu((-31, 101.9, 10 + i * 3.1), (9.4, .2, 1.1), st_) for i in range(6)]; cu((-31, 112, 33), (17, 13, 4.4), be); cu((-31, 105.4, 33.4), (16, .2, 1.9), st_); [tube([(-31 + s * 3, 116, 35), (-31 + s * 3, 116, 46)], .25, be) for s in (-1, 1)]; [cu((s * 30.5, -126, 14), (7.5, 11, 15), be) for s in (-1, 1)]; [cu((s * 30.5, -126, 20.5), (7.9, 11.4, 1.1), zh) for s in (-1, 1)]; [tube([(s * 34.6, y, 6.5), (s * 34.6, y, 7.7)], .07, zh) for s in (-1, 1) for y in range(-116, 98, 8)]; [tube([(s * 34.6, -116, z), (s * 34.6, 96, z)], .05, zh) for s in (-1, 1) for z in (7.1, 7.7)]
    nomer('EIFFEL EXPRESS', (35.12, 20, 4.1), 3.6, (pi / 2, 0, pi / 2), be); nomer('EIFFEL EXPRESS', (-35.12, 20, 4.1), 3.6, (pi / 2, 0, -pi / 2), be)
    e = empt(set(sc.objects) - b0, 'SUD')
    if gruz:
        b0 = set(sc.objects); m = zhelezo(); B_ = Bsh(m, (0, 0, 0), 0, ck=False)             # груз крупными кусками: верх башни лежит целиком, рядом ноги и ярусы
        for z, k, q, L in B_.p:
            if z < 114 or k == 'e2': [setattr(o, 'hide_render', True) for o in L]
        N_ = [o for o in sc.objects if o not in b0]; q = link(bpy.data.objects.new('BSU', None)); [setattr(o, 'parent', q) for o in N_ if o.parent is None]; q.rotation_euler = (-pi / 2, 0, 0); q.location = (0, -116 - 115, 6.5 + 17); q.parent = e; op = worn('oprs', (.60, .36, .05), (.25, .2, .15), .4)
        for y, h in ((-100, 4), (-60, 7), (-20, 9.5), (20, 11), (60, 12.5), (90, 14)): [b_(y, h, s, op, e) for s in (-1, 1)]
        b0 = set(sc.objects)
        for i, (x, y, f, j, sc_) in enumerate(((24, 0, 1, 2, .9), (24, 34, 1, 1, .9), (23, 66, 2, 1, 1), (-24, 2, 1, 3, .9), (-24, 36, 1, 2, .85), (-23, 68, 2, 2, 1), (25, -40, 2, 0, 1), (-25, -40, 2, 1, 1))): leg(seg((f, j, i % 4), m), x, y, sc_, pi / 2, 6.6)
        [setattr(o, 'parent', e) for o in set(sc.objects) - b0]
    return e
def b_(y, h, s, m, e):
    b0 = set(sc.objects); w = max(3., 30 - h * .7); [tube([(s * w, y, 6.5), (s * 2.6, y, 6.5 + h)], .55, m)]; tube([(s * w, y, 6.7), (0, y, 6.7)], .4, m); [setattr(o, 'parent', e) for o in set(sc.objects) - b0]
@shot
def o_okean():                                                                 # судно с башней на палубе идёт через океан
    svet_pu(24, 75, .85, col=(1, .82, .60), e=4.8); q = more(1, 2.2, 13); e = sudno(); PF = [Puffs(9, (.90, .93, .96), .5, i) for i in range(4)]
    def st(t):
        q.time = 2 + t * 5; e.location = (0, lin(-22, 26, t), .9 * math.sin(t * 4)); e.rotation_euler = (.012 * math.sin(t * 5 + 1), .022 * math.sin(t * 4), 0); [p.at((12 * (i - 1.5), e.location.y + 138, 1), (t * 1.6 + i / 4) % 1, 7, 12) for i, p in enumerate(PF)]
        u = ss(t, -.1, 1.1); cam((lin(150, 112, u), lin(190, 232, u), lin(13, 44, u)), (lin(0, -4, u), lin(20, 10, u), lin(30, 20, u)), lin(22, 21, u))
    return st, .5
@shot
def o_kanal():                                                                 # Панамский канал: шлюз 55 м, судно 70 м, упёрлось
    svet_pu(38, -120, .85); z = dal(gmat('zlk', 'leafy_grass', (.050, .095, .020), (.11, .16, .04), .3), (.62, .70, .74), 200, 4000, .8); bt = dal(worn('btk', (.56, .54, .49), (.33, .31, .28), .7), (.62, .70, .74), 300, 4000, .7); zh = mt('kzh', (.80, .55, .04), .5); vo = mt('vodk', (.016, .060, .052), .05, 0, 0, .3, .5, .02); vo2 = vo
    mesh('v', [(-2500, -900, 0), (2500, -900, 0), (2500, 142, 0), (-2500, 142, 0)], [(0, 1, 2, 3)], vo, False); mesh('v2', [(-27.5, 142, 0), (27.5, 142, 0), (27.5, 1500, 0), (-27.5, 1500, 0)], [(0, 1, 2, 3)], vo2, False); [cu((s * (27.5 + 9), 640, 2), (18, 1000, 22), bt) for s in (-1, 1)]; [cu((s * (27.5 + 9), 141.6, 2), (18.2, .9, 22.1), bt) for s in (-1, 1)]; [mesh('b', [(s * 45, 141, 11), (s * 2500, 141, 11), (s * 2500, 4000, 40), (s * 45, 4000, 11), (s * 45, 139, -1), (s * 2500, 139, -1)], [(0, 1, 2, 3)[::s], (4, 5, 1, 0)[::s]], z, False) for s in (-1, 1)]; cu((0, 470, 2), (55, 9, 21), mt('vor', (.16, .22, .26), .5, 0, .5)); cu((0, 470, 13.2), (55, 5, .8), zh)
    [cu((s * 28.3, 150 + i * 14, 13.3), (.16, 13, .12), zh) for s in (-1, 1) for i in range(23)]; [tube([(s * 31, 160 + i * 48, 13), (s * 31, 160 + i * 48, 32)], .22, mt('sv', (.6, .6, .6), .4, 0, .6)) for s in (-1, 1) for i in range(7)]; [(cu((s * 60, 230 + 150 * i, 15), (16, 34, 8), mt('zdk', (.78, .72, .60), .8)), cu((s * 60, 230 + 150 * i, 19.6), (18.5, 36.5, 1.3), mt('zdr', (.48, .16, .08), .7)), cu((s * 51.9, 230 + 150 * i, 15.5), (.2, 31, 2.2), mt('sds2', (.03, .05, .065), .08))) for s in (-1, 1) for i in range(3)]; R = RND(3); Jk, Is = _krona()
    for _ in range(5200): s = R.choice((-1, 1)); x, y = s * (82 + 1300 * R.random() ** 1.5), 160 + 2300 * R.random() ** 1.2; o = link(bpy.data.objects.new('dz', Is[0])); _st(o, x - CEN[0], y - CEN[1], R.uniform(15, 30), R.uniform(0, 6)); o.scale = (o.scale[0] * 1.5, o.scale[1] * 1.5, o.scale[2]); o.location.z = 9 + (y / 4000) * 20
    e = sudno(); PF = [Puffs(10, (.86, .85, .82), .7, i) for i in range(2)]; em_ = em('isk', (1, .5, .1), 6)
    def st(t):
        a = .46; q = min(t / a, 1); y = lin(-95, -.6, 1 - (1 - q) ** 1.6) - (3.0 * math.sin(min((t - a) * 9, pi)) if t > a else 0); e.location = (0, y, 0); e.rotation_euler = (0, 0, .012 * math.sin((t - a) * 30) * math.exp(-(t - a) * 7) if t > a else 0); [p.at((s * 27.5, 139, 8), (t - a) * 1.9, 8, 14) for p, s in zip(PF, (-1, 1))]; j = (.9 * math.sin(t * 95) * math.exp(-(t - a) * 9) if t > a else 0); u = ss(t); cam((lin(-70, -40, u) + j, lin(-205, -160, u), lin(125, 175, u) + j), (0, lin(95, 120, u), 0), 22)
    return st, .6
@shot
def o_globus():                                                                # земной шар: путь из Гавра, упёрлись в канал, обход вокруг Южной Америки
    w = bpy.data.worlds.new('k'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.004, .008, .022, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1; sun(-115, 24, 5.2, (1, .95, .88), .01); la, lo = np.linspace(-66, 84, 200), np.linspace(-180, 180, 361); LA, LO = np.meshgrid(np.radians(la), np.radians(lo), indexing='ij'); P = lambda a, b, r=10.: np.stack([r * np.cos(a) * np.cos(b), r * np.cos(a) * np.sin(b), r * np.sin(a)], -1); mY = (1 - np.arcsinh(np.tan(LA)) / pi) / 2; uv = np.stack([(LO / pi + 1) / 2, 1 - (mY - .125) / .625], -1).reshape(-1, 2); k = 361; i = (np.arange(199)[:, None] * k + np.arange(360)).ravel(); M, T, b = _mat('zsh', .9); N, L = T.nodes, T.links; U = N.new('ShaderNodeUVMap'); q = N.new('ShaderNodeTexImage'); q.image = tex(f'{GEO}/mir.jpg', True); L.new(U.outputs[0], q.inputs[0]); h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = 1.25; h.inputs['Value'].default_value = 1.9; L.new(q.outputs[0], h.inputs['Color']); L.new(h.outputs[0], b.inputs['Base Color']); e0 = link(bpy.data.objects.new('ZEM', None)); o = meshnp('shar', P(LA, LO).reshape(-1, 3), np.stack([i, i + 1, i + k + 1, i + k], 1), [M], uv=uv, smooth=True); o.parent = e0
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=9.93); z_ = bpy.context.object; z_.data.materials.append(mt('led', (.72, .76, .80), .7)); z_.parent = e0
    def put_(S_, m, r=.055): Q = []; [Q.extend([tuple(P(np.radians(a0 + (a1 - a0) * u), np.radians(b0 + (b1 - b0) * u), 10.07)) for u in np.linspace(0, 1, 14, endpoint=False)]) for (a0, b0), (a1, b1) in zip(S_, S_[1:])]; o = tube(Q, r, m, 2); o.data.bevel_factor_mapping_end = 'SPLINE'; o.parent = e0; return o
    A_ = [(49.5, 0), (48.7, -6), (40, -22), (28, -45), (19.5, -64), (15, -74), (9.6, -79.6)]; B_ = [(9.6, -79.6), (13, -74), (13.5, -62), (7, -48), (-5, -33), (-18, -36), (-35, -50), (-50, -63), (-56.5, -67), (-52, -78), (-35, -79), (-12, -84), (5, -90), (18, -108), (28, -117.5), (33.6, -118.6)]; a1, a2 = put_(A_, em('mr1', (1, .62, .10), 3.2)), put_(B_, em('mr2', (.10, 1, .50), 3.0)); me = em('mr3', (1, .06, .03), 4); K = []
    for s in (-1, 1): c = P(np.radians(9.2), np.radians(-79.7), 10.16); u_ = P(np.radians(9.2), np.radians(-79.7), 1.); ea = np.array([-math.sin(np.radians(-79.7)), math.cos(np.radians(-79.7)), 0]); no = np.cross(u_, ea); d = (ea + s * no) * .42; o = tube([tuple(c - d), tuple(c + d)], .085, me); o.parent = e0; K.append(o)
    [setattr(ball(tuple(P(np.radians(a), np.radians(b), 10.1)), .15, em('tch', (1, .95, .85), 3)), 'parent', e0) for a, b in ((49.5, 0), (33.6, -118.6))]
    def st(t):
        t1 = .34; a1.data.bevel_factor_end = ss(t, .0, t1); a2.data.bevel_factor_end = max(ss(t, .42, .95), .0001); a2.hide_render = t < .42; [setattr(o, 'hide_render', t < t1) for o in K]; lo_, la_, r = lin(-38, -84, ss(t, 0, .6)), lin(32, -8, ss(t, .1, .7)), lin(27, 31, ss(t, .3, .9)); p = P(np.radians(la_), np.radians(lo_), r); cam(tuple(p), (0, 0, 0), 31)
    return st, .5
@shot
def o_port():                                                                  # порт: кран опускает кусок башни на палубу
    svet_pu(26, -140, .8, col=(1, .84, .64), e=4.6); q = more(1, .5, 5, rep=7); e = sudno(False); bt = dal(worn('bpr', (.50, .48, .44), (.33, .31, .28), .7), (.60, .70, .80), 300, 5000, .7); cu((-77, 60, -1), (80, 900, 8), bt); m = zhelezo(); R = RND(4); KC = [worn(f'kn{i}', c, (.30, .22, .16), .35) for i, c in enumerate(((.55, .07, .04), (.04, .20, .42), (.66, .36, .04), (.08, .30, .18), (.50, .50, .47)))]
    for i in range(9):
        for j in range(4):
            for k in range(R.randint(1, 4)): cu((-66 - j * 3.1 - (j > 1) * 5, -70 + i * 27, 4.4 + 2.6 * k), (2.44, 12.2, 2.59), R.choice(KC))
    for i, (x, y, rz) in enumerate(((16, -80, .05), (-8, -80, .0), (18, -20, .1), (-9, -24, .03), (16, 40, 0), (-8, 38, .05))): leg(seg((1 + i % 3, 1 + i % 2, i % 4), m), x, y, .9, pi / 2 + rz, 6.6)
    zk = dal(mt('krp', (.62, .10, .04), .45, 0, .3), (.60, .70, .80), 300, 5000, .7)
    for y0 in (-8, 120):
        for sx, sy in SGN: tube([(-52 + sx * 9, y0 + sy * 9, 3), (-52 + sx * 9, y0 + sy * 9, 58)], 1.0, zk)
        [tube([(-52 + sx * 9, y0 - 9, z), (-52 + sx * 9, y0 + 9, z)], .7, zk) for sx in (-1, 1) for z in (18, 58)]; [tube([(-90, y0 + s * 4, 59), (34, y0 + s * 4, 59)], .9, zk) for s in (-1, 1)]; [tube([(-90 + i * 8, y0 - 4, 59), (-86 + i * 8, y0 + 4, 59)], .35, zk) for i in range(15)]; tube([(-52, y0, 58), (-52, y0, 84)], .9, zk); [tube([(-52, y0, 84), (x, y0, 59)], .35, zk) for x in (30, -88)]
    F = [fura(-46, -60 + i * 24, pi, 3.1, i, m) for i in range(8)]; b0 = set(sc.objects); g_ = seg((2, 1, 0), m); leg(g_, 0, 0, .9, pi / 2, 0); tr = mt('strp', (.06, .06, .07), .4, 0, .8); [tube([(a, b, 7), (0, 0, 17)], .10, tr) for a, b in ((-4, -7), (4, -7), (-4, 7), (4, 7))]; tube([(0, 0, 17), (0, 0, 58)], .14, tr); G_2 = empt(set(sc.objects) - b0, 'GRZ')
    def st(t): q.time = 1 + t * 3; u = ss(t, -.1, 1.); G_2.location = (lin(-30, 4, ss(t, 0, .7)), -8, lin(26, 8, ss(t, .25, 1.))); cam((lin(62, 52, u), lin(-118, -92, u), lin(16, 24, u)), (lin(-8, -6, u), lin(10, 18, u), lin(24, 18, u)), 21)
    return st, .5
# ---------- ставни: вешаем, а в бурю захлопываем
def _stavni():
    x, y = CEN; S_ = dom_sbor(x, y, 9, 4, 5); sm = worn('stvn', (.055, .20, .30), (.30, .30, .30), .5); L = []
    for j, o in enumerate(S_):
        for s in (-1, 1): b0 = set(sc.objects); cu((-s * .41, 0, 0), (.80, .05, 1.50), sm); [cu((-s * .41, -.035, -.62 + i * .155), (.70, .03, .06), sm, .5) for i in range(9)]; e = empt(set(sc.objects) - b0, 'ST'); e.location = (o.location.x + s * .84, y - .22, o.location.z + 1.68); L.append((e, s, j))
    return x, y, L
@shot
def st_stavni():                                                               # на окна ставят стальные ставни, зачем — пока не говорим
    svet_br(36, -128); zemlya(); x, y, L = _stavni()
    def st(t):
        for e, s, j in L: q = ss(t, .010 * j, .010 * j + .22); e.scale = (max(q, .001),) * 3; e.rotation_euler = (0, 0, s * lin(.2, 2.95, ss(t, .010 * j + .10, .010 * j + .45)))
        u = ss(t); cam((x - lin(9, 6.5, u), y - lin(9, 8, u), lin(6, 8, u)), (x - .5, y, lin(8.6, 9.4, u)), 24, 11, 8)
    return st, .55
@shot
def v_okna():                                                                  # буря: те самые ставни захлопываются одна за другой
    pyl_svet(); zemlya(gorod=False); x, y, L = _stavni(); burya_(y + 60, 130, 1., 4, .62).set(y + 60, 140, x); F2 = burya_(y - 3, 40, .55, 13, .6); R = RND(2); A_ = {j: R.uniform(.05, .55) for _, _, j in L}
    def st(t):
        for e, s, j in L: q = min(max((t - A_[j] - .015 * (s > 0)) / .10, 0), 1); e.rotation_euler = (0, 0, s * lin(2.95 + .10 * math.sin(t * 60 + j), 0, q * q))
        F2.set(y - 3, 42, x + lin(-26, 26, t)); j_ = .05 * math.sin(t * 40); u = ss(t); cam((x - lin(9, 5, u) + j_, y - lin(10, 8.4, u), lin(4, 7, u) + j_), (x - .5, y, lin(8.2, 9.2, u)), 22, roll=.02 * math.sin(t * 13))
    return st, .6
@shot
def p_dyuny():                                                                 # «с песком проблем нет»: экскаватор черпает у подножия отвала, за ним горы породы до горизонта
    _svi(24, -140); x, y = g2i(900, 760); zemlya(c=(x, y), flat=None); W = [(585, 175, 9., .4), (566, 150, 8., 2.2)]; [glb1('ekskav', *g2i(e, n), h, r, zz(*g2i(e, n)) - .2) for e, n, h, r in W]; R = RND(3); pe = gmat('pesk', 'gravelly_sand', (.50, .36, .22), (.62, .47, .30), .5) if 0 else mt('pesk', (.60, .44, .27), .9, 0, 0, .3, 4, .1)
    for e, n, r in ((556, 196, 13), (604, 152, 11), (540, 172, 8)):
        X, Y = g2i(e, n); V, F = [], []; N = 40; L = 9
        for j in range(L + 1):
            q = j / L
            for i in range(N): w = 2 * pi * i / N; rr = r * (1 - q) * (1 + .10 * math.sin(3 * w + r) + .05 * math.sin(7 * w + j)); px, py = X + rr * math.cos(w), Y + rr * math.sin(w); V.append((px, py, zz(px, py) - .5 + r * .62 * (q - .12 * math.sin(pi * q)) + R.uniform(-.12, .12)))
        for j in range(L):
            for i in range(N): k = (i + 1) % N; F.append((j * N + i, j * N + k, (j + 1) * N + k, (j + 1) * N + i))
        mesh('kucha', V, F, pe, True)
    def st(t): u = ss(t, -.1, 1.1); p = g2i(lin(520, 548, u), lin(120, 112, u)); q = g2i(655, 232); cam((*p, zz(*p) + lin(5, 21, u)), (*q, zz(*q) + 12), 23)
    return st, .4

# ---------- ремонт посёлка
@shot
def i_remont():                                                                # та же улица: волна ремонта, дома один за другим становятся новыми
    _svi(28, -125, .78); P = [np.array(p) for p in _ulica()]; a, b = (P[0], P[-1]) if P[0][1] < P[-1][1] else (P[-1], P[0]); d = (b - a) / np.hypot(*(b - a)); n_ = np.array([-d[1], d[0]]); c = a + d * 30
    u_ = lambda e, n: float((np.array(g2i(e, n)) - a) @ d); v_ = lambda e, n: float((np.array(g2i(e, n)) - a) @ n_); K = 11; bin_ = lambda e, n: int(min(max((u_(e, n) - 30) / 19, 0), K - 1)); bl = lambda e, n: abs(v_(e, n)) < 62 and -40 < u_(e, n) < 320
    zemlya(c=tuple(c), flat=None, gorod=False); doma_(False, lambda e, n: not bl(e, n)); dorogi_(False); kusty_(); O_ = [[doma_(q, lambda e, n, i=i: bl(e, n) and bin_(e, n) == i) for q in (False, True)] for i in range(K)]; am = asf('asn', .85); hw = 3.5; N_ = []; gz = gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25); bo = mt('borg', (.60, .57, .52), .8); ln_ = mt('razn', (.82, .80, .74), .6); R = RND(4); Jk, Is = _krona()
    for i in range(K):
        b0 = set(sc.objects); U = np.linspace(30 + 19 * i - (40 if i == 0 else 0), 49 + 19 * i, 8)
        def lenta_(v0, v1, dz, m): V = []; hh = lambda u: max(zz(*(a + d * u + n_ * v)) for v in (-3.5, 0, 3.5)); [V.extend([(*(a + d * u + n_ * v0), hh(u) + dz), (*(a + d * u + n_ * v1), hh(u) + dz)]) for u in U]; mesh('ln', V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(len(U) - 1)], m, False)
        lenta_(hw, -hw, .17, am); [lenta_(s * hw + (.25 if s > 0 else 0), s * hw - (.25 if s < 0 else 0), .26, bo) for s in (-1, 1)]; [lenta_(max(s * 3.9, s * 8.8), min(s * 3.9, s * 8.8), .20, gz) for s in (-1, 1)]; [lenta_(.08, -.08, .185, ln_)]
        for s in (-1, 1): p = a + d * (38 + 19 * i) + n_ * s * 6.3; o = link(bpy.data.objects.new('dr', R.choice(Is + Jk))); q = np.array(o.bound_box); h = R.uniform(5, 7.5); k = h / np.ptp(q[:, 2]); o.scale = (k,) * 3; o.location = (*p, zz(*p) - q[:, 2].min() * k); o.rotation_euler = (0, 0, R.uniform(0, 6))
        N_.append([o for o in sc.objects if o not in b0])
    KU = [o for o in sc.objects if o.name.startswith('ku')]; KU = [(o, float((np.array(o.location[:2]) - a) @ d), float((np.array(o.location[:2]) - a) @ n_)) for o in KU]; KU = [(o, u) for o, u, v in KU if abs(v) < 9 and -20 < u < 250]; PF = [Puffs(10, (.72, .58, .44), .55, i) for i in range(K)]
    def st(t):
        sc.cycles.transparent_max_bounces = 60
        for i in range(K):
            q = t - .30 - .048 * i; on = q > 0; O_[i][0].hide_render = on; O_[i][1].hide_render = not on; k = ss(q, 0, .10); O_[i][1].scale = (1, 1, 1); O_[i][1].location.z = -1.2 * (1 - k) if on else 0; [setattr(o, 'hide_render', not on) for o in N_[i]]; p = a + d * (40 + 19 * i); PF[i].at((p[0], p[1], zz(*p) + 1), (q + .05) * 3.2, 5, 15)
        for o, u in KU: o.hide_render = t > .30 + .048 * max(0, (u - 30) / 19)
        u = ss(t, -.2, 1.15); p = c + d * lin(0, 16, u) + n_ * lin(-1.6, .6, u); q = c + d * 110; cam((p[0], p[1], zz(*p) + lin(1.5, 4.6, u)), (q[0], q[1], zz(*q) + lin(5, 2.5, u)), 19)
    return st, .5

# ---------- закат над посёлком, договор, облёт, город целиком
@shot
def i_zakat():                                                                 # посёлок на закате, длинные тени
    svet_pu(10, -150, .85, 'qwantani_sunset_puresky', (1, .60, .34), 5.2); x, y = g2i(480, -230); zemlya(c=(x, y), flat=None); z = zz(x, y)
    def st(t): u = ss(t, -.1, 1.1); a = lin(-1.15, -1.75, u); r = lin(520, 430, u); cam((x + r * math.cos(a), y + r * math.sin(a), z + lin(150, 95, u)), (x, y + 90, z + 10), 22)
    return st, .4
@shot
def i_kredit():                                                                # договор на капоте-ящике: ручка подписывает, штамп «одобрено»
    _svi(36, -125, .8); X, Y = g2i(560, -560); zemlya(c=(X, Y), flat=None); z = zz(X, Y); br = worn('brus2', (.24, .15, .085), rnd=.25); [cu((X, Y + (i - 2.5) * .125, z + .60), (1.1, .118, .03), br) for i in range(6)]; cu((X, Y, z + .29), (1.0, .68, .58), br); zhizn_((X, Y - 3), (X, Y + 40), 110, 110, 0, 1.6, 8, 6)
    w, h = .50, .707; e = link(bpy.data.objects.new('DG', None)); bu = list_(w, h, kmat('dgv', 'dogovor', .75), 0., -w / 2); cu_ = cu((0, 0, -.004), (w, h, .006), mt('bumt', (.72, .68, .58), .85)); S_ = list_(.30, .14, kmat('odo', 'odobr', .6, True), .0012, -.15); [setattr(o, 'parent', e) for o in (bu, cu_, S_)]; e.location = (X, Y, z + .624); e.rotation_euler = (0, 0, .06); S_.location = (.085, -.262, 0); S_.rotation_euler = (0, 0, .16)
    ch = mt('chrn', (.01, .02, .12), .4); PT = [(-.19 + .16 * u + .012 * math.sin(u * 19), -.268 + .030 * math.sin(u * 27) * (1 - .6 * u) + .012 * u, .0016) for u in np.linspace(0, 1, 90)]; pd = tube(PT, .0022, ch); pd.parent = e; pd.data.bevel_factor_mapping_end = 'SPLINE'; b0 = set(sc.objects); tube([(0, 0, 0), (0, 0, .022)], .003, mt('pz', (.7, .5, .2), .25, 0, 1)); tube([(0, 0, .022), (0, 0, .19)], .0095, mt('prk', (.02, .04, .12), .25)); tube([(0, 0, .10), (0, 0, .11)], .0105, mt('pz', (.7, .5, .2), .25, 0, 1)); RU = empt(set(sc.objects) - b0, 'RU'); RU.parent = e
    wd = worn('shd', (.30, .17, .08), rnd=.1); b0 = set(sc.objects); cu((0, 0, .03), (.30, .14, .05), wd); tube([(0, 0, .05), (0, 0, .15)], .022, wd); ball((0, 0, .17), .042, mt('shk', (.45, .04, .03), .35)); SH_ = empt(set(sc.objects) - b0, 'SHT'); SH_.parent = e; a1, a2, a3 = .18, .58, .76
    def st(t):
        q = ss(t, a1, a2); pd.data.bevel_factor_end = max(q, .0001); pd.hide_render = t < a1; i = min(int(q * 89), 89); p = PT[i]; k = (1 - ss(t, 0, a1)) + ss(t, a2, a2 + .12); RU.location = (p[0] + .25 * k, p[1] - .1 * k, p[2] + .35 * k); RU.rotation_euler = (.35, .55, 0); d = min(abs(t - a3) / .12, 1); SH_.location = (.085, -.262, .004 + .5 * d ** 1.5); SH_.rotation_euler = (0, 0, .16); [setattr(o, 'hide_render', abs(t - a3) > .12) for o in SH_.children]; S_.hide_render = t < a3
        u = ss(t, -.05, 1.05); cam((X + lin(-.12, .10, u), Y - lin(.78, .62, u), z + lin(1.52, 1.34, u)), (X + lin(0, .02, u), Y - lin(.02, .10, u), z + .62), lin(27, 30, u), 9)
    return st, .5
@shot
def i_oblet():                                                                 # облёт: весь посёлок, горы и карьер
    _svi(30, -140); x, y = g2i(330, -60); zemlya(c=(x, y), flat=None); z = zz(x, y)
    def st(t): u = ss(t, -.1, 1.1); a = lin(-2.35, -1.75, u); r = 560; cam((x + r * math.cos(a), y + r * math.sin(a), z + lin(165, 205, u)), (x + 20, y + 80, z + 10), 21)
    return st, .4
@shot
def o_gorod():                                                                 # новый город с башней, за ним отремонтированный посёлок, карьер и горы
    svet_pu(30, -150, .8, col=(1, .88, .70), e=4.8); zemlya(); kvartal(); Bsh(zhelezo())
    def st(t): u = ss(t, -.1, 1.1); cam((CEN[0] + lin(-330, 260, u), CEN[1] - lin(430, 800, u), lin(120, 330, u)), (CEN[0], CEN[1] + lin(60, 260, u), lin(120, 70, u)), 20)
    return st, .4

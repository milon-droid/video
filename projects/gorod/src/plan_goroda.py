# Наш город на движке Алматы (bashnya/src/almaty.py): вместо карты OSM — свой план. Сборка один раз: план gorod2_sbor → $B/gorod_s/gorod.blend
GD = f'{B}/gorod_s'; os.makedirs(GD, exist_ok=True)
def _pl(r, a): return (CEN[0] + r * math.cos(a), CEN[1] + r * math.sin(a))
RAD = [math.radians(-90 + 45 * i) for i in range(8)]; RNG = (182., 282., 392.)           # лучи-бульвары и кольца
def plan_elements():
    R = random.Random(11); E = []; way = lambda L, **t: E.append(dict(type='way', geometry=L, tags=t))
    circ = lambda r, n=96: [_pl(r, a) for a in np.linspace(0, 2 * pi, n + 1)]
    way(circ(96, 64), place='square', name='Площадь Республики')
    for r, k in zip(RNG, ('tertiary', 'secondary', 'tertiary')): way(circ(r), highway=k)
    for i, a in enumerate(RAD): way([_pl(r, a) for r in np.linspace(182, 400 if i else 1500, 12 if i else 50)], highway='secondary' if i % 2 == 0 else 'tertiary')
    for i in range(8): a = RAD[i] + pi / 8; way([_pl(r, a) for r in np.linspace(98, 176, 5)], highway='footway'); way([_pl(r, a) for r in np.linspace(188, 276, 5)], highway='footway')
    def arc(r0, r1, a0, a1, lv, name='', n=7): way([_pl(r1, a) for a in np.linspace(a0, a1, n)] + [_pl(r0, a) for a in np.linspace(a1, a0, n)] + [_pl(r1, a0)], building='yes', **{'building:levels': str(lv), 'name': name})
    def park(r0, r1, a0, a1, n=12): way([_pl(r1, a) for a in np.linspace(a0, a1, n)] + [_pl(r0, a) for a in np.linspace(a1, a0, n)] + [_pl(r1, a0)], leisure='park')
    for q, (r0, r1) in enumerate(((196, 270), (296, 380))):
        for i in range(8):
            a0, a1 = RAD[i] + 13 / r0, RAD[i] + pi / 4 - 13 / r0; park(r0, r1, a0, a1)
            if q == 0 and i in (1, 5): arc(r0 + 24, r0 + 48, a0 + .10, a1 - .10, 2, n=10); continue                      # школа и рынок с садом
            lv = R.choice((5, 7, 9, 9)) + q * R.choice((0, 2, 5)); w = (a1 - a0); k = 2 + q
            for j in range(k): arc(r0 + 2, r0 + 15, a0 + w * (j + .06) / k, a0 + w * (j + .94) / k, lv - (j % 2) * 2, 'Бизнес' if (i * 3 + j + q) % 9 == 4 else '')
            for j in range(k): arc(r1 - 15, r1 - 2, a0 + w * (j + .06) / k, a0 + w * (j + .94) / k, lv + (j % 2) * 2)
            for s in (a0, a1): d = 13 / ((r0 + r1) / 2); arc(r0 + 24, r1 - 24, s if s == a0 else s - d, s + d if s == a0 else s, R.choice((4, 5)), n=2)
    return E
_pm = [None]
def palma_me(h=10.):                                                           # сетка пальмы в метрах, одна на все копии
    if not _pm[0]: o = glb1('palma', 0, 0, h, 0); bpy.context.view_layer.update(); me = o.data.copy(); me.transform(o.matrix_world); bpy.data.objects.remove(o); me.name = 'palma_m'; _pm[0] = me
    return _pm[0]
def gorod2_blend():
    import inspect; t = open(f'{BSRC}/almaty.py').read(); t = t[t.index('def gorod_blend():'):t.index('def razm(')]
    def rep(a, b): nonlocal t; assert a in t, a; t = t.replace(a, b)
    rep("json.load(open(f'{GD}/osm.json'))['elements']", 'plan_elements()'); rep('sp = elka()', 'sp = palma_me()'); rep("if y > 95 and R.random() < .45: KU[1].append((x, y, R.uniform(.7, 1.25)", "if R.random() < .62: KU[1].append((x, y, R.uniform(.7, 1.25)"); rep('for _ in range(3400)', 'for _ in range(0)'); rep('for _ in range(16000)', 'for _ in range(0)')
    i = t.index("zm = dal(gmat('dvor'"); t = t[:i] + "zm = dal(mt('dvor_s', (.42, .31, .20), .95, 0, 0, .5, 1.2, .04), a=300, b=9000, k=.8); " + t[t.index("mesh('zem', "):]; i = t.index("mesh('zem', "); j = t.index('\n', i); t = t[:i] + "krug(CEN[0], CEN[1], .01, 404, zm, .0)" + t[j:]; rep("if y < 1400 and -1290 < x < 1190: continue", "pass"); rep("meshnp('yug', FV, FF2, FF + [M_[7]], FM, FU)", "pass"); rep('for p in g]; k = t.get', 'for p in g]; k = t.get'); rep("not (abs(u) < 82 and abs(v) < 82)", "math.hypot(u, v) > 184"); rep("and not (abs(x) < 95 and -45 < y < 60)", "")
    g = dict(globals()); g['meshnp'] = lambda n, V, F, *a, **k: meshnp(n, V, F, *a, **k) if len(V) and len(F) else link(bpy.data.objects.new(n, bpy.data.meshes.new(n))); g['geo'] = lambda p: (float(p[0]), float(p[1])); exec(t, g); g['gorod_blend']()
@shot
def gorod2_sbor(): gorod2_blend(); sys.stdout.flush(); os._exit(0)

# ---------- пять главных домов вокруг двора: те же панельные дома с балконами, но каждый отдельно, чтобы ставить, поднимать и раздвигать
_D5 = {}
def dom5_me(i, lv, w=46., d=14.):                                              # дом по центру, фасадом к -y; сетка одна на вариант
    if (i, lv) not in _D5:
        K = Korob(); h = lv * 3.05 + 1.2; q = [(-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2), (-w / 2, -d / 2)]; b0 = set(sc.objects); R = random.Random(i * 7 + 2); dom_panel(K, R, q, h, lv, (0, 1, 4, 2, 0)[i % 5])
        for x in (-15, 0, 14): K.add((x, 0), (1, 0), -1.4, 1.4, -1.2, 1.2, h, h + R.uniform(1.6, 2.8), (3, 0, 10)[i % 3])
        [K.add((x, -3.5), (1, 0), -.9, .9, -.5, .5, h, h + .9, 10) for x in (-20, -9, 7, 19)]; K.mesh('d5', mat_doma_()); ploskie([q], h - .02, dal(mt('kry5', (.22, .19, .16), .85, 0, 0, .3, .5, .03), a=300, b=9000, k=.8), 'kr5'); bpy.context.view_layer.update(); N_ = [o for o in sc.objects if o not in b0]; _D5[(i, lv)] = slit(N_); [bpy.data.objects.remove(o) for o in N_]
    return _D5[(i, lv)]
_MD = []
def mat_doma_():
    if not _MD: _MD.extend(mat_doma())
    return _MD
def gorod2(gr=True):                                                           # поставить весь город вокруг площади
    with bpy.data.libraries.load(f'{GD}/gorod.blend') as (f, t): t.objects = f.objects
    [link(o) for o in t.objects if o]; return t.objects

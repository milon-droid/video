# Вокзал: Сент-Панкрас по слоям, перрон Кингс-Кросс, стена, подвал с бочками, станция Готленд
KRPM = lambda: mm('krp', lambda: img('krp', 'red_brick_03', .42, (1.0, .74, .62), .25, bump=.8)); KAMB = lambda: mm('kamb', lambda: _mat('kamb', .8, (.66, .58, .44))[0]); SLA = lambda: mm('sla', lambda: img('sla', 'roof_slates_03', .30, (.62, .66, .74), .2, bump=.8)); STEK = lambda: mm('stek', lambda: _mat('stek', .12, (.02, .028, .04))[0])
def okno(b, cx, z0, w, h, y=0, ax=None, gl='stek', fr=.16):                          # стрельчатое окно: рамка светлым камнем, стекло чуть глубже
    ax = ax or (lambda u, v, z: (cx + u, y - v, z0 + z)); hs = h - w * .85; A_ = [(-w / 2, 0), (-w / 2, hs)] + [(w / 2 - w * math.cos(a), hs + w * math.sin(a)) for a in np.linspace(.0, pi / 3, 6)[1:]] ; A_ = A_ + [(-u, z) for u, z in A_[-2::-1]]
    k = lambda P, e: [(u + e * (1 if u > 0 else -1 if u < 0 else 0), z + (e if z > 0 else -0)) for u, z in P]; O_ = k(A_, fr)
    b.q(gl, [ax(u, .03, z) for u, z in A_], [(u, z) for u, z in A_])
    for (p, q), (r, s) in zip(zip(A_, A_[1:]), zip(O_, O_[1:])): b.q('kamb', [ax(p[0], .16, p[1]), ax(q[0], .16, q[1]), ax(s[0], .16, s[1]), ax(r[0], .16, r[1])], [(0, 0), (1, 0), (1, 1), (0, 1)]); b.q('kamb', [ax(p[0], .03, p[1]), ax(q[0], .03, q[1]), ax(q[0], .16, q[1]), ax(p[0], .16, p[1])], [(0, 0), (1, 0), (1, 1), (0, 1)])
    b.box('kamb', ax(0, .10, -.10), (w + .5, .30, .20)); b.box('kamb', ax(0, .07, hs / 2), (.09, .08, hs))
def shpil(b, x, y, z, w, h, m='sla', d=None):                                       # шатёр с крестоцветом
    d = d or w; P = [(x - w / 2, y - d / 2, z), (x + w / 2, y - d / 2, z), (x + w / 2, y + d / 2, z), (x - w / 2, y + d / 2, z)]; t = (x, y, z + h)
    for p, q in zip(P, P[1:] + P[:1]): L_ = math.dist(p, q); b.q(m, [p, q, t], [(0, 0), (L_, 0), (L_ / 2, h)])
    b.box('kamb', (x, y, z + h + .3), (.18, .18, 1.2))
def chasy(b, x, y, z, r, rz=0):                                                    # часы на башне
    ca, sa = math.cos(rz), math.sin(rz); g = lambda u, v, w: (x + u * ca + v * sa, y + u * sa - v * ca, z + w); C_ = [(r * math.cos(a), r * math.sin(a)) for a in np.linspace(0, 2 * pi, 25)[:-1]]; b.q('kamb', [g(u * 1.14, .06, v) for u, v in C_], [(0, 0)] * 24); b.q('bel_', [g(u, .12, v) for u, v in C_], [(0, 0)] * 24)
    for a, l, w_ in ((.5, .85, .09), (2.2, .60, .13)): dx, dz = math.cos(a), math.sin(a); b.q('cher', [g(-dz * r * w_, .16, dx * r * w_), g(dx * r * l, .16, dz * r * l), g(dz * r * w_, .16, -dx * r * w_)], [(0, 0)] * 3)
    for i in range(12): a = i * pi / 6; dx, dz = math.cos(a), math.sin(a); p, q = r * .80, r * .95; e = r * .03; b.q('cher', [g(dx * p - dz * e, .15, dz * p + dx * e), g(dx * p + dz * e, .15, dz * p - dx * e), g(dx * q + dz * e, .15, dz * q - dx * e), g(dx * q - dz * e, .15, dz * q + dx * e)], [(0, 0)] * 4)
def pankras(gl=None):                                                              # гостиница Мидленд: крыло 84 м, западная башня, часовая башня; слои стройки
    MT['krp'], MT['kamb'], MT['sla'], MT['stek'] = KRPM(), KAMB(), SLA(), gl or STEK(); MT['bel_'] = mm('blk', lambda: _mat('blk', .6, (.80, .78, .70))[0]); MT['cher'] = mm('che', lambda: _mat('che', .5, (.02, .02, .02))[0]); S_ = []; X0, X1, D = -40., 34., 13.; ET = [(0, 6.0), (6.0, 5.0), (11., 4.6), (15.6, 4.2)]
    def sl(nm, f): b = MB2(); f(b); S_.append((nm, b.done('pk')))
    for i, (z, h) in enumerate(ET):
        def f(b, i=i, z=z, h=h):
            b.box('krp', ((X0 + X1) / 2, D / 2, z + h / 2), (X1 - X0, D, h)); b.box('kamb', ((X0 + X1) / 2, -.10, z + h - .16), (X1 - X0, .36, .32)); b.box('kamb', ((X0 + X1) / 2, -.04, z + h * .42), (X1 - X0, .14, .16)); n = 14
            for k in range(n):
                x = X0 + (k + .5) * (X1 - X0) / n
                if i == 0: okno(b, x, .5, 3.0, 4.7, 0, fr=.26)
                else: [okno(b, x + s * .95, z + .7, 1.25, h - 1.5, 0) for s in (-1, 1)]
                if k % 2 == 0: b.box('krp', (x - (X1 - X0) / n / 2, -.45, z + h / 2), (.7, .9, h))
        sl(f's{i}', f)
        def g(b, i=i, z=z, h=h):                                                   # башни растут вместе со стенами
            for x, w in ((-34, 10.5), (39.5, 11.)):
                b.box('krp', (x, 3.0, z + h / 2), (w, w, h)); b.box('kamb', (x, 3.0, z + h - .16), (w + .4, w + .4, .32))
                for sx in (-1, 1): b.box('krp', (x + sx * (w / 2 - .4), 3 - w / 2 - .2, z + h / 2), (1.3, 1.1, h))
                [okno(b, x + s * 1.7, z + .7, 1.7, h - 1.5, 3 - w / 2) for s in (-1, 1)]
        sl(f't{i}', g)
    zt = 19.8
    def kr(b):                                                                     # крутая сланцевая крыша, слуховые окна, трубы
        r = 9.5; b.q('sla', [(X0, 0, zt), (X1, 0, zt), (X1, D / 2, zt + r), (X0, D / 2, zt + r)], [(0, 0), (X1 - X0, 0), (X1 - X0, 11), (0, 11)]); b.q('sla', [(X1, D, zt), (X0, D, zt), (X0, D / 2, zt + r), (X1, D / 2, zt + r)], [(0, 0), (X1 - X0, 0), (X1 - X0, 11), (0, 11)])
        for k in range(7): x = X0 + 5 + (k + .5) * 9.2; b.box('krp', (x, 1.2, zt + 1.7), (3.0, 3.0, 3.4)); b.q('krp', [(x - 1.6, -.32, zt + 3.4), (x + 1.6, -.32, zt + 3.4), (x, -.32, zt + 6.2)], [(0, 0), (3.2, 0), (1.6, 2.8)]); okno(b, x, zt + .5, 1.3, 2.7, -.3); [b.q('sla', [(x + s * 1.8, -.5, zt + 3.2), (x, -.5, zt + 6.4), (x, 4.6, zt + 6.4), (x + s * 1.8, 2.6, zt + 3.2)][::s], [(0, 0), (0, 3), (4, 3), (4, 0)][::s]) for s in (-1, 1)]; b.box('kamb', (x, -.4, zt + 6.9), (.16, .16, 1.0))
        for x in np.arange(X0 + 9.6, X1 - 4, 9.2): b.box('krp', (x, D / 2, zt + 8.5), (1.2, 3.6, 7.5)); b.box('kamb', (x, D / 2, zt + 12.2), (1.5, 3.9, .3)); [b.box('krp', (x, D / 2 + q, zt + 12.9), (.5, .5, 1.2)) for q in (-1.2, 0, 1.2)]
    sl('kr', kr)
    def zb(b):                                                                     # западная башня: верх с четырьмя башенками
        x, w = -34, 10.5; b.box('krp', (x, 3, zt + 5), (w, w, 10)); b.box('kamb', (x, 3, zt + 10), (w + .7, w + .7, .5)); [okno(b, x + s * 1.9, zt + 1.4, 2.0, 7.2, 3 - w / 2, fr=.24) for s in (-1, 1)]; shpil(b, x, 3, zt + 10.2, w - 1.4, 13); [(b.box('krp', (x + sx * (w / 2 - .5), 3 + sy * (w / 2 - .5), zt + 6), (1.9, 1.9, 13)), shpil(b, x + sx * (w / 2 - .5), 3 + sy * (w / 2 - .5), zt + 12.5, 2.1, 5.5)) for sx in (-1, 1) for sy in (-1, 1)]
    sl('zb', zb)
    def cb(b):                                                                     # часовая башня
        x, w = 39.5, 11.; b.box('krp', (x, 3, zt + 12), (w - .8, w - .8, 24)); [b.box('kamb', (x, 3, zt + q), (w - .3, w - .3, .4)) for q in (.2, 7.5, 14.5, 24)]; [okno(b, x + s * 2.0, zt + 1.4, 1.9, 5.4, 3 - w / 2 + .4, fr=.22) for s in (-1, 1)]; [okno(b, x + s * 2.0, zt + 8.6, 1.9, 5.2, 3 - w / 2 + .4, fr=.22) for s in (-1, 1)]; [okno(b, 0, 0, 1.9, 5.2, ax=lambda u, v, z, s=s, q=q: (x - w / 2 + .4 - v, 3 + s * 2 - u, zt + q + z), fr=.22) for s in (-1, 1) for q in (1.4, 8.6)]
        chasy(b, x, 3 - w / 2 + .4, zt + 19.2, 3.1); chasy(b, x - w / 2 + .4, 3, zt + 19.2, 3.1, -pi / 2)
    sl('cb', cb)
    def cs(b):
        x, w = 39.5, 11.; shpil(b, x, 3, zt + 24.2, w - 1.6, 19); [(b.box('krp', (x + sx * (w / 2 - .9), 3 + sy * (w / 2 - .9), zt + 25.5), (1.9, 1.9, 5)), shpil(b, x + sx * (w / 2 - .9), 3 + sy * (w / 2 - .9), zt + 28, 2.1, 6.5)) for sx in (-1, 1) for sy in (-1, 1)]; [(b.q('kamb', [(x - 1.1, 3 - w / 2 + 1.2, zt + 24.4), (x + 1.1, 3 - w / 2 + 1.2, zt + 24.4), (x, 3 - w / 2 + 1.2, zt + 28.6)], [(0, 0)] * 3)) for _ in (0,)]
    sl('cs', cs); return S_
def ulitsa(mokr=.35):                                                              # улица перед вокзалом: мостовая, тротуар, фонари
    MT['plt'] = mm('plt', lambda: img('plt', 'concrete_wall_004', .30, (.42, .40, .37), .3, rough=mokr + .25)); m = mm('asf', lambda: img('asf', 'brown_mud_dry', .5, (.30, .31, .34), .15, bump=.3, rough=mokr + .1)); mesh('zem', [(-300, -160, -.12), (300, -160, -.12), (300, 300, -.12), (-300, 300, -.12)], [(0, 1, 2, 3)], m, False, uv=[(-300, -160), (300, -160), (300, 300), (-300, 300)]); MT['lnp_'] = emi('lnp_', (1, .74, .42), 9); b = MB2(); b.box('plt', (0, -4, -.02), (120, 7, .24)); b.done('tro'); f = mm('fer', lambda: _mat('fer', .45, (.03, .04, .04))[0]); [(rod((x, -7, .1), (x, -7, 4.2), .07, f), bxx((x, -7, 4.5), (.34, .34, .5), emi('fnr', (1, .78, .45), 3))) for x in range(-48, 60, 12)]
    R = random.Random(2); d = mm('dmk', lambda: _mat('dmk', .9, (.16, .13, .115))[0]); [bxx((x + R.uniform(-3, 3), 60 + 26 * r, 6), (R.uniform(12, 20), 14, R.uniform(14, 24) + 5 * r), d) for r in range(3) for x in range(-150, 160, 17)]
@shot
def v7():                                                                          # стройка Сент-Панкраса: этаж за этажом, башни, часы
    day(.72, -115, 36); ulitsa(); S_ = pankras(); sl = sloi(S_, .02, .80); g = brig([('mol', -20, -3.2, .1, pi), ('idi', -30, -5.2, .1, pi / 2), ('sto', -14, -5.6, .1, 2.6), ('kir', 0, -3.4, .1, pi), ('idi', 10, -5.0, .1, -pi / 2), ('sto', 18, -4.4, .1, -2.4)], 4)
    def step(t): e = ss(t); cam((-50 + 40 * e, -58 - 4 * e, 5 + 11 * e), (-6 + 10 * e, 3, 11 + 14 * e), 24 - 2 * e); sl(t); g(t)
    return step, .3
@shot
def v9():                                                                          # чугунный шар качается у фасада, людям не по себе
    globals()['HZ'] = (.40, .42, .45); sky('overcast_soil_puresky', .75, 60, 6, (.85, .92, 1.05)); sun(-115, 34, 5.5, (1, .84, .64), .06); ulitsa(.12); pankras(); k = mm('krn', lambda: krm('krn', (.55, .33, .02), .45, .1)); c = CHER(); s = STAL(); e = link(bpy.data.objects.new('shar', None)); q = [ball_((0, 0, -21), (1.5, 1.5, 1.5), 'shr') if 'shr' in MT else None]
    if q[0] is None: MT['shr'] = _mat('shr', .5, (.035, .032, .030), .6)[0]; bpy.ops.mesh.primitive_uv_sphere_add(radius=1.5, segments=40, ring_count=24, location=(0, 0, -21)); q[0] = bpy.context.object; q[0].data.materials.append(MT['shr']); q[0].data.polygons.foreach_set('use_smooth', [True] * len(q[0].data.polygons))
    q[0].parent = e; rod((0, 0, 0), (0, 0, -19.6), .07, c).parent = e; e.location = (6, -13, 33); bxx((26, -20, 1.6), (6.5, 4, 2.0), k); [bxx((26, -20 + y, .55), (7.4, .8, 1.1), c) for y in (-2, 2)]; [rod((24 + a, -20 + b_, 2.6), (6 + a * .3, -13 + b_ * .3, 33), .11, k) for a in (-.7, .7) for b_ in (-.7, .7)]; [rod((24 - 18 * u - .7, -20 + 7 * u - .7, 2.6 + 30.4 * u), (24 - 18 * (u + .08) + .5, -20 + 7 * (u + .08) + .5, 2.6 + 30.4 * (u + .08)), .06, k) for u in np.arange(0, .92, .08)]
    M_ = [Ch(i, x, y, 0, pi + r, 1.) for i, (x, y, r) in enumerate(((-7, -17, .3), (-5.4, -18, -.1), (-3.9, -16.6, .2), (-8.6, -18.4, .5), (-2.2, -18.3, -.3)))]
    def step(t): e.rotation_euler = (.30 * math.sin(t * 4.2 - 1.2), 0, 0); cam((-11 + 3 * t, -28 + 2 * t, 1.9), (2 + 1.5 * t, -4, 10.5), 21); [m.pose(sh=(.3 + 2.0 * (i % 2 == 0) * ss(t, .1, .3), .3), el=(.4, .5), lean=.03 * math.sin(t * 14 + i)) for i, m in enumerate(M_)]
    return step, .4
@shot
def v8():                                                                          # подвал: чугунные колонны, между ними ровно входят бочки
    globals()['HZ'] = (.03, .025, .02); sky('mud_road_puresky', .03, 40, 5); MT['pol'] = mm('pol', lambda: img('pol', 'old_stone_wall', .30, (.50, .46, .42), .3, rough=.6)); MT['krp'] = KRPM(); b = MB2(); b.box('pol', (0, 12, -.1), (40, 50, .2)); b.box('krp', (0, 12, 4.6), (40, 50, .3)); b.done('po'); zh = mm('zhz', lambda: krm('zhz', (.34, .33, .30), .5, .1)); BO = lib_('wine_barrel_01', lambda s: True); d = max(max(abs(q) for q in v.co) for me in BO for v in me.vertices)
    for i in range(-3, 4):
        for j in range(8): x, y = i * 3.6, j * 3.6 - 6; rod((x, y, 0), (x, y, 4.2), .20, zh); rod((x, y, 0), (x, y, .25), .34, zh); rod((x, y, 3.9), (x, y, 4.45), .42, zh); (j % 2 == 0) and lamp((x + 1.8, y + .3, 3.7), 170, (1, .66, .34), .12)
        rod((i * 3.6, -8, 4.4), (i * 3.6, 24, 4.4), .16, zh)
    def bochka(x, y, z=0, s=.62): e = link(bpy.data.objects.new('bk', None)); [setattr(put_b(me), 'parent', e) for me in BO]; e.scale = (s / d * 1.9,) * 3; e.location = (x, y, z); return e
    put_b = lambda me: link(bpy.data.objects.new('b', me)); L = []
    for j in range(7):
        for i in (-3, -2, -1, 0, 1, 2):
            for k in (-1.05, 0, 1.05): L.append((bochka(i * 3.6 + 1.8 + k, j * 3.6 - 4.2), i * 3.6 + 1.8 + k, j * 3.6 - 4.2, (j * 6 + (i + 3) + k * .3) / 44))
    m = Ch(1, -1.0, -6.6, 0, pi - .3, 1.); m2 = Ch(3, 2.4, -5.2, 0, pi + .5, 1.)
    def step(t):
        cam((-3.4 + 2.6 * t, -10.5 + 1.8 * t, 1.55 + .5 * t), (-.2 + .8 * t, 4, 1.45), 22)
        for o, x, y, p in L: on, dz = upal(t * 1.25, .02 + .72 * p); vid([o] + list(o.children), on); o.location = (x, y, dz * .3)
        m.pose(**karp(t * 3)); m2.pose(sh=(.9, .9), el=(1.0, 1.0), lean=.12 + .04 * math.sin(t * 8))
    return step, .9
SHRI = [None]
def tekst(s, h, p, rx=pi / 2, rz=0, m=None, d=.02, al='CENTER'):                    # объёмная надпись
    SHRI[0] = SHRI[0] or bpy.data.fonts.load(f'{B}/M900.ttf'); cu = bpy.data.curves.new('tx', 'FONT'); cu.body = s; cu.font = SHRI[0]; cu.size = h * 1.38; cu.align_x = al; cu.align_y = 'CENTER'; cu.extrude = d; cu.materials.append(m); o = link(bpy.data.objects.new('tx', cu)); o.location = p; o.rotation_euler = (rx, 0, rz); return o
def telezhka():                                                                    # тележка Гарри: рама, чемоданы, клетка с белой совой; толкают по −y
    s = STAL(); SU = lib_('vintage_suitcase', lambda s: True); d = max(max(abs(q) for q in v.co) for me in SU for v in me.vertices)
    def f():
        [rod((x, -.55, .16), (x, .5, .16), .022, s) for x in (-.3, -.1, .1, .3)]; [rod((x, .5, .16), (x, .62, 1.0), .024, s) for x in (-.3, .3)]; rod((-.3, .62, 1.0), (.3, .62, 1.0), .028, s); rod((-.3, -.55, .16), (.3, -.55, .16), .024, s); [rod((x - .02, y, .07), (x + .02, y, .07), .07, CHER()) for x in (-.27, .27) for y in (-.45, .42)]
        for z, k, a in ((.20, 1., 0), (.44, .88, .1)):
            e = link(bpy.data.objects.new('su', None)); e.location = (0, -.05, z); e.scale = (.42 * k / d,) * 3; e.rotation_euler = (0, 0, a + pi / 2)
            for me in SU: link(bpy.data.objects.new('s', me)).parent = e
        g = ZOLO(); [rod((.17 * math.cos(a), -.08 + .17 * math.sin(a), .72), (.17 * math.cos(a), -.08 + .17 * math.sin(a), 1.02), .006, g) for a in np.linspace(0, 6.283, 13)[:-1]]; [rod((.17 * math.cos(a), -.08 + .17 * math.sin(a), 1.02), (0, -.08, 1.16), .006, g) for a in np.linspace(0, 6.283, 13)[:-1]]; rod((0, -.08, .70), (0, -.08, .73), .18, g); MT['sov'] = _mat('sov', .8, (.86, .85, .82))[0]; ball_((0, -.08, .87), (.085, .08, .12), 'sov'); ball_((0, -.09, .99), (.07, .065, .065), 'sov'); [ball_((x, -.15, 1.0), (.014, .01, .014), 'cher2') for x in (-.03, .03)]
    MT['cher2'] = CHER(); return group(f)
def perron(put_=True):                                                             # Кингс-Кросс: перрон между путями 9 и 10, кирпичные столбы-арки, стеклянная крыша
    globals()['HZ'] = (.45, .48, .52); sky('overcast_soil_puresky', .70, 60, 6, (.95, .97, 1.0)); sun(-60, 52, 7.5, (1, .84, .62), .05); MT['krp'] = mm('krpz', lambda: img('krpz', 'red_brick_03', .42, (1.55, 1.25, .78), .25, bump=.8)); MT['plt'] = mm('plt2', lambda: img('plt2', 'concrete_wall_004', .35, (.62, .59, .55), .25, rough=.42)); MT['bel_'] = mm('blk', lambda: _mat('blk', .6, (.80, .78, .70))[0]); f = mm('fer', lambda: _mat('fer', .45, (.03, .09, .075))[0]); MT['lnp_'] = emi('lnp_', (1, .74, .42), 9); b = MB2(); b.box('plt', (0, 14, .40), (9.4, 80, 1.0)); [b.box('bel_', (s * 4.45, 14, .905), (.25, 80, .02)) for s in (-1, 1)]; b.box('plt', (0, 14, -.55), (30, 80, .1))
    for y in range(-2, 50, 8): b.box('krp', (0, y, 4.0), (2.7, 1.5, 6.4)); b.box('krp', (0, y + 4, 6.4), (1.2, 7, 1.6)); b.box('bel_', (0, y, 1.05), (2.86, 1.66, .3))
    for s in (-1, 1): b.box('krp', (s * 14, 14, 5), (.6, 80, 11))
    b.done('pr')                                         # фонари-шары на столбах, багаж у стены: перрон живой
    for y in range(-2, 50, 8): [(rod((s * 1.35, y, 4.0), (s * 2.0, y, 4.25), .03, f), ball_((s * 2.0, y, 4.05), (.17, .17, .19), 'lnp_')) for s in (-1, 1)]; [lamp((s * 2.3, y - .3, 3.9), 60, (1, .72, .42), .15) for s in (-1, 1) if y < 15]
    [_pr(n, x, y, h, rz, z) for n, x, y, h, rz, z in (('vintage_suitcase', 2.35, -2.2, .42, .4, .9), ('vintage_suitcase', 2.35, -2.2, .34, .9, 1.33), ('wicker_basket_01', 2.9, -1.6, .42, .2, .9), ('hand_truck', -2.2, -2.3, 1.25, 2.6, .9), ('vintage_suitcase', -2.7, -1.5, .46, 1.3, .9))]
    for y in range(-14, 52, 4): [rod((-14 + 28 * i / 16, y, 9 + 5 * math.sin(pi * i / 16)), (-14 + 28 * (i + 1) / 16, y, 9 + 5 * math.sin(pi * (i + 1) / 16)), .09, f) for i in range(16)]
    [rod((-14 + 28 * i / 16, -14, 9 + 5 * math.sin(pi * i / 16)), (-14 + 28 * i / 16, 52, 9 + 5 * math.sin(pi * i / 16)), .05, f) for i in range(17)]; [relsy(lambda q, x=x: (x, q, 0, 0), -26, 54, .8, True) for x in (-6.6, 6.6)]
def znak(s, x, y, z, k=1.):                                                        # табличка платформы на кронштейне: чёрная на белом
    def f(): bxx((0, 0, 0), (.95, .07, .95), CHER()); bxx((0, -.03, 0), (.86, .05, .86), mm('blk', lambda: _mat('blk', .6, (.80, .78, .70))[0])); tekst(s, .56, (0, -.065, 0), m=CHER())
    e = group(f); e.location = (x, y, z); e.scale = (k,) * 3; return e
def lyudi_perron(seed=2, n=12): R = random.Random(seed); return [Ch(R.randrange(8), R.choice((-1, 1)) * R.uniform(2.4, 4.0), R.uniform(1, 30), .9, R.uniform(0, 6.3), R.uniform(.94, 1.04)) for _ in range(n)]
@shot
def v1():                                                                          # Гарри с тележкой перед столбом между 9 и 10
    perron(); znak('9', -1.0, -2.86, 4.6, 1.25); znak('10', 1.0, -2.86, 4.6, 1.25); lyudi_perron(); T_ = telezhka(); T_.location = (.1, -5.6, .9); T_.rotation_euler = (0, 0, pi); h = Ch(4, .1, -6.75, .9, pi, .84); v = vagon(.5)[0]; v.location = (-6.6, 14, 0)
    def step(t): cam((1.9 - 1.0 * t, -11.8 + 1.5 * t, 2.0 + .2 * t), (.05, -3, 2.75 + .5 * t), 24); h.pose(sh=(.85, .85), el=(.35, .35), lean=.02 * math.sin(t * 6), **({'head': .35 * math.sin(t * 5)} if False else {}))
    return step, .35
def _razbeg(skvoz):                                                                # разбег к стене; skvoz — проходит сквозь
    perron(); znak('9', -1.0, -2.86, 4.6, 1.25); znak('10', 1.0, -2.86, 4.6, 1.25); lyudi_perron(5); T_ = telezhka(); T_.rotation_euler = (0, 0, pi); h = Ch(4, 0, -7, .9, pi, .84); return T_, h
@shot
def v10():                                                                         # бежит и исчезает в стене
    T_, h = _razbeg(1); P_ = Puffs(16, (.80, .76, .66), .8) if False else None; w = lamp((0, -3.5, 1.5), 1, (1, .74, .36), .5); w = w or [o for o in bpy.data.objects if o.type == 'LIGHT'][-1]
    def step(t): y = -12.5 + 12.6 * ss(t, 0, 1.15); T_.location = (0, y, .9); h.at(0, y - 1.12, .9); h.pose(**{**walkp(t * 5.5, .95), 'lean': .35, 'sh': (1.0, 1.0), 'el': (.3, .3)}); w.data.energy = 1500 * max(0, 1 - abs(y + 2.3) / 1.6); cam((3.6 - 1.7 * t, -14.0 + 6.2 * t, 1.75), (0, -4 + 1.0 * t, 1.9), 24, roll=.05 * math.sin(t * 5))
    return step, .35
@shot
def v4():                                                                          # на Кингс-Кросс между 9 и 10 — рельсы: разбежался и вылетел
    perron(); MT['krp'] = mm('krpz', lambda: 0); znak('9', -4.6, -4, 3.5); znak('10', 4.6, -4, 3.5); T_ = telezhka(); h = Ch(4, 0, 0, .9, pi / 2, .84); lyudi_perron(9, 8); l = Lok('zele', .6); l.g.location = (6.6, 22, 0)
    def step(t):
        u = min(t / .5, 1); f = ss(t, .5, .95); x = 1.6 + 2.8 * u + 2.0 * f; z = .9 + (.55 * math.sin(pi * min(f * 1.4, 1)) - 1.15 * f ** 2); T_.location = (x, -6, z + .15 * f); T_.rotation_euler = (f * 1.9, .5 * f, -pi / 2 + pi); T_.rotation_euler = (1.4 * f, 0, pi / 2); h.at(x - 1.12 + .3 * f, -6, .9 if x < 4.9 else z); h.pose(**({**walkp(t * 6, .95), 'lean': .35, 'sh': (1.0, 1.0), 'el': (.3, .3)} if f < .15 else dict(sh=(2.6, 2.4), el=(.4, .2), hip=(.8, .1), knee=(.9, .4), lean=.7 * f)))
        l.g.location = (6.6, 24 - 13 * t, 0); l.kat(13 * t); cam((11.4 - .8 * t, -12.0 + 1.2 * t, 2.4), (5.0, -4 + 2 * t, 1.5), 23)
    return step, .35
@shot
def v5():                                                                          # таблички 4 и 5 переворачиваются в 9 и 10
    perron(); a = [(znak('4', -1.0, -2.86, 3.9, 1.5), znak('9', -1.0, -2.86, 3.9, 1.5)), (znak('5', 1.0, -2.86, 3.9, 1.5), znak('10', 1.0, -2.86, 3.9, 1.5))]; f = mm('fer', lambda: 0); [rod((-1.9, -3.4, .9), (-1.55, -3.0, 3.4), .035, DOSK()), rod((-1.3, -3.4, .9), (-1.0, -3.0, 3.4), .035, DOSK())]; [rod((-1.9 + .1 * i, -3.4 + .11 * i, .9 + .7 * i), (-1.3 + .08 * i, -3.4 + .11 * i, .9 + .7 * i), .025, DOSK()) for i in range(4)]; m = Ch(2, -1.45, -3.5, 1.65, pi, .98); lyudi_perron(7, 7); k = model('kamera', 1.5, 2.6, -6.2, .9, pi * .8); o = Ch(5, 3.4, -7.0, .9, pi - .4, 1.)
    def step(t):
        for i, (p, q) in enumerate(a): u = ss(t, .18 + .28 * i, .40 + .28 * i); p.rotation_euler = (0, 0, pi * u); q.rotation_euler = (0, 0, pi * u - pi); vid([p] + list(p.children), u < .5); vid([q] + list(q.children), u >= .5)
        m.pose(sh=(2.4 + .15 * math.sin(t * 14), 2.2), el=(.5, .5), lean=.06); o.pose(sh=(1.0, .6), el=(1.2, .9)); cam((-3.6 + 1.6 * t, -9.6 + 1.2 * t, 2.2), (.1, -2.8, 3.3), 24)
    return step, .35

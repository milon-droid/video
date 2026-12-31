# Места: долина с мостом, свалка, мастерская, платформа
RM, ZM, NM = 241., 30., 21                                                         # мост Гленфиннан: радиус, высота, арок
def pm(s): a = s / RM; return (RM * math.sin(a), RM - RM * math.cos(a) - 40, ZM, a + pi / 2)          # путь по мосту: s=0 середина, едем к +x
def GL(x, y):                                                                      # долина: пол плоский, борта у концов моста и холмы сзади
    d = abs(x) / 160; f = 31 * ss(d, .72, 1.12); n = noise.noise(Vector((x * .006, y * .006, 3))); m = noise.noise(Vector((x * .02, y * .02, 7))); return f * (1 - .0 * y) + 6 * m * min(1, .25 + d) + (lambda k: k * (.7 + .5 * d))(ss(y, 40, 620) * (95 + 120 * noise.noise(Vector((x * .0032, y * .0032, 3))) + 16 * m)) + ss(abs(x), 160, 700) * (60 + 60 * n) * ss(y, -300, 200) + .25 * noise.noise(Vector((x * .3, y * .3, 1)))
def dolina(tint=(.72, .84, .48), derev=900, trav=5000, c=(0, -80), hz=(.60, .68, .74), hk=.75):
    m = mm('dol', lambda: img('dol', 'leafy_grass', .10, tint, .6, bump=1.)); hazy(m, hz, 120, 1500, hk); X = np.concatenate([np.arange(-900, -240, 22.), np.arange(-240, 240, 4.), np.arange(240, 901, 22.)]); Y = np.concatenate([np.arange(-420, -160, 14.), np.arange(-160, 120, 4.), np.arange(120, 1100, 20.)]); n = len(X)
    Z_ = lambda x, y: min(GL(x, y), pm(RM * math.asin(max(-1, min(1, x / RM))))[2] - 1.2) if abs(x) < 236 and abs(y - pm(RM * math.asin(x / RM))[1]) < 7 and abs(x) > 145 else GL(x, y)
    mesh('dol', [(x, y, Z_(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True, uv=[(x * 1., y * 1.) for y in Y for x in X])
    R = random.Random(8); T_ = trees_(); K = 0
    for _ in range(derev * 4):
        x, y = R.uniform(-420, 420), R.uniform(-170, 330)
        if K >= derev: break
        if noise.noise(Vector((x * .016, y * .016, 5))) < .02 + (.25 if abs(x) < 90 and y < -30 else 0) or abs(y - (RM - math.sqrt(max(1, RM * RM - min(x * x, RM * RM - 1))) - 40)) < 16: continue
        me = R.choice(T_) if isinstance(T_, (list, tuple)) else T_; o = link(bpy.data.objects.new('dr', me.data if hasattr(me, 'data') else me)); h = R.uniform(4, 11); o.location = (x, y, GL(x, y) - .2); o.scale = (h * R.uniform(.9, 1.3), h * R.uniform(.9, 1.3), h); o.rotation_euler = (0, 0, R.uniform(0, 6.3)); K += 1
    G_ = lib_('grass_medium_01', lambda s: True)[:6]; D_ = [max(max(abs(q) for q in v.co) for v in me.vertices) for me in G_]
    for _ in range(trav): r = 3 + 55 * R.random() ** 1.6; a = R.uniform(0, 6.3); x, y = c[0] + r * math.cos(a), c[1] + r * math.sin(a); i = R.randrange(len(G_)); s = R.uniform(.5, 1.3); o = link(bpy.data.objects.new('tr', G_[i])); o.location = (x, y, GL(x, y) - .03); o.scale = (s / D_[i],) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6.3))
BET = lambda: mm('bet', lambda: img('bet', 'concrete_wall_004', .16, (.95, .93, .88), .35, bump=.6)); DOSK = lambda: mm('dosk', lambda: img('dosk', 'dark_wooden_planks', .4, (1.7, 1.35, .95), .2))
def arka(i, W_=5.5):                                                               # пролёт i: две опоры-половинки, арка, парапет; возвращает (бетон, форма)
    MT['bet'] = BET(); MT['dosk'] = DOSK(); w = 15.24; s0 = (i - (NM - 1) / 2) * w; r = 6.7; zt = ZM - .75; zs = zt - 1.1 - r; F_ = lambda u, v, z: (lambda p: (p[0] + math.cos(p[3]) * v, p[1] + math.sin(p[3]) * v, z))(pm(s0 + u))
    b = MB2(); A_ = [(-r * math.cos(a), zs + r * math.sin(a)) for a in np.linspace(0, pi, 21)]; H_ = W_ / 2
    for v in (-1, 1):
        for (u0, z0), (u1, z1) in zip(A_, A_[1:]): b.q('bet', [F_(u0, v * H_, z0), F_(u1, v * H_, z1), F_(u1, v * H_, zt + 1.5), F_(u0, v * H_, zt + 1.5)][::v], [(s0 + u0, z0), (s0 + u1, z1), (s0 + u1, zt + 1.5), (s0 + u0, zt + 1.5)][::v])
        b.q('bet', [F_(-w / 2, v * (H_ + .25), zt), F_(w / 2, v * (H_ + .25), zt), F_(w / 2, v * (H_ + .25), zt + .45), F_(-w / 2, v * (H_ + .25), zt + .45)][::v], [(0, 0), (w, 0), (w, .5), (0, .5)])
        b.q('bet', [F_(-w / 2, v * (H_ + .25), zt + .45), F_(w / 2, v * (H_ + .25), zt + .45), F_(w / 2, v * (H_ - .3), zt + .45), F_(-w / 2, v * (H_ - .3), zt + .45)][::v], [(0, 0), (w, 0), (w, .5), (0, .5)])
        b.q('bet', [F_(-w / 2, v * (H_ + .25), zt), F_(-w / 2, v * H_, zt), F_(w / 2, v * H_, zt), F_(w / 2, v * (H_ + .25), zt)][::v], [(0, 0), (0, .3), (w, .3), (w, 0)])
        for e in (-1, 1):                                                          # половинки опор, к низу шире
            zg = min(GL(*F_(e * 7.6, 0, 0)[:2]) - 1.5, zs - .5); a, c_ = sorted((e * r, e * w / 2)); q = (zs - zg) * .028; a1, c1 = sorted((e * (r - q), e * w / 2)); K = zs + (0)
            b.q('bet', [F_(a1, v * (H_ + q * 1.6), zg), F_(c1, v * (H_ + q * 1.6), zg), F_(c_, v * H_, K), F_(a, v * H_, K)][::v], [(s0 + a, zg), (s0 + c_, zg), (s0 + c_, K), (s0 + a, K)][::v])
            b.q('bet', [F_(a, v * H_, K), F_(c_, v * H_, K), F_(c_, v * H_, zt + 1.5), F_(a, v * H_, zt + 1.5)][::v], [(s0 + a, K), (s0 + c_, K), (s0 + c_, zt + 1.5), (s0 + a, zt + 1.5)][::v])
            if v > 0: b.q('bet', [F_(e * (r - q), -H_ - q * 1.6, zg), F_(e * (r - q), H_ + q * 1.6, zg), F_(e * r, H_, zs), F_(e * r, -H_, zs)][::-e], [(0, zg), (W_, zg), (W_, zs), (0, zs)][::-e])
    for (u0, z0), (u1, z1) in zip(A_, A_[1:]): b.q('bet', [F_(u0, -H_, z0), F_(u0, H_, z0), F_(u1, H_, z1), F_(u1, -H_, z1)], [(0, u0), (W_, u0), (W_, u1), (0, u1)])
    b.q('bet', [F_(-w / 2, -H_, zt + .1), F_(w / 2, -H_, zt + .1), F_(w / 2, H_, zt + .1), F_(-w / 2, H_, zt + .1)], [(0, 0), (w, 0), (w, W_), (0, W_)]); return b.done('ar')
def forma(i, W_=6.2):                                                              # деревянная форма под арку: кружало из досок и стойки
    MT['dosk'] = DOSK(); w = 15.24; s0 = (i - (NM - 1) / 2) * w; r = 6.45; zs = ZM - .75 - 1.1 - 6.7; F_ = lambda u, v, z: (lambda p: (p[0] + math.cos(p[3]) * v, p[1] + math.sin(p[3]) * v, z))(pm(s0 + u)); b = MB2(); A_ = [(-r * math.cos(a), zs + r * math.sin(a)) for a in np.linspace(0, pi, 17)]
    for (u0, z0), (u1, z1) in zip(A_, A_[1:]): b.q('dosk', [F_(u0, -W_ / 2, z0), F_(u0, W_ / 2, z0), F_(u1, W_ / 2, z1), F_(u1, -W_ / 2, z1)], [(0, u0), (W_, u0), (W_, u1), (0, u1)])
    o = b.done('fo'); m = DOSK()
    for v in (-W_ / 2, 0, W_ / 2):
        for u in (-5.6, -2.8, 0, 2.8, 5.6): zt = zs + math.sqrt(r * r - u * u); p = F_(u, v, 0); o.append(rod((p[0], p[1], GL(p[0], p[1]) - 1), F_(u, v, zt), .17, m))
        for z in np.arange(4, zs + 1, 5.5): o.append(rod(F_(-5.6, v, z), F_(5.6, v, z), .12, m)); o.append(rod(F_(-5.6, v, z), F_(0, v, min(z + 5.5, zs + 2)), .09, m)); o.append(rod(F_(5.6, v, z), F_(0, v, min(z + 5.5, zs + 2)), .09, m))
    return o
def most_(i0=0, i1=NM): return [arka(i) for i in range(i0, i1)]
def reka(): m = mm('rek', lambda: _mat('rek', .06, (.012, .022, .026))[0]); return mesh('rek', [(x + 14 * math.sin(y / 60) + s * (5 + 2 * math.sin(y / 25)), y, max(.5, GL(x + 14 * math.sin(y / 60), y) + .45)) for y in range(-420, 70, 8) for x in (18,) for s in (-1, 1)], [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(61)], m, True)
@shot
def m0():                                                                          # пролёт: поезд идёт по мосту днём
    day(.75, -60, 34); dolina(c=(-60, -95)); reka(); most_(); relsy(pm, -230, 230); P = Sostav(pm, 4); D_ = Par(60, (.93, .93, .95), .95, 1.3, 4.2)
    def step(t):
        T_ = t * 4; f = lambda q: (P.na(-20 + 11 * q), P.truba())[1]; cam((-86 + 16 * t, -112 + 8 * t, 26 + 7 * t), (-22 + 30 * t, -30, 27), 27); D_.na(T_, f, (-1.0, 1.5, 2.0)); P.na(-20 + 11 * T_)
    return step, .3
@shot
def h1():                                                                          # хук: ночь, склон горит, по мосту уходит экспресс
    globals()['HZ'] = (.10, .035, .012); sky('mud_road_puresky', .22, 40, 5, (.55, .60, .95)); sun(-70, 38, .55, (.55, .68, 1), .2); dolina((.30, .27, .17), c=(-58, -100), hz=(.17, .07, .03), hk=.8); reka(); most_(); relsy(pm, -230, 230); P = Sostav(pm, 4, fara=1., svet=5); D_ = Par(56, (.62, .42, .32), .8, 1.4, 4.2); R = random.Random(4); F_ = []
    for i in range(210):                                                           # фронт огня: ломаная полоса на склоне за мостом и язык вниз к опорам
        u = R.random(); x = -210 + 400 * u; y = 26 + 34 * math.sin(x / 47) + 16 * math.sin(x / 19) + abs(R.gauss(0, 9)) + (R.uniform(-55, 0) if -120 < x < -70 else 0); h = R.uniform(3, 8.5); F_.append((plamya(x, y, GL(x, y) - .4, h * .9, h, R.uniform(-.3, .3)), x, y))
    for i in range(9): x = -200 + 48 * i; y = 26 + 34 * math.sin(x / 47); lamp((x, y - 6, GL(x, y) + 9), 160000, (1, .36, .08), 5)
    DY = Par(70, (.30, .15, .09), .8, 7., 9, 5, .5); IS = [(ball_((0, 0, 0), (.10,) * 3, 'isk'), R.uniform(-1, 1), R.uniform(-1, 1), R.random()) for _ in range(0)]
    def step(t):
        T_ = t * 3.6; goret(T_, .55); f = lambda q: (P.na(-46 + 14 * q), P.truba())[1]; cam((-92 + 14 * t, -104 + 9 * t, 15 + 5 * t), (-40 + 34 * t, -18, 27.5), 25, roll=.03 * math.sin(t * 3)); D_.na(T_, f, (-1.6, 1.5, 1.8)); P.na(-46 + 14 * T_)
        DY.na(T_, lambda q: (0, 0, 0), (0, 0, 0)); [(lambda o, u, a, b_, k, rz: (setattr(o, 'location', (-200 + 400 * u + 9 * a, 42 + 34 * math.sin((-200 + 400 * u) / 47) + 12 * b_, GL(-200 + 400 * u, 42) + 14 + 26 * ((T_ / 9 + k * 3) % 1))), setattr(o, 'color', (1, 1, 1, .34 * math.sin(pi * ((T_ / 9 + k * 3) % 1))))))(*q) for q in DY.p]
    return step, .3
@shot
def m4():                                                                          # стройка моста: форма, бетон, форма снята — арка за аркой
    day(.75, -60, 36); dolina(c=(-40, -100)); reka(); I = list(range(4, 17)); A_ = {i: arka(i) for i in I}; F_ = {i: forma(i) for i in I}; M_ = brig([('mol', -62, -92, 0, 2.4), ('idi', -70, -90, 0, 1.9), ('sto', -58, -94, 0, 2.9), ('kir', -66, -96, 0, 2.2)], 3); [setattr(m, 'z0', 0) for m in ()]
    for m, d, x, y, z, rz, p in M_.E: m.at(x, y, GL(x, y))
    def step(t):
        n = len(I); cam((-84 + 34 * t, -110 - 6 * t, 11 + 15 * t), (-34 + 44 * t, -30, 18 + 3 * t), 24)
        for j, i in enumerate(I): a = .02 + .74 * j / n; vid(A_[i], t >= a + .085); vid(F_[i], a <= t < a + .19); q = 7 * (1 - ss(t, a + .085, a + .12)) ** 2; [setattr(o, 'location', (0, 0, q)) for o in A_[i]]
    return step, .3
@shot
def b1():                                                                          # свалка: ряды ржавых паровозов под дождём
    globals()['HZ'] = (.30, .33, .35); sky('overcast_soil_puresky', .75, 60, 6, (.82, .92, 1.05)); sun(-70, 40, 1.1, (.85, .92, 1), .5); m = mm('gr0', lambda: img('gr0', 'brown_mud_dry', .22, (.55, .56, .50), .5, bump=1.2, rough=.6)); hazy(m, (.42, .46, .48), 40, 420, .9); mesh('zem', [(-400, -200, -.45), (400, -200, -.45), (400, 700, -.45), (-400, 700, -.45)], [(0, 1, 2, 3)], m, False, uv=[(-400, -200), (400, -200), (400, 700), (-400, 700)]); R = random.Random(9); hazy(mm('rzh', rzhm), (.42, .46, .48), 30, 300, .88)
    for r in range(6):
        x = -17 + 7.6 * r + (2.5 if r > 2 else 0); relsy(lambda s, x=x: (x, s, 0, 0), -12, 150, .9, False)
        for k in range(8): l = Lok('rzh', bez=[('tru',), ('bud', 'tru'), (), ('sha',), ('dymk',), ('bud',)][R.randrange(6)]); l.g.location = (x, 2 + 13.6 * k + R.uniform(-.8, .8), 0)
    G_ = lib_('grass_medium_01', lambda s: True)[:6]; D_ = [max(max(abs(q) for q in v.co) for v in me.vertices) for me in G_]
    for _ in range(5200): x, y = R.uniform(-24, 30), -12 + 70 * R.random() ** 1.5; i = R.randrange(6); s = R.uniform(.35, 1.15); o = link(bpy.data.objects.new('tr', G_[i])); o.location = (x, y, -.47); o.scale = (s / D_[i],) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6))
    def step(t): cam((-2.0 + 1.3 * t, -17 + 7 * t, 2.2 + 6.5 * ss(t, .1, 1)), (-.5 + 2 * t, 10 + 10 * t, 2.4 - 1.2 * t), 23)
    return step, 1.0
def ceh():                                                                         # цех: кирпич, окна в крыше, рельсы, тёплый свет
    globals()['HZ'] = (.05, .05, .06); sky('overcast_soil_puresky', .30, 60, 6, (.8, .9, 1.1)); MT['krp'] = mm('krp', lambda: img('krp', 'red_brick_03', .42, (.80, .62, .55), .3, bump=1.)); MT['pol'] = mm('pol', lambda: img('pol', 'concrete_wall_004', .2, (.42, .40, .38), .4, rough=.55)); st = mm('fer', lambda: _mat('fer', .5, (.05, .065, .07))[0]); ok = emi('okc', (.80, .90, 1), 2.4); b = MB2(); b.box('pol', (0, 0, -.35), (24, 44, .2)); b.box('krp', (-9, 0, 4.5), (.4, 44, 9.4)); b.box('krp', (0, 17, 4.5), (24, .4, 9.4)); b.done('ce')
    for y in range(-18, 17, 6): [rod((-9, y, 8.6), (0, y, 11.4), .10, st), rod((0, y, 11.4), (9, y, 8.6), .10, st), rod((-9, y, 8.6), (9, y, 8.6), .08, st)]; [rod((q, y, 8.6), (q * .5, y, 10.0), .05, st) for q in (-6, -3, 3, 6)]; bxx((-8.76, y + 3, 5.0), (.06, 2.6, 4.2), ok); [bxx((-8.70, y + 3 + q, 5.0), (.06, .07, 4.2), st) for q in (-.65, 0, .65)]; [bxx((-8.70, y + 3, 5 + q), (.06, 2.6, .07), st) for q in (-1.05, 0, 1.05)]
    for y in (-9, 0, 9): lamp((2.5, y, 7.6), 900, (1, .74, .45), .5)
    q = bpy.data.lights.new('ar', 'AREA'); q.energy = 1900; q.size = 9; q.color = (1, .86, .68); o = link(bpy.data.objects.new('ar', q)); o.location = (8, -9, 8); o.rotation_euler = (Vector((0, 0, 1.6)) - o.location).to_track_quat('-Z', 'Y').to_euler(); relsy(lambda s: (0, s, 0, 0), -20, 16, .75, False)
@shot
def e3():                                                                          # сборка паровоза: рама, колёса, котёл, топка, будка, труба
    ceh(); l = Lok('zele'); E_ = [('ram', .03, 2.6), ('kom', .14, 1.6), ('kol', .19, 1.8), ('sha', .32, .9), ('top', .40, 3.2), ('kot', .50, 3.2), ('dymk', .60, 2.6), ('bud', .68, 3.), ('tru', .78, 2.4), ('zol', .84, .0)]; M_ = brig([('mol', 2.6, -2.4, -.25, -pi / 2), ('sto', 3.4, 2.6, -.25, -1.2), ('mol', 2.7, 4.8, -.25, -1.8), ('sto', -3.0, -5.6, -.25, 2.2)], 2)
    def step(t):
        a = -.75 + .62 * t; r = 14.5 - 1.4 * t; cam((r * math.cos(a), r * math.sin(a), 2.6 + 1.6 * t), (0, -.4, 1.75), 27); M_(t)
        for k, t0, h in E_:
            u = ss(t, t0, t0 + .10)
            for j, o in enumerate(l.d.get(k, [])): o.hide_render = t < t0; side = (math.copysign(1.6, l.b[o].x) if k in ('kol', 'kom') else 0); o.location = l.b[o] + Vector((side * (1 - u), 0, (0 if side else h) * (1 - u) ** 2))
    return step, .4
@shot
def e1():                                                                          # платформа 9¾: экспресс в пару, ночные фонари
    globals()['HZ'] = (.05, .045, .05); sky('mud_road_puresky', .07, 40, 5, (.7, .8, 1.1)); MT['krp'] = mm('krp', lambda: img('krp', 'red_brick_03', .42, (.85, .66, .55), .3, bump=1.)); MT['plt'] = mm('plt', lambda: img('plt', 'concrete_wall_004', .35, (.50, .47, .43), .3, rough=.42)); MT['bel_'] = mm('blk', lambda: _mat('blk', .6, (.80, .78, .70))[0]); b = MB2(); b.box('plt', (5.2, 10, .40), (6.8, 90, 1.0)); b.box('bel_', (1.95, 10, .905), (.25, 90, .02)); b.box('krp', (8.8, 10, 5), (.6, 90, 10)); b.box('krp', (-6.5, 10, 5), (.6, 90, 10)); b.box('plt', (0, 10, -.5), (14, 90, .1)); st = mm('fer', lambda: _mat('fer', .45, (.035, .05, .045))[0])
    for y in range(-26, 55, 8):                                                    # колонны, арки крыши, фонари
        b.box('krp', (8.35, y, 3.4), (.5, 1.3, 7)); rod((5.8, y, .9), (5.8, y, 6.2), .13, st); [rod((-6.4 + 15 * i / 14, y, 6.6 + 3.4 * math.sin(pi * i / 14)), (-6.4 + 15 * (i + 1) / 14, y, 6.6 + 3.4 * math.sin(pi * (i + 1) / 14)), .10, st) for i in range(14)]; q = emi('fon', (1, .72, .36), 16); o = ball_((5.8, y, 4.9), (.24, .24, .30), 'fon') if 'fon' in MT else bxx((5.35, y, 4.6), (.34, .34, .46), q); lamp((5.0, y, 4.5), 330, (1, .66, .32), .2)
    b.done('pl'); relsy(lambda s: (0, s, 0, 0), -34, 56, .75, True); P = Sostav(lambda s: (0, -s, 0, 0), 2, fara=.35, svet=2.4); P.na(0); D_ = Par(34, (.92, .86, .80), .75, .8, 3.); D2 = Par(26, (.92, .88, .84), .7, .55, 1.7, 7); M_ = []
    for x, y, rz, h in ((4.2, -7.4, 2.7, .82), (5.0, -3.0, 2.2, 1.), (6.3, -1.0, 3.6, .98), (4.6, 5.0, 1.9, 1.), (6.6, 8.5, 3.0, .85), (4.4, 12.0, 2.0, 1.)): M_.append(Ch(int(x * 7) % 5, x, y, .9, rz, h))
    def step(t): T_ = t * 3; cam((3.9 - .9 * t, -13.5 + 2.6 * t, 1.75 + .35 * t), (.4, -2 + 1.5 * t, 2.15), 23, f=5.6, dist=8.5); D_.na(T_, lambda q: (0, -3.5, 4.0), (.3, .5, 1.5)); D2.na(T_, lambda q: (1.15, -3.6, .8), (1.7, -.9, .25))
    return step, .4

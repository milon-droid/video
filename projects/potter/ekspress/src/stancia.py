# Готленд = Хогсмид: станция-дом со ступенчатыми щипцами, стройка, запустение, возвращение; гостиная дедушки
def gl(x, y): return -.15 + 26 * ss(y, 16, 120) * (.75 + .5 * noise.noise(Vector((x * .01, y * .01, 6)))) + 1.2 * noise.noise(Vector((x * .06, y * .06, 2))) * ss(abs(y - 2), 11, 24) + 10 * ss(abs(x), 60, 200) * ss(y, -60, 60) - 2.5 * ss(-y, 16, 60)
PES = lambda: mm('pes_', lambda: img('pes_', 'old_stone_wall', .34, (1.05, .86, .62), .12, bump=.9))
def dvor(zar=0, r=30, gust=5200):                                                  # холмы, трава, две платформы, путь вдоль x; zar — заросло
    m = dolmat(); hazy(m, (.62, .68, .72), 90, 900, .6); fa = np.arange; X = np.concatenate([fa(-420, -50, 9.), fa(-50, 50, .9), fa(50, 421, 9.)]); Y = np.concatenate([fa(-70, -24, 3.), fa(-24, 26, .9), fa(26, 420, 8.)]); n = len(X); mesh('zem', [(x, y, gl(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True); MT['pes'] = PES(); MT['plk'] = mm('plk', lambda: img('plk', 'concrete_wall_004', .3, (.56, .52, .46), .35, bump=.5)); b = MB2()
    for y in (-6.3, 3.6): b.box('pes', (0, y, .35), (64, 4.6, 1.1)); b.box('plk', (0, y, .94), (64.2, 4.9, .10))
    b.box('pes', (0, 9.8, .35), (19.6, 7.8, 1.1)); b.box('plk', (0, 9.8, .935), (19.8, 8.0, .10))             # площадка под домом: без неё дом висел над пустотой
    b.done('pl'); relsy(lambda s: (s, -1.4, .02, pi / 2), -120, 120); R = random.Random(12); T_ = []; dolina_T()
    for _ in range(gust):
        x, y = R.uniform(-r, r), R.uniform(-22, 24)
        if -9 < y < 6.4 and abs(x) < 33 or -4 < y < 1.2 and not zar: continue
        if 6 < y < 14.6 and abs(x) < 11: continue
        posad(R.choice(('trav', 'zel', 'osok', 'ver', 'trav')), x, y, R.uniform(1.0, 1.9), R, gl(x, y))
    if zar: [posad(R.choice(('osok', 'trav', 'zel', 'trav', 'ver')) if R.random() < .985 else 'drok', x, y, R.uniform(.6, 1.35), R, .06) for x, y in ((R.uniform(-26, 26), R.gauss(-1.4, 1.3)) for _ in range(1300))]; [posad(R.choice(('trav', 'zel')), R.uniform(-30, 30), R.choice((-6.3, 3.6)) + R.uniform(-2.2, 2.2), R.uniform(.5, 1.1), R, .98) for _ in range(500)]
    for _ in range(150):
        x, y = R.uniform(-110, 110), R.uniform(24, 130); o = link(bpy.data.objects.new('dr', R.choice(MT['TRo']))); h = R.uniform(4, 9); o.location = (x, y, gl(x, y) - .2); o.scale = (h, h, h * R.uniform(.8, 1.1)); o.rotation_euler = (0, 0, R.uniform(0, 6.3))
def dolina_T():                                                                    # деревья без долины
    if 'TRo' in MT: return
    MT['TRo'] = []
    for g in trees_():
        for nm, co in (('list_r', (.20, .105, .022)), ('list_z', (.060, .068, .018)), ('list_o', (.13, .095, .025))): q = g.copy(); mt = [m.name.lower() for m in q.materials]; q.materials.clear(); [q.materials.append(mm('kora_', lambda: _mat('kora_', 1., (.060, .050, .040))[0]) if 'bark' in n_ else mm(nm, lambda nm=nm, co=co: _mat(nm, 1., co)[0])) for n_ in mt]; MT['TRo'].append(q)
def stan(okna=0., x0=0, y0=10.2):                                                  # дом станции по частям: ряды стен, стропила, сланец, ступени, окна; лицом к путям (−y)
    MT['pes'] = PES(); MT['sla'] = mm('slas', lambda: img('slas', 'roof_slates_03', .45, (.62, .64, .68), .18, bump=1.)); dk = DOSK(); MT['dsk_'] = dk; MT['rama'] = mm('rama', lambda: _mat('rama', .5, (.62, .60, .54))[0]); MT['dver'] = mm('dver', lambda: krm('dver', (.16, .030, .022), .45, .2)); ok = emi('okst%.1f' % okna, (1, .66, .32), okna) if okna else mm('oks', lambda: _mat('oks', .08, (.03, .04, .05))[0]); W_, D_, Hs, z0 = 17., 6.4, 3.5, .95; K = 9; ST_, OK_, STR, SL, STU = [], [], [], [], []; PR = [(-6.6, 1.1, .75, 2.55), (-3.9, 1.1, .75, 2.55), (-1.2, 1.15, 0, 2.6), (1.7, 1.1, .75, 2.55), (4.3, 1.15, 0, 2.6), (6.8, 1.0, .75, 2.55)]
    for k in range(K):
        a, c = z0 + Hs * k / K, z0 + Hs * (k + 1) / K; b = MB2(); xs = [-W_ / 2]
        for (x, w, lo, hi) in PR:
            if lo + z0 < (a + c) / 2 < hi + z0: xs += [x - w / 2, x + w / 2]
        xs.append(W_ / 2); [b.box('pes', (x0 + (p + q) / 2, y0 - D_ / 2 + .25, (a + c) / 2), (q - p, .5, c - a)) for p, q in zip(xs[::2], xs[1::2])]; b.box('pes', (x0, y0 + D_ / 2 - .25, (a + c) / 2), (W_, .5, c - a)); [b.box('pes', (x0 + s * (W_ / 2 - .25), y0, (a + c) / 2), (.5, D_ - 1.0, c - a)) for s in (-1, 1)]; ST_.append(b.done('st'))
    for x, w, lo, hi in PR:
        y = y0 - D_ / 2 + .16; h = hi - lo; g = [bxx((x0 + x, y + .06, z0 + (lo + hi) / 2), (w, .04, h), ok if lo else MT['dver'])]; g += [bxx((x0 + x + s * w / 2, y, z0 + (lo + hi) / 2), (.09, .1, h), MT['rama']) for s in (-1, 1)] + [bxx((x0 + x, y, z0 + q), (w, .1, .09), MT['rama']) for q in (lo + .04, hi - .04)]
        if lo: g += [bxx((x0 + x, y, z0 + (lo + hi) / 2), (.05, .07, h), MT['rama']), bxx((x0 + x, y, z0 + (lo + hi) / 2 + .1), (w, .07, .05), MT['rama']), bxx((x0 + x, y - .22, z0 + lo - .08), (w + .3, .3, .14), MT['plk'] if 'plk' in MT else MT['rama'])]
        g.append(bxx((x0 + x, y - .16, z0 + hi + .16), (w + .5, .14, .30), MT['plk'] if 'plk' in MT else MT['rama'])); OK_.append(g)
    rk = 2.9; zk = z0 + Hs; hd = D_ / 2
    for i in range(12): x = x0 - W_ / 2 + .6 + (W_ - 1.2) * i / 11; STR.append([rod((x, y0 + s * (hd + .2), zk - .05), (x, y0, zk + rk), .07, dk) for s in (-1, 1)] + [rod((x, y0 - 1.7, zk + 1.3), (x, y0 + 1.7, zk + 1.3), .05, dk)])
    n = 10
    for i in range(n):
        for s in (-1, 1): u0, u1 = i / n, (i + 1) / n; f = lambda u, e: (y0 + s * (hd + .3) * (1 - u), zk - .12 + (rk + .18) * u + e); b = MB2(); (p, q), (p1, q1) = f(u0, .12), f(u1, .07); X0, X1 = x0 - W_ / 2 + .45, x0 + W_ / 2 - .45; b.q('sla', [(X0, p, q), (X1, p, q), (X1, p1, q1), (X0, p1, q1)][::-s], [(X0, u0 * 4), (X1, u0 * 4), (X1, u1 * 4), (X0, u1 * 4)][::-s]); b.q('sla', [(X0, p, q - .06), (X1, p, q - .06), (X1, p, q), (X0, p, q)][::-s], [(X0, 0), (X1, 0), (X1, .06), (X0, .06)][::-s]); SL.append((b.done('sl'), i))
    m = 7
    for e in (-1, 1):                                                              # щипцы ступеньками
        for i in range(m): b = MB2(); u = i / m; h = (hd + .25) * (1 - u); z = zk + rk * u; dz = rk / m + (.25 if i == m - 1 else 0); b.box('pes', (x0 + e * (W_ / 2 - .22), y0, z + dz / 2 + .18), (.62, 2 * h, dz + .04)); [b.box('plk' if 'plk' in MT else 'pes', (x0 + e * (W_ / 2 - .22), y0 + s * (h - .22), z + dz + .24), (.74, .62, .10)) for s in (-1, 1)]; STU.append((b.done('su'), i))
    TR = []
    for x in (-5.4, .3, 6.2): b = MB2(); b.box('pes', (x0 + x, y0, zk + rk + .35), (1.5, .8, 1.5)); b.box('pes', (x0 + x, y0, zk + rk + 1.15), (1.7, 1.0, .16)); TR.append(b.done('tr') + [rod((x0 + x + q, y0, zk + rk + 1.2), (x0 + x + q, y0, zk + rk + 1.7), .13, mm('gor', lambda: _mat('gor', .9, (.30, .13, .07))[0])) for q in (-.4, .4)])
    return dict(st=ST_, ok=OK_, str=STR, sl=SL, stu=STU, tr=TR)
def fonar(x, y, z=1.0, e=0): c = CHER(); rod((x, y, z), (x, y, z + 2.7), .05, c); bxx((x, y, z + 2.95), (.30, .30, .42), emi('fst', (1, .72, .38), 9) if e else mm('oks', lambda: _mat('oks', .08, (.03, .04, .05))[0])); bxx((x, y, z + 3.2), (.42, .42, .08), c); e and lamp((x, y - .4, z + 2.9), 90 * e, (1, .70, .38), .12)
@shot
def st1():                                                                         # станция растёт: ряды песчаника, окна, стропила, сланец, ступени
    day(.75, -62, 36); dvor(); S_ = stan(); M_ = brig([('mol', -5.2, 5.3, 1., 2.9), ('sto', -2.6, 4.9, 1., 3.3), ('kir', 5.6, 5.2, 1., 3.0), ('idi', 1.0, 4.2, 1., 1.6), ('sto', 8.0, 4.4, 1., -2.6)], 3)
    def step(t):
        M_(t); H = lambda L, a, h=3.: (lambda u: [(setattr(o, 'hide_render', u <= 0), setattr(o, 'location', (o['l'][0], o['l'][1], o['l'][2] + h * (1 - u) ** 2))) for o in L])(ss(t, a, a + .06))
        if 'g' not in S_:
            S_['g'] = 1
            for L in S_['st'] + S_['ok'] + S_['str'] + [q for q, _ in S_['sl'] + S_['stu']] + S_['tr']:
                for o in L: o['l'] = tuple(o.location)
        [H(L, .02 + .030 * i) for i, L in enumerate(S_['st'])]; [H(L, .30 + .02 * i, 0) for i, L in enumerate(S_['ok'])]; [H(L, .40 + .012 * i) for i, L in enumerate(S_['str'])]; [H(L, .55 + .018 * i) for L, i in S_['sl']]; [H(L, .72 + .022 * i) for L, i in S_['stu']]; [H(L, .87 + .02 * i) for i, L in enumerate(S_['tr'])]; a = -2.62 + .72 * t; cam((1 + 15.5 * math.cos(a), 9 + 15.5 * math.sin(a), 3.6 + 3.8 * t), (.6, 9.6, 3.3 + .5 * t), 24)
    return step, .35
@shot
def st2():                                                                         # станцию закрыли: рельсы заросли, пусто
    day(.55, -100, 24); dvor(1); stan(); [fonar(x, 2.2) for x in (-12, 0, 12)]; bxx((-9.5, 5.2, 2.6), (3.4, .08, .8), CHER()); tekst('GOATHLAND', .42, (-9.5, 5.14, 2.6), m=mm('blk', lambda: _mat('blk', .6, (.80, .78, .70))[0])); [rod((-9.5 + s * 1.5, 5.2, 1.), (-9.5 + s * 1.5, 5.2, 2.3), .06, CHER()) for s in (-1, 1)]; g = tuman(12, (-30, 30, 14, 60), .16)
    def step(t): vet(t, .16, 11); cam((-19 + 5 * t, -2.6 + .3 * t, 1.75 + .5 * t), (-3, 1.6, 1.7), 24)
    return step, .4
@shot
def st3():                                                                         # поезд вернулся: красный паровоз у платформы, люди встречают
    day(.75, -62, 34); dvor(); stan(1.6); [fonar(x, 2.2, e=0) for x in (-12, 0, 12)]; put_ = lambda s: (s, -1.4, .06, pi / 2); P = Sostav(put_, 3); D_ = Par(70, (.94, .94, .95), .95, 1.1, 3.4); R = random.Random(6); L = [Ch(R.choice((0, 1, 2, 3, 5, 7)), R.uniform(-13, 14), R.uniform(2.4, 5.0), 1., R.uniform(-.7, .7), R.uniform(.94, 1.04)) for _ in range(16)]; h = Ch(4, 3.2, 2.3, 1., -.5, .86)
    def step(t):
        T_ = t * 4; pl = lambda q: -30 + 34 * ss(q / 4, -.25, 1.05); f = lambda q: (P.na(pl(q)), P.truba())[1]; cam((15.5 - 3.5 * t, -9.6 + 1.0 * t, 3.4 + .8 * t), (1.5, 2.2, 2.7), 23); D_.na(T_, f, (-.5, .7, 2.0)); P.na(pl(T_)); [o.pose(sh=(.1, 2.3 + .3 * math.sin(T_ * 7 + i) if i % 3 == 0 else .3), el=(.2, .5), lean=.02 * math.sin(T_ * 3 + i)) for i, o in enumerate(L + [h])]
    return step, .35
@shot
def gost():                                                                        # гостиная: лампа, стол с планом линии, десять человек решают чинить дорогу сами
    globals()['HZ'] = (.02, .016, .012); sky('mud_road_puresky', .03, 60, 5, (.6, .7, 1.1)); MT['oboi'] = mm('oboi', lambda: _mat('oboi', .9, (.10, .13, .085))[0]); MT['pol_'] = mm('polg', lambda: img('polg', 'dark_wooden_planks', .5, (.75, .55, .40), .2, bump=.5)); MT['pan'] = mm('pan', lambda: img('pan', 'dark_wood', .8, (.55, .38, .26), .2, bump=.4)); b = MB2(); b.box('pol_', (0, 0, -.05), (8, 8, .1)); b.box('oboi', (0, 3.4, 1.7), (8, .1, 3.4)); b.box('pan', (0, 0, 3.42), (8, 8, .08)); b.box('oboi', (-3.6, 0, 1.7), (.1, 8, 3.4)); b.box('oboi', (3.6, 0, 1.7), (.1, 8, 3.4)); b.box('pan', (0, 3.32, .5), (8, .08, 1.0)); [b.box('pan', (s * 3.52, 0, .5), (.08, 8, 1.0)) for s in (-1, 1)]; b.box('pan', (0, 0, .76), (2.6, 1.35, .07)); [b.box('pan', (x, y, .37), (.09, .09, .74)) for x in (-1.15, 1.15) for y in (-.55, .55)]; b.done('ko')
    im, T, bs = _mat('plan', .8); q = T.nodes.new('ShaderNodeTexImage'); q.image = bpy.data.images.load(_ek + '/../assets/karta/gb.jpg'); T.links.new(q.outputs[0], bs.inputs['Base Color']); mesh('pl', [(-.75, -.45, .800), (.75, -.45, .800), (.75, .45, .800), (-.75, .45, .800)], [(0, 1, 2, 3)], im, False, uv=[(.45, .38), (.95, .38), (.95, .68), (.45, .68)]); rod((0, 0, 3.4), (0, 0, 2.0), .012, CHER()); n = 24; ab = emi('abj', (1, .55, .20), 1.6); mesh('ab', [(r * math.cos(6.283 * i / n), r * math.sin(6.283 * i / n), z) for r, z in ((.34, 1.78), (.10, 2.02)) for i in range(n)], [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], ab, True); lamp((0, 0, 1.80), 62, (1, .74, .42), .10); lamp((-2.6, -2.6, 2.6), 40, (1, .66, .38), .4); lamp((2.8, 2.6, 2.5), 26, (.55, .68, 1), .4); [bxx((x, 3.32, 2.1), (.7, .04, .52), CHER()) for x in (-2.2, 2.2)]; [bxx((x, 3.29, 2.1), (.6, .03, .42), mm('kart_', lambda: _mat('kart_', .6, (.35, .28, .18))[0])) for x in (-2.2, 2.2)]; bxx((0, 3.3, 2.0), (1.3, .05, 1.5), mm('noch', lambda: emi('noch', (.10, .18, .40), .5))); [bxx((q, 3.26, 2.0), (.06, .05, 1.5), MT['pan']) for q in (-.62, 0, .62)]
    R = random.Random(8); KD = (0, 7, 2, 5, 6, 3, 0, 6, 2, 1); L = []
    for i in range(10): a = -1.28 + 2 * pi * .80 * (i + .5) / 10; r = (1.95, 1.35); x, y = r[0] * math.cos(a), r[1] * math.sin(a); L.append((Ch(KD[i], x, y, 0, math.atan2(-x, y), R.uniform(.95, 1.03)), R.random() * 6, i))
    bxx((.55, -.32, .815), (.30, .20, .03), mm('kn', lambda: _mat('kn', .7, (.18, .04, .03))[0]))
    def step(t):
        T0 = t * 5
        for m, p, i in L: k = max(0, math.sin(T0 * 1.1 + p)); m.pose(lean=.20 + .05 * math.sin(T0 + p), head=.18, sh=(.45, .55 + .55 * k * (i % 2)), el=(.7, .5), turn=.06 * math.sin(T0 * .7 + p))
        a = -2.15 + .35 * t; cam((2.85 * math.cos(a), 2.95 * math.sin(a), 2.05 - .15 * t), (0, .25, 1.12), 20)
    return step, .8

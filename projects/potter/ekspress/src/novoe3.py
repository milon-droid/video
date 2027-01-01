# Третья партия (отзыв №49): стройка с основания. Вокзал на одном участке, паровоз вблизи, опора моста в настоящий рост
GZ = -6.4                                                                          # земля; пол вокзала на нуле, выше улицы на шесть метров
def uchastok(kanal=True):                                                          # пустырь у канала: глина, вода, старые дома, колышки
    globals()['HZ'] = (.50, .54, .58); day(.78, -58, 33); m = mm('glna', lambda: img('glna', 'brown_mud_dry', .16, (.80, .66, .52), .5, bump=1.2)); hazy(m, (.58, .62, .66), 90, 420, .8); X = np.concatenate([np.arange(-260, -60, 16.), np.arange(-60, 61, 1.), np.arange(64, 261, 16.)]); Y = np.concatenate([np.arange(-70, 90, 1.5), np.arange(90, 420, 18.)]); n = len(X)
    f = lambda x, y: GZ + .30 * noise.noise(Vector((x * .11, y * .11, 2))) + .12 * noise.noise(Vector((x * .6, y * .6, 5))) - 2.4 * math.exp(-((y - 78 - x * .12) / 7) ** 4) * (1 if kanal else 0)
    mesh('uch', [(x, y, f(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], m, True, uv=[(x, y) for y in Y for x in X])
    if kanal: v = mm('kan', lambda: _mat('kan', .05, (.020, .035, .038))[0]); mesh('kan', [(-260, 78 - 31 - 9, GZ - .7), (260, 78 + 31 - 9, GZ - .7), (260, 78 + 31 + 9, GZ - .7), (-260, 78 - 31 + 9, GZ - .7)], [(0, 1, 2, 3)], v, False)
    R = random.Random(6); MT['dmk2'] = mm('dmk2', lambda: img('dmk2', 'red_brick_03', .30, (.72, .55, .47), .3, bump=.6)); hazy(MT['dmk2'], (.58, .62, .66), 90, 420, .8); MT['sla'] = SLA(); MT['okn2'] = mm('okn2', lambda: _mat('okn2', .2, (.03, .035, .04))[0]); b = MB2()
    for r, (y0, s) in enumerate(((118, 1), (150, 1.25))):
        for k in range(-13, 14):
            w, h = R.uniform(9, 13), R.uniform(7, 11) * s; x = k * 13.5 + R.uniform(-1, 1); y = y0 + x * .12; b.box('dmk2', (x, y, GZ + h / 2), (w, 10, h)); [b.q('sla', [(x - w / 2 - .3, y + q * 5.3, GZ + h - .1), (x + w / 2 + .3, y + q * 5.3, GZ + h - .1), (x + w / 2 + .3, y, GZ + h + 3.6), (x - w / 2 - .3, y, GZ + h + 3.6)][::-q], [(0, 0), (w, 0), (w, 6), (0, 6)][::-q]) for q in (-1, 1)]; b.q('dmk2', [(x - w / 2, y - 5, GZ + h), (x - w / 2, y + 5, GZ + h), (x - w / 2, y, GZ + h + 3.5)], [(0, 0), (10, 0), (5, 3.5)]); b.q('dmk2', [(x + w / 2, y + 5, GZ + h), (x + w / 2, y - 5, GZ + h), (x + w / 2, y, GZ + h + 3.5)], [(0, 0), (10, 0), (5, 3.5)])
            [b.box('okn2', (x + u * w * .28, y - 5.03, GZ + z), (1.1, .1, 1.7)) for u in (-1, 0, 1) for z in np.arange(2.2, h - 1, 3.1)]; b.box('dmk2', (x + w * .3, y, GZ + h + 4), (1., 1.6, 3.4))
    b.done('dm'); return f
def kirpichi(C, n=5): MT['krz'] = mm('krz', lambda: img('krz', 'red_brick_03', .30, (.95, .62, .50), .3, bump=1.)); [bxx((x + (i % 2) * .08, y, z + .35 + .7 * i), (1.6, 1.1, .66), MT['krz']) for x, y, z in C for i in range(n if n < 3 else 2)]
@shot
def pus():                                                                         # пустырь: колышки, траншеи, и из земли растут кирпичные стены будущего подвала
    f = uchastok(); MT['krz'] = mm('krz', lambda: img('krz', 'red_brick_03', .30, (.95, .62, .50), .3, bump=1.)); MT['bel'] = mm('kmz', lambda: _mat('kmz', .8, (.62, .55, .44))[0]); dk = DOSK(); S_ = []; kirpichi([(-20, -24, GZ), (-17.6, -23, GZ), (21, -26, GZ)])
    for i in range(8):                                                             # стена рядами по .8 м: бока и перед с проёмами
        b = MB2(); z = GZ + .4 + .8 * i
        for s in (-1, 1): b.box('krz', (s * 38, 22, z), (2.2, 74, .8)); [b.box('krz', (s * 36.4, y, z), (1.2, 1.8, .8)) for y in range(-12, 58, 9)]
        for k in range(-4, 5): b.box('krz' if i < 7 else 'bel', (k * 8.6, -14, z), (3.0 if 1 < i < 6 else 2.6 if i else 8.6 if k < 4 else 3, 1.8, .8))
        S_.append(b.done('st'))
    KO = [rod((x, y, f(x, y) - .2), (x, y, f(x, y) + 1.1), .05, dk) for x in np.arange(-38, 39, 8.6) for y in (-17, 60)]; vr = mm('vrv', lambda: _mat('vrv', .9, (.85, .80, .66))[0]); KO += [rod((-38, y, GZ + .95), (38, y, GZ + .95), .018, vr) for y in (-17,)]
    M_ = brig([('kir', -14, -20, GZ, .6), ('kir', -9.5, -19, GZ, -.5), ('mol', 2, -17, GZ, pi), ('idi', -24, -24, GZ, pi / 2), ('sto', 8, -21, GZ, 2.4), ('kir', 14, -19.4, GZ, .2), ('idi', 27, -23, GZ, -pi / 2), ('sto', -2.4, -23, GZ, 2.9)], 11)
    def step(t):
        M_(t); cam((-17 + 15 * t, -44 + 4 * t, GZ + 3.2 + 9 * ss(t, .1, 1)), (1 + 3 * t, 6, GZ + 2.4), 22)
        for i, q in enumerate(S_): u = ss(t, .22 + .085 * i, .34 + .085 * i); vid(q, u > 0); [setattr(o, 'location', (0, 0, 2.0 * (1 - u) ** 2)) for o in q]
    return step, .3
def kolonna(x, y, zh, h=6.0):                                                      # чугунная колонна: база, ствол, капитель
    return [rod((x, y, GZ), (x, y, GZ + h), .19, zh), bxx((x, y, GZ + .12), (.95, .95, .34), zh), rod((x, y, GZ + .3), (x, y, GZ + .62), .29, zh), rod((x, y, GZ + h - .55), (x, y, GZ + h - .1), .34, zh), bxx((x, y, GZ + h), (.9, .9, .16), zh)]
@shot
def kol():                                                                         # колонны встают рядами, на них балки, на балки пол
    uchastok(); zh = mm('zhz2', lambda: krm('zhz2', (.20, .26, .28), .42, .2)); MT['krz'] = mm('krz', lambda: img('krz', 'red_brick_03', .30, (.95, .62, .50), .3, bump=1.)); MT['plz'] = mm('plz', lambda: img('plz', 'concrete_wall_004', .16, (.62, .58, .54), .35, rough=.5)); b = MB2(); [b.box('krz', (s * 38, 22, GZ + 3.1), (2.2, 74, 6.2)) for s in (-1, 1)]; [b.box('krz', (s * 36.4, y, GZ + 3.1), (1.2, 1.8, 6.2)) for s in (-1, 1) for y in range(-12, 58, 9)]; b.done('bk'); K_ = []; G = 4.5
    XS = [i * G for i in range(-7, 8)]; YS = [j * G - 12 for j in range(13)]
    for j, y in enumerate(YS):
        for i, x in enumerate(XS): K_.append((kolonna(x, y, zh), j + .05 * abs(i) + .25 * ((i * 7 + j * 3) % 3)))
    BL = [(rod((-36.5, y, GZ + 6.2), (36.5, y, GZ + 6.2), .20, zh), j) for j, y in enumerate(YS)]; PL = [(bxx((x + G / 2 - G / 2, y + G / 2, GZ + 6.55), (G * .985, G * .985, .34), MT['plz']), j + .09 * (i + 7)) for j, y in enumerate(YS[:-1]) for i, x in enumerate(XS)]
    k2 = kolonna(-3.2, -19, zh); M_ = brig([('sto', -5.0, -15.4, GZ, 2.7), ('mol', -1.3, -14.0, GZ, pi), ('idi', 5, -18, GZ, 2.6), ('kir', 10.4, -14.6, GZ, .3), ('sto', 2.0, -9.6, GZ, .4), ('idi', -12, -17, GZ, 1.9)], 21); [o.__setattr__('hide_render', True) for o in k2]
    def step(t):
        M_(t); u = ss(t, .45, 1); cam((-11.5 + 6 * t, -27 - 5 * u, GZ + 2.1 + 14.5 * u), (1.5, 7 + 2 * u, GZ + 3.6 - .6 * u), 23)
        for q, a in K_: on, dz = upal(t, .01 + .030 * a); vid(q, on); [setattr(o, 'delta_location', (0, 0, dz * .7)) for o in q]
        for o, a in BL: on, dz = upal(t, .30 + .028 * a); o.hide_render = not on; o.delta_location = (0, 0, dz * .6)
        for o, a in PL: on, dz = upal(t, .46 + .033 * a); o.hide_render = not on; o.delta_location = (0, 0, dz * .45)
    return step, .35
@shot
def dug2():                                                                        # те же колонны и пол, на них встают арки; спереди виден подвал
    uchastok(); D, P_, sh, N = zal_(9); day(.78, -58, 33); zh = mm('zhz2', lambda: krm('zhz2', (.20, .26, .28), .42, .2)); [kolonna(i * 4.5, j * 4.5 - 12, zh, 5.7) for i in range(-8, 9) for j in range(5)]; b = MB2(); [b.box('krz', (s * 38.2, 22, GZ + 3), (2.2, 74, 6.)) for s in (-1, 1)]; [b.box('krz', (k * 8.6, -14, GZ + 3), (1.6, 1.5, 5.8)) for k in (-4, 4)]; b.done('bk'); M_ = brig([('sto', -5.4, -7, .75, 2.6), ('idi', -8.0, 2, .75, 2.8), ('kir', 13, -6, .75, .3), ('sto', 15, -4, .75, -2.), ('mol', -25, -6, .75, 1.), ('idi', 4, -18, GZ, 1.7), ('sto', -7, -17, GZ, 2.9)], 6)
    def step(t):
        M_(t); u = ss(t); cam((-25 + 17 * u, -62 + 5 * u, GZ + 4.5 + 13 * u), (0, 2, 9.5 - 1.0 * u), 23)
        for i, o in enumerate(D): u = ss(t, .03 + .075 * i, .15 + .075 * i); o.hide_render = u <= 0; o.location.z = 22 * (1 - u) ** 2
        for i, L in enumerate(P_): vid(L, t > .18 + .075 * (i + 1))
    return step, .35
@shot
def okn():                                                                         # кладка вблизи: кирпич за кирпичом вокруг острого окна
    day(.74, -118, 36); ulitsa(); R = random.Random(3); MT['kamb'] = KAMB(); MT['stek'] = STEK(); w, zs, H_ = 1.5, 2.3, 4.9; hh = lambda z: 99 if z < .55 else w / 2 if z < zs else (-1 if (z - zs) > w * .87 else w * math.cos(math.asin((z - zs) / w)) - w / 2)
    KR = [mm(f'kk{k}', lambda k=k: img(f'kk{k}', 'red_brick_03', .9, c_, .25, bump=.5)) for k, c_ in enumerate(((.95, .50, .38), (.80, .40, .30), (1.05, .60, .44), (.70, .36, .28)))]; st = mm('shov', lambda: _mat('shov', .95, (.42, .38, .33))[0]); RY = []; n = int(H_ / .086)
    for j in range(n):
        z = .043 + .086 * j; L_ = []; ot = hh(z) if z > .55 else -1
        V = {k: ([], []) for k in range(4)}
        for i in range(-16, 17):
            x = i * .245 + (.1225 if j % 2 else 0)
            if abs(x) > 3.3 or abs(x) < ot + .30 and ot > -1: continue
            P_ = V[R.randrange(4)]; e = R.uniform(-.006, .006); b0 = len(P_[0]); P_[0].extend((x + sx * .116, -.06 * 1 + e + sy * .06, z + sz * .037) for sz in (-1, 1) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))); P_[1].extend([(b0, b0 + 1, b0 + 5, b0 + 4), (b0 + 1, b0 + 2, b0 + 6, b0 + 5), (b0 + 3, b0, b0 + 4, b0 + 7), (b0 + 4, b0 + 5, b0 + 6, b0 + 7)])
        for k, (v, f) in V.items():
            if v: L_.append(mesh('kr', v, f, KR[k], False, uv=[(p[0] + R.random(), p[2] + p[1]) for p in v]))
        for s in (-1, 1): a = max(ot + .24, 0) if ot > -1 else 0; L_.append(bxx((s * (a + 3.35) / 2, .02, z), (3.35 - a, .10, .086), st))
        RY.append(L_)
    b = MB2(); okno(b, 0, .6, w, zs - .6 + w * .87, -.10, fr=.20); O_ = b.done('ok'); KL = []
    for s in (-1, 1):                                                              # белые клинья стрелки
        for k in range(7):
            a0, a1 = k * pi / 21 + .008, (k + 1) * pi / 21 - .008; c_ = -s * w / 2; q = [(c_ + s * r * math.cos(a), zs + r * math.sin(a)) for r, a in ((w + .20, a0), (w + .46, a0), (w + .46, a1), (w + .20, a1))]; v = [(x, y, z) for y in (-.20, .05) for x, z in q]; KL.append((mesh('kl', v, [(0, 1, 2, 3), (4, 5, 1, 0), (5, 6, 2, 1), (6, 7, 3, 2), (7, 4, 0, 3)], MT['kamb'], False), k))
    dk = DOSK(); [rod((x, -1.9, 0), (x, -1.9, 4.2), .055, dk) for x in (-3.3, -1.3, 1.2, 3.2)]; M_ = [Ch(1, -1.75, -.95, .0, pi, 1.), Ch(4, 1.95, -.95, .0, pi, 1.)]; bxx((-2.9, -1.1, .25), (.7, .45, .5), KR[0]); ruka = bxx((0, 0, 0), (.23, .11, .07), KR[2])
    def step(t):
        h = 1.1 + (H_ - 1.1) * min(1, t / .86) * 1.02
        for j, L_ in enumerate(RY): z = .086 * j; vid(L_, z < h)
        vid(O_, t > .16); [setattr(o, 'hide_render', h < zs + (w + .3) * math.sin(k * pi / 21) + .1) for o, k in KL]; e = ss(t); cam((-1.5 + 1.7 * e, -6.6 + .6 * e, 1.5 + 1.6 * e), (.05, 0, 1.75 + 1.05 * e), 24)
        [m.pose(sh=(.9 + .5 * abs(math.sin(t * 11 + i)) , 1.3), el=(.7, .5 + .3 * math.sin(t * 11 + i)), lean=.06) for i, m in enumerate(M_)]; ruka.location = M_[0].o.matrix_basis @ Vector(M_[0].h[0])
    return step, .35
@shot
def gos2():                                                                        # гостиница с фундамента: камень в траншее, этажи, башни, часы
    day(.74, -115, 36); ulitsa(); MT['plt'] = MT.get('plt') or KAMB(); b = MB2(); [b.box('kamb', (-3, 6.5, z), (86 - i * 2, 17 - i, .7)) for i, z in enumerate((.1, .6))]; fu = b.done('fu'); S_ = [('fu', fu)] + pankras(); sl = sloi(S_, .02, .80); g = brig([('mol', -20, -3.9, .1, pi), ('idi', -30, -6.2, .1, pi / 2), ('sto', -14, -6.6, .1, 2.6), ('kir', 0, -4.2, .1, pi), ('idi', 10, -6.0, .1, -pi / 2), ('sto', 18, -5.4, .1, -2.4)], 4); dk = DOSK(); LE = [rod((x, -2.4, 0), (x, -2.4, 21), .07, dk) for x in np.arange(-40, 46, 4.)] + [rod((-41, -2.4, z), (45, -2.4, z), .06, dk) for z in range(3, 21, 3)] + [bxx((2, -1.9, z - .1), (86, 1.1, .07), dk) for z in range(3, 21, 6)]
    def step(t): e = ss(t); cam((-58 + 30 * e, -46 - 22 * e, 3.2 + 15 * e), (-16 + 20 * e, 3, 6.5 + 17 * e), 23 - 2 * e); sl(t); g(t); [setattr(o, 'hide_render', not .10 < t < .84) for o in LE]
    return step, .3
def sborka(l, E_, gotovo=()):
    def go(t):
        for k in l.d:
            e = next((q for q in E_ if q[0] == k), None)
            for o in l.d[k]:
                if e is None: o.hide_render = k not in gotovo; continue
                u = ss(t, e[1], e[1] + e[3]); o.hide_render = t < e[1]; side = math.copysign(e[2], l.b[o].x) if k in ('kol', 'kom', 'sha') else 0; o.location = l.b[o] + Vector((side * (1 - u) ** 1.5, 0, 0 if side else e[2] * (1 - u) ** 1.6))
        return t
    return go
@shot
def ram():                                                                         # вблизи: рама на козлах, к ней подкатывают колёса
    ceh(); l = Lok('zele'); go = sborka(l, [('ram', .0, 1.4, .16), ('kom', .20, 1.8, .14), ('kol', .30, 2.4, .26), ('sha', .66, 1.2, .18)]); ct = CHER(); ce = [rod((x, y, 2.6), (x, y, 9.4), .025, ct) for x in (-.5, .5) for y in (-3.2, 2.6)]; M_ = brig([('mol', 2.5, -3.0, -.25, -pi / 2), ('sto', 3.5, 1.3, -.25, -1.2), ('mol', 2.5, 3.6, -.25, -1.8), ('sto', -2.8, -5.2, -.25, 2.2)], 2)
    def step(t): go(t); M_(t); u = ss(t, 0, .16); [setattr(o, 'hide_render', t > .22) for o in ce]; [setattr(o, 'location', o.location) for o in ()]; a = -1.02 + .55 * t; r = 9.0 - 1.1 * t; cam((r * math.cos(a), r * math.sin(a) - .4, 1.15 + .9 * t), (.2, -1.1 + 1.1 * t, 1.05), 24)
    return step, .4
@shot
def kotl():                                                                        # вблизи: кран опускает котёл на раму, за ним будка и труба
    ceh(); l = Lok('zele'); go = sborka(l, [('kot', .02, 3.4, .34), ('dymk', .40, 2.2, .14), ('top', .48, 2.6, .14), ('bud', .58, 2.8, .16), ('tru', .74, 1.9, .12), ('zol', .86, .0, .05)], ('ram', 'kom', 'kol', 'sha')); ct = CHER(); ce = group(lambda: [rod((x, y, 0), (x, y, 9), .03, ct) for x in (-.55, .55) for y in (-2.4, .8)]); M_ = brig([('sto', 2.7, -3.9, -.25, -pi / 2 - .3), ('mol', 2.7, 2.6, -.25, -1.8), ('sto', -2.9, -3.6, -.25, 2.0)], 9)
    def step(t): go(t); M_(t); u = ss(t, .02, .36); ce.location = (0, 0, 2.9 + 3.4 * (1 - u) ** 1.6); vid(ce.children, t < .40); a = -.98 + .50 * t; r = 10.4 - .6 * t; cam((r * math.cos(a), r * math.sin(a) - .5, 3.3 - .9 * t), (0, -.9 + .5 * t, 2.35 + .5 * (1 - t)), 24)
    return step, .4
XY = Vector((6, -86, 0))
def yamka(u_mat='glna'):                                                           # вырез в долине и мелкая земля под яму: возвращает f(глубина)
    o = bpy.data.objects['dol'] if 'dol' in bpy.data.objects else None; import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if abs(f.calc_center_median().x - 8) < 12 and abs(f.calc_center_median().y + 86) < 12], context='FACES'); bm.to_mesh(o.data); bm.free(); G_ = np.arange(-12.5, 12.6, .25); n = len(G_); z0 = GL(XY.x, XY.y); m = mm('glna', lambda: img('glna', 'brown_mud_dry', .30, (.66, .50, .38), .5, bump=1.3)); P = [(8 + x, -86 + y) for y in G_ for x in G_]; k_ = lambda x, y: (1 - ss(abs(x - XY.x), 2.9, 3.6)) * (1 - ss(abs(y - XY.y), 2.5, 3.2)); F = np.array([k_(x, y) for x, y in P]); B0 = np.array([GL(x, y) + .03 for x, y in P]); SH_ = np.array([.16 * noise.noise(Vector((x * 1.1, y * 1.1, 3))) for x, y in P]); BK = np.array([.55 * math.exp(-((max(abs(x - XY.x) - 4.6, abs(y - XY.y) - 4.2)) / .9) ** 2) * (1 if y > XY.y - 2 else .25) for x, y in P])
    mg = mm('dol', lambda: None); q = mesh('yam', [(x, y, z) for (x, y), z in zip(P, B0)], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], m, True, uv=P); q.data.materials.append(mg); far = [max(abs(q.data.vertices[f.vertices[0]].co.x - XY.x), abs(q.data.vertices[f.vertices[0]].co.y - XY.y)) > 6.3 + .9 * noise.noise(Vector((f.center.x * .7, f.center.y * .7, 9))) for f in q.data.polygons]; q.data.polygons.foreach_set('material_index', [1 if a else 0 for a in far]); C_ = np.array([c for p in P for c in (p[0], p[1], 0)], np.float32)
    def f(u, h=4.2): C_[2::3] = B0 - F * u * h + SH_ * F * (u > 0) + BK * u; q.data.vertices.foreach_set('co', C_); q.data.update()
    return f, z0
@shot
def yama():                                                                        # яма под опору: копают до скалы, внизу льют бетон
    day(.75, -60, 42); dolina(c=(8, -100), derev=400, trav=2400); most_(13, 21); f, z0 = yamka(); MT['bet'] = BET(); dk = DOSK(); W_ = 5.4; be = bxx((XY.x, XY.y, 0), (5.9, 5.1, 1), mm('syr2', lambda: img('syr2', 'concrete_wall_004', .3, (.66, .65, .62), .4, rough=.35))); C = XY; [rod((C.x + x, C.y + y, z0), (C.x, C.y, z0 + 5.6), .09, dk) for x in (-4.2, 4.2) for y in (-3.6, 3.6)]; bad = group(lambda: [rod((0, 0, -.35), (0, 0, .35), .42, mm('zhk', lambda: img('zhk', 'rusty_metal_02', .7, (.30, .26, .24), .4, bump=.5))), rod((0, 0, .3), (0, 0, 9), .025, CHER())]); N_ = brig([('kir', C.x - 1.5, C.y - .2, 0, .8), ('kir', C.x + 1.5, C.y + .6, 0, -.9)], 5); M_ = brig([('sto', C.x - 4.7, C.y - 1.4, z0, 1.3), ('mol', C.x + 4.9, C.y - .5, z0, -1.5), ('idi', C.x - 8, C.y - 3, z0, 1.4)], 8); [m.at(x, y, GL(x, y)) for m, _, x, y, z, rz, p in M_.E]; kap = [(shar(random.Random(i).uniform(.04, .11), MT['bet']), random.Random(i + 99).gauss(0, .22), random.Random(i + 7).gauss(0, .22), random.Random(i + 3).random()) for i in range(90)]
    def step(t):
        u = .22 + .78 * ss(t, 0, .50); f(u); g = z0 - 4.2 * u; h = 3.4 * ss(t, .58, .98); be.location = (C.x, C.y, z0 - 4.3 + h / 2); be.scale = (5.9 / be.dimensions.x * be.scale.x if 0 else be.scale.x, be.scale.y, max(h, .02)); be.hide_render = t < .58
        for m, e, x, y, z, rz, p in N_.E: m.pose(**digp(t * 3.2 + p)); m.at(x, y, g); vid([m.o] + list(m.o.children_recursive), t < .56)
        [m.pose(**(karp(t * 3 + p) if e == 'mol' else dict(sh=(.2, .5), el=(.5, 1.)))) for m, e, x, y, z, rz, p in M_.E]; k = (t * 2.4) % 1; bad.location = (C.x, C.y, g + .5 + (z0 + 3.5 - g) * abs(2 * k - 1) if t < .56 else z0 + 1.7); vid(bad.children, True)
        for o, a, b_, r in kap: v = (r + t * 9) % 1; zt, zb_ = z0 + 1.4, z0 - 4.3 + h; o.location = (C.x + a * (1 + v), C.y + b_ * (1 + v), zt + (zb_ - zt) * v ** 1.6); o.hide_render = t < .57
        a = -1.95 + .5 * t; r = 10.6 - .8 * t; cam((C.x + r * math.cos(a), C.y + r * math.sin(a), z0 + 6.6 - .6 * t), (C.x, C.y, z0 - .9), 23)
    return step, .4
@shot
def opor():                                                                        # опора в настоящий рост: форма из досок ползёт вверх, внизу уже голый бетон
    day(.75, -62, 38); dolina(c=(8, -104), derev=500, trav=2400); most_(13, 21); MT['bet'] = BET(); C = Vector((-16, -74, 0)); z0 = GL(C.x, C.y); H_ = 22.; N = 18; hh = H_ / N; dk = DOSK(); w = lambda z: 5.0 - 1.5 * z / H_; d = lambda z: 6.4 - 1.3 * z / H_; BT, FO = [], []; bxx((C.x, C.y, z0 + .1), (6.6, 8., .9), MT['bet'])
    for i in range(N):
        za, zb_ = z0 + .4 + i * hh, z0 + .4 + (i + 1) * hh; b = MB2(); q = lambda z, e=0.: [(C.x + sx * (w(z - z0) / 2 + e), C.y + sy * (d(z - z0) / 2 + e), z) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; A, B = q(za), q(zb_)
        for k in range(4): l_ = math.dist(A[k], A[(k + 1) % 4]); b.q('bet', [A[k], A[(k + 1) % 4], B[(k + 1) % 4], B[k]], [(k * 7, za), (k * 7 + l_, za), (k * 7 + l_, zb_), (k * 7, zb_)])
        b.q('bet', B, [(0, 0), (4, 0), (4, 5), (0, 5)]); BT.append(b.done('be')); L_ = []
        for s in range(4):
            z = za + (s + .5) * hh / 4; W2, D2 = w(z - z0), d(z - z0)
            for k in (-1, 1): L_ += [bxx((C.x, C.y + k * (D2 / 2 + .06), z), (W2 + .3, .10, hh / 4 - .02), dk), bxx((C.x + k * (W2 / 2 + .06), C.y, z), (.10, D2, hh / 4 - .02), dk)]
        for k in (-1, 1): L_ += [bxx((C.x + x, C.y + k * (D2 / 2 + .18), (za + zb_) / 2), (.14, .14, hh), dk) for x in (-1.6, -.55, .55, 1.6)] + [bxx((C.x + k * (W2 / 2 + .18), C.y + y, (za + zb_) / 2), (.14, .14, hh), dk) for y in (-2, -.7, .7, 2)]
        FO.append(L_)
    LE = []
    for s in (-1, 1):                                                              # леса по бокам, растут вместе с опорой
        for i in range(N // 2): z = z0 + i * hh * 2; x0, x1 = C.x + s * 3.3, C.x + s * 5.0; LE.append(([rod((x, C.y + y, z), (x, C.y + y, z + hh * 2), .075, dk) for x in (x0, x1) for y in (-3, 0, 3)] + [rod((x1, C.y - 3, z), (x1, C.y + 3, z + hh * 2), .05, dk), bxx(((x0 + x1) / 2, C.y, z + hh * 2), (1.7, 6.6, .08), dk)], i * 2))
    M_ = brig([('mol', C.x - 2.6, C.y - 5.0, 0, 2.9), ('sto', C.x - 6.8, C.y - 5.4, 0, 2.3), ('idi', C.x - 10, C.y - 7, 0, 1.5), ('sto', C.x + 5.9, C.y - 5.0, 0, -2.5)], 4); [m.at(x, y, GL(x, y)) for m, _, x, y, z, rz, p in M_.E]; V_ = [Ch(2, C.x - 4.1, C.y - 1.6, 0, 1.2, 1.), Ch(0, C.x + 4.1, C.y - 1.2, 0, -1.3, 1.)]
    def step(t):
        k = 1.5 + (N + .5) * min(1, t / .84); [vid(o, i < k - .9) for i, o in enumerate(BT)]; [vid(o, k - 4.2 < i < k and not (t > .88)) for i, o in enumerate(FO)]; [vid(o, i < k + 1) for o, i in LE]; zv = z0 + 2 * hh * max(1, math.floor(min(k, N) / 2))
        [m.at(C.x + s * 4.1, C.y - 1.4, zv + .05) for s, m in zip((-1, 1), V_)]; [m.pose(**karp(t * 3.2 + i * .4)) for i, m in enumerate(V_)]; [m.pose(**(karp(t * 3 + p) if e == 'mol' else dict(sh=(.2, .5), el=(.5, 1.)))) for m, e, x, y, z, rz, p in M_.E]
        e = ss(t); a = -2.10 + .42 * t; r = 21 + 8 * e; cam((C.x + r * math.cos(a), C.y + r * math.sin(a), z0 + 2.0 + 13 * e), (C.x, C.y, z0 + 4.2 + 7.5 * e), 21)
    return step, .35
@shot
def dolp():                                                                        # пустая долина до моста: болото, река, разметчики с вешками
    day(.72, -60, 34); dolina(c=(-50, -96), derev=700); reka(); kr, be = krm('vek', (.50, .05, .03), .6), mm('blk', lambda: _mat('blk', .6, (.80, .78, .70))[0]); dk = DOSK()
    for k in range(-9, 10):
        x, y, z, a = pm(k * 15.24); zg = GL(x, y); [rod((x, y, zg + .9 * i), (x, y, zg + .9 * (i + 1)), .11, kr if i % 2 else be) for i in range(5)]
    M_ = brig([('sto', -58, -90, 0, 2.6), ('idi', -66, -92, 0, 1.6), ('sto', -52, -88, 0, 2.2), ('kir', -47, -93, 0, 2.)], 3); [m.at(x, y, GL(x, y)) for m, _, x, y, z, rz, p in M_.E]; n = group(lambda: [rod((.5 * math.cos(a), .5 * math.sin(a), 0), (0, 0, 1.4), .035, dk) for a in (0, 2.1, 4.2)] + [rod((-.2, 0, 1.5), (.2, 0, 1.5), .06, ZOLO())]); n.location = (-57.2, -89, GL(-57.2, -89))
    def step(t):
        [m.pose(**(digp(t * 3 + p) if e == 'kir' else walkp(t * 3 + p, .5) if e == 'idi' else dict(sh=(.9, .6), el=(.9, 1.0)))) for m, e, x, y, z, rz, p in M_.E]; cam((-74 + 20 * t, -112 + 6 * t, 10 + 9 * t), (-34 + 30 * t, -40, 10 + 2 * t), 23)
    return step, .3

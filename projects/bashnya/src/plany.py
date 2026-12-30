# Планы ролика. t 0..1 внутри плана, метры. Алматы: +y на юг, к горам.
RND = random.Random
def lin(a, b, t): return a + (b - a) * min(max(t, 0), 1)
def prizrak(n='prz', col=(.10, .55, 1), k=.10, e=1.):                 # полупрозрачная голограмма
    m = bpy.data.materials.new(n); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = k; q = N.new('ShaderNodeEmission'); q.inputs[0].default_value = (*col, 1); q.inputs[1].default_value = e; L.new(t.outputs[0], x.inputs[1]); L.new(q.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
def svet_mat(n, col, e): return mt(n, col, .5, e)
def lesa(m):                                                          # деревянные леса внутри наклона ног
    b = Bars()
    for q in range(4):
        sx, sy = SGN[q]
        for i in range(4):
            for j in range(4):
                x, y = sx * (24 + i * 4.2), sy * (24 + j * 4.2); h = 30 if max(i, j) < 2 else 20 if max(i, j) < 3 else 9
                b.add((x, y, 0), (x, y, h), .42)
                for z in range(0, h - 4, 5):
                    if i < 3 and (z + 5 <= (30 if max(i + 1, j) < 2 else 20 if max(i + 1, j) < 3 else 9)): b.add((x, y, z + 5), (x + sx * 4.2, y, z + 5), .26); b.add((x, y, z), (x + sx * 4.2, y, z + 5), .16)
                    if j < 3 and (z + 5 <= (30 if max(i, j + 1) < 2 else 20 if max(i, j + 1) < 3 else 9)): b.add((x, y, z + 5), (x, y + sy * 4.2, z + 5), .26); b.add((x, y, z), (x, y + sy * 4.2, z + 5), .16)
    o = b.mesh('lesa', m); o.location = (*CEN, 0); o.rotation_euler = (0, 0, RZ); return o
def stroyka(m, kr2=True):                                             # краны, фуры, детали вокруг площадки
    k = [bolshoy_kran(*pered(-92, 6)[:2], 150, .05)] + ([bolshoy_kran(*pered(88, 30)[:2], 175, 2.7)] if kr2 else []); R = RND(1)
    for i in range(4): x, y, _ = pered(-46 + i * 24, -74 - (i % 2) * 5); fura(x, y, pi / 2 + RZ + .1 * (i - 2), .1, i, m)
    for i in range(3): x, y, _ = pered(-20 + i * 22, -92); o = seg((3, i + 1, 0), m); leg(o, x, y, .8, RZ + .2 * i, .1)
    x, y, _ = pered(34, -58); glb('ekskav', x, y, 4.6, 2.2, z=.1); return k
# ---------- хук
@shot
def h_net():                                                          # Париж: башня исчезает сверху вниз
    light('day', az=-128, el=36); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0)
    def st(t): b.vid(lin(334, -14, ss(t, .12, .93)), 70, up=90); cam((-54 + 10 * t, -350 + 40 * t, 2.4), (6, 0, lin(142, 118, t)), 21)
    return st, .3
def _kol(tr=True):                                                           # колонна к горам
    vecher(30, .85); m = zhelezo(); zem('step', 'leafy_grass', (.13, .13, .045), (.22, .19, .075), 9000); dem(.5); a = asf(); cu((0, 2200, .06), (11, 5600, .12), a); w = mt('raz', (.8, .8, .75), .7); [cu((0, -60 + i * 9, .125), (.16, 3.4, .02), w) for i in range(190)]; [cu((s * 5.1, 2200, .125), (.16, 5600, .02), w) for s in (-1, 1)]; big()
    tr and trava(26000, (10.5, -34, 5), (2, 30, 0), lambda x, y: abs(x) > 6.6, .92, (.25, .7)); [tree(-16 - RND(i).uniform(0, 14), 40 + i * 30, RND(i).uniform(9, 15), i, 'far') for i in range(30)]; return m, [fura(2.7, -70 + i * 21.5, pi, .12, i, m) for i in range(74)]
def _ed(F, x): [setattr(e, 'location', (e.location.x, -70 + i * 21.5 + x, .12)) for i, e in enumerate(F)]
@shot
def h_fury():
    m, F = _kol()
    def st(t): _ed(F, 34 * t); cam((9.6, -36, 3.2), (.6, 30, lin(8.5, 9.5, t)), 24)
    return st, .5
@shot
def s_fury():                                                         # дорога: с воздуха хвост до самых гор
    m, F = _kol(False)
    def st(t): _ed(F, 46 * t); cam((lin(11, 30, ss(t)), -46, lin(6, 44, ss(t))), (0, 60, lin(8, 12, t)), 24)
    return st, .5
@shot
def h_rost():                                                         # Алматы: башня вырастает за секунды
    P = almata(gap=(12, 40), v=22); b = Bsh(zhelezo())
    def st(t): P.at(t * 4); b.vid(lin(4, 420, ss(t, 0, .9)), 60, up=110); u = ss(t); cam((lin(-130, -40, u), lin(-600, -560, u), lin(92, 128, u)), (-13, 41, lin(105, 152, u)), 23)
    return st, .4
@shot
def d_sklad():                                                        # «дано»: детали рядами, фуры
    light('day', az=-120, el=40); parizh(); m = zhelezo(); w = _sklad(m)
    def st(t): cam((lin(26, 2, ss(t)), lin(-338, -326, t), lin(20, 26, t)), (4, -190, 9), 22)
    return st, .3
def _sklad(m, tops=60):
    b = Bsh(m, (0, 0, 0), 0); b.vid(tops); w = mt('bel', (.88, .87, .82), .6); R = RND(2); cu((0, -235, .05), (130, 230, .1), asf()); n = 1
    for j in range(8):
        for i in range(3):
            x, y = -42 + i * 25, -140 - j * 22; f, k = R.choice(((3, R.randrange(7)), (4, R.randrange(9)), (3, R.randrange(7)), (4, R.randrange(5)))); o = seg((f, k, 0), m); P = np.array([v.co for v in o.data.vertices]); leg(o, x, y, 12 / max(np.ptp(P[:, 2]), 10), pi / 2 if f == 4 else 0); n += R.randrange(37, 61); nomer('№ ' + str(n), (x, y - 9.4, .13), 4.0, (0, 0, 0), w)
    [fura(36, -120 - i * 22, 0, load=i, m=m) for i in range(10)]; [cu((s * 13 - 17, -235, .11), (.18, 215, .02), w) for s in (-3, -1, 1, 3)]
# ---------- устройство
def _shema(gold, top=400, ghost=True):
    studia(); m = zhelezo('zh', (.42, .28, .15)); b = Bsh(m, (0, 0, 0), 0); g = mt('gold', (.95, .36, .03), .4, .30, .3); p = prizrak(); b.vid(400); b.krasit(lambda z, k, q: not gold(z, k, q), p); b.krasit(lambda z, k, q: k == 'c', m); b.krasit(gold, g); return b, m, g, p
@shot
def k_nogi():
    b, m, g, p = _shema(lambda z, k, q: isinstance(k, tuple) and k[0] == 1)
    def st(t): a = -2.15 + .55 * t; cam((250 * math.cos(a), 250 * math.sin(a), lin(34, 60, t)), (0, 0, lin(48, 78, t)), 23)
    return st, .12
@shot
def k_poyas():                                                        # этаж-ремень опускается на ноги
    b, m, g, p = _shema(lambda z, k, q: k == 'e1'); b.krasit(lambda z, k, q: isinstance(k, tuple) and k[0] == 1, m); b.vid(400, net=('a', 3, 4, 'e2', 'e3', 2)); E1 = next(L for z, k, q, L in b.p if k == 'e1')
    def st(t):
        for o in E1: o.location = b.b[o] + Vector((0, 0, 46 * (1 - ss(t, .02, .34)) ** 2))
        a = -2.0 + .3 * t; cam((190 * math.cos(a), 190 * math.sin(a), 66), (0, 0, 43), 23)
    return st, .12
@shot
def k_arka():
    b, m, g, p = _shema(lambda z, k, q: k == 'a'); b.krasit(lambda z, k, q: isinstance(k, tuple) and k[0] == 1 or k == 'e1', m); b.vid(400, net=(2, 3, 4, 'e2', 'e3')); A1 = [L for z, k, q, L in b.p if k == 'a']
    def st(t):
        for L in A1:
            for o in L: o.location = b.b[o] + Vector((0, 0, -44 * (1 - ss(t, 0, .4))))
        cam((lin(-46, 34, t), -186, 16), (0, 0, 36), 22)
    return st, .12
@shot
def k_resh():                                                         # решётка вблизи
    studia(); m = zhelezo('zh', (.42, .28, .15)); b = Bsh(m, (0, 0, 0), 0)
    def st(t): u = ss(t); cam((lin(-116, -82, u), lin(-88, -108, u), lin(10, 34, u)), (-47, -47, lin(20, 36, u)), lin(23, 27, u))
    return st, .12
@shot
def k_veter():
    studia(); m = zhelezo('zh', (.42, .28, .15)); b = Bsh(m, (0, 0, 0), 0)
    def st(t): b.kach(1.6 * math.sin(t * 7)); cam((lin(-20, 20, t), -430, 40), (0, 0, 150), 25)
    return st, .12
# ---------- разборка
@shot
def s_kran():                                                         # кран уносит верхушку
    light('day', az=-128, el=36); parizh(); m = zhelezo(); b = Bsh(m, (0, 0, 0), 0); b.vid(188.5); e = novoe(verh, m); b1 = set(sc.objects); k = bolshoy_kran(250, 10, 420, pi, e, 330); T_ = [o for o in set(sc.objects) - b1 if o.type == 'CURVE']; pv = link(bpy.data.objects.new('pv', None)); pv.location = (250, 10, 0); bpy.context.view_layer.update(); 
    for o in [k, e] + T_: o.parent = pv; o.matrix_parent_inverse = Matrix.Translation((-250, -10, 0))
    def st(t): pv.rotation_euler = (0, 0, -.30 * ss(t)); cam((lin(-70, -50, t), -330, 3), (lin(20, 44, t), 0, 172), 23)
    return st, .3
@shot
def s_nomer():                                                        # проезд над номерами
    light('day', az=-120, el=40); parizh(); _sklad(zhelezo())
    def st(t): cam((-4, lin(-344, -272, t), lin(9.5, 8, t)), (-6, lin(-318, -246, t), 2.2), 22)
    return st, .3
# ---------- место
def kontur(e=2.4):                                                    # четыре квадрата под ноги на земле
    g = mt('kont', (1, .62, .08), .5, e)
    for sx, sy in SGN:
        c = [pered(sx * x, sy * y, .5) for x, y in ((64, 64), (36, 64), (36, 36), (64, 36), (64, 64))]; tube(c, .55, g)
@shot
def a_mesto():
    P = almata(); kontur(); b = Bsh(prizrak(k=.16, e=1.3), ck=False); stadn = None
    def st(t): P.at(t * 3.5); b.vid(lin(-5, 400, ss(t, .25, .9)), 30, up=20); u = ss(t); cam((lin(-90, -50, u), lin(-440, -330, u), lin(330, 170, u)), (-13, lin(60, 41, u), lin(-10, 60, u)), 22)
    return st, .4
@shot
def a_mon():                                                          # монумент под аркой
    P = almata((-30, 0), 300, (8, 22)); kontur(); b = Bsh(prizrak(k=.22, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): P.at(t * 3); cam((lin(-26, -12, t), -47, 2.0), (-13, 41, lin(26, 29, t)), 17)
    return st, .4
@shot
def a_prosp():                                                        # Сатпаева между ногами, пробка
    P = almata((-60, 60), 330, (6.4, 11), 2.); b = Bsh(prizrak(k=.24, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): P.at(t * 4); cam((lin(-176, -166, t), 50.5, lin(3.4, 4.4, t)), (-13, 72, 15.5), 20)
    return st, .4
# ---------- сборка
@shot
def p_nogi():
    P = almata(gap=(12, 34)); m = zhelezo(); b = Bsh(m); lesa(worn('brus', (.46, .31, .17), rnd=.3)); K = stroyka(m)
    def st(t): P.at(t * 3); b.vid(lin(4, 58, ss(t, 0, .95)), 26, 11, up=46, net=('e1', 'a')); [setattr(k, 'rotation_euler', (0, 0, (.05, 2.7)[i] + .35 * math.sin(t * 3 + i))) for i, k in enumerate(K)]; cam((lin(-125, -100, t), lin(-135, -125, t), lin(108, 98, t)), (-13, 41, lin(12, 20, t)), 26)
    return st, .4
def _etazh_na(b, f, hv=0):                                            # первый этаж отдельной группой
    E1 = next(L for z, k, q, L in b.p if k == 'e1'); e = link(bpy.data.objects.new('E1', None)); e.location = (0, 0, 52)
    for o in E1: o.parent = e; b.b[o] = b.b[o] - Vector((0, 0, 52)); o.location = b.b[o]
    e.parent = b.e; return e
@shot
def p_perekos():                                                      # этаж завис: одна нога выше
    P = almata(gap=(12, 34)); m = zhelezo(); b = Bsh(m); K = stroyka(m, False); e = _etazh_na(b, 0); b.vid(57.6, net=('a',)); hot = mt('krasn', (1, .05, .015), .4, 1.6); b.krasit(lambda z, k, q: k == (1, 4) and q == 0, hot)
    def st(t): b.vid(57.6, net=('a',)); u = ss(t, 0, .38); e.location = (0, 0, 52 + lin(16, 1.1, u)); e.rotation_euler = (.010 * u, -.020 * u + .004 * math.sin(t * 26) * (1 - t) * (t > .38), 0); u2 = ss(t); cam((lin(-140, -84, u2), lin(-92, -96, u2), lin(62, 47, u2)), pered(-24, -24, lin(46, 54, u2)), lin(21, 25, u2))
    return st, .4
@shot
def p_pesok():                                                        # ящик с песком: поршень садится, куча растёт
    P = almata(pered(-50, -50)[:2], 260, el=56, az=-118); m = zhelezo(); b0 = set(sc.objects); O = pered(-49, -52); st_ = mt('kamen2', (.46, .41, .33), .85, 0, 0, .5, 3, .05); pe = mt('pes', (.70, .52, .28), .95, 0, 0, .5, 30, .01); sl = mt('stal', (.20, .22, .24), .35, 0, .8, .15, 12, .01); br = worn('brus', (.42, .29, .16), rnd=.3)
    b = Bars(); n = Vector((0, -1, 0)); p = lambda s, t, y=0: Vector((s * 1.5 + 6 * t, y + 3 * t, 3.55 + 12.45 * t)); [b.add(p(s, 0, y), p(s, 1, y), .55) for s in (-1, 1) for y in (0, 2.4)]
    for i in range(6): t0, t1 = i / 6, (i + 1) / 6; b.lat(p(-1, t0), p(1, t1), .42, n, .11); b.lat(p(1, t0), p(-1, t1), .42, n, .11); b.add(p(-1, t0), p(1, t0), .2)
    UP = [b.mesh('noga', m), cu((0, 1.2, 3.5), (4.4, 3.8, .35), m)]; bm = [tuple((s * 1.5 + 6 * t + dx, 3 * t - .29, 3.55 + 12.45 * t)) for s in (-1, 1) for t in np.linspace(.02, .98, 60) for dx in (-.16, .16)]; UP += [ball(q, .045, m) for q in bm]; cu((0, 1.2, .35), (6.4, 5.6, .7), st_); PL = []; ST = []
    for s in (-1, 1):
        x = s * 1.25; bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.72, depth=1.7, location=(x, .3, 1.55)); o = bpy.context.object; o.data.materials.append(sl); bpy.ops.object.shade_auto_smooth(); bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=.58, depth=1.6, location=(x, .3, 2.65)); o = bpy.context.object; o.data.materials.append(mt('porsh', (.5, .5, .5), .22, 0, 1)); bpy.ops.object.shade_auto_smooth(); UP.append(o); [tube([(x + r_ * math.cos(a), .3 + r_ * math.sin(a), z) for a in np.linspace(0, 2 * pi, 60)], .05, sl) for r_, z in ((.74, .8), (.74, 2.36), (.74, 1.55))]
        for i in range(14): a = 2 * pi * i / 14; ball((x + .76 * math.cos(a), .3 + .76 * math.sin(a), 2.28), .04, sl)
        cu((x, -.44, 1.0), (.26, .12, .2), sl); ST.append(tube([(x, -.5, .97), (x, -1.1, .92), (x, -1.6, .74), (x, -2.0, .48), (x, -2.25, .1)], .055, pe)); V = [(r_ * math.cos(a) * (1 + .1 * math.sin(a * 5)), r_ * math.sin(a), z) for r_, z in ((1.25, 0.), (.8, .22), (.38, .45), (.05, .60)) for a in np.linspace(0, 2 * pi, 41)[:-1]]; o = poly(V, [(k * 40 + i, k * 40 + (i + 1) % 40, k * 40 + 40 + (i + 1) % 40, k * 40 + 40 + i) for k in range(3) for i in range(40)], pe, True); o.location = (x, -2.35, .02); PL.append(o)
    [bar((s * 3.4, 2.2, 0), (s * 3.4, 2.2, 7.5), .3, .3, br) for s in (-1, 1)]; [bar((s * 3.4, 2.2, .5), (-s * .4, 2.2, 7), .2, .2, br) for s in (-1, 1)]; [bar((-3.8, 2.2, z), (3.8, 2.2, z), .24, .24, br) for z in (3.9, 7.2)]
    for i in range(5): o = seg((3, i % 4 + 1, 0), m); leg(o, 13 + 9 * (i % 3), 16 + 11 * (i // 3), .6, .4 * i, .1)
    e = empt(set(sc.objects) - b0, 'PES'); e.location = O; e.rotation_euler = (0, 0, RZ); bz = {o: o.location.z for o in UP}; M_ = Matrix.Translation(O) @ Matrix.Rotation(RZ, 4, 'Z'); w = lambda q: tuple(M_ @ Vector(q))
    def st(t):
        d = .42 * ss(t, .12, .82); [setattr(o.location, 'z', bz[o] - d) for o in UP]; q = .25 + .85 * ss(t, .05, .85) ** .6; [setattr(o, 'scale', (q, q, q)) for o in PL]; [setattr(o, 'hide_render', t < .06 or t > .84) for o in ST]; cam(w((lin(-4.3, -3.2, t), -8.2, 1.5)), w((.4, .4, 2.6)), 24, 8)
    return st, .42
@shot
def e_poyas():                                                        # этаж сел, ремень застёгнут
    P = almata(gap=(12, 34)); m = zhelezo(); b = Bsh(m); stroyka(m, False); lesa(worn('brus', (.46, .31, .17), rnd=.3)); e = _etazh_na(b, 0); A1 = [L for z, k, q, L in b.p if k == 'a']; PF = Puffs(12, (.70, .66, .60), .5, 5)
    def st(t):
        P.at(t * 3); b.vid(57.6); T_ = .26; u = min(t / T_, 1) ** 2; e.location = (0, 0, 52 + lin(13, 0, u)); [setattr(o, 'hide_render', t < .45) for L in A1 for o in L]; q = max(0, t - T_); j = .9 * math.exp(-q * 14) * math.sin(q * 90) if q > 0 else 0; cam((lin(-150, -125, t), lin(-120, -140, t), 92 + j), (-13, 41, 34 + j), 26); PF.at(pered(-36, -36, 50), (t - T_) * 2.2, 13, 16)
    return st, .4
# ---------- заклёпка и болт вблизи (в метрах, стенд перед городом)
def _uzel():
    svet_al(30, -150); city(); m = zhelezo('zhu', (.150, .088, .048)); z0 = 70.; b0 = set(sc.objects); O = Vector(pered(-40, -66, z0)); cu((0, .02, 0), (1.7, .04, .62), m); cu((.35, -.018, 0), (.95, .036, .60), m); [cu((0, .10, s * .27), (1.9, .16, .04), m) for s in (-1, 1)]; R_ = .030
    def zak(x, z, mm, s=1.): o = ball((x, -.036, z), (R_ * s, R_ * .72 * s, R_ * s), mm); return o
    return m, O, b0, zak
def _posta(b0, O):
    e = empt(set(sc.objects) - b0, 'UZ'); e.location = O; e.rotation_euler = (0, 0, RZ); M_ = Matrix.Translation(O) @ Matrix.Rotation(RZ, 4, 'Z'); return lambda q: tuple(M_ @ Vector(q))
@shot
def z_zak():                                                          # раскалённая заклёпка и кувалда
    m, O, b0, zak = _uzel(); hot = mt('hot', (1, .16, .02), .5, 7); warm = mt('warm', (.75, .08, .01), .6, 1.3)
    for i in range(9):
        for s in (-1, 1): x = -.05 + i * .105; (i, s) != (3, 1) and zak(x, s * .15, warm if (i, s) == (2, 1) else m)
    h0 = zak(-.05 + 3 * .105, .15, hot); kg = prop('sledgehammer_01', 0, 0, .9, 0, z=0); pv = link(bpy.data.objects.new('pv', None)); bpy.context.view_layer.update(); P = np.array([tuple(o.matrix_world @ v.co) for o in kg.children_recursive if o.type == 'MESH' for v in o.data.vertices]); hd = P[P[:, 2] > P[:, 2].max() - .10]; c = (hd.max(0) + hd.min(0)) / 2; ax = np.ptp(hd, 0); kg.location -= Vector(c); kg.parent = pv; pv.rotation_euler = (0, 0, 0 if ax[1] > ax[0] else pi / 2); p2 = link(bpy.data.objects.new('p2', None)); pv.parent = p2; pv.location = (0, 0, .0); p2.location = (.265, -.20, .15); L_ = max(ax[0], ax[1]) / 2; w = _posta(b0, O); sp = [ball((0, 0, 0), .004, hot) for _ in range(26)]; R = RND(3); V = [(R.uniform(-1, 1), -R.uniform(.3, 1.2), R.uniform(-.4, 1.2)) for _ in sp]
    def st(t):
        n = 3; u = (t * n) % 1; d = (1 - ss(u, .0, .28)) if u < .3 else ss(u, .36, .95); y = -.066 - L_ - .42 * d; p2.location = (.265, y, .15 + .10 * d); p2.rotation_euler = (-.5 * d, 0, 0); k = 1.25 - .10 * min(int(t * n + .72), 3); h0.scale = (R_u * k, R_u * .72 * (2.1 - k), R_u * k)
        for o, v in zip(sp, V): q = max(0, u - .28) * .6; o.hide_render = not (.28 < u < .80); o.location = w((.265 + v[0] * q, -.05 + v[1] * q, .15 + v[2] * q - 3 * q * q))
        cam(w((lin(-.62, -.45, t), -1.15, .30)), w((.24, -.06, .08)), 30, 4)
    R_u = .036; return st, .4
@shot
def z_bolt():                                                         # вместо заклёпок — болты
    m, O, b0, zak = _uzel(); s_ = mt('bolt', (.62, .63, .64), .24, 0, 1); G = []
    for i in range(9):
        for s in (-1, 1):
            x = -.05 + i * .105; bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=.036, depth=.030, location=(x, -.052, s * .15), rotation=(pi / 2, 0, 0)); o = bpy.context.object; o.data.materials.append(s_); q = o.modifiers.new('b', 'BEVEL'); q.width = .003; bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=.046, depth=.007, location=(x, -.040, s * .15), rotation=(pi / 2, 0, 0)); bpy.context.object.data.materials.append(s_); bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=.018, depth=.05, location=(x, -.080, s * .15), rotation=(pi / 2, 0, 0)); r = bpy.context.object; r.data.materials.append(s_); G.append((o, r, i * 2 + (s < 0)))
    w = _posta(b0, O)
    def st(t):
        for o, r, i in G: a = ss(t * 1.15, i / 24, i / 24 + .2); o.location.y = lin(-.30, -.052, a); o.rotation_euler = (pi / 2, a * 9, 0); r.hide_render = a < .5
        cam(w((lin(-.50, .10, ss(t)), -1.05, .34)), w((lin(.15, .42, ss(t)), -.05, .02)), 28, 4)
    return st, .4
@shot
def g_yarus():                                                        # ярус за ярусом
    P = almata(gap=(12, 34), v=20); m = zhelezo(); b = Bsh(m); K = stroyka(m); [setattr(k, 'scale', k.scale * 1.9) for k in K[:1]]
    def st(t): P.at(t * 4); T_ = ss(t, 0, .97); b.vid(lin(58, 340, T_), 34, up=60); [setattr(k, 'rotation_euler', (0, 0, (.05, 2.7)[i] + .5 * math.sin(t * 5 + i))) for i, k in enumerate(K)]; cam((lin(-200, -120, t), lin(-330, -470, t), lin(50, 175, T_)), (-13, 41, lin(58, 178, T_)), 23)
    return st, .4
# ---------- толчок
@shot
def v_tryas():
    P = almata((-60, 60), 330, (6.4, 12), 0.); b = Bsh(zhelezo())
    def st(t): j = math.sin(pi * min(t * 1.3, 1)); b.kach(2.2 * j * math.sin(t * 15)); q = .16 * j; cam((-172 + q * math.sin(t * 71), 50.5 + q * math.sin(t * 83), 3.4 + q * math.sin(t * 97)), (-20, 70, 34 + 1.6 * j * math.sin(t * 61)), 20, roll=.012 * j * math.sin(t * 77))
    return st, .36
@shot
def v_kach():
    P = almata(gap=(12, 34), v=0.); m = zhelezo(); b = Bsh(m); hot = mt('krasn', (1, .05, .015), .4, 1.9); b.krasit(lambda z, k, q: k in ((2, 3), (3, 0)), hot); ok = [False]
    def st(t):
        if t > .80 and not ok[0]: ok[0] = True; b.krasit(lambda z, k, q: k in ((2, 3), (3, 0)), mt('zelen', (.05, .75, .30), .4, 1.2))
        b.kach(9 * math.sin(t * 13) * (1 - .55 * t)); u = ss(t); cam((lin(-190, -40, u), lin(-500, -430, u), lin(70, 128, u)), (-13, 41, lin(140, 168, u)), lin(27, 33, u))
    return st, .36
# ---------- готово
@shot
def o_stoit():
    P = almata(); b = Bsh(zhelezo())
    def st(t): P.at(t * 2.5); cam((lin(-150, -120, t), lin(-520, -490, t), lin(60, 78, t)), (-13, 41, lin(146, 158, t)), 21)
    return st, .4
@shot
def i_verh():                                                         # с третьего этажа: горы и город
    P = almata(CEN, 700, (14, 40)); m = zhelezo(); b = Bsh(m); k = 0
    def st(t): P.at(t * 4); u = ss(t); a = lin(-.62, .10, u); cam(pered(46 * math.sin(a), -46 * math.cos(a), lin(284, 296, u)), pered(lin(5, 2, u), 0, lin(274, 278, u)), 21)
    return st, .4
def vyveska(x, y, s, dz=0):
    kg = .66 if len(s) < 6 else .43; w = mt('vyv', (.86, .80, .62), .6); t = mt('kr', (.45, .04, .03), .6); br = worn('brus', (.42, .29, .16), rnd=.3); b0 = set(sc.objects); cu((0, 0, 2.35), (2.3, .07, .82), w); nomer(s, (0, -.045, 2.33), kg, (pi / 2, 0, 0), t); [bar((k * .95, .05, 0), (k * .95, .05, 2.75), .09, .09, br) for k in (-1, 1)]; e = empt(set(sc.objects) - b0, 'V'); e.location = (x, y, dz); return e
@shot
def i_kassa():                                                        # юрта-касса у ноги, башня уходит вверх
    P = almata((-13, 0), 300, (12, 34)); b = Bsh(zhelezo()); x, y, _ = pered(6, -78); yurta_kassa(x, y, RZ + .1); vyveska(x - 3.6, y - 2.2, 'БАУРСАКИ', .05)
    def st(t): cam((x + lin(-7.4, -5.6, t), y - 11.5, 1.45), (x + lin(4.6, 5.4, t), y + 60, lin(28, 33, t)), 19)
    return st, .42
@shot
def i_baur():                                                         # чаша баурсаков на стойке
    P = almata((-13, 0), 300, (12, 34)); b = Bsh(zhelezo()); O = Vector(pered(2, -96, 1.0)); b0 = set(sc.objects); br = worn('brus', (.42, .24, .12), rnd=.2); cu((0, .25, -.03), (2.2, .8, .06), br); glb('bowl2', 0, 0, .12, z=0); bk = mt('baur', (.62, .26, .055), .5, 0, 0, .3, 90, .002); R = RND(4)
    for i in range(34):
        a = i * 2.4; lay = 0 if i < 19 else 1 if i < 30 else 2; j = i - (0, 19, 30)[lay]; q = (.031, .030, .02)[lay] * math.sqrt(j); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=.036); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .16 * noise.noise(v.co * 40 + Vector((i, 0, 0)))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.materials.append(bk); o.scale = (1.15, .95, .8); o.location = (q * math.cos(a), q * math.sin(a), (.108, .148, .185)[lay]); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 6))
    glb('kumgan', .34, .22, .34, .6, z=0); glb('bowl1', -.30, -.04, .075, z=0); w = _posta(b0, O)
    def st(t): cam(w((lin(-.42, -.26, t), -.98, .36)), w((.03, .0, .165)), 38, 3.2)
    return st, .5
# ---------- «а у нас такая уже есть»
def _kop():
    P = almata(KOP, 330, (8, 24)); _PART.clear(); k = zhelezo('zhk', (.70, .58, .36)); c = bashnya(k); c.scale = (1 / 16,) * 3; c.location = (*KOP, .1); c.rotation_euler = (0, 0, RZ); zl = gmat('samsh', 'leafy_grass', (.03, .07, .018), (.06, .10, .03), 1); [ball((KOP[0] + x, KOP[1] + y, z), r, zl) for x, y, z, r in ((-6.4, -5.4, .8, 1.), (6.2, -5.6, .8, 1.), (-6.4, -5.4, 2.1, .62), (6.2, -5.6, 2.1, .62))]; _PART.clear(); return P
@shot
def c_mest():                                                         # камера едет от машин к ногам копии
    P = _kop(); b = Bsh(zhelezo()); b.vid(-50)
    d = (Vector(CEN) - Vector(KOP)).normalized(); s = Vector((-d.y, d.x))
    def st(t): P.at(t * 3); u = ss(t, .1, .9); p = Vector(KOP) - d * 21 + s * lin(-13, -5, u); l = Vector(KOP) + s * lin(-11, 0, u); cam((*p, 1.6), (*l, lin(1.8, 9.5, u)), 22)
    return st, .42
@shot
def c_kopia():                                                        # отъезд: сзади наша, настоящая
    P = _kop(); b = Bsh(zhelezo()); d = (Vector(CEN) - Vector(KOP)).normalized(); s = Vector((-d.y, d.x))
    def st(t): P.at(t * 4); u = ss(t, .10, .92); p = Vector(KOP) - d * lin(25, 74, u) + s * lin(-3, 6, u); l = Vector(KOP) + d * lin(4, 60, u) + s * lin(0, 5, u); cam((*p, lin(1.6, 46, u)), (*l, lin(10.5, 66, u)), lin(21, 19, u))
    return st, .42
@shot
def c_fury():                                                         # фуры стоят. Все.
    m, F = _kol()
    def st(t): cam((lin(13, 15, t), -40, 8.5), (0, 40, 6), 25)
    return st, .5
@shot
def c_paris():                                                        # Париж: пустые опоры, голубю некуда сесть
    light('day', az=-128, el=36); parizh(); st_ = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); [cokol(q, st_) for q in range(4)]; g = glb('golub', -37.05, -62.3, .33, 2.2, z=4.4); b = mt('zap', (.90, .86, .74), .8); ch = mt('chern', (.03, .03, .03), .7); g0 = g.rotation_euler.z
    cu((-36.35, -61.3, 5.12), (.86, .025, .5), b); nomer('ВЕРНЁМ', (-36.35, -61.318, 5.23), .19, (pi / 2, 0, 0), ch); nomer('ЧЕСТНО', (-36.35, -61.318, 5.01), .19, (pi / 2, 0, 0), ch); bar((-36.35, -61.27, 4.3), (-36.35, -61.27, 5.3), .05, .05, worn('brus', (.42, .29, .16)))
    def st(t): g.rotation_euler = (.10 * max(0, math.sin(t * 14)), 0, g0 + .25 * ss(t, .4, .6)); cam((-37.0, lin(-63.95, -63.6, t), 4.74), (-36.75, -61, 5.02), 24, 8, 1.6)
    return st, .3
@shot
def o_vecher():                                                       # финал: низкое солнце
    P = almata(el=15, az=-160); b = Bsh(zhelezo()); [setattr(o.data, 'color', (1, .62, .34)) for o in sc.objects if o.type == 'LIGHT']
    def st(t): P.at(t * 5); u = ss(t); cam((lin(-170, 120, u), lin(-600, -560, u), lin(70, 190, u)), (-13, 41, lin(150, 158, u)), 22)
    return st, .5

@shot
def mash_sbor(): mash(); sys.stdout.flush(); os._exit(0)

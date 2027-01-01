# Стройка вблизи (правка по отзыву на v1: «показать, как строится ЖК и парк»): панельный дом собирается по деталям, ставни, деревья с комом, берег Дуная
RK = 560                                                                        # река от центра города
def polye(r=3200, les=0):                                                              # зелёный берег: луг, река дугой, пойменный лес
    g = bpy.data.materials.get('lug') or dal(gmat('lug', 'leafy_grass', (.060, .105, .022), (.135, .175, .045), .22), a=500, b=9000, k=.75); n = 90; u = np.sinh(np.linspace(-4.2, 4.2, n)) / math.sinh(4.2) * r; rk = lambda x, y: y - (RK + 120 * math.sin(x / 520 + .6))   # >0 за берегом
    def h(x, y): q = rk(x, y); d = math.hypot(x, y); b = 1.6 * noise.noise(Vector((x / 90, y / 90, 1))) * min(1, max(0, (d - 120) / 200)); return (-5 if 0 < q < 260 else b - .02) + (55 * (.5 + .5 * math.sin(x / 300)) * min(1, max(0, (q - 900) / 900)) if q > 900 else 0)
    mesh('lug', [(CEN[0] + x, CEN[1] + y, h(x, y)) for y in u for x in u], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], g, True)
    vo = mt('dunay', (.030, .075, .070), .07, 0, 0, .25, .25, .03); X = np.linspace(-r, r, 120); mesh('reka', [(CEN[0] + x, CEN[1] + RK + 120 * math.sin(x / 520 + .6) + d, -.9) for x in X for d in (-40, 320)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(119)], vo, False)
    R = RND(3); Jk, Is = _krona(); K_ = lib_('searsia_lucida', KUST)
    def put(m, x, y, hh): _st(link(bpy.data.objects.new('les', m)), x, y, hh, R.uniform(0, 6))
    for _ in range(1500):
        x = R.uniform(-900, 900); y = RK + 10 + 120 * math.sin(x / 520 + .6) + (265 + 330 * R.random() ** 1.6 if R.random() < .7 else -45 - 60 * R.random()); put(Is[0], x, y, R.uniform(10, 19))
    for _ in range(0 if les else 420): a, d = R.uniform(0, 2 * pi), R.uniform(190, 420); x, y = d * math.cos(a), d * math.sin(a); y < 300 and not (y < 0 and abs(x) < 60) and put(Is[0], x, y, R.uniform(8, 15))
    for _ in range(les):                                                        # пойменный лес вокруг города, с просветами
        a, d = R.uniform(0, 2 * pi), 425 + 900 * R.random() ** 1.3; x, y = d * math.cos(a), d * math.sin(a)
        if y > RK - 70 + 120 * math.sin(x / 520 + .6) or noise.noise(Vector((x / 130, y / 130, 2))) < -.18 or (y < -400 and abs(x + 130 * (y + 400) / -400) < 55): continue
        put(Is[0] if R.random() < .85 else Jk[0], x, y, R.uniform(13, 22))
    for _ in range(0 if les else 300): a, d = R.uniform(0, 2 * pi), R.uniform(60, 300); x, y = d * math.cos(a), d * math.sin(a); y < 300 and not (y < 10 and abs(x) < 45) and put(R.choice(K_), x, y, R.uniform(.8, 2.2))
def svet_br(el=34, az=-142): svet_pu(el, az, .80, col=(1, .90, .76), e=4.6)
PW, PH = 3.4, 3.0                                                               # панель: шаг и высота этажа
_PN = {}
def panel_me(v):                                                               # стеновая панель: бетон, откосы, рама, стекло, подоконник, петли
    if v not in _PN:
        c = (((.66, .58, .46), (.60, .34, .22), (.70, .66, .58))[v % 3]); b = bpy.data.materials.get(f'pn{v % 3}') or worn(f'pn{v % 3}', c, (.45, .42, .38), .8); ra = mt('ramb', (.86, .86, .84), .35); st = mt('stkl', (.030, .050, .065), .06, 0, .2); kr = mt('otk', (.75, .73, .69), .8); pe = mt('petl', (.20, .13, .09), .6, 0, .7); b0 = set(sc.objects); W, H, a, z0, z1 = PW - .03, PH - .03, .82, .95, 2.42; zc = (z0 + z1) / 2
        cu((-(W / 4 + a / 2), 0, H / 2), (W / 2 - a, .30, H), b); cu(((W / 4 + a / 2), 0, H / 2), (W / 2 - a, .30, H), b); cu((0, 0, z0 / 2), (2 * a, .30, z0), b); cu((0, 0, (z1 + H) / 2), (2 * a, .30, H - z1), b)
        cu((0, .05, zc), (2 * a, .02, z1 - z0), st); [cu((x, 0, zc), (.07, .10, z1 - z0), ra) for x in (-a + .035, 0, a - .035)]; [cu((0, 0, z), (2 * a, .10, .07), ra) for z in (z0 + .035, z1 - .035)]; cu((0, -.20, z0 - .02), (2 * a + .16, .22, .04), ra); [tube([(s * 1.1 - .07, 0, H), (s * 1.1 - .07, 0, H + .13), (s * 1.1 + .07, 0, H + .13), (s * 1.1 + .07, 0, H)], .013, pe, 1) for s in (-1, 1)]
        bpy.context.view_layer.update(); N_ = [o for o in sc.objects if o not in b0]; _PN[v] = slit(N_); [bpy.data.objects.remove(o) for o in N_]
    return _PN[v]
def pan(v, x, y, z, rz=0): o = link(bpy.data.objects.new('pan', panel_me(v))); o.location = (x, y, z); o.rotation_euler = (0, 0, rz); return o
def dom_sbor(x0, y0, nx, ny, gotovo, nachato=0, v=0, stav_=None):              # gotovo — целых этажей, nachato — сколько панелей фасада уже на верхнем
    bt = bpy.data.materials.get('btn') or worn('btn', (.50, .48, .44), (.36, .34, .31), .85); W, D = nx * PW, ny * PW; cu((x0, y0 + D / 2, .25), (W + .6, D + .6, .9), bt); S_ = []
    for f in range(gotovo + 1):
        z = .7 + f * (PH + .2); cu((x0, y0 + D / 2, z - .1), (W + .25, D + .25, .2), bt)
        if f == gotovo and not nachato: [tube([(x0 + (i - nx / 2) * PW, y0, z), (x0 + (i - nx / 2) * PW, y0, z + 1.1)], .025, mt('ogr', (.75, .35, .03), .5)) for i in range(nx + 1)]; [tube([(x0 - W / 2, y0, z + h_), (x0 + W / 2, y0, z + h_)], .02, mt('ogr', (.75, .35, .03), .5)) for h_ in (.55, 1.08)]; break
        for i in range(nx if f < gotovo else nachato): S_.append(pan(v + (i % 4 == 1), x0 + (i - nx / 2 + .5) * PW, y0, z))
        for i in range(nx if f < gotovo else max(nachato - 1, 0)): pan(v, x0 + (i - nx / 2 + .5) * PW, y0 + D, z, pi)
        for s in (-1, 1): [pan(v + 1, x0 + s * W / 2, y0 + (j + .5) * PW, z, s * pi / 2) for j in range(ny) if f < gotovo or s < 0]
        [cu((x0 + (i - nx / 2) * PW, y0 + D / 2, z + PH / 2), (.16, D - .4, PH), bt) for i in range(1, nx) if f < gotovo or i < nachato]
    return S_
def strop(p, top): tr = mt('strp', (.10, .10, .11), .4, 0, .8); [tube([(p[0] + s * 1.1, p[1], p[2] + PH + .1), (p[0], p[1], p[2] + PH + 2.3)], .018, tr) for s in (-1, 1)]; cu((p[0], p[1], p[2] + PH + 2.55), (.34, .28, .5), mt('kryu', (.80, .45, .03), .45, 0, .3)); tube([(p[0], p[1], p[2] + PH + 2.7), (p[0], p[1], top)], .028, tr)
def kuchi(R, n, x0, x1, y0, y1):
    pl = bpy.data.materials.get('plt2') or worn('plt2', (.52, .50, .46), (.38, .36, .33), .85); de = worn('brs', (.45, .30, .16), rnd=.2)
    for _ in range(n):
        x, y, a = R.uniform(x0, x1), R.uniform(y0, y1), R.choice((0, .1, 1.5)); [cu((x + R.uniform(-.06, .06), y, .18 + i * .30), (3.2, 1.3, .2), pl, 0, 0, a) for i in range(R.randint(2, 5))]; [cu((x + s * math.cos(a), y + s * math.sin(a), .05), (.12, 1.4, .1), de, 0, 0, a) for s in (-1, 1)]
def grunt(x0, x1, y0, y1, z=.05): mesh('grn', [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)], [(0, 1, 2, 3)], bpy.data.materials.get('grn') or gmat('grn', 'brown_mud', (.16, .105, .06), (.27, .19, .115), .35) if os.path.exists(f'{B}/ph/brown_mud_d.jpg') else mt('grn', (.24, .165, .10), .95, 0, 0, .7, 1.2, .08), False)
@shot
def st_kotlovan():                                                             # котлован: сваи рядами, экскаваторы
    svet_br(); polye(); x, y = CEN; grunt(x - 45, x + 45, y - 40, y + 45); bt = worn('btn', (.50, .48, .44), (.36, .34, .31), .85); R = RND(2)
    de = mt('dno', (.17, .11, .065), .95, 0, 0, .7, 1.2, .08); [cu((x, y + 12, .02), (40, 20, .14), de)]
    for i in range(12):
        for j in range(6): cu((x - 17 + i * 3.1, y + 4 + j * 3.1, (R.uniform(.9, 1.2) if i < 8 else R.uniform(2.4, 4.6)) / 2), (.34, .34, R.uniform(1.0, 1.3) if i < 8 else R.uniform(2.4, 4.6)), bt)
    glb1('ekskav', x - 9, y - 1, 3.4, .7, -.42); glb1('burovaya', x + 15, y + 3, 17, 2.2, .05); kuchi(R, 5, x + 5, x + 20, y - 14, y - 8); bolshoy_kran(x - 30, y + 30, 46, .6)
    def st(t): u = ss(t); cam((x - lin(21, 15, u), y - lin(9, 6, u), lin(4.2, 6.5, u)), (x + 2, y + 11, lin(1.6, .6, u)), 21)
    return st, .5
@shot
def st_panel():                                                                # кран опускает панель с окном на своё место
    svet_br(36, -128); polye(); x, y = CEN; grunt(x - 45, x + 45, y - 40, y + 45); dom_sbor(x, y, 9, 4, 2, 5); kuchi(RND(4), 6, x - 14, x + 16, y - 10, y - 5); k = bolshoy_kran(x + 4, y + 24, 52, .9); glb1('ekskav', x + 19, y - 9, 3.3, 2.5, .05); z = .7 + 2 * (PH + .2); px = x + (5 - 4.5 + .5) * PW; b0 = set(sc.objects); pan(1, 0, 0, 0); strop((0, 0, 0), 46); e = empt(set(sc.objects) - b0, 'LET')
    def st(t): q = 1 - ss(t, 0, .8); e.location = (px + 1.4 * q, y - .9 * q, z + 4.2 * q + .02); e.rotation_euler = (0, 0, .35 * q); u = ss(t); cam((x - lin(8, 5, u), y - lin(17, 14.5, u), lin(8.6, 9.6, u)), (px - 1.5, y, lin(8.9, 8.3, u)), 25, 15, 8)
    return st, .5
@shot
def st_stavni():                                                               # закладка: на окна ставят стальные ставни, зачем — пока не говорим
    svet_br(36, -128); polye(); x, y = CEN; S_ = dom_sbor(x, y, 9, 4, 5); sm = worn('stvn', (.055, .20, .30), (.30, .30, .30), .5); L = []
    for j, o in enumerate(S_):
        for s in (-1, 1):
            b0 = set(sc.objects); cu((s * .41, 0, 0), (.80, .05, 1.50), sm); [cu((s * .41, -.035, -.62 + i * .155), (.70, .03, .06), sm, .5) for i in range(9)]; e = empt(set(sc.objects) - b0, 'ST'); e.location = (o.location.x + s * .84, y - .20, o.location.z + 1.68); e.scale = (-1, 1, 1); L.append((e, s, j))
    def st(t):
        for e, s, j in L: e.hide_render = False; q = ss(t, .012 * j, .012 * j + .25); e.scale = (-1, 1, 1) if q > 0 else (.001,) * 3; e.rotation_euler = (0, 0, -s * .30 * q); [setattr(c, 'hide_render', q <= 0) for c in e.children]
        u = ss(t); cam((x - lin(9, 6.5, u), y - lin(9, 8, u), lin(6, 8, u)), (x - .5, y, lin(8.6, 9.4, u)), 24, 11, 8)
    return st, .55
@shot
def st_derevo():                                                               # взрослое дерево с комом земли опускают в лунку
    svet_br(36, -128); polye(); x, y = CEN; dom_sbor(x + 3, y + 22, 11, 4, 8); gm = mt('kom', (.15, .095, .055), .95, 0, 0, .8, 3, .1); me_ = mt('mesh_', (.45, .36, .22), .9); ya = mt('yama', (.06, .038, .022), .95)
    krug(x, y, .01, 1.75, ya, .10); [ball((x + 2.0 * math.cos(a) * 1.05, y + 2.0 * math.sin(a), .05), R_, gm) for a, R_ in zip(np.linspace(0, 6.1, 26), np.random.default_rng(3).uniform(.18, .42, 26))]; Jk, Is = _krona(); b0 = set(sc.objects); d = link(bpy.data.objects.new('dr', Is[0])); q = np.array(d.bound_box); s = 8.5 / np.ptp(q[:, 2]); d.scale = (s,) * 3; d.location = (0, 0, -q[:, 2].min() * s); k = ball((0, 0, -.55), 1.15, gm); k.scale = (k.scale[0], k.scale[1], k.scale[2] * .78)
    [tube([(1.17 * math.cos(a) * math.cos(v), 1.17 * math.sin(a) * math.cos(v), -.55 + .91 * math.sin(v)) for v in np.linspace(-1.5, 1.5, 14)], .02, me_, 1) for a in np.linspace(0, 2 * pi, 13)[:-1]]; tr = mt('strp', (.55, .08, .05), .6); [tube([(1.1 * math.cos(a), 1.1 * math.sin(a), -.4), (.1 * math.cos(a), .1 * math.sin(a), 9.4)], .03, tr) for a in (.4, 2.5, 4.6)]; tube([(0, 0, 9.4), (0, 0, 40)], .03, mt('strp2', (.1, .1, .11), .4)); e = empt(set(sc.objects) - b0, 'DRV'); R = RND(6)
    for i in range(7): _st(link(bpy.data.objects.new('dr', Is[0])), -15 + i * 5.2, 11.5, R.uniform(6.5, 9), i)
    gaz = mt('rulon', (.10, .065, .03), .95, 0, 0, .7, 14, .05); [disk_(x - 5 + i * .75, y - 2.2, gaz) for i in range(5)]
    def st(t): z = lin(3.6, .35, ss(t, 0, .9)); e.location = (x, y, z); e.rotation_euler = (.015 * math.sin(t * 5), 0, .5 * (1 - t)); u = ss(t); cam((x - lin(5.6, 4.4, u), y - lin(11, 10, u), lin(1.5, 2.1, u)), (x + .2, y + 2, lin(4.3, 3.9, u)), 20, 11, 8)
    return st, .5
def disk_(x, y, m): bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=.32, depth=1.1, location=(x, y, .38), rotation=(pi / 2, 0, .15)); bpy.context.object.data.materials.append(m)
def kvartal_dun(): [dom_(i, 150) for i in range(5)]; sady(92, 140, 3, 12); sady(160, 183, 5, 16, False)
@shot
def st_dunay():                                                                # как выглядел бы город на Дунае: башня, дома, река
    svet_br(33, -140); polye(les=5200); Bsh(zhelezo()); gorod2(); kvartal_dun(); krug(CEN[0], CEN[1], .01, 90, plitka_g(), .07)
    def st(t): u = ss(t); cam((CEN[0] - lin(330, 250, u), CEN[1] - lin(640, 600, u), lin(190, 215, u)), (CEN[0], CEN[1] + 60, lin(95, 90, u)), 21)
    return st, .5
@shot
def h_arh():                                                                   # хук: камера низко идёт вдоль башни телевизоров, на экранах хроника
    S_ = tv_scena(60)
    def st(t):
        i = FR[0]
        for r, c_, s, e, p in S_: q = (c_ + r) % 3; s((i // 3 + p) % 4, 2.3); e.rotation_euler.z = .16 * math.sin(r * 2.1 + c_ * 1.3)
        u = ss(t); cam((TVC[0] - lin(1.5, .55, u), TVC[1] - lin(1.75, 1.5, u), lin(.55, 1.25, u)), (TVC[0] + lin(.1, .05, u), TVC[1], lin(1.25, 1.35, u)), 21, 3.2)
    return st, .4
@shot
def h_mat():                                                                   # «пик»: на всех экранах красная рожа с цензурой
    S_ = tv_scena(160)
    def st(t):
        for r, c_, s, e, p in S_: s(8, 2.2); e.rotation_euler.x = .03 * math.sin(FR[0] * 2.4 + p)
        u = ss(t); cam((TVC[0] + lin(-.9, -.4, u), TVC[1] - lin(2.9, 2.2, u), lin(.9, 1.2, u)), (TVC[0], TVC[1], lin(1.35, 1.3, u)), 23, 4)
    return st, .4
@shot
def st_homut():                                                                # как повесили качели: стальной хомут на балке первого этажа, вниз 50 метров
    almata(el=34, az=-145); Bsh(zhelezo()); O = pered(0, -31, 51.6); st_ = mt('stal', (.42, .44, .46), .32, 0, .95); bo = mt('bolt_', (.16, .16, .17), .4, 0, .9); tr = mt('tros_', (.30, .31, .32), .38, 0, .8); re = mt('rez', (.60, .05, .03), .6); zh = zhelezo(); b0 = set(sc.objects)
    [cu((0, s * .17, .0), (7, .03, .62), zh) for s in (-1, 1)]; [cu((0, 0, z), (7, .46, .035), zh) for z in (-.31, .31)]; [ball((x, -.19, z), .022, zh) for x in np.arange(-3.4, 3.5, .17) for z in (-.24, .24)]
    for s in (-1, 1):
        x = s * .8; cu((x, 0, .36), (.30, .66, .05), st_); cu((x, 0, -.36), (.30, .66, .05), st_); cu((x, 0, -.335), (.28, .5, .02), re); [tube([(x + a * .09, b * .28, -.50), (x + a * .09, b * .28, .46)], .018, bo) for a in (-1, 1) for b in (-1, 1)]; [cu((x + a * .09, b * .28, z), (.055, .055, .04), bo) for a in (-1, 1) for b in (-1, 1) for z in (-.405, .405, .44)]
        tube([(x + .11 * math.cos(a), 0, -.50 + .13 * math.sin(a)) for a in np.linspace(0, 2 * pi, 25)], .026, st_); tube([(x, 0, -.62), (x, 0, -49)], .022, tr); [cu((x, 0, -.74 - i * .09), (.075, .06, .035), bo) for i in range(3)]
    cu((0, 0, -49), (1.9, .55, .12), worn('sid', (.62, .05, .03), (.4, .3, .2), .5)); e = empt(set(sc.objects) - b0, 'HOM'); e.location = (O[0], O[1] - 3.1, O[2] + .2); e.rotation_euler = (0, 0, RZ)
    def st(t): u = ss(t); cam((O[0] - lin(1.9, 1.2, u), O[1] - 3.1 - lin(2.7, 2.2, u), O[2] + lin(1.3, 2.9, u)), (O[0] + .05, O[1] - 3.1, O[2] - lin(.35, 1.6, u)), 20)
    return st, .5
@shot
def st_parizh():                                                               # Париж: вместо башни маленькая башня из песка в натуральный объём (7300 тонн — куча 12 метров)
    light('day', az=-118, el=38); parizh(); ka = mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05); [cokol(q, ka) for q in range(4)]; pe = mt('pesg', (.72, .50, .28), .95, 0, 0, .6, .5, .5); b0 = set(sc.objects); Bsh(pe, ck=False); N_ = set(sc.objects) - b0; e = link(bpy.data.objects.new('PB', None)); [setattr(o, 'parent', e) for o in N_ if o.parent is None]; e.scale = (.05,) * 3; e.location = (0, 0, 2.2)
    n = 72; V = [(11.5 * u * math.cos(a), 11.5 * u * math.sin(a), max(0, 2.6 * (1 - u ** 2.2) + .25 * noise.noise(Vector((u * 7 * math.cos(a), u * 7 * math.sin(a), 3))))) for u in np.linspace(.001, 1, 24) for a in np.linspace(0, 2 * pi, n + 1)[:-1]]; mesh('kucha', V, [(q * n + j, q * n + (j + 1) % n, q * n + n + (j + 1) % n, q * n + n + j) for q in range(23) for j in range(n)], pe, True)
    def st(t): u = ss(t); cam((lin(-9, -5, u), -lin(34, 29, u), lin(1.5, 2.2, u)), (0, 0, lin(8.2, 8.6, u)), 22)
    return st, .4

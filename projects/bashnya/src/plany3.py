# Планы v4: подробный монумент (mon.py → ../assets/mon.blend), телебашня Кок-Тобе, «башня, раскатанная в лист»
def monument():                                                       # стела, воин на крылатом барсе, четыре фигуры, ажурные панели
    with bpy.data.libraries.load(HERE + '/../assets/mon.blend') as (a, t): t.meshes = ['MONUMENT']
    o = link(bpy.data.objects.new('MON', t.meshes[0])); o.location = (*CEN, 0); o.rotation_euler = (0, 0, RZ); return o
@shot
def n_voin():                                                         # крупно: воин на барсе, за ним горы и призрак башни
    P = almata((-30, 0), 200, (8, 22)); kontur(); b = Bsh(prizrak(k=.13, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): a = -.98 - .34 * t; cam((-13 + 14.5 * math.cos(a), 41 + 14.5 * math.sin(a), lin(22.4, 24.6, t)), (-13, 41, 25.7), 41)
    return st, .5
@shot
def n_mon():                                                          # низкий облёт: фигуры и панели вблизи, наверху призрак первого этажа
    P = almata((-30, 0), 300, (8, 22)); kontur(); b = Bsh(prizrak(k=.22, e=1.3), ck=False); b.vid(114, net=(2, 3, 'e2'))
    def st(t): P.at(t * 3); a = -2.02 + .60 * ss(t); r = lin(33, 60, ss(t)); cam((-13 + r * math.cos(a), 41 + r * math.sin(a), lin(1.9, 5, t)), (-13, 41, lin(13, 29, ss(t))), lin(20, 17, t))
    return st, .4
def kok_tobe(x, y, z=0):                                              # телебашня Кок-Тобе по фото: 371,5 м, ребристый ствол, две тарелки, антенна
    b0 = set(sc.objects); st = mt('tv_stal', (.44, .46, .48), .42, 0, .55); tm = mt('tv_tem', (.045, .055, .07), .22, 0, .6); sv = mt('tv_svet', (.62, .64, .66), .4, 0, .3); kr_ = mt('tv_kras', (.62, .045, .03), .45); be = mt('tv_bel', (.82, .82, .80), .45); be2 = mt('tv_beton', (.52, .50, .47), .8)
    def tok(P, m, reb=0, n=72):                                       # тело вращения; reb — рёбра ствола
        V, F = [], []
        for h, r in P:
            for i in range(n): a = 2 * pi * i / n; q = r * (1 + (reb if i % 3 == 0 else 0)); V.append((q * math.cos(a), q * math.sin(a), h))
        for k in range(len(P) - 1): F += [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for i in range(n)]
        F += [tuple(range(n))[::-1], tuple((len(P) - 1) * n + i for i in range(n))]; return poly(V, F, m)
    tok(((0, 16), (5, 15), (5.1, 11)), be2); tok(((0, 9.3), (28, 9.2)), st, .035); tok(((28, 9.1), (140, 8.4)), st, .035); tok(((158, 6.3), (238, 5.8)), st, .035)
    for h, r in ((27, 11.4), (31, 10.6), (84, 10.2), (118, 10.4), (136, 10.2), (190, 8.2), (206, 8.6), (222, 7.8)): tok(((h, r), (h + 1.3, r), (h + 1.4, r - .6)), tm if h % 4 else st); [bar((r * math.cos(a), r * math.sin(a), h + 1.2), (r * math.cos(a), r * math.sin(a), h + 3.2), .18, .18, st) for a in np.linspace(0, 2 * pi, 25)[:-1]]
    for h, r in ((143, 18.4), (238, 14.0)):                           # тарелка: чаша, светлый пояс, тёмные окна, крыша с перилами
        k = r / 18.4; tok(((h, 8.8 * k), (h + 2.2, r * .86), (h + 3.0, r * .95)), sv); tok(((h + 3.0, r * .95), (h + 4.6, r)), st); tok(((h + 4.6, r * .975), (h + 8.4, r * .975)), tm); tok(((h + 8.4, r), (h + 10.2, r), (h + 10.8, r * .93)), sv); tok(((h + 10.8, r * .8), (h + 13.4, r * .78)), st)
        for a in np.linspace(0, 2 * pi, 49)[:-1]: c, s_ = math.cos(a), math.sin(a); bar((r * c, r * s_, h + 4.6), (r * c, r * s_, h + 8.4), .30, .30, sv); bar((r * .92 * c, r * .92 * s_, h + 10.8), (r * .92 * c, r * .92 * s_, h + 12.6), .12, .12, st)
    A = ((251.4, 281, 2.5), (281, 308, 2.0), (308, 336, 1.45), (336, 356, .95), (356, 371.5, .5))
    for j, (u, v, r) in enumerate(A):
        n = max(2, round((v - u) / 6)); [tok(((u + (v - u) * i / n, r), (u + (v - u) * (i + 1) / n, r)), kr_ if (i + j) % 2 == 0 else be, 0, 20) for i in range(n)]
        if j: tok(((u, r * 2.6 + .5), (u + .8, r * 2.6 + .5)), kr_, 0, 24); [bar((2.4 * r * math.cos(a), 2.4 * r * math.sin(a), u - 5), (2.4 * r * math.cos(a), 2.4 * r * math.sin(a), u + 3), .22, .22, be) for a in np.linspace(0, 2 * pi, 5)[:-1]]
    e = empt(set(sc.objects) - b0, 'KOKTOBE'); e.location = (x, y, z); return e
TVX, TVY = geo(dict(lat=43.22833, lon=76.97611))                      # настоящее место телебашни: гора Кок-Тобе, 2,8 км от площади
def holm():                                                           # гора Кок-Тобе по настоящему рельефу; возвращает высоту под башней
    A_ = np.load(f'{GD}/dem.npy'); h, w = A_.shape; n = 4096 * 256 / 3; X = (np.arange(w) + 2921 * 256 / 3) / n; Y = (np.arange(h) + 1500 * 256 / 3) / n; x = -((X * 360 - 180) - LO) * KX; y = -(np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * Y)))) - LA) * KY
    i0, j0 = int(np.argmin(abs(x - TVX))), int(np.argmin(abs(y - TVY))); k = 60; Q = A_[j0 - k:j0 + k + 1, i0 - k:i0 + k + 1].astype(float); xs, ys = x[i0 - k:i0 + k + 1], y[j0 - k:j0 + k + 1]; d = np.hypot(*np.meshgrid((xs - TVX) / 1500, (ys - TVY) / 1500)); base = min(float(np.median(Q[d > .8])), float(A_[int(np.argmin(abs(y))), int(np.argmin(abs(x)))]) + 25); z0 = lambda q, dd: (q - base) * np.clip((1 - dd) / .45, 0, 1) ** .7 - 3
    U = np.linspace(0, 2 * k, 361); U0 = U.astype(int).clip(0, 2 * k - 1); f = U - U0; bl = lambda M: (lambda P: P[:, U0] * (1 - f) + P[:, U0 + 1] * f)(M[U0] * (1 - f)[:, None] + M[U0 + 1] * f[:, None]); Z = z0(bl(Q), bl(d)); gx, gy = np.meshgrid(np.interp(U, np.arange(2 * k + 1), xs), np.interp(U, np.arange(2 * k + 1), ys)); q = (np.arange(360)[:, None] * 361 + np.arange(360)).ravel()
    m, T, b_ = _mat('holm', .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .02; ns.inputs['Detail'].default_value = 12; L.new(g.outputs['Position'], ns.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); el = r.color_ramp.elements; el[0].position, el[0].color = .36, (.022, .045, .014, 1); el[1].position, el[1].color = .66, (.10, .115, .035, 1); L.new(ns.outputs[0], r.inputs[0]); L.new(r.outputs[0], b_.inputs['Base Color']); hazy(m, (.48, .63, .88), 600, 22000, .62)
    meshnp('holm', np.stack([gx, gy, Z], -1).reshape(-1, 3), np.stack([q, q + 1, q + 362, q + 361], 1), [m], smooth=True); zt = float(z0(bl(Q), bl(d))[180, 180]); R = random.Random(5); big(); print('высоты', float(A_[int(np.argmin(abs(y))), int(np.argmin(abs(x)))]), float(Q[60, 60]), base, 'Кок-Тобе: место', round(TVX), round(TVY), 'гора', round(zt), 'м, до площади', round(math.hypot(TVX, TVY)))
    for _ in range(5200):
        a, rr = R.uniform(0, 2 * pi), 30 + 700 * R.random() ** .8; X_, Y_ = TVX + rr * math.cos(a), TVY + rr * math.sin(a); jx = int(np.argmin(abs(gx[0] - X_))); jy = int(np.argmin(abs(gy[:, 0] - Y_))); o = tree(X_, Y_, R.uniform(9, 16), R.uniform(0, 6), 'far'); o.location.z = Z[jy, jx] - .5
    return zt
@shot
def i_verh():                                                         # готовая башня целиком → камера медленно поворачивает к Кок-Тобе (настоящее место, 2,8 км)
    P = almata(CEN, 500, (14, 40)); Bsh(zhelezo()); z = holm(); kok_tobe(TVX, TVY, z); d = math.hypot(TVX, TVY); ux, uy = TVX / d, TVY / d; px, py = -uy, ux
    def st(t):
        P.at(t * 4); u = ss(min(1, max(0, (t - .46) / .50))); x, y = CEN[0] - lin(520, 380, t) * ux + 450 * px, CEN[1] - lin(520, 380, t) * uy + 450 * py; zc = lin(190, 235, t)
        a0 = math.atan2(CEN[1] - y, CEN[0] - x); a1 = math.atan2(TVY - y, TVX - x); da = (a1 - a0 + math.pi) % (2 * math.pi) - math.pi; a = a0 + da * u; r = lin(math.hypot(CEN[0] - x, CEN[1] - y), math.hypot(TVX - x, TVY - y), u); e = lin((165 - zc) / math.hypot(CEN[0] - x, CEN[1] - y), (z + 170 - zc) / math.hypot(TVX - x, TVY - y), u)
        cam((x, y, zc), (x + r * math.cos(a), y + r * math.sin(a), zc + e * r), lin(27, 66, u))
    return st, .4
@shot
def n_tv():                                                           # облёт телебашни на горе, внизу город
    city(); svet_al(33, -142); z = holm(); kok_tobe(TVX, TVY, z)
    def st(t): a = math.atan2(-TVY, -TVX) + lin(-.75, -.40, t); cam((TVX + 400 * math.cos(a), TVY + 400 * math.sin(a), z + lin(150, 190, t)), (TVX, TVY, z + 188), 21)
    return st, .5
@shot
def n_dve():                                                          # схема роста, не город: синяя студия, у каждой своя площадка
    studia(); e = Bsh(zhelezo()); kok_tobe(125, 0)
    for k in range(9): z = 50 * k; bar((-95, 40, z), (185, 40, z), .5 if k % 2 else .9, .5 if k % 2 else .9, mt('lin', (.25, .55, .80), .5, 0, 0))
    def st(t): cam((lin(38, 62, t), -560, lin(190, 205, t)), (52, 0, 196), 24.5)
    return st, .5
@shot
def x_plita():                                                        # идея: 7300 т железа, раскатанные на 125×125 м, — лист 6 см
    almata((-30, 0), 260, (8, 22)); m = zhelezo(); c, s_ = math.cos(RZ), math.sin(RZ); o = cu((*CEN, .10), (125, 125, .12), m, 0, 0, RZ); M_ = mash()[0]
    for x, y, rz in ((-52, -57, .4), (-45, -54, .2)): o = link(bpy.data.objects.new('car', M_[int(x) % len(M_)])); o.location = (CEN[0] + x * c - y * s_, CEN[1] + x * s_ + y * c, .24); o.rotation_euler = (0, 0, RZ + rz); o.color = (.8, .05, .03, 1)
    def st(t): cam((28 - 8 * t, -98, 88), (-13, 44, 0), 21)
    return st, .5
@shot
def i_plosh():                                                        # площадь: готовая башня, под аркой монумент
    P = almata((-13, 0), 300, (12, 34)); b = Bsh(zhelezo()); x, y, _ = pered(6, -78)
    def st(t): P.at(t * 2); cam((x + lin(-9, -5.6, t), y - 14, 1.5), (x + lin(2.6, 4.4, t), y + 60, lin(27, 33, t)), 18)
    return st, .42

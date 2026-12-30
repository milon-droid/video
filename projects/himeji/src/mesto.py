"""Всё вокруг башни: террасы с каменными стенами и белыми оградами, лес, сакура, городок; улица-лабиринт; скелет и разрез башни; Бесконечный замок; колодец."""
px = lambda *P: [((x - 592) * .42, (343 - y) * .42) for x, y in P]
def mats2():
    mats(); mm('pes', lambda: img('pes', 'brown_mud_dry', .16, (1.75, 2.0, 2.25), .10, bump=.22)); mm('zem', lambda: img('zem', 'brown_mud_dry', .1, (.42, .62, .24), .5, bump=.4)); mm('voda', lambda: _mat('voda', .06, (.02, .05, .045))[0]); mm('tat', lambda: img('tat', 'tatami_mat', .5, (1.25, 1.12, .72), .06, bump=.2)); mm('brus', lambda: img('brus', 'dark_wood', .5, (.62, .60, .62), .15, bump=.4)); mm('sved', lambda: img('sved', 'japanese_cedar_planks', .45, (.95, 1.02, 1.05), .1, bump=.4))
    mm('sedzi', lambda: emi('sedzi', (1, .66, .33), 1.7)); mm('sedzi2', lambda: emi('sedzi2', (1, .50, .18), 2.6)); mm('fus', lambda: _mat('fus', .5, (.55, .34, .12))[0]); mm('krasn', lambda: _mat('krasn', .45, (.33, .035, .02))[0]); mm('bez_', lambda: _mat('bez_', .8, (.75, .66, .50))[0])
def dobei(b, p, q, z, h=2.1, sama=True, val=True, z2=None):                        # белая ограда с бойницами и черепичным верхом
    p, q = Vector((*p, z)), Vector((*q, z if z2 is None else z2)); d = q - p; L = d.length; t = d.normalized(); n = Vector((t.y, -t.x, 0)); P = lambda a, o, h_: tuple(p + t * a + n * o + Vector((0, 0, h_)))
    for o in (.22, -.22): b.q('bel', [P(0, o, 0), P(L, o, 0), P(L, o, h), P(0, o, h)], [(0, 0)] * 4)
    for a in (0, L): b.q('bel', [P(a, -.22, 0), P(a, .22, 0), P(a, .22, h + .3), P(a, -.22, h + .3)], [(0, 0)] * 4)
    b.box('ugl', tuple(p + d / 2 + Vector((0, 0, .15))), (L, .6, .3), math.atan2(t.y, t.x)) if z2 is None else 0
    for s in (1, -1): b.q('cher', [P(-.1, .72 * s, h - .02), P(L + .1, .72 * s, h - .02), P(L + .1, 0, h + .46), P(-.1, 0, h + .46)], [(0, 0)] * 4); b.q('bel', [P(-.1, .66 * s, h - .1), P(L + .1, .66 * s, h - .1), P(L + .1, .2 * s, h - .02), P(-.1, .2 * s, h - .02)], [(0, 0)] * 4); b.q('shov', [P(-.1, .72 * s, h - .12), P(L + .1, .72 * s, h - .12), P(L + .1, .72 * s, h), P(-.1, .72 * s, h)], [(0, 0)] * 4)
    b.tubo('val', [P(-.1, 0, h + .50), P(L + .1, 0, h + .50)], .15, 5)
    if val:
        for i in range(int(L / .33) + 1): a = min(i * .33, L); [b.tubo('val', [P(a, .73 * s, h + .01), P(a, .05 * s, h + .47)], .065, 3) for s in (1, -1)]
    if sama:
        for i in range(int(L / 2.0)):
            a = 1. + i * 2.0; k = i % 4; hh = .95 if k != 1 else .82; r = .15
            S_ = [(-r, -r * 1.1), (r, -r * 1.1), (0, r * 1.2)] if k in (0,) else [(r * math.cos(j * pi / 8), r * math.sin(j * pi / 8)) for j in range(16)] if k == 2 else [(-r * .62, -r * 1.7), (r * .62, -r * 1.7), (r * .62, r * 1.7), (-r * .62, r * 1.7)] if k == 1 else [(-r, -r), (r, -r), (r, r), (-r, r)]
            for o in (.226, -.226): b.q('temno', [P(a + x, o, hh + y) for x, y in S_], [(0, 0)] * len(S_)); [b.q('bel', [P(a + x0, o, hh + y0), P(a + x1, o, hh + y1), P(a + x1 * 1.35, o * 1.16, hh + y1 * 1.35), P(a + x0 * 1.35, o * 1.16, hh + y0 * 1.35)], [(0, 0)] * 4) for (x0, y0), (x1, y1) in zip(S_, S_[1:] + S_[:1])]
def terrasa(b, P, z, zb, ogr=(), bat=.22, val=False, top='pes'):                     # площадка с каменной подпорной стеной; ogr — рёбра с оградой
    n = len(P); c = (sum(p[0] for p in P) / n, sum(p[1] for p in P) / n); A = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)); P = P if A > 0 else P[::-1]; H_ = z - zb; b.q(top, [(*p, z) for p in P], [p for p in P]); s0 = 0
    N = []
    for i in range(n): a, p, q = Vector(P[i - 1]), Vector(P[i]), Vector(P[(i + 1) % n]); e, f = (p - a).normalized(), (q - p).normalized(); N.append((Vector((e.y, -e.x)) + Vector((f.y, -f.x))).normalized() * 1.2)
    for i in range(n):
        p, q = Vector(P[i]), Vector(P[(i + 1) % n]); u, v = N[i], N[(i + 1) % n]; L = (q - p).length; m = max(int(H_ / 1.5), 2); k = max(int(L / 3), 1)
        for j in range(m):
            for g in range(k):
                X = []
                for t, s in ((j / m, g / k), (j / m, (g + 1) / k), ((j + 1) / m, (g + 1) / k), ((j + 1) / m, g / k)): o = H_ * bat * (1 - t) ** 1.7; w = p.lerp(q, s) + u.lerp(v, s) * o; X.append(((w.x, w.y, zb + H_ * t), (s0 + s * L, H_ * t)))
                b.q('kam', [x[0] for x in X], [x[1] for x in X])
        s0 += L; i in ogr and dobei(b, tuple(p), tuple(q), z, val=val, sama=val)
def HG(x, y): r = math.hypot((x + 75) / 1.25, y + 5); return -21 + 9 * sm(200, 80, r) + 7 * sm(-10, 45, y) * sm(150, 60, r) + 2.0 * noise.noise(Vector((x / 50, y / 50, 1))) + sm(330, 1500, math.hypot(x, y)) * (150 * max(noise.fractal(Vector((x / 520, y / 520, 3)), 1, 2, 5) + .25, 0))
TERR = [(px((452, 352), (690, 362), (612, 524), (497, 508), (462, 456), (438, 402)), 0, -13), (px((497, 512), (608, 528), (590, 690), (520, 676), (440, 610), (432, 512)), -8, -22), (px((0, 392), (92, 328), (190, 318), (205, 402), (152, 716), (0, 690)), -11, -22), (px((205, 402), (432, 300), (440, 402), (385, 440), (385, 600), (180, 600)), -13, -20)]
def sakura_():
    if 'SK' not in MT:
        L = []
        for g in trees_():
            g = g.copy()
            for i, m in enumerate(g.materials):
                if 'bark' in m.name.lower(): continue
                m = m.copy(); g.materials[i] = m; T = m.node_tree
                for b in [n for n in T.nodes if n.type == 'BSDF_PRINCIPLED']:
                    s = b.inputs['Base Color']; [T.links.remove(l) for l in list(s.links)]; oi = T.nodes.new('ShaderNodeNewGeometry'); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.86, .45, .54, 1); r.color_ramp.elements[1].color = (.97, .80, .83, 1); T.links.new(oi.outputs['Random Per Island'], r.inputs[0]); T.links.new(r.outputs[0], s); b.inputs['Roughness'].default_value = .9
                    for q in ('Transmission Weight',): b.inputs[q].default_value = 0
            L.append(g)
        MT['SK'] = L
    return MT['SK']
def derevo(x, y, z, h, sak=False, R=random):
    T_ = sakura_() if sak else trees_(); me = R.choice(T_); D = max(v.co.z for v in list(me.vertices)[::40]); o = link(bpy.data.objects.new('d', me)); q = h / D; o.location = (x, y, z); o.scale = (q * R.uniform(1, 1.25),) * 2 + (q,); o.rotation_euler = (0, 0, R.uniform(0, 6)); return o
def inside(p, P): return sum(((P[i][1] > p[1]) != (P[i - 1][1] > p[1])) and p[0] < (P[i - 1][0] - P[i][0]) * (p[1] - P[i][1]) / (P[i - 1][1] - P[i][1]) + P[i][0] for i in range(len(P))) % 2 == 1
def dom_():                                                                        # дом городка
    if 'DOM' not in MT: b0 = set(sc.objects); b = MB2(); b.box('bez_', (0, 0, 1.5), (8, 5, 3)); b.box('brus', (0, -2.52, 1.2), (7.6, .06, 2.0)); irimoya(b, 0, 0, 9.4, 6.6, 3, .7, 1.4, .1, 0, 0); os_ = b.done('dm'); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in os_]; bpy.context.view_layer.objects.active = os_[0]; bpy.ops.object.join(); o = bpy.context.object; MT['DOM'] = o.data; bpy.data.objects.remove(o)
    return MT['DOM']
def mestnost(tn=1500, sak=130, gorod=420, seed=4, stroy=False):                     # stroy — ещё без оград и углов
    mats2(); b = MB2(); R = random.Random(seed); g = [*np.linspace(-1500, -340, 14), *np.linspace(-300, 300, 70), *np.linspace(340, 1500, 14)]; n = len(g); mesh('zemlya', [(x, y, HG(x, y)) for y in g for x in g], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], MT['zem'], True, uv=[(x, y) for y in g for x in g])
    og = ((1, 2, 3, 4), (0, 1, 2, 3, 4, 5), (0, 1, 2, 3, 4), (5, 3, 4)) if not stroy else ((),) * 4
    for (P, z, zb), o in zip(TERR, og): terrasa(b, P, z, zb, o)
    b.done('ter')
    if not stroy:
        for x, y in px((478, 500), (470, 595), (446, 440), (640, 540), (715, 440), (138, 695), (190, 335), (100, 330)): malaya(x, y, min(HG(x, y) + 2, -9), 9, 7, 5 + 3 * (y > -60), R.randrange(2))
        for a, c in zip(px((470, 520), (190, 330), (100, 330), (660, 250)), px((478, 590), (100, 330), (10, 385), (690, 300))): dobei(MB2(), a, c, -8)
    k = 0; zan = [P for P, _, _ in TERR]
    while k < tn:
        x, y = R.uniform(-300, 260), R.uniform(-190, 330); k += .1
        if (-42 < x < 28 and -22 < y < 36) or any(inside((x, y), P) for P in zan) or (y < -120 and abs(x + 40) < 90) or noise.noise(Vector((x / 40, y / 40, 7))) < -.12: continue
        derevo(x, y, HG(x, y) - .5, R.uniform(8, 15), False, R); k += .9
    k = 0
    while k < sak:
        P, z, _ = R.choice(TERR[1:]) if R.random() < .7 else (None, 0, 0); x, y = (R.uniform(-240, 50), R.uniform(-160, 40)); k += .02
        if P and not inside((x, y), P) or (-48 < x < 30 and -26 < y < 36) or (not P and any(inside((x, y), q) for q in zan)): continue
        derevo(x, y, (z if P else HG(x, y)) - .2, R.uniform(5, 8), True, R); k += .98
    D = dom_()
    for _ in range(gorod):
        x, y = R.uniform(-420, 420), R.uniform(-560, -190); x, y = round(x / 14) * 14 + R.uniform(-1, 1), round(y / 10) * 10; o = link(bpy.data.objects.new('dm', D)); o.location = (x, y, HG(x, y) - .2); o.rotation_euler = (0, 0, R.choice((0, pi / 2, pi))); o.scale = (R.uniform(.8, 1.2),) * 3
def vorota(b, x, y, z, w=4.2, h=3.6, rz=0, verh=True, open_=.9):                    # ворота-ягура: столбы, створки, белый верх с решёткой (смотрят на −y)
    for s in (-1, 1): b.box('brus', (x + s * (w / 2 + .35), y, z + h / 2), (.7, .8, h)); b.box('ugl', (x + s * (w / 2 + 3.0), y, z + h / 2), (4.6, 2.8, h), uv=1); b.box('kam', (x + s * (w / 2 + 3.0), y - 1.45, z + h / 2), (4.6, .1, h))
    b.box('brus', (x, y - .1, z + h + .3), (w + 2.2, 1.0, .7))
    for s in (-1, 1):
        a = s * open_; c, q = math.cos(a), math.sin(a); X, Y = x + s * (w / 2 - w / 4 * c), y + .3 + w / 4 * abs(q); b.box('derevo', (X, Y, z + h / 2 - .1), (w / 2, .14, h - .3), -a); [b.box('zhel', (X - .09 * math.sin(a) * 0, Y - .08, z + .5 + j * .85), (w / 2, .06, .12), -a) for j in range(4)]
    if verh:
        W = w + 10; b.box('bel', (x, y, z + h + 2.0), (W, 3.8, 2.9)); [okna(b, k, x, y, W if k % 2 == 0 else 3.8, 3.8 if k % 2 == 0 else W, z + h + 2.2, 1.2, 5 if k % 2 == 0 else 1, 1.5) for k in range(4)]; irimoya(b, x, y, W + 2.6, 6.4, z + h + 3.4, .9, 1.7, .4, 0, 0)
def ulica(L_, z=0, w=4.2):                                                         # проход между стенами: L_ — список (p, q, низ камня, высота камня)
    b = MB2()
    for p, q, hk in L_:
        d = Vector((q[0] - p[0], q[1] - p[1])); L = d.length; t = d.normalized(); n = Vector((t.y, -t.x)); k = max(int(L / 1.5), 1); m = 5
        for s in (1, -1):
            for j in range(m):
                for i in range(k):
                    X = []
                    for u, v in ((i / k, j / m), ((i + 1) / k, j / m), ((i + 1) / k, (j + 1) / m), (i / k, (j + 1) / m)): o = s * (.45 + .28 * hk * (1 - v) ** 1.6); c = Vector(p) + d * u + n * o; X.append(((c.x, c.y, z + hk * v), (u * L, hk * v)))
                    b.q('kam', [x[0] for x in X], [x[1] for x in X])
        dobei(b, p, q, z + hk)
    return b
def ugol(b, x, y, hk, z=0, m=5):                                                  # каменный угол на стыке двух стен (без него в углу чёрная дыра)
    for j in range(m):
        o = [.46 + .29 * hk * (1 - v) ** 1.6 for v in (j / m, (j + 1) / m)]; h = [z + hk * j / m, z + hk * (j + 1) / m]
        for c, d in ((1, 0), (0, 1), (-1, 0), (0, -1)): b.q('kam', [(x + o[k] * (c - d * e), y + o[k] * (d + c * e), h[k]) for e, k in ((-1, 0), (1, 0), (1, 1), (-1, 1))], [(e * o[k] + 3, h[k]) for e, k in ((-1, 0), (1, 0), (1, 1), (-1, 1))])
    b.q('kam', [(x + .46 * c, y + .46 * d, z + hk) for c, d in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 0), (1, 0), (1, 1), (0, 1)])
    for c, d in ((1, 0), (0, 1), (-1, 0), (0, -1)): b.q('bel', [(x + .40 * (c - d * e), y + .40 * (d + c * e), z + hk + h) for e, h in ((-1, 0), (1, 0), (1, .5), (-1, .5))], [(0, 0), (1, 0), (1, 1), (0, 1)])
def karkas(yar=7, stolb=1., x=0, y=0, z=14.9, front=True):                          # скелет: два столба, колонны, балки
    b = MB2(); Z = z; FL = [-5, 0, 5.7, 8.6, 11.6, 16.6, 21.5, 25.6]; WD = [(20, 14), (25, 19), (24, 18), (24, 18), (19, 13.8), (15.8, 11), (12.8, 9), (12.8, 9)]
    for s in (-1, 1): b.d.setdefault('sved', ([], [], [])); n = 16; h = (26 if s > 0 else 26) * stolb; V = [[(x + s * 4.2 + (.55 - .12 * v) * math.cos(2 * pi * j / n), y + (.55 - .12 * v) * math.sin(2 * pi * j / n), Z - 5 + h * v) for j in range(n + 1)] for v in (0, .25, .5, .75, 1)]; [b.q('sved', [A[j], A[j + 1], B_[j + 1], B_[j]], [(j / n * 1.7, k * 3), ((j + 1) / n * 1.7, k * 3), ((j + 1) / n * 1.7, k * 3 + 3), (j / n * 1.7, k * 3 + 3)]) for k, (A, B_) in enumerate(zip(V, V[1:])) for j in range(n)]; b.q('sved', V[-1][:-1], [(0, 0)] * n)
    for i in range(yar):
        z0, z1 = Z + FL[i], Z + FL[i + 1]; w, d = WD[i]; w2, d2 = WD[min(i + 1, 7)]; nx, ny = max(round(w / 3.2), 2), max(round(d / 3.2), 2)
        for j in range(nx + 1):
            for k in range(ny + 1):
                X, Y = x + (j / nx - .5) * w, y + (k / ny - .5) * d
                if not front and k == 0: continue
                b.box('sosna', (X, Y, (z0 + z1) / 2), (.34, .34, z1 - z0))
        for k in range(ny + 1): b.box('sosna', (x, y + (k / ny - .5) * d, z1 - .2), (w + .6, .28, .4))
        for j in range(nx + 1): b.box('sosna', (x + (j / nx - .5) * w, y, z1 - .55), (.28, d + .6, .36))
    return b
def razrez():                                                                       # башня в разрезе: передней стены нет, видно семь этажей
    mats2(); b = karkas(7, 1, front=False); FL = [-5, 0, 5.7, 8.6, 11.6, 16.6, 21.5, 25.6]; Z = 14.9; WL = [(21, 15), BT[0][:2], BT[1][:2], BT[1][:2], BT[2][:2], BT[3][:2], BT[4][:2]]
    for i in range(7):
        w, d = WL[i]; z0, z1 = Z + FL[i], Z + FL[i + 1]; b.box('sved', (0, 0, z0 + .06), (w - .3, d - .3, .12)); b.box('bel' if i else 'kam', (0, d / 2 - .15, (z0 + z1) / 2), (w, .3, z1 - z0)); [b.box('bel' if i else 'kam', (s * (w / 2 - .15), 0, (z0 + z1) / 2), (.3, d, z1 - z0)) for s in (-1, 1)]; [lamp((s * w * .27, -d * .1, z1 - 1.3), 95, (1, .80, .56), .3) for s in (-1, 1)]
    for i, (w, d, a, c, e, rs, sv) in enumerate(BT):
        if i < 4: w2, d2 = BT[i + 1][:2]; krysha(b, 0, 0, w + 2 * sv, d + 2 * sv, w2, d2, Z + e, rs, sides=(1, 2, 3)); i == 1 and [hafu(b, k, 0, 0, 0, Z + e + .25, 13.5, 6.0, w / 2 + 1.35, BT[2][0] / 2 - .1, 'chi') for k in (1, 3)]
        else: irimoya(b, 0, 0, w + 2 * sv, d + 2 * sv, Z + e, 1.3, 3.7)
    N, bat, HB = 14, 4.2, 14.9; off = lambda t: bat * (1 - t) ** 1.75                # основание: бока и зад целые, спереди срез
    for k in (1, 2, 3):
        T = sys_(k, 0, 0); L, O = (26.2, 20.2) if k % 2 == 0 else (20.2, 26.2)
        for j in range(N): t0, t1 = j / N, (j + 1) / N; b.q('kam', [T((L / 2 + off(t)) * s, O / 2 + off(t), HB * t) for s, t in ((-1, t0), (1, t0), (1, t1), (-1, t1))], [((L / 2 + off(t)) * s, HB * t) for s, t in ((-1, t0), (1, t0), (1, t1), (-1, t1))])
    mm('nutro', lambda: img('nutro', 'brown_mud_dry', .3, (.9, .72, .5), .3, bump=.8)); Y = -10.1
    for j in range(N):
        t0, t1 = j / N, (j + 1) / N; A, B_ = 13.1 + off(t0), 13.1 + off(t1); h0, h1 = HB * t0, HB * t1
        if h1 <= 10: b.q('nutro', [(-A, Y, h0), (A, Y, h0), (B_, Y, h1), (-B_, Y, h1)], [(-A, h0), (A, h0), (B_, h1), (-B_, h1)])
        else: [b.q('nutro', [(s * 10.6, Y, max(h0, 9.6)), (s * A, Y, max(h0, 9.6)), (s * B_, Y, h1), (s * 10.6, Y, h1)][::s], [(10, h0), (A, h0), (B_, h1), (10, h1)]) for s in (-1, 1)]
    return b.done('rz')
def komnaty():                                                                       # блоки 6.6×6.6: лицом к −y, глубина 4
    if 'KM' in MT: return MT['KM']
    K = []; W = 6.6
    def room(b, z, H_, typ):
        b.box('tat', (0, 1.9, z + .16), (W, 3.8, .06)); b.box('brus', (0, 1.9, z + .06), (W, 4.0, .14)); b.box('brus', (0, -.12, z + .1), (W, .26, .30)); b.box('sosna', (0, 1.9, z + H_ - .08), (W, 3.8, .08))
        for x in (-W / 2 + .1, 0, W / 2 - .1): b.box('brus', (x, 0, z + H_ / 2), (.2, .2, H_)); b.box('brus', (x, 1.9, z + H_ - .2), (.16, 3.8, .2))
        b.box('brus', (0, 0, z + H_ - .5), (W, .18, .16)); em = 'sedzi2' if typ == 2 else 'sedzi'
        yb = (3.7, 1.6, .35)[typ]; hh = H_ - .75
        b.q(em, [(-W / 2, yb, z + .2), (W / 2, yb, z + .2), (W / 2, yb, z + .2 + hh), (-W / 2, yb, z + .2 + hh)], [(0, 0)] * 4); b.box('bez_', (0, yb, z + H_ - .3), (W, .08, .5))
        for i in range(25): b.box('brus', (-W / 2 + i * W / 24, yb - .05, z + .2 + hh / 2), (.05 if i % 4 else .13, .05, hh))
        for i in range(7): b.box('brus', (0, yb - .05, z + .25 + i * hh / 6), (W, .05, .05))
        if typ == 0: [b.box('fus', (s * (W / 2 - .06), 1.9, z + H_ / 2), (.06, 3.6, H_)) for s in (-1, 1)]; b.box('krasn', (.9, 2.2, z + .45), (1.3, .7, .08)); b.box('krasn', (.9, 2.2, z + .3), (1.1, .5, .22))
        if typ < 2: [b.box('krasn', (0, -.14, z + h), (W, .09, .09)) for h in (.55, .95)]; [b.box('krasn', (-W / 2 + .5 + i * .8, -.14, z + .55), (.08, .08, .9)) for i in range(8)]
    for a, c in ((0, 1), (1, 2), (2, 0), (0, 0)):
        b = MB2(); room(b, 0, 3.3, a); room(b, 3.3, 3.3, c); T_ = krysha
        if a != 0: T_(b, 0, 2.4, W + .2, 7.0, W + .19, 4.6, 3.12, .55, 0, .42, .07, (0,))
        T_(b, 0, 2.4, W + .2, 6.6, W + .19, 4.6, 6.35, .5, 0, .42, .07, (0,)); K.append(b)
    b = MB2(); [b.box('sved', (0, .2 + i * .28, .15 + i * .32), (2.6, .34, .10)) for i in range(20)]; [b.box('krasn', (s * 1.35, 2.9, 3.6), (.12, .12, .1)) for s in (-1, 1)]; [b.tubo('krasn', [(s * 1.35, .1, 1.1), (s * 1.35, 5.6, 7.3)], .07, 5, 0, 2 * pi) for s in (-1, 1)]; [b.box('krasn', (s * 1.35, .3 + i * .56, .75 + i * .64), (.09, .09, 1.0)) for s in (-1, 1) for i in range(10)]; [b.tubo('brus', [(s * 1.25, .05, -.05), (s * 1.25, 5.7, 6.4)], .16, 4, 0, 2 * pi) for s in (-1, 1)]; K.append(b); C_ = []
    for i, b in enumerate(K): c = bpy.data.collections.new(f'km{i}'); os_ = b.done(f'km{i}'); [(c.objects.link(o), [q.objects.unlink(o) for q in list(o.users_collection) if q != c]) for o in os_]; C_.append(c)
    MT['KM'] = C_; return C_
from mathutils import Matrix
def blok(i, pos, nx, up, s=1.):                                                    # блок i: лицом к nx, верх — up
    n = Vector(nx).normalized(); u = Vector(up).normalized(); y = -n; x = y.cross(u); o = bpy.data.objects.new('bl', None); o.instance_type = 'COLLECTION'; o.instance_collection = komnaty()[i]; link(o); M_ = Matrix((x, y, u)).transposed().to_4x4(); o.matrix_world = Matrix.Translation(pos) @ M_ @ Matrix.Scale(s, 4) @ Matrix.Translation((0, 0, -3.3 if i < 4 else 0)); return o
def bezkon(L=34, w=3, seed=3):                                                     # шахта из комнат вдоль +y: четыре стены, каждая комната повёрнута по-своему
    mats2(); R = random.Random(seed); E = []; W = 6.6; A = w * W
    for side in range(4):
        n = [(0, 0, 1), (-1, 0, 0), (0, 0, -1), (1, 0, 0)][side]; t = (1, 0, 0) if side % 2 == 0 else (0, 0, 1)
        for j in range(L):
            for i in range(-w, w):
                c = Vector(n) * -(A + R.choice((0, 0, 2.5, 4)) - R.choice((0, 0, 0, 3.5))) + Vector(t) * (i + .5) * W + Vector((0, j * W, 0)); u = R.choice((t, tuple(-q for q in t), (0, 1, 0), (0, -1, 0))); E.append((blok(R.choice((0, 1, 1, 2, 3)), c, n, u), R.random(), n))
    for j in range(L):                                                             # лестницы и висячие комнаты в пустоте
        for _ in range(2):
            x, z = R.uniform(-A * .85, A * .85), R.uniform(-A * .85, A * .85)
            if math.hypot(x, z) < 6.5: continue
            u = R.choice(((0, 0, 1), (0, 0, -1), (1, 0, 0), (-1, 0, 0))); f = R.choice([q for q in ((1, 0, 0), (-1, 0, 0), (0, -1, 0), (0, 0, 1)) if abs(Vector(q).dot(Vector(u))) < .1]); E.append((blok(R.choice((4, 4, 0, 1, 2)), Vector((x, j * W + R.uniform(0, 5), z)), f, u), R.random(), f))
    [lamp((0, y, 0), 2600, (1, .70, .42), 3) for y in range(12, int(L * W), 34)]
    mesh('kon', [(-A * 1.5, L * W + 6, -A * 1.5), (A * 1.5, L * W + 6, -A * 1.5), (A * 1.5, L * W + 6, A * 1.5), (-A * 1.5, L * W + 6, A * 1.5)], [(0, 1, 2, 3)], emi('kon', (1, .50, .20), .9), False); return E
def model(n, h, x, y, z, rz=0, rx=0):                                              # готовая модель glb по высоте h
    b0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/himeji/{n}.glb'); N_ = [o for o in bpy.data.objects if o not in b0]; bpy.context.view_layer.update(); P = [o.matrix_world @ Vector(c) for o in N_ if o.type == 'MESH' for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); e = link(bpy.data.objects.new('md_' + n, None)); s = h / (hi.z - lo.z); M_ = Matrix.Scale(s, 4) @ Matrix.Translation(-Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z)))
    for o in N_:
        if o.parent is None: o.matrix_world = M_ @ o.matrix_world; mw = o.matrix_world.copy(); o.parent = e; o.matrix_basis = mw
    e.location = (x, y, z); e.rotation_euler = (rx, 0, rz); return e
def kolodec(x=0, y=0):                                                             # колодец Окику: каменный сруб и оградка
    b = MB2(); [b.box('ugl', (x + a * 1.35, y + c * 1.35, .45), (e, f, .9), uv=1) for a, c, e, f in ((0, -1, 3.2, .5), (0, 1, 3.2, .5), (-1, 0, .5, 2.4), (1, 0, .5, 2.4))]; b.box('temno', (x, y, .04), (2.3, 2.3, .05)); b.done('kl')

# Хук и карта: телевизоры, дверь, карта Бир-Тавиля, флаг
TLG = json.load(open(G_ + '/timeline.json')) if os.path.exists(G_ + '/timeline.json') else None
def dol(k, t_, d=.5):                                                          # время ролика → доля плана
    if not TLG or k not in TLG['shot']: return d
    a, b = TLG['shot'][k]; return (t_ - a) / (b - a)
def slo(k, w, d=.5): return dol(k, TLG['w'][w], d) if TLG and w in TLG['w'] else d
KAR = os.environ.get('KAR') or f'{B}/kar'
def ekr_mat(n, L, k=2.2):                                                      # экран: несколько картинок, показываем номер i
    m = bpy.data.materials.new(n); m.use_nodes = True; N, T = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = k; i = N.new('ShaderNodeTexImage'); i.extension = 'EXTEND'; g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .12; g.inputs['Color'].default_value = (.06, .06, .06, 1); ad = N.new('ShaderNodeAddShader'); T.links if 0 else None
    T.new(i.outputs[0], e.inputs[0]); T.new(e.outputs[0], ad.inputs[0]); T.new(g.outputs[0], ad.inputs[1]); T.new(ad.outputs[0], o.inputs[0]); I_ = [bpy.data.images.load(f'{KAR}/{f}.png', check_existing=True) for f in L]; i.image = I_[0]
    def s(j, kk=None):
        i.image = I_[j % len(I_)]
        if kk is not None: e.inputs[1].default_value = kk
    return m, s
def kineskop(me, n=26):                                                         # сетка по выпуклому стеклу телевизора: луч спереди в модель; углы скруглены
    from mathutils.bvhtree import BVHTree
    T = BVHTree.FromPolygons([v.co[:] for v in me.vertices], [p.vertices[:] for p in me.polygons]); V, U = [], []
    for v in range(n + 1):
        for u in range(n + 1):
            a, b = 2 * u / n - 1, 2 * v / n - 1; k = 1 - .085 * (a * a * b * b) ** 2; x, z = -.070 + a * k * .181, .2585 + b * k * .140; h = T.ray_cast(Vector((x, -1, z)), Vector((0, 1, 0))); V.append((x, (h[0].y if h[0] else -.17) - .0032, z)); U.append((u / n, v / n))
    return (V, [(v * (n + 1) + u, v * (n + 1) + u + 1, (v + 1) * (n + 1) + u + 1, (v + 1) * (n + 1) + u) for v in range(n) for u in range(n)]), U
def tv_stena(c, seed=2):                                                       # стена старых телевизоров; возвращает переключатели экранов
    R = RND(seed); with_ = []; f = f'{B}/ph/Television_01/Television_01_1k.blend'
    with bpy.data.libraries.load(f) as (q, t): t.objects = [n for n in q.objects if 'LOD' not in n or n.endswith('LOD0')]
    me = [o for o in t.objects if o.type == 'MESH'][0].data; S_ = []; W_, H_ = .62, .462; kin, kuv = kineskop(me)
    for r in range(6):
        for k in range(-2, 3):
            if r == 5 and abs(k) > 1 or r == 4 and k == 2: continue
            x, z = k * W_ + R.uniform(-.015, .015), r * H_; rz = R.uniform(-.07, .07); y = R.uniform(-.03, .03); o = link(bpy.data.objects.new('tv', me)); g = ('tv_a', 'tv_b', 'tv_c')[(k + r) % 3]; m, s = ekr_mat(f'ek{r}{k}', [g + str(i) for i in range(4)] + [f'tv_n{i}' for i in range(4)] + ['tv_pik'])
            q = mesh('ekr', *kin, m, True, uv=kuv)                              # видео лежит на самом стекле, внутри рамки
            e = empt([o, q], 'TV'); e.location = (c[0] + x, c[1] + y, c[2] + z); e.rotation_euler = (0, 0, rz); S_.append((r, k, s, e, R.randrange(4)))
    return S_
TVC = (-13, -40)
def tv_scena(n=150):
    svet_pu(24, -150, .62); zemlya(dune=.3); kamni(TVC, 26, n, 5, ok=lambda x, y: abs(x - TVC[0]) > 2 or y > TVC[1] + 1.2); return tv_stena((*TVC, 0))
GL_ = dict(h_tv1=(2, -1), h_tv2=(2, 0), h_tv3=(3, 0))                          # какой телевизор главный: строка, столбец
def _tv(k, rc):
    S_ = tv_scena(60); gr = (rc[0] + rc[1]) % 3; e0 = next(e for r, c_, s, e, p in S_ if (r, c_) == rc); x, y, z = e0.location
    def st(t):
        i = FR[0]
        for r, c_, s, e, p in S_: main = (r, c_) == rc; s((i // 2 + p) % 4 if main or (c_ + r) % 3 == gr or (c_ + r) % 3 < gr else 4 + (i + p) % 4, 2.6 if main else 1.5 if (c_ + r) % 3 <= gr else .5)
        u = ss(t, -.2, 1.1); d = lin(1.75, 1.30, u); sg = (-1, 1, -1)[gr]; cam((x + sg * lin(.34, .10, u) - .08, y - d, z + .24 + lin(.16, .02, u)), (x - .07, y, z + .235), 27, 4)
    return st, .1
@shot
def h_tv1(): return _tv('h_tv1', (2, 1))
@shot
def h_tv2(): return _tv('h_tv2', (2, -1))
@shot
def h_tv3(): return _tv('h_tv3', (2, 0))
@shot
def h_pik():                                                                   # отъезд: телевизоры стоят посреди пустыни; на «пике» полосы на всех экранах
    S_ = tv_scena(230); a, b = slo('h_pik', 'pik0', .18), slo('h_pik', 'pik1', .42)
    def st(t):
        i = FR[0]; pk = a < t < b
        for r, c_, s, e, p in S_: s(8 if pk else 4 + (i + p) % 4 if t >= b and (r * 7 + c_ * 3) % 10 / 10 < (t - b) * 2.2 else (i // 2 + p) % 4, 2.4 if pk else 0. if t > b + .25 + .03 * ((r * 5 + c_ + 2) % 9) else 1.5); e.rotation_euler.x = .02 * math.sin(i * 2.4 + p) * pk
        u = ss(t, 0, 1.); cam((TVC[0] + lin(-.3, -3.2, u), TVC[1] - lin(2.1, 8.6, u), lin(1.25, 1.55, u)), (TVC[0] + lin(-.05, .5, u), TVC[1], lin(1.30, 2.3, u)), lin(25, 22, u))
    return st, .25
@shot
def h_uhod():                                                                  # «сваливаю»: камера улетает вперёд над дюнами к горам
    svet_pu(17, -112, .62); zemlya(dune=1., gr=17, flat=(26, 400)); kamni((TVC[0], TVC[1] + 34), 50, 200, 5, 1.2); tv_stena((*TVC, 0)); zhizn_((TVC[0], TVC[1] - 4), (TVC[0] + 8, TVC[1] + 190), 190, 210, 4, 7, 7, 26)
    H_ = lambda y: max(zz(TVC[0] - 7 * (y - TVC[1]) / 70, y + d) for d in (-10, 0, 10, 22))
    def st(t): u = ss(t, -.15, 1.1); y = TVC[1] - 7.5 + 150 * u; cam((TVC[0] + .2 - 14 * u, y, 2.7 + 9 * math.sin(min(u * 2.2, pi / 2)) + .6 * max(0, H_(y))), (TVC[0] + 30 * u, y + 120, lin(3, 2, u)), 22, roll=lin(.10, -.05, u))
    return st, .25
def dver_(x, y, z=0):                                                          # дверь в коробке посреди песка
    br = worn('dvk', (.50, .33, .17), rnd=.15); kr_ = worn('dvp', (.04, .16, .34), (.34, .24, .15), .50, 2.2); la = mt('lat', (.80, .55, .18), .22, 0, 1); b0 = set(sc.objects); [cu((s * .56, 0, 1.08), (.14, .20, 2.24), br) for s in (-1, 1)]; cu((0, 0, 2.24), (1.40, .24, .16), br); cu((0, 0, 2.345), (1.52, .30, .05), br); cu((0, 0, .03), (1.30, .34, .06), br); e = empt(set(sc.objects) - b0, 'KOR'); e.location = (x, y, z); b0 = set(sc.objects)
    cu((.49, 0, 1.10), (.98, .05, 2.08), kr_); [cu((.49, s * .028, zz), (.72, .02, hh), kr_) for s in (-1, 1) for zz, hh in ((.50, .62), (1.55, .86))]; [cu((xx, s * .042, zz), (.05, .02, hh), kr_) for s in (-1, 1) for xx in (.12, .86) for zz, hh in ((.50, .66), (1.55, .90))]; [ball((.90, s * .075, 1.04), .035, la) for s in (-1, 1)]; cu((.90, 0, 1.04), (.055, .07, .20), la); p = empt(set(sc.objects) - b0, 'STV'); p.location = (x - .49, y, z); return e, p
@shot
def h_dver():                                                                  # «двери открыты»: дверь посреди пустыни открывается, за ней — будущий город
    svet_pu(26, -40, .8); zemlya(); gorod2(); [dom_(i, 88) for i in range(5)]; D = (CEN[0] - 120, CEN[1] - 560); zhizn_((D[0], D[1] - 6), (D[0], D[1] + 50), 80, 150, 0, 4.5, 6, 8); e, p = dver_(*D, zz(*D)); z0 = zz(*D); a = slo('h_dver', 'otk', .4)
    def st(t): u = ss(t, a - .25, a + .25); p.rotation_euler = (0, 0, 1.95 * u); cam((D[0] + lin(-1.0, .05, ss(t, 0, .7)), D[1] - 4.6 + 7.2 * max(0, t) ** 2.3, z0 + lin(1.15, 1.7, t)), (D[0] + lin(0, .6, t), D[1] + lin(20, 120, t), z0 + lin(1.5, 4.5, t)), lin(22, 27, t))
    return st, .3
# ---------- место
MVY = float(os.environ.get('MVY', 2400))
@shot
def m_vadi():                                                                  # низкий пролёт над настоящим рельефом к чёрным холмам
    svet_pu(20, -78, .62); zemlya((CEN[0] + 300, CEN[1] + 2500), zk=3.4, flat=(0, 1), dune=1.4, gr=12); zhizn_((CEN[0] + 60, CEN[1] + MVY + 60), (CEN[0] + 170, CEN[1] + MVY + 900), 240, 420, 5, 9, 6, 34)
    def st(t):
        u = ss(t, -.3, 1.2); x, y = CEN[0] + lin(40, 190, u), CEN[1] + lin(MVY, MVY + 420, u); cam((x, y, max(zz(x + a, y + b) for a in (-15, 0, 15) for b in (0, 30)) + lin(11, 30, u)), (x + lin(120, 190, u), y + 900, zz(x + 150, y + 900) + lin(6, 20, u)), 24, roll=lin(-.10, .07, u))
    return st, .3
KMS = EQ / 1000 * math.cos(math.radians(21.9)); K0 = merc(33.65, 21.87); ll = lambda lon, lat, z=0: ((merc(lon, lat)[0] - K0[0]) * KMS, -(merc(lon, lat)[1] - K0[1]) * KMS, z)
def snimok(n, z0=0., h=None, ex=7., sat=.72, v=.80, m=400):                    # снимок местности листом или с рельефом, 1 единица = 1 км
    K = Karta(n, h); a = K.b; X, Y = np.meshgrid(np.linspace(a[0], a[2], m), np.linspace(a[1], a[3], m)); Z = np.clip(K.vys(X, Y), 0, 3000) / 1000 * ex + z0 if h else np.full_like(X, z0)
    if h: r = np.minimum.reduce([X - a[0], a[2] - X, Y - a[1], a[3] - Y]) / (a[2] - a[0]); q_ = np.clip(r / .04, 0, 1); Z = Z * q_ - 3.1 * (1 - q_)
    M, T, b = _mat('sn' + n, .9); N, L = T.nodes, T.links; uv = N.new('ShaderNodeUVMap'); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{GEO}/{n}_c.jpg', True); L.new(uv.outputs[0], i.inputs[0]); L.new(i.outputs[0], b.inputs['Base Color'])
    q = (np.arange(m - 1)[:, None] * m + np.arange(m - 1)).ravel(); return meshnp('sn', np.stack([(X - K0[0]) * KMS, -(Y - K0[1]) * KMS, Z], -1).reshape(-1, 3), np.stack([q, q + m, q + m + 1, q + 1], 1), [M], uv=np.stack(K.uv(X, Y), -1).reshape(-1, 2), smooth=True)
NEA = lambda f, n: [x for x in json.load(open(f'{GEO}/{f}.json'))['features'] if n in (x['properties'].get('NAME') or x['properties'].get('BRK_NAME') or '')][0]['geometry']['coordinates']
def karta_(svet=True):
    w = bpy.data.worlds.new('k'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .60, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55; sun(140, 38, 4.2, (1, .90, .76), .01); snimok('afr', -3.); snimok('tri', -2., 'tri_h', 9.)
BTP = [tuple(p) for p in NEA('ne_admin_0_countries', 'Bir Tawil')[0][:-1]]; HAP = max((p[0] for p in NEA('ne_admin_0_disputed_areas', 'Halay')), key=len)[:-1]
def plita(P, h, m, mb, z=0.):                                                  # кусок карты плитой: крышка + бок
    from mathutils.geometry import tessellate_polygon as tp; Q = [ll(*p) for p in P]; n = len(Q); V = [(x, y, z + h) for x, y, _ in Q] + [(x, y, z) for x, y, _ in Q]; F = [tuple(t) for t in tp([[Vector(q) for q in Q]])]; o = mesh('pla', V, F, m, False); o2 = mesh('plb', V, [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], mb, False); o3 = tube([(x, y, z + h) for x, y, _ in Q + Q[:1]], .55, mb); return empt([o, o2, o3], 'PL')
def em(n, col, e): return mt(n, col, .5, e)
def liniya(P, r, m, z=6.5): o = tube([ll(*p, z) for p in P], r, m, 2); o.data.bevel_factor_mapping_end = 'SPLINE'; return o
def nad(s, lon, lat, h, m, z=8.): return nomer(s, ll(lon, lat, z), h, (0, 0, 0), m)
L99 = [(x, 22.0) for x in np.linspace(28.5, 36.88, 40)]; L02 = [(28.5, 21.96), (33.15, 21.96)] + [(a, b - .035) for a, b in ((33.181, 21.995), (33.44, 21.80), (33.558, 21.711), (33.866, 21.75), (33.999, 21.767), (34.084, 21.995))] + [(34.15, 22.19), (34.5, 22.26), (34.68, 22.30), (34.83, 22.61), (34.94, 22.86), (35.21, 22.79), (35.49, 23.02), (35.62, 23.14)]
OR, BE, GO, TU, KRA = (1, .30, .03), (1, .96, .86), (1, .62, .10), (.05, .75, .85), (1, .07, .03)
@shot
def m_karta():                                                                 # из космоса вниз, на Бир-Тавиль
    karta_(); be = em('kbe', BE, 1.3); go = em('kgo', GO, 2.0); nad('ЕГИПЕТ', 33.65, 22.72, 40, be); nad('СУДАН', 33.65, 21.02, 40, be); liniya([p for p in L99], 1.0, be); pl = plita(BTP, 9, em('kgt', GO, .55), go, 2.)
    def st(t): u = 1 - (1 - min(max(t, 0), 1)) ** 2.4; h = lin(2900, 235, u) if u < 1 else 235; h = 235 * (2900 / 235) ** (1 - u); pl.location.z = 8 * ss(t, .55, .8) * abs(math.sin(t * 5)); cam((lin(-90, 8, u), -h * .52, h), (lin(-60, 4, u), lin(30, 4, u), 0), 24)
    return st, -.15
@shot
def m_linii():                                                                 # две границы: прямая 1899 и ломаная 1902
    karta_(); a = liniya(L99, 2.2, em('kbe', BE, 2.2), 8); b = liniya(L02, 2.2, em('kor', OR, 2.4), 8.6); n1 = nad('1899', 33.15, 22.16, 30, em('kb2', BE, 1.6)); n2 = nad('1902', 33.05, 21.52, 30, em('ko2', OR, 1.9)); pl = plita(BTP, 4, em('kgt', GO, .55), em('kgo', GO, 2.), 3.); q, w = slo('m_linii', 'g99', .35), slo('m_linii', 'g02', .62); raz = slo('m_linii', 'raz', .84)
    def st(t): a.data.bevel_factor_end = ss(t, q - .08, q + .16); b.data.bevel_factor_end = ss(t, w - .06, w + .18); n1.hide_render = t < q; n2.hide_render = t < w; pl.hide_render = False; [setattr(o, 'hide_render', t < raz) for o in pl.children]; u = ss(t); cam((lin(-35, 25, u), lin(-205, -165, u), lin(265, 190, u)), (lin(-20, 28, u), lin(12, 6, u), 0), 24, roll=lin(.05, -.03, u))
    return st, -.15
@shot
def m_nemoe():                                                                 # плиту Бир-Тавиля толкают друг другу: «не моё»
    karta_(); be = em('kbe', BE, 1.4); nad('ЕГИПЕТ', 33.55, 22.62, 30, be); nad('СУДАН', 33.55, 21.12, 30, be); pl = plita(BTP, 9, em('kgt', GO, .55), em('kgo', GO, 2.), 3.); liniya([(x, 22.) for x in np.linspace(28.5, 36.88, 30)], .8, be, 6); A_ = slo('m_nemoe', 'nem', .75)
    def st(t):
        y = 0.
        for c_, s in ((.10, -1), (.36, 1), (.60, -1), (A_, 1)): d = (t - c_) / .13; y += s * 15 * (math.sin(pi * min(max(d, 0), 1)))
        pl.location = (0, y, 3 + abs(y) * .25); pl.rotation_euler = (-.012 * y, 0, .008 * y); u = ss(t); cam((lin(-52, 30, u), lin(-150, -140, u), lin(120, 128, u)), (0, lin(4, 0, u), 0), 23)
    return st, -.15
@shot
def m_more():                                                                  # рядом кусок с морем: Халаиб горит, пустыня гаснет
    karta_(); be = em('kbe', BE, 1.4); g1 = em('kgt', GO, .8); pl = plita(BTP, 9, g1, em('kgo', GO, 2.), 3.); h = plita(HAP, 8, prizrak('hal', TU, .45, 1.5), em('ktu', TU, 2.2), 3.); nad('МОРЕ', 36.75, 22.75, 34, be, 3); nad('ПЕСОК', 33.65, 21.50, 20, be); a = slo('m_more', 'voz', .5); bb_ = slo('m_more', 'pot', .78)
    def st(t): h.location.z = 16 * ss(t, .05, .28) * (1 - ss(t, bb_, bb_ + .14)) - 14 * ss(t, bb_, bb_ + .14); pl.location.z = 16 * ss(t, a, a + .15); u = ss(t, 0, .9); cam((lin(35, 95, u), lin(-175, -235, u), lin(125, 215, u)), (lin(60, 112, u), lin(10, 26, u), 0), 23, roll=lin(.04, -.04, u))
    return st, -.15
def flag_(x, y, z, W_=2.7, H_=1.8, hp=5.2):
    m, T, b = _mat('flg', .75); i = T.nodes.new('ShaderNodeTexImage'); i.image = tex(f'{KAR}/flag.png', True); T.links.new(i.outputs[0], b.inputs['Base Color']); n, k = 40, 14; V = [(0, 0, 0)] * ((n + 1) * (k + 1)); o = mesh('flag', V, [(j * (n + 1) + i_, j * (n + 1) + i_ + 1, (j + 1) * (n + 1) + i_ + 1, (j + 1) * (n + 1) + i_) for j in range(k) for i_ in range(n)], m, True, uv=[((q % (n + 1)) / n, (q // (n + 1)) / k) for q in range(len(V))]); tube([(0, 0, -.4), (0, 0, hp)], .035, mt('drev', (.42, .36, .28), .6)).location = (x, y, z); ball((x, y, z + hp + .04), .07, mt('lat', (.80, .55, .18), .22, 0, 1)); o.location = (x, y, z + hp - .08 - H_)
    def at(T_):
        P = []
        for j in range(k + 1):
            for i_ in range(n + 1): u, v = i_ / n, j / k; a = .22 * u ** .8; P.append((W_ * u * .95, a * math.sin(u * 7.5 - T_ * 7 + v * .8) + .10 * u * math.sin(u * 15 - T_ * 11 + v * 2), H_ * v - .22 * u * u * (1 + .3 * math.sin(T_ * 3)) + .03 * math.sin(u * 9 - T_ * 8)))
        o.data.vertices.foreach_set('co', np.array(P, 'f4').ravel()); o.data.update()
    return at
@shot
def m_flag():                                                                  # флаг на каменистом бугре, за ним пустыня
    svet_pu(24, -128, .66); zemlya((CEN[0], CEN[1]), flat=(60, 300), dune=.8, gr=14); x, y = CEN[0] + 4, CEN[1] - 20; R = RND(3); G = lib_('namaqualand_boulder_03', LOD0) + lib_('namaqualand_boulder_04', LOD0)
    for i in range(46): a, r = R.uniform(0, 6.3), 1.9 * R.random() ** .6; o = link(bpy.data.objects.new('k', R.choice(G))); s = R.uniform(.25, .75) / max(np.ptp(np.array(o.bound_box), 0).max(), .01); o.scale = (s,) * 3; o.location = (x + a * 0 + r * math.cos(a), y + r * math.sin(a), max(0, .62 - .34 * r)); o.rotation_euler = (R.uniform(0, 6), R.uniform(0, 6), R.uniform(0, 6))
    kamni((x, y + 20), 50, 320, 7, .9, ok=lambda X, Y: math.hypot(X - x, Y - y) > 2.2 and Y > y - 5); f = flag_(x, y, .5)
    def st(t): f(1 + t * 2.9); u = ss(t); cam((x - lin(3.9, 1.9, u), y - lin(7.4, 6.6, u), lin(.75, 1.2, u)), (x + lin(.9, 1.1, u), y, lin(3.5, 3.7, u)), 21)
    return st, .35

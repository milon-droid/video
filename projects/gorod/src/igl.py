# Игл-Маунтин, Калифорния: настоящий рельеф (USGS 3DEP), снимок сверху (USGS) и контуры 544 домов (OpenStreetMap). Новый город стоит рядом со старым, на равнине.
# Оси сцены: +y на северо-запад, к старому городу, карьеру и горам; +x на северо-восток. ie_, in_ — метры от центра посёлка (восток, север)
IGC = [1300., -1300., math.atan2(.751, .661)]                                   # где начало сцены на местности и поворот
IGJ = json.load(open(f'{G_}/../assets/geo/igl.json')); IGH = [np.load(f'{GEO}/igl_{n}.npy') for n in ('near', 'far')]
def i2g(X, Y): e0, n0, a = IGC; x, y = np.asarray(X) - CEN[0], np.asarray(Y) - CEN[1]; return e0 + x * math.cos(a) - y * math.sin(a), n0 + x * math.sin(a) + y * math.cos(a)
def g2i(e, n): e0, n0, a = IGC; x, y = e - e0, n - n0; return CEN[0] + x * math.cos(a) + y * math.sin(a), CEN[1] - x * math.sin(a) + y * math.cos(a)
def ivys(e, n):                                                                # высота местности над морем
    from scipy.ndimage import map_coordinates as mc
    f = lambda h, r: mc(h, [(r - n) / (2 * r) * len(h) - .5, (e + r) / (2 * r) * len(h) - .5], order=1, mode='nearest')
    a, b = f(IGH[0], 1500.), f(IGH[1], 8000.); d = np.maximum(np.abs(e), np.abs(n)); k = np.clip((1480 - d) / 120, 0, 1); return a * k + b * (1 - k)
def igl_mat(hz=(1800, 13000, .62), hcol=(.74, .70, .68), br=1.75):
    m, T, b = _mat('igl_zem', .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry')
    def op(k, a, c, cl_=False): q = N.new('ShaderNodeMath'); q.operation = k; q.use_clamp = cl_; [(setattr(q.inputs[i], 'default_value', v) if isinstance(v, (int, float)) else L.new(v, q.inputs[i])) for i, v in enumerate((a, c))]; return q.outputs[0]
    def sn(n, r):
        e0, n0, a = IGC; c_ = CEN; k = 1 / (2 * r); tx, ty = e0 - c_[0] * math.cos(a) + c_[1] * math.sin(a), n0 - c_[0] * math.sin(a) - c_[1] * math.cos(a)
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k, k, 0); mp.inputs['Rotation'].default_value = (0, 0, a); mp.inputs['Location'].default_value = (tx * k + .5, ty * k + .5, 0); L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{GEO}/igl_{n}.jpg', True); i.extension = 'EXTEND'; L.new(mp.outputs[0], i.inputs[0])
        s = N.new('ShaderNodeSeparateXYZ'); L.new(mp.outputs[0], s.inputs[0]); d = op('MAXIMUM', op('ABSOLUTE', op('SUBTRACT', s.outputs[0], .5), 0), op('ABSOLUTE', op('SUBTRACT', s.outputs[1], .5), 0)); return i.outputs[0], op('MULTIPLY', op('SUBTRACT', .495, d), 30., True)
    (c1, k1), (c2, k2) = sn('near', 1500.), sn('far', 8000.)
    def cv(c, sat, val, t): h = N.new('ShaderNodeHueSaturation'); h.inputs['Saturation'].default_value = sat; h.inputs['Value'].default_value = val; L.new(c, h.inputs['Color']); q = N.new('ShaderNodeVectorMath'); q.operation = 'MULTIPLY'; q.inputs[1].default_value = t; L.new(h.outputs[0], q.inputs[0]); return q.outputs[0]
    mx = lambda a, c, k: (lambda q: (setattr(q, 'data_type', 'RGBA'), L.new(k, q.inputs[0]) if not isinstance(k, (int, float)) else setattr(q.inputs[0], 'default_value', k), L.new(a, q.inputs[6]) if not isinstance(a, tuple) else setattr(q.inputs[6], 'default_value', a), L.new(c, q.inputs[7]), q.outputs[2])[-1])(N.new('ShaderNodeMix'))
    far_ = mx((.40, .33, .25, 1), cv(c2, 1.05, br, (1.13, 1., .86)), k2); col = mx(far_, cv(c1, 1.20, br, (1.15, 1., .84)), k1)
    def im(f, k, cs=True): mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/{f}.jpg', cs); L.new(mp.outputs[0], i.inputs[0]); w = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], w.inputs[0]); return w.outputs[0]
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .06; ns.inputs['Detail'].default_value = 9; L.new(g.outputs['Position'], ns.inputs['Vector'])
    d = op('ADD', op('MULTIPLY', im('gravelly_sand_d', .31), 1.35), op('ADD', op('MULTIPLY', im('dry_ground_rocks_d', .07), .9), op('MULTIPLY', ns.outputs[0], .55))); cd = N.new('ShaderNodeCameraData'); fr = N.new('ShaderNodeMapRange'); fr.inputs[1].default_value, fr.inputs[2].default_value = 40, 420; L.new(cd.outputs['View Distance'], fr.inputs[0])
    k = op('ADD', op('MULTIPLY', d, op('SUBTRACT', 1., fr.outputs[0])), fr.outputs[0]); fm = N.new('ShaderNodeMapRange'); fm.inputs[1].default_value, fm.inputs[2].default_value, fm.inputs[3].default_value, fm.inputs[4].default_value = 30, 330, .30, 1.; L.new(cd.outputs['View Distance'], fm.inputs[0]); col = mx((.44, .355, .265, 1), col, fm.outputs[0]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(col, s.inputs[0]); L.new(k, s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .10; L.new(d, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); hazy(m, hcol, *hz); return m
def zemlya_igl(c=None, R_=8800, flat=(620, 1150), cor=False, n=430, gorod=True, rovno=None, **k_):   # c — где сетка самая мелкая; rovno — радиус ровной площадки под новый город
    c = c or CEN; u = np.linspace(-1, 1, n); u = np.sign(u) * (np.sinh(np.abs(u) * 5.) / math.sinh(5.)) * R_; x, y = u + c[0], u + c[1]; X, Y = np.meshgrid(x, y); E, N_ = i2g(X, Y); h0 = float(ivys(*[np.array([float(q)]) for q in i2g(*CEN)])[0]); h = ivys(E, N_) - h0
    if flat: r = np.hypot(X - CEN[0], Y - CEN[1]); k = np.clip((r - flat[0]) / (flat[1] - flat[0]), 0, 1); k = k * k * (3 - 2 * k); h = h * k
    if cor: k = np.clip((np.abs(X) - 9) / 260, 0, 1); k = np.maximum(k * k * (3 - 2 * k), np.clip((Y - 3400) / 1500, 0, 1)); q = .5 * np.sin(X / 23 + 1.3 * np.sin(Y / 31)) * np.clip((np.abs(X) - 9) / 20, 0, 1); h = h * k + q
    else: h = h + .12 * np.sin(X / 7.3 + 1.7 * np.sin(Y / 9.1)) * np.clip((np.hypot(X - CEN[0], Y - CEN[1]) - 300) / 200, 0, 1)
    Z = h - .02; _Z.clear(); _Z.update(x=x, y=y, z=Z); i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)).ravel(); o = meshnp('zemlya', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i, i + 1, i + n + 1, i + n], 1), [igl_mat()], smooth=True); gorod and star_gorod(); return o
def zzn(x, y):                                                                 # высоты пачкой
    from scipy.interpolate import RegularGridInterpolator as I
    if 'i' not in _Z: _Z['i'] = I((_Z['y'], _Z['x']), _Z['z'], bounds_error=False, fill_value=0)
    return _Z['i']((np.asarray(y), np.asarray(x)))
def asf_st(n, c, p):                                                           # старая дорога: пятна, трещины, нанесённый песок
    m, T, b = _mat(n, .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry')
    def nz(s_, d=8, k='ShaderNodeTexNoise'): q = N.new(k); q.inputs['Scale'].default_value = s_; L.new(g.outputs['Position'], q.inputs['Vector']); (k == 'ShaderNodeTexNoise') and setattr(q.inputs['Detail'], 'default_value', d); return q
    a = nz(.16); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = .46, .68; L.new(a.outputs[0], r.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value, x.inputs[7].default_value = (*c, 1), (*p, 1); L.new(r.outputs[0], x.inputs[0])
    v = N.new('ShaderNodeTexVoronoi'); v.feature = 'DISTANCE_TO_EDGE'; v.inputs['Scale'].default_value = .42; w = nz(1.1, 6); mx = N.new('ShaderNodeVectorMath'); L.new(g.outputs['Position'], mx.inputs[0]); L.new(w.outputs[1], mx.inputs[1]); L.new(mx.outputs[0], v.inputs['Vector']); r2 = N.new('ShaderNodeMapRange'); r2.inputs[2].default_value = .022; r2.inputs[3].default_value = .35; L.new(v.outputs['Distance'], r2.inputs[0]); f = nz(3.1, 9); r3 = N.new('ShaderNodeMapRange'); r3.inputs[1].default_value, r3.inputs[2].default_value, r3.inputs[3].default_value, r3.inputs[4].default_value = .3, .7, .72, 1.25; L.new(f.outputs[0], r3.inputs[0]); k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(r2.outputs[0], k.inputs[0]); L.new(r3.outputs[0], k.inputs[1]); sc2 = N.new('ShaderNodeVectorMath'); sc2.operation = 'SCALE'; L.new(x.outputs[2], sc2.inputs[0]); L.new(k.outputs[0], sc2.inputs['Scale']); L.new(sc2.outputs[0], b.inputs['Base Color']); return m
def kusty_():                                                                  # каждый куст и дерево там, где он виден на снимке
    R = RND(3); S_ = lib_('searsia_burchellii', LOD0) + lib_('searsia_lucida', KUST); D_ = _krona()[1]; P = IGJ['kusty']; XY = np.array([g2i(e, n) for e, n, _ in P]); z = zzn(XY[:, 0], XY[:, 1])
    for (x, y), z0, (_, _, s0) in zip(XY, z, P): big = s0 > 5.5; me = R.choice(D_ if big else S_); o = link(bpy.data.objects.new('ku', me)); q = np.array(o.bound_box); h = min(s0 * .62, 5.5) if big else s0 * .5; s = h / max(np.ptp(q[:, 2]), .01); o.scale = (s * 1.25, s * 1.25, s); o.location = (x + R.uniform(-.5, .5), y + R.uniform(-.5, .5), z0 - q[:, 2].min() * s - .04); o.rotation_euler = (0, 0, R.uniform(0, 6))
NOV = A.shot.split(':')[0][:2] not in ('i_', 'h_', 'm_', 'u_', 'w_', 'e_', 'ro', 're', 'y_s') and A.shot not in ('p_dyuny_',)                 # после ремонта посёлок новый во всех кадрах
def doma_(nov=False, ok=None):                                                 # брошенный посёлок: 544 дома по своим местам, крыши своего цвета со снимка, окна забиты фанерой; nov — после ремонта
    R = RND(7); st = [worn(f'igs{i}', c, (.36, .31, .25), .75) for i, c in enumerate(((.62, .54, .40), (.60, .57, .50), (.50, .36, .25), (.36, .47, .48)))]; N = 'n' if nov else ''; st = st if not nov else [mt(f'ign{i}', c, .7, 0, 0, .25, 3, .01) for i, c in enumerate(((.84, .80, .70), (.80, .60, .38), (.72, .76, .74), (.80, .47, .32)))]; [dal(m, (.74, .70, .68), 1800, 13000, .62) for m in st]; kr_ = [dal(mt(f'igk{i}', c, .85, 0, 0, .5, 2.5, .04), (.74, .70, .68), 1800, 13000, .62) for i, c in enumerate(((.085, .075, .070), (.17, .145, .125), (.33, .30, .265), (.58, .55, .50)))]
    if nov: kr_ = [dal(mt(f'ignk{i}', c, .7, 0, 0, .5, 2.5, .04), (.74, .70, .68), 1800, 13000, .62) for i, c in enumerate(((.42, .13, .065), (.34, .11, .06), (.16, .20, .25), (.46, .17, .09)))]
    fa, tm, ra = dal(mt('igf' + N, (.43, .30, .17) if not nov else (.10, .17, .23), .85 if not nov else .08, 0, 0, .5, 4, .0 if nov else .02)), dal(mt('igt' + N, (.020, .024, .028) if not nov else (.07, .12, .17), .25 if not nov else .06)), dal(mt('igr' + N, (.52, .49, .44) if not nov else (.90, .89, .85), .7)); M = st + kr_ + [fa, tm, ra]; V, F, I_ = [], [], []
    def q4(P, i): k = len(V); V.extend(P); F.append((k, k + 1, k + 2, k + 3)); I_.append(i)
    for e, n, w, d, a, t, col in IGJ['doma']:
        R = RND(int(e * 7 + n * 13))
        x, y = g2i(e, n); a = a - IGC[2]; sk = ok and not ok(e, n); big = t in ('school', 'industrial', 'hospital', 'church') or w > 26; H = R.uniform(2.55, 2.85) if not big else R.uniform(4, 6.5); z0 = min(float(v) for v in zzn([x - 5, x + 5, x, x], [y, y, y - 5, y + 5])) - .15; z1 = float(zz(x, y)) + .25 + H; ca, sa = math.cos(a), math.sin(a); W = lambda p, q, z: (x + p * ca - q * sa, y + p * sa + q * ca, z); hw, hd = w / 2, d / 2; s = R.randrange(4); lum = sum(col) / 3; if_ = 0; k = 4 + (0 if lum < 95 else 1 if lum < 130 else 2 if lum < 175 else 3)
        if sk: R.random(); continue
        for (p0, q0), (p1, q1) in (((-hw, -hd), (hw, -hd)), ((hw, -hd), (hw, hd)), ((hw, hd), (-hw, hd)), ((-hw, hd), (-hw, -hd))): q4([W(p0, q0, z0), W(p1, q1, z0), W(p1, q1, z1), W(p0, q0, z1)], s)
        if big: q4([W(-hw - .3, -hd - .3, z1 + .1), W(hw + .3, -hd - .3, z1 + .1), W(hw + .3, hd + .3, z1 + .1), W(-hw - .3, hd + .3, z1 + .1)], k); [q4([W(a0, b0, z1 - .35), W(a1, b1, z1 - .35), W(a1, b1, z1 + .1), W(a0, b0, z1 + .1)], 10) for (a0, b0), (a1, b1) in ((((-hw - .3), -hd - .3), (hw + .3, -hd - .3)), ((hw + .3, -hd - .3), (hw + .3, hd + .3)), ((hw + .3, hd + .3), (-hw - .3, hd + .3)), ((-hw - .3, hd + .3), (-hw - .3, -hd - .3)))]
        else:
            o, rz = .65, min(d * .17, 1.7); A_, B_ = z1 - .05, z1 + rz
            for s_ in (-1, 1): q4([W(-hw - o, s_ * (hd + o), A_ - .18), W(hw + o, s_ * (hd + o), A_ - .18), W(hw + o, 0, B_), W(-hw - o, 0, B_)][::s_ * -1], k); q4([W(-hw - o, s_ * (hd + o), A_ - .34), W(hw + o, s_ * (hd + o), A_ - .34), W(hw + o, s_ * (hd + o), A_ - .18), W(-hw - o, s_ * (hd + o), A_ - .18)], 10); q4([W(s_ * hw, -hd, z1), W(s_ * hw, hd, z1), W(s_ * hw, .01, B_ - .05), W(s_ * hw, -.01, B_ - .05)], s); [q4([W(s_ * (hw + o), g_ * (hd + o), A_ - .34), W(s_ * (hw + o), 0, B_ - .16), W(s_ * (hw + o), 0, B_), W(s_ * (hw + o), g_ * (hd + o), A_ - .18)], 10) for g_ in (-1, 1)]
        zb = z1 - H
        for s_ in (-1, 1):                                                      # окна и дверь на длинных стенах
            m_ = max(2, int(w / 3.6)); dv = R.randrange(m_)
            for j in range(m_):
                p = -hw + (j + .5) * w / m_; h0, h1, ww = (.02, 2.05, .48) if j == dv else (.95, 2.10, R.choice((.6, .85, 1.05))); c_ = 8 if R.random() < .45 else 9; y_ = s_ * (hd + .05); q4([W(p - ww - .09, y_, zb + h0 - .07), W(p + ww + .09, y_, zb + h0 - .07), W(p + ww + .09, y_, zb + h1 + .09), W(p - ww - .09, y_, zb + h1 + .09)], 10); y_ = s_ * (hd + .075); q4([W(p - ww, y_, zb + h0), W(p + ww, y_, zb + h0), W(p + ww, y_, zb + h1), W(p - ww, y_, zb + h1)], c_)
    return meshnp('star', np.array(V).reshape(-1, 3), np.array(F).reshape(-1, 4), M, I_) if F else link(bpy.data.objects.new('pusto', None))
def dorogi_(nov=False):
    V, F, I_ = [], [], []; am = dal(asf('ign_a', .85) if nov else asf_st('iga', (.20, .185, .17), (.42, .35, .27)), (.74, .70, .68), 1800, 13000, .62); gm = dal(asf_st('igg', (.40, .33, .25), (.48, .40, .31)), (.74, .70, .68), 1800, 13000, .62)
    for t, P in IGJ['dorogi']:
        P = np.array(P); Q = [P[0]]; [Q.extend(P[i] + (P[i + 1] - P[i]) * j / m_ for j in range(1, m_ + 1)) for i in range(len(P) - 1) for m_ in [max(1, int(np.hypot(*(P[i + 1] - P[i])) / 6))]]; Q = np.array(Q); XY = np.array([g2i(*q) for q in Q]); T_ = np.gradient(XY, axis=0) if len(XY) > 1 else XY; T_ /= np.maximum(np.hypot(T_[:, 0], T_[:, 1])[:, None], 1e-6); hw = 4.6 if t in ('secondary', 'tertiary') else 3.3; nn = np.stack([-T_[:, 1], T_[:, 0]], 1)
        for s0 in (-1, 1): q = XY + nn * hw * s0; z = np.maximum(zzn(q[:, 0], q[:, 1]), zzn(XY[:, 0], XY[:, 1])) + .10; (A0, B0) = (q, z) if s0 < 0 else (A0, B0)
        k = len(V); V.extend([v for a, za, b, zb in zip(A0, B0, q, z) for v in ((*a, za), (*b, zb))]); F.extend([(k + 2 * i, k + 2 * i + 2, k + 2 * i + 3, k + 2 * i + 1) for i in range(len(XY) - 1)]); I_.extend([1 if t in ('track', 'service', 'unclassified') else 0] * (len(XY) - 1))
    meshnp('star_dor', np.array(V), np.array(F), [am, gm], I_)
def star_gorod(nov=None): nov = NOV if nov is None else nov; doma_(nov); dorogi_(nov); kusty_()
zemlya_bt = zemlya
def zemlya(c=None, *a, dune=0, **k): return zemlya_igl(c, **{q: v for q, v in k.items() if q not in ('gr', 'zk')})
def polye(*a, **k): return zemlya()
def _ust(f): return lib_(f, LOD0)
def zhizn_(c, look, n=150, far=260, ver=0, side=9., seed=4, der=14):           # природа долины Чакуолла: железное дерево и паловерде, креозотовый куст, тёмные глыбы
    R = RND(seed); a = math.atan2(look[1] - c[1], look[0] - c[0]); D_ = [_krona()[1]]; K_ = lib_('namaqualand_boulder_05', LOD0) + lib_('namaqualand_boulder_02', LOD0); S_ = lib_('searsia_burchellii', LOD0) + lib_('searsia_lucida', KUST)
    def put(G, x, y, h, rz): o = link(bpy.data.objects.new('zh', R.choice(G))); q = np.array(o.bound_box); s = h / max(np.ptp(q[:, 2]), .01); o.scale = (s * (1.35 if h > 2.4 else 1),) * 2 + (s,); o.location = (x, y, zz(x, y) - q[:, 2].min() * s - .05 * h); o.rotation_euler = (0, 0, rz); return o
    for i in range(int(n * 1.5) + der):
        d = (22 if i < der else 5) + far * R.random() ** 1.6; u = R.choice((-1, 1)) * (side + R.random() * (10 + d * .6)); x, y = c[0] + d * math.cos(a) - u * math.sin(a), c[1] + d * math.sin(a) + u * math.cos(a); q = R.random()
        put(R.choice(D_), x, y, R.uniform(2.6, 4.6), R.uniform(0, 6)) if i < der else put(K_, x, y, R.uniform(.25, 1.2), R.uniform(0, 6)) if q < .22 else put(S_, x, y, R.uniform(.5, 1.6), R.uniform(0, 6))
# ---------- планы самого посёлка
def _svi(el=30, az=-60, k=.80): svet_pu(el, az, k, col=(1, .88, .72), e=4.8)
@shot
def i_sverhu():                                                                # с неба вниз на брошенный посёлок: слева горы, сзади карьер
    _svi(34, -150); x, y = g2i(300, -60); zemlya(c=(x, y), flat=None)
    def st(t): u = ss(t, -.1, 1.1); cam((x + lin(260, 60, u), y - lin(1500, 640, u), zz(x, y) + lin(1050, 250, u)), (x - 20, y + lin(60, 120, u), zz(x, y) + lin(0, 30, u)), lin(24, 26, u), roll=lin(.08, 0, u))
    return st, .4
def _ulica(): return [g2i(*p) for p in next(P for t, P in IGJ['dorogi'] if len(P) == 2 and abs(P[0][0] - 402) < 2)]
@shot
def i_ulica():                                                                 # пустая улица: забитые окна, сухие кусты, вдали горы
    _svi(24, -125, .7); P = [np.array(p) for p in _ulica()]; a, b = (P[0], P[-1]) if P[0][1] < P[-1][1] else (P[-1], P[0]); d = (b - a) / np.hypot(*(b - a)); n_ = np.array([-d[1], d[0]]); c = a + d * 30; zemlya(c=tuple(c), flat=None); R = RND(5); S_ = lib_('searsia_burchellii', LOD0); K_ = lib_('namaqualand_boulder_02', LOD0); tr = dal(worn('stlb', (.20, .13, .08), rnd=.2))
    def put(G, p, h): o = link(bpy.data.objects.new('ku', R.choice(G))); q = np.array(o.bound_box); s = h / max(np.ptp(q[:, 2]), .01); o.scale = (s,) * 3; o.location = (p[0], p[1], zz(*p) - q[:, 2].min() * s - .03); o.rotation_euler = (0, 0, R.uniform(0, 6))
    for _ in range(420): u, v = R.uniform(-45, 240) , R.choice((-1, 1)) * (3.9 + 16 * R.random() ** 1.5); put(S_ if R.random() < .8 else K_, a + d * (45 + u) + n_ * v, R.uniform(.25, 1.25) if abs(v) > 5 else R.uniform(.12, .4))
    pr = mt('prov', (.03, .03, .03), .5); Q = [a + d * (20 + i * 38) + n_ * 6.2 for i in range(7)]
    for p in Q: z = zz(*p); tube([(p[0], p[1], z - 1), (p[0], p[1], z + 8.5)], .14, tr); q = n_ * 1.1; tube([(p[0] - q[0], p[1] - q[1], z + 7.8), (p[0] + q[0], p[1] + q[1], z + 7.8)], .07, tr)
    for p, q in zip(Q, Q[1:]):
        for s in (-1, 1): r = n_ * s; tube([(p[0] + (q[0] - p[0]) * k + r[0], p[1] + (q[1] - p[1]) * k + r[1], zz(*p) * (1 - k) + zz(*q) * k + 7.9 - 3.2 * k * (1 - k)) for k in np.linspace(0, 1, 12)], .018, pr)
    def st(t): u = ss(t, -.2, 1.15); p = c + d * lin(0, 22, u) + n_ * lin(-1.8, .8, u); q = c + d * 110; cam((p[0], p[1], zz(*p) + lin(.75, 2.0, u)), (q[0], q[1], zz(*q) + lin(5, 6.5, u)), 18)
    return st, .5
@shot
def i_karer():                                                                 # карьер и отвалы: пролёт над краем
    _svi(30, -115); x, y = g2i(520, 560); zemlya(c=(x, y), flat=None); z = zz(x, y)
    def st(t): u = ss(t, -.1, 1.1); e, n = lin(60, 330, u), lin(-40, 60, u); p = g2i(e, n); q = g2i(780, 640); cam((*p, zz(*g2i(200, 0)) + lin(95, 130, u)), (*q, zz(*q) + 20), 22, roll=lin(-.05, .04, u))
    return st, .4
@shot
def i_kryshi():                                                                # низко над рядами крыш
    _svi(26, -130); x, y = g2i(420, -160); zemlya(c=(x, y), flat=None)
    def st(t): u = ss(t, -.1, 1.1); a = lin(-1.9, -1.35, u); r = 210; cam((x + r * math.cos(a), y + r * math.sin(a), zz(x, y) + lin(34, 46, u)), (x, y + 60, zz(x, y) + 2), 22)
    return st, .4

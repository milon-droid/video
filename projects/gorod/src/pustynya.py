# Пустыня Бир-Тавиль: настоящий рельеф (AWS Terrain Tiles) и настоящий цвет земли (Sentinel-2). Оси: +x на юг, +y на восток, начало там же, где центр башни
GEO = f'{B}/geo'; BT = (33.672, 21.930)                                        # где ставим город: светлая равнина у чёрных холмов
def merc(lon, lat): r = math.radians(lat); return (lon + 180) / 360, (1 - math.asinh(math.tan(r)) / pi) / 2
class Karta:                                                                   # снимок + рельеф, координаты меркатора
    def __init__(s, n, h=None): s.n = n; s.b = json.load(open(f'{GEO}/{n}.json')); s.h = np.load(f'{GEO}/{h}.npy') if h else None; s.hb = json.load(open(f'{GEO}/{h}.json')) if h else None
    def uv(s, mx, my): a = s.b; return (mx - a[0]) / (a[2] - a[0]), 1 - (my - a[1]) / (a[3] - a[1])
    def vys(s, mx, my):
        from scipy.ndimage import map_coordinates as mc; a = s.hb; H_, W_ = s.h.shape; return mc(s.h, [(np.asarray(my) - a[1]) / (a[3] - a[1]) * H_ - .5, (np.asarray(mx) - a[0]) / (a[2] - a[0]) * W_ - .5], order=1, mode='nearest')
EQ = 40075016.7
RCLR = 420.
def setka(R_=13000, n=230, near=5.):                                           # шаг сетки: у города мелко, вдали крупно
    u = np.linspace(-1, 1, n); k = 5.2; return np.sign(u) * (np.sinh(np.abs(u) * k) / math.sinh(k)) * R_
def pesok_mat(n, K=None, tint=(.62, .42, .245), det='gravelly_sand', hz=(2500, 15000, .80), hcol=(.80, .68, .56), far=(160, 900), dk=.26):
    m, T, b = _mat(n, .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry')
    def im(f, k, col, sock='Position'): mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k, k, k); L.new(g.outputs['Position'], mp.inputs[0]); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/{f}.jpg', col); L.new(mp.outputs[0], i.inputs[0]); return i
    def op(k, a, c): q = N.new('ShaderNodeMath'); q.operation = k; [(setattr(q.inputs[i], 'default_value', v) if isinstance(v, (int, float)) else L.new(v, q.inputs[i])) for i, v in enumerate((a, c))]; return q.outputs[0]
    bw = lambda s: (lambda q: (L.new(s, q.inputs[0]), q.outputs[0])[1])(N.new('ShaderNodeRGBToBW'))
    d1, d2 = im(det + '_d', .31, True), im('aerial_sand_d', .037, True); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .012; ns.inputs['Detail'].default_value = 9; L.new(g.outputs['Position'], ns.inputs['Vector'])
    k = op('ADD', op('MULTIPLY', bw(d1.outputs[0]), 1.5), op('MULTIPLY', bw(d2.outputs[0]), .9)); k = op('ADD', op('MULTIPLY', k, .9), op('MULTIPLY', ns.outputs[0], .5)); cd = N.new('ShaderNodeCameraData')
    def nz(sc_, de=6): q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc_; q.inputs['Detail'].default_value = de; q.inputs['Distortion'].default_value = .8; L.new(g.outputs['Position'], q.inputs['Vector']); return q.outputs[0]
    fr = N.new('ShaderNodeMapRange'); fr.inputs[1].default_value, fr.inputs[2].default_value = 45, 260; L.new(cd.outputs['View Distance'], fr.inputs[0]); kf = op('ADD', op('MULTIPLY', nz(.045), .75), op('ADD', op('MULTIPLY', nz(.0055), .95), .22)); k = op('ADD', op('MULTIPLY', k, op('SUBTRACT', 1., fr.outputs[0])), op('MULTIPLY', kf, fr.outputs[0]))   # вдали плитка текстуры не видна
    base = N.new('ShaderNodeMix'); base.data_type = 'RGBA'; base.inputs[6].default_value = (*tint, 1); base.inputs[7].default_value = (*tint, 1); base.inputs[0].default_value = 0
    if K:
        uv = N.new('ShaderNodeUVMap'); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{GEO}/{K}.jpg', True); i.extension = 'EXTEND'; L.new(uv.outputs[0], i.inputs[0]); bq = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], bq.inputs[0]); hs = N.new('ShaderNodeValToRGB'); e_ = hs.color_ramp.elements; e_[0].position, e_[0].color = .20, (.050, .030, .022, 1); e_[1].position, e_[1].color = .86, (.66, .43, .25, 1); z_ = e_.new(.45); z_.color = (.20, .115, .070, 1); L.new(bq.outputs[0], hs.inputs[0])
        ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L.new(g.outputs['Position'], ln.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = far; L.new(ln.outputs['Value'], r.inputs[0]); L.new(r.outputs[0], base.inputs[0]); L.new(hs.outputs[0], base.inputs[7])
    s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(base.outputs[2], s.inputs[0]); L.new(k, s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .10; L.new(k, bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); hazy(m, hcol, *hz); return m
_Z = {}
def zemlya(c=None, R_=13000, zk=3., flat=(600, 1700), dune=.5, gr=5.):               # сетка земли вокруг города; высоты настоящие, крупнее в zk раз
    c = c or CEN; K = Karta('bir', 'bir_h'); u = setka(R_); X, Y = np.meshgrid(u + c[0], u + c[1]); mx, my = K_xy(X, Y); h0 = float(K.vys(*[[q] for q in merc(*BT)])[0]); h = (K.vys(mx, my) - h0) * zk; r = np.hypot(X - c[0], Y - c[1]); k = np.clip((r - flat[0]) / (flat[1] - flat[0]), 0, 1); k = k * k * (3 - 2 * k)
    q = np.zeros_like(X)
    for a, f, p in ((2.4, 61, .3), (1.5, 37, 1.9), (.35, 13, 4.)): q += a * np.sin((X * .8 + Y * .6) / f * 2 * pi / 3 + p + 1.7 * np.sin((Y * .9 - X * .3) / (f * 4.3)))
    f_ = np.abs(np.sin((Y * .93 + X * .36) / 88 + 1.5 * np.sin(X / 210 + .4) + .8 * np.sin((X + Y) / 131))); f2 = .5 + .5 * np.sin(X / 173 + 2.1 * np.sin(Y / 260)); g_ = (1 - f_) ** 1.6 * (.25 + .75 * f2) * gr     # гребни дюн
    Z = h * k + (q * dune + g_) * np.clip((r - flat[0] * .7) / 260, 0, 1) - .02; _Z.update(x=u + c[0], y=u + c[1], z=Z); uv = np.stack(K.uv(mx, my), -1).reshape(-1, 2); n = len(u); i = (np.arange(n - 1)[:, None] * n + np.arange(n - 1)).ravel()
    return meshnp('zemlya', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i, i + 1, i + n + 1, i + n], 1), [pesok_mat('pes_zem', 'bir')], uv=uv, smooth=True)
def K_xy(X, Y):                                                                # метры сцены → меркатор
    mx, my = merc(*BT); s = 1 / (EQ * math.cos(math.radians(BT[1]))); return mx + (Y - CEN[1]) * s, my + (X - CEN[0]) * s
def zz(x, y):                                                                  # высота земли в точке
    from scipy.interpolate import RegularGridInterpolator as I
    if 'i' not in _Z: _Z['i'] = I((_Z['y'], _Z['x']), _Z['z'], bounds_error=False, fill_value=0)
    return float(_Z['i']((y, x)))
def svet_pu(el=33, az=-142, k=.80, hd='kloofendal_48d_partly_cloudy_puresky', col=(1, .84, .64), e=5.0, ang=.010):   # пустынный день: чистое небо, солнце сбоку
    sky(hd, k, 75, 5, (1.06, .98, .90)); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.type == 'LIGHT']; sun(az, el, e, col, ang)
LOD0 = lambda n: 'LOD' not in n or n.endswith('LOD0')
def kamni(c, r=40, n=260, seed=3, smax=.9, ok=None):                           # россыпь камней и сухие кусты у камеры
    R = RND(seed); G = lib_('namaqualand_boulder_02', LOD0) + lib_('namaqualand_boulder_03', LOD0) + lib_('namaqualand_boulder_04', LOD0); S_ = lib_('searsia_burchellii', LOD0)
    for i in range(n):
        a, d = R.uniform(0, 2 * pi), 1.5 + r * R.random() ** .75; x, y = c[0] + d * math.cos(a), c[1] + d * math.sin(a)
        if ok and not ok(x, y): continue
        k = R.random(); me = R.choice(S_) if k > .93 and S_ else R.choice(G); o = link(bpy.data.objects.new('ka', me)); bb_ = np.array(o.bound_box); h = (R.uniform(.5, 1.3) if k > .93 else .07 + smax * R.random() ** 5) ; s = h / max(np.ptp(bb_, 0).max(), .01); o.scale = (s,) * 3; o.location = (x, y, zz(x, y) - h * .12 if _Z else -.05 * h); o.rotation_euler = (0, 0, R.uniform(0, 6.3))
_GL = {}
def glb1(n, x, y, h, rz=0, z=0):                                               # как glb, но сетка одна на все копии
    if n not in _GL:
        L = _imp(n); me = slit([o for o in L if o.type == 'MESH']); [bpy.data.objects.remove(o) for o in L]; P = np.array([v.co for v in me.vertices]); P[:, :2] -= (P[:, :2].max(0) + P[:, :2].min(0)) / 2; P[:, 2] -= P[:, 2].min(); P /= P[:, 2].max(); me.vertices.foreach_set('co', P.astype('f4').ravel()); me.update(); _GL[n] = me
    o = link(bpy.data.objects.new(n, _GL[n])); o.location = (x, y, z); o.scale = (h,) * 3; o.rotation_euler = (0, 0, rz); return o
@shot
def probe():                                                                   # все покупные модели в ряд
    svet_pu(); zemlya(); kamni((-13, 10), 30)
    for i, (n, h) in enumerate((('palma', 7), ('palma2', 7), ('kacheli', 2.6), ('kacheli2', 2.6), ('gorka', 2.6), ('malchik', 1.2), ('verblud', 2.4), ('burovaya', 9), ('dom', 12), ('kran', 20), ('kran1', 20), ('fura', 4), ('golub', 2))):
        try: glb1(n, CEN[0] - 24 + (i % 7) * 8, CEN[1] + 0 + 20 * (i // 7), h)
        except Exception as e: print('НЕТ', n, e)
    prop('Television_01', CEN[0] + 3, CEN[1] - 9, 1.5, z=0); print('ТВ', bb([o for o in sc.objects if o.type == 'MESH' and o.name.startswith('Television')]))
    def st(t): cam((CEN[0], CEN[1] - 42, 17), (CEN[0], CEN[1] + 6, 4), 30)
    return st, .4
@shot
def probe2():
    svet_pu(); zemlya()
    def st(t): cam((CEN[0] - 500, CEN[1] - 900, 260), (CEN[0], CEN[1] + 800, 20), 24)
    return st, .4
@shot
def vitrina():                                                                 # одна модель крупно: VIT=имя
    n = os.environ['VIT']; svet_pu(); mesh('p', [(-900, -900, 0), (900, -900, 0), (900, 900, 0), (-900, 900, 0)], [(0, 1, 2, 3)], mt('pp', (.5, .4, .3)), False); L = [o for o in _imp(n) if o.type == 'MESH']; a, b = bb(L)
    for o in sorted(L, key=lambda o: -np.prod([max(q, .01) for q in o.dimensions]))[:14]: print('НЕТ', n, o.name[:26], [round(q, 2) for q in o.dimensions], [round(q, 2) for q in o.matrix_world.translation], len(o.data.vertices), [m.name[:14] for m in o.data.materials][:5])
    c = (a + b) / 2; d = max(b - a); print('ТВ', n, [round(q, 2) for q in a], [round(q, 2) for q in b], len(L))
    def st(t): cam((c.x - d * 1.1, c.y - d * 2.1, c.z + d * .6), c, 42)
    return st, .4

# v3: комната новостей, вода, свет, дороги, ремонт, Дунай, Индио
# ---------- комната: стена телевизоров, вырезки, карта мира, стол, дверь
KD = (CEN[0] - 120, CEN[1] - 560)                                              # где стоит дверь: за ней долина и будущий город
def bumaga(n, w, h, p, rz=0., ry=0., f=None):                                   # лист на стене: p — центр, rz — поворот стены (0 — лицом к -y), ry — криво повешен
    m = kmat('bm' + n, f or n, .8); V = [(-w / 2, 0, -h / 2), (w / 2, 0, -h / 2), (w / 2, -.010 * (ry != 0), h / 2), (-w / 2, 0, h / 2)]; o = mesh('bmg', V, [(0, 1, 2, 3)], m, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); o.rotation_euler = (0, ry, rz); o.location = p; return o
def komnata(z0=0., x0=0., y0=0., dver=True, tv=True):                          # стена с дверью y = y0, комната в сторону -y; проём x0 ± .52; телевизоры слева от двери
    ob = mt('obk', (.15, .20, .175), .9, 0, 0, .4, 30, .004); pl = worn('plk', (.20, .125, .07), rnd=.2); be = mt('pot', (.42, .40, .36), .9); dr = worn('dok', (.15, .085, .045), rnd=.2); q = lambda p, s, m: cu((x0 + p[0], y0 + p[1], z0 + p[2]), s, m)
    for a, b in ((-4.4, -.60), (.60, 1.7)): q(((a + b) / 2, .10, 1.5), (b - a, .16, 3.0), ob)
    q((0, .10, 2.66), (1.2, .16, .68), ob); q((-4.48, -2.4, 1.5), (.16, 5.2, 3.), ob); q((1.78, -2.4, 1.5), (.16, 5.2, 3.), ob); q((-1.35, -2.4, 3.05), (6.4, 5.2, .10), be)
    for i in range(34): q((-4.4 + .18 * i + .09, -2.4, -.02), (.174, 5.2, .04), pl)
    [q((x, .005, .07), (w, .03, .14), dr) for x, w in ((-2.5, 3.8), (1.15, 1.1))]
    R = RND(5)
    for i, (x, z, w, a) in enumerate(((-.42, 2.68, .30, .05), (0., 2.70, .32, -.04), (.44, 2.66, .30, .06), (-.86, 2.58, .34, -.05), (-.84, .98, .32, .07), (.92, 2.60, .36, .03), (1.36, 2.64, .34, -.06), (-1.2, 2.60, .34, .04), (1.42, .62, .30, -.08))): bumaga(f'st{(1, 3, 6, 2, 0, 4, 1, 5, 3)[i]}', w, w * 1.25, (x0 + x, y0 - .012 - .002 * i if abs(x) < .6 else y0 + .008, z0 + z), 0, a)
    nt = mt('nit', (.62, .02, .015), .6); tube([(x0 - .86, y0 - .02, z0 + 2.62), (x0 - .1, y0 - .04, z0 + 2.74), (x0 + .92, y0 - .02, z0 + 2.58), (x0 + 1.34, y0 - .02, z0 + 2.14), (x0 + .88, y0 - .02, z0 + 1.52)], .004, nt)
    st_ = worn('stl', (.26, .15, .07), rnd=.2); q((.55, -2.0, .72), (1.3, .7, .05), st_); [q((.55 + a * .58, -2.0 + b * .28, .35), (.06, .06, .70), st_) for a in (-1, 1) for b in (-1, 1)]; prop('tea_set_01', x0 + .85, y0 - 1.95, .16, .6, z=z0 + .745)
    for i, (x, y, a) in enumerate(((.25, -2.05, .2), (.42, -1.92, -.35), (.62, -2.12, .5))): o = bumaga(f'st{(2, 0, 4)[i]}', .36, .45, (x0 + x, y0 + y, z0 + .752 + .003 * i)); o.rotation_euler = (-pi / 2, 0, a)
    S_ = tv_stena((x0 - 2.55, y0 - .34, z0)) if tv else []
    bumaga('st_mir', 1.9, 1.045, (x0 - 4.385, y0 - 1.75, z0 + 1.75), pi / 2)    # карта мира на левой стене
    for i, (x, z, w, a) in enumerate(((-.84, 2.02, .36, .05), (-.86, 1.48, .34, -.06), (.90, 2.05, .38, -.05), (1.34, 2.12, .36, .06), (.88, 1.48, .36, .04), (1.33, 1.56, .40, -.05), (1.10, 1.02, .34, .07))): bumaga(f'st{(0, 4, 5, 1, 4, 2, 6)[i]}', w, w * 1.25, (x0 + x, y0 + .012 - .002 * i, z0 + z), 0, a)
    for i, (y, z) in enumerate(((-.55, 2.1), (-.60, 1.5), (-1.1, 2.0), (-1.12, 1.45), (-1.7, 1.9), (-2.2, 1.7))): bumaga(f'st{(3, 5, 0, 2, 1, 6)[i]}', .42, .525, (x0 + 1.69, y0 + y, z0 + z), -pi / 2, R.uniform(-.07, .07))
    L = [lamp((x0 - 1.2, y0 - 2.3, z0 + 2.6), 62, (1, .74, .46), .16), lamp((x0 + .9, y0 - 1.1, z0 + 2.5), 26, (1, .76, .50), .12), lamp((x0 - 2.5, y0 - 1.9, z0 + 1.2), 26, (.62, .78, 1), .5)]; ab = mt('abj', (.50, .22, .07), .7, 1.2); q((-1.2, -2.3, 2.78), (.34, .34, .16), ab); tube([(x0 - 1.2, y0 - 2.3, z0 + 2.8), (x0 - 1.2, y0 - 2.3, z0 + 3.0)], .008, dr)
    br = worn('dvk', (.50, .33, .17), rnd=.15); [q((s * .56, 0, 1.08), (.14, .28, 2.24), br) for s in (-1, 1)]; q((0, 0, 2.24), (1.28, .30, .16), br)
    if not dver: return S_, None
    kr_ = worn('dvp', (.04, .16, .34), (.34, .24, .15), .50, 2.2); la = mt('lat', (.80, .55, .18), .22, 0, 1); b0 = set(sc.objects)
    cu((.49, 0, 1.10), (.98, .05, 2.08), kr_); [cu((.49, s * .028, zz_), (.72, .02, hh), kr_) for s in (-1, 1) for zz_, hh in ((.50, .62), (1.55, .86))]; [cu((xx, s * .042, zz_), (.05, .02, hh), kr_) for s in (-1, 1) for xx in (.12, .86) for zz_, hh in ((.50, .66), (1.55, .90))]; [ball((.90, s * .075, 1.04), .035, la) for s in (-1, 1)]; cu((.90, 0, 1.04), (.055, .07, .20), la); p = empt(set(sc.objects) - b0, 'STV'); p.location = (x0 - .49, y0, z0); return S_, p
def _mirk():                                                                   # за окнами пусто: вечер внутри комнаты
    w = bpy.data.worlds.new('km'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.30, .34, .42, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .12
def _ktv(rc, k0=1.55, k1=1.12, bok=.3):                                        # крупно один телевизор в комнате
    _mirk(); S_, p = komnata(); gr = sum(rc) % 3; e0 = next(e for r, c_, s, e, _ in S_ if (r, c_) == rc); x, y, z = e0.location
    def st(t):
        i = FR[0]
        for r, c_, s, e, q in S_: m = (r, c_) == rc; s((i // 4 + q) % 4 if (c_ + r) % 3 <= gr else 4 + (i + q) % 4, 2.3 if m else 1.3)
        u = ss(t, -.25, 1.15); cam((x + lin(bok, bok * .2, u), y - lin(k0, k1, u), z + lin(.42, .30, u)), (x - .03, y, z + .25), 27, 5)
    return st, .1
@shot
def h_tv1(): return _ktv((2, 1), bok=-.5)
@shot
def h_tv2(): return _ktv((3, -1), bok=.55)
@shot
def h_tv3(): return _ktv((1, 0), bok=-.45)
@shot
def h_arh():                                                                   # камера отъезжает: это комната, вся в новостях
    _mirk(); S_, p = komnata()
    def st(t):
        i = FR[0]
        for r, c_, s, e, q in S_: s((i // 4 + q) % 4, 1.9)
        u = ss(t, -.1, 1.1); cam((lin(-2.9, -1.1, u), lin(-2.1, -4.5, u), lin(1.25, 1.62, u)), (lin(-2.5, -1.9, u), 0, lin(1.35, 1.38, u)), lin(24, 21, u))
    return st, .5
@shot
def h_mat():                                                                   # «пик»: красная рожа на всех экранах
    _mirk(); S_, p = komnata(); x, y, z = next(e for r, c_, s, e, _ in S_ if (r, c_) == (2, 0)).location
    def st(t):
        i = FR[0]
        for r, c_, s, e, q in S_: s(8, 2.4); e.rotation_euler.x = .018 * math.sin(i * 2.4 + q)
        u = ss(t); cam((x + .25 - .2 * u + .012 * math.sin(i * 2.1), y - lin(2.5, 1.9, u), z + .5), (x, y, z + .25 + .012 * math.sin(i * 2.9)), 22, roll=.03 * math.sin(i * 1.7))
    return st, .5
@shot
def h_pik():                                                                   # «я сваливаю»: экраны гаснут один за другим, камера уходит к двери
    _mirk(); S_, p = komnata()
    def st(t):
        i = FR[0]
        for r, c_, s, e, q in S_: off = .12 + .45 * ((r * 5 + c_ * 3 + 6) % 13) / 13; s(4 + (i + q) % 4, 0. if t > off else 1.8)
        u = ss(t, .05, 1.05); cam((lin(-1.9, -.5, u), lin(-3.7, -3.3, u), 1.55), (lin(-2.3, .02, u), 0, lin(1.35, 1.25, u)), 21)
    return st, .6
def _vyhod():
    svet_pu(26, -40, .8); zemlya(); gorod2(); [dom_(i, 88) for i in range(5)]; z = max(zz(KD[0] + a, KD[1] + b) for a in (-1, 0, 1) for b in (0, 1.5)) + .05; zhizn_((KD[0], KD[1] + 6), (KD[0], KD[1] + 60), 80, 150, 0, 4.5, 6, 8); S_, p = komnata(z, *KD, tv=False); return z, p
@shot
def h_dver():                                                                  # «двери открыты»: дверь распахивается, свет, выходим прямо в долину
    z, p = _vyhod(); a = slo('h_dver', 'otk', .25); F_ = lamp((KD[0], KD[1] - 1., z + 1.5), 0, (1, .9, .72), .6)
    def st(t): u = ss(t, a, a + .30); p.rotation_euler = (0, 0, 1.95 * u); F_.data.energy = 60 * u; v = max(0, (t - .15) / .85) ** 1.9; cam((KD[0] + lin(-.35, .0, ss(t, 0, .6)), KD[1] - 3.1 + 6.4 * v, z + lin(1.5, 1.75, t)), (KD[0] + lin(0, .6, t), KD[1] + lin(14, 120, t), z + lin(1.45, 4.5, t)), lin(21, 26, t))
    return st, .5

_SH = {}
def shar(p, r, m):                                                             # лёгкий шарик: одна сетка на материал
    k = m.name
    if k not in _SH: o = ball((0, 0, 0), 1., m); _SH[k] = o.data; o.location = (0, 0, -900); bpy.context.view_layer.update(); _SH[k + '_s'] = tuple(o.scale)
    o = link(bpy.data.objects.new('sh', _SH[k])); o.location = p; r = r if isinstance(r, tuple) else (r,) * 3; o.scale = tuple(a * b for a, b in zip(_SH[k + '_s'], r)); return o
# ---------- вариант два: Горня-Сига на Дунае
_s = open(HERE + '/stroyka.py').read(); _a = _s.index('def polye('); exec(_s[_a:_s.index('\ndef svet_br', _a)].replace('def polye(', 'def polye_dun('))
def izba(x, y, rz, k=1.):
    b0 = set(sc.objects); w = worn('izb', (.42, .27, .14), (.22, .15, .09), .4, 1.5); r = mt('izk', (.10, .16, .11), .7, 0, 0, .5, 8, .02); g = mt('izo', (.10, .16, .20), .08)
    for i in range(9): [cu((0, s * 1.5, .25 + .25 * i), (4.2, .14, .235), w) for s in (-1, 1)]; [cu((s * 2.0, 0, .25 + .25 * i), (.14, 3.1, .235), w) for s in (-1, 1)]
    for s in (-1, 1): mesh('kr', [(-2.5, s * 2.1, 2.15), (2.5, s * 2.1, 2.15), (2.5, 0, 3.7), (-2.5, 0, 3.7)], [(0, 1, 2, 3)], r, False)
    [mesh('fr', [(s * 2.02, -1.55, 2.35), (s * 2.02, 1.55, 2.35), (s * 2.02, 0, 3.55)], [(0, 1, 2)], w, False) for s in (-1, 1)]; cu((-.9, -1.59, 1.35), (.9, .04, .8), g); cu((.9, -1.59, 1.1), (.85, .05, 1.9), worn('izd', (.16, .30, .22), rnd=.1)); e = empt(set(sc.objects) - b0, 'IZB'); e.location = (x, y, 0); e.rotation_euler = (0, 0, rz); e.scale = (k,) * 3; return e
def flag_l(x, y, z, h=5.):
    tube([(x, y, z), (x, y, z + h)], .045, mt('fdr', (.75, .72, .66), .4)); n = 24; m1, m2 = mt('fzh', (.86, .58, .03), .8), mt('fch', (.02, .02, .02), .8); o = mesh('fl', [(0, 0, 0)] * ((n + 1) * 4), [(k * (n + 1) + i, k * (n + 1) + i + 1, (k + 1) * (n + 1) + i + 1, (k + 1) * (n + 1) + i) for k in range(3) for i in range(n)], m1); o.data.materials.append(m2); [setattr(p, 'material_index', 1 if n <= p.index < 2 * n else 0) for p in o.data.polygons]
    def at(t):
        for k, v in enumerate((0, .36, .64, 1)):
            for i in range(n + 1): u = i / n; o.data.vertices[k * (n + 1) + i].co = (x + .05 + 2.5 * u, y + .22 * u * math.sin(u * 8 - t * 22 + v), z + h - 1.7 * v - .05 - .15 * u * u)
        o.data.update()
    return at
@shot
def u_dunay():                                                                 # излучина Дуная: лес, вода, пусто
    svet_br(30, -128); polye_dun(les=5200); x, y = CEN
    rv = lambda q: RK + 130 + 120 * math.sin(q / 520 + .6)
    def st(t): u = ss(t, -.15, 1.1); q = lin(-640, -330, u); cam((x + q, y + rv(q) - lin(30, 0, u), lin(95, 34, u)), (x + q + 520, y + rv(q + 520) - 40, lin(6, 14, u)), 22, roll=lin(-.10, .05, u))
    return st, .5
@shot
def u_snos():                                                                  # флаг, три домика; приходит экскаватор, домиков нет
    svet_br(30, -128); polye_dun(les=5200); x, y = CEN; f = flag_l(x + 1.5, y - 6, 0); I_ = [izba(x - 8 + 7.5 * i, y + 2 + (i % 2) * 2, (-.15, .1, -.1)[i]) for i in range(3)]; b0 = set(sc.objects); glb1('ekskav', 0, 0, 4.6, 0, .05); K = empt(set(sc.objects) - b0, 'EKS'); derevya(16, 70, 90, 5, ok=lambda a, b: b > 8 or abs(a) > 20); PF = [Puffs(13, (.62, .52, .40), .7, i) for i in range(3)]
    R = RND(3); w = worn('izb', (.42, .27, .14), (.22, .15, .09), .4, 1.5); D = []
    for i in range(3):
        b0 = set(sc.objects); [setattr(cu((R.uniform(-2, 2), R.uniform(-1.6, 1.6), R.uniform(.1, .7)), (R.uniform(1.2, 3.2), .16, .2), w), 'rotation_euler', (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3))) for _ in range(26)]; e = empt(set(sc.objects) - b0, 'DOS'); e.location = I_[i].location; D.append(e)
    def st(t):
        sc.cycles.transparent_max_bounces = 90
        f(t); q = ss(t, .25, 1.0); K.location = (x + lin(22, -3, q), y - .5, 0); K.rotation_euler = (0, 0, 1.6)
        for i, e in enumerate(I_[::-1]): a = .42 + .17 * i; j = 2 - i; off = t > a + .03; [setattr(c, 'hide_render', off) for c in e.children]; [setattr(c, 'hide_render', not off) for c in D[j].children]; e.rotation_euler.y = -.20 * ss(t, a - .05, a + .03); PF[i].at((e.location.x, e.location.y, .8), (t - a) * 2.6, 2.5, 5.5)
        u = ss(t, 0, 1.1); cam((x - lin(7, 10, u), y - lin(13, 17, u), lin(1.3, 2.4, u)), (x + lin(.5, -.2, u), y, lin(3.2, 2.5, u)), 21)
    return st, .62
# ---------- вода
def _voda(n='vodn', k=1.3): return mt(n, (.02, .22, .42), .06, k)
@shot
def w_nasos():                                                                 # разрез земли: скважина, насос идёт вниз к воде, вода поднимается по трубе
    svet_pu(38, -118, .85); X, Y = CEN[0], CEN[1] - 60; zemlya(); D = 34.; vm_ = mt('vsh', (.72, .10, .04), .45, 0, .2); vp = [[(X + a * lin(1.9, .35, u), Y + 1.2 + b * lin(1.9, .35, u), .3 + 11 * u) for u in np.linspace(0, 1, 8)] for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; [tube(q, .09, vm_) for q in vp]; [tube([vp[i][j], vp[(i + 1) % 4][j + 1], vp[(i + 1) % 4][j], vp[i][j]], .045, vm_) for i in range(4) for j in range(7)]; cu((X, Y + 1.2, 11.5), (1.1, 1.1, .5), mt('vsk', (.05, .05, .05), .5)); tube([(X, Y - .4, 11.3), (X, Y - .4, .5)], .05, vm_); S0 = .05; R = RND(6)
    cols = ((.50, .36, .22), (.60, .46, .30), (.34, .23, .15), (.55, .42, .30), (.28, .20, .15), (.42, .33, .25)); zc = [0, -3.5, -8, -14, -19, -26, -D]
    for i, c in enumerate(cols):                                                # слои: передняя грань среза
        m = mt(f'slo{i}', c, .95, 0, 0, .9, 1.3, .25); n = 40; W_ = 19; top = [zc[i] + (.5 * math.sin(j * .31 + i * 2) + .35 * math.sin(j * .83 + i) if i else 0) for j in range(n + 1)]; V = [(X - W_ + 2 * W_ * j / n, Y, z_) for j in range(n + 1) for z_ in (top[j], zc[i + 1] - .9)]; mesh('slo', V, [(2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2) for j in range(n)], m, False).location.y = -.02 * (6 - i)
        km_ = mt(f'kam{i}', tuple(q * .8 for q in c), .9)
        for _ in range(26): s = R.uniform(.12, .55); shar((X + R.uniform(-W_, W_), Y - .1, R.uniform(zc[i + 1], zc[i])), (s * 1.4, .16, s), km_)
    zo = bpy.data.objects['zemlya']; n_z = len(_Z['x']); yy = _Z['y']; jy = int(np.searchsorted(yy, Y)); co = np.empty(len(zo.data.vertices) * 3); zo.data.vertices.foreach_get('co', co); co = co.reshape(-1, 3); k = np.repeat(np.arange(len(yy)), n_z) < jy; co[k, 1] = Y; zo.data.vertices.foreach_set('co', co.ravel()); zo.data.update(); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.name.startswith('ku') and o.location.y < Y]
    vo = mt('vgr', (.010, .11, .20), .08, .12); mesh('vgr', [(X - 19, Y - .18, -25.2), (X + 19, Y - .18, -24.8), (X + 19, Y - .18, -D - 14), (X - 19, Y - .18, -D - 14)], [(0, 1, 2, 3)], vo, False); gk = mt('galka', (.34, .33, .30), .7); [shar((X + R.uniform(-19, 19), Y - .24, R.uniform(-D - 12, -25.6)), R.uniform(.12, .42), gk) for _ in range(330)]
    cu((X, Y - .30, -D / 2), (1.5, .12, D), mt('stv', (.030, .024, .020), 1.)); tr = mt('obs', (.50, .52, .54), .35, 0, .9); [tube([(X + s * .74, Y - .42, .8), (X + s * .74, Y - .42, -D)], .10, tr) for s in (-1, 1)]; cu((X, Y - .42, .6), (2.1, .9, .5), tr)
    b0 = set(sc.objects); nm = mt('nas', (.72, .74, .76), .18, 0, 1); sn = mt('nasb', (.02, .16, .50), .35); tube([(0, 0, 0), (0, 0, 2.4)], .44, nm); tube([(0, 0, 2.4), (0, 0, 3.0)], .46, sn); tube([(0, 0, -.55), (0, 0, 0)], .36, mt('set', (.05, .05, .05), .5)); [tube([(0, 0, .35 + .3 * i), (0, 0, .39 + .3 * i)], .46, sn) for i in range(6)]; P = empt(set(sc.objects) - b0, 'NAS'); tb = mt('trn', (.055, .06, .065), .4); T_ = cu((X, Y - .55, 0), (.30, .30, 1), tb); W2 = cu((X, Y - .72, 0), (.20, .05, 1), _voda('vst', 2.6))
    def st(t):
        q = ss(t, .0, .60); z = lin(-1, -28.5, q); P.location = (X, Y - .55, z); h = .9 - (z + 3); T_.scale.z = h if T_.dimensions else h; T_.location.z = z + 3 + h / 2; v = ss(t, .62, .98); h2 = max(.01, v * (h - .2)); W2.scale.z = h2; W2.location.z = z + 3 + h2 / 2; W2.hide_render = v <= 0
        c_ = lin(-1.5, -25.5, ss(t, .02, .60)) + 23.5 * ss(t, .66, 1.0); cam((X + lin(-4.5, -3, t), Y - 17.5, c_ + 2.2), (X, Y, c_), 21)
    return st, .55
def _hol():                                                                    # бугор над посёлком для бака
    C_ = np.array([(e, n) for e, n, *_ in IGJ['doma']]); g = [(e, n) for e in np.arange(C_[:, 0].min() - 350, C_[:, 0].max() + 350, 30) for n in np.arange(C_[:, 1].min() - 200, C_[:, 1].max() + 350, 30)]; g = np.array(g); dd = np.sqrt(((g[:, None] - C_[None]) ** 2).sum(-1)).min(1); g = g[(dd > 70) & (dd < 300)]; h = np.array([float(ivys(np.array([a]), np.array([b]))[0]) for a, b in g]); hd = np.array([float(ivys(np.array([a]), np.array([b]))[0]) for a, b in C_[::12]]); sl = np.array([max(abs(float(ivys(np.array([a + u]), np.array([b + v]))[0]) - q) for u in (-25, 0, 25) for v in (-25, 0, 25)) for (a, b), q in zip(g, h)]); cen = C_.mean(0); i = int(np.argmin(sl * 3 + np.hypot(*(g - cen).T) * .02 + 1e3 * ((h - hd.mean() < 22) | (h - hd.mean() > 75)))); j = int(np.argmin(((C_ - g[i]) ** 2).sum(1))); print('ТВ бугор', g[i], round(h[i] - hd.mean()), round(sl[i], 1), 'дом', C_[j]); return g2i(*g[i]), g2i(*C_[j])
def truba_(P, r, m, dz=.35): return tube([(x, y, zz(x, y) + dz) for x, y in P], r, m)
@shot
def w_bak():                                                                   # бак на горе, вода сама бежит вниз по трубе в дома
    _svi(34, -130, .85); (hx, hy), (tx, ty) = _hol(); zemlya(c=(hx, hy), flat=None); z = zz(hx, hy); be = worn('bak', (.80, .78, .70), (.46, .30, .18), .35, .8); st_ = mt('bst', (.42, .44, .46), .4, 0, .8); R_ = 7.5
    tube([(hx, hy, z - 1), (hx, hy, z + 9)], R_, be, 8); [tube([(hx + (R_ + .08) * math.cos(a), hy + (R_ + .08) * math.sin(a), z + h) for a in np.linspace(0, 2 * pi, 49)], .12, st_) for h in (1, 3.6, 6.2, 8.9)]; mesh('kup', [(hx, hy, z + 11)] + [(hx + 7.9 * math.cos(a), hy + 7.9 * math.sin(a), z + 8.95) for a in np.linspace(0, 2 * pi, 49)], [(0, i, i + 1) for i in range(1, 49)], be); [cu((hx - 1.2 + 1.0 * s, hy - R_ - .35, z + 4.5), (.08, .08, 9.4), st_) for s in (0, .7)]; [cu((hx - .85, hy - R_ - .35, z + .5 + .42 * i), (.7, .05, .05), st_) for i in range(21)]
    D_ = np.array([tx - hx, ty - hy]); Ln = np.hypot(*D_); D_ = D_ / Ln; N2 = np.array([-D_[1], D_[0]]); P = [(hx + D_[0] * (R_ + 1 + (Ln - R_) * u) + N2[0] * 7 * math.sin(u * 5), hy + D_[1] * (R_ + 1 + (Ln - R_) * u) + N2[1] * 7 * math.sin(u * 5)) for u in np.linspace(0, 1, 60)]; truba_(P, .62, st_, .75); vo = _voda('vtr', 3.2); B_ = [ball((0, 0, 0), (.85, .85, .85), vo) for _ in range(64)]; pl = np.array([(x, y, zz(x, y) + .75) for x, y in P])
    def st(t):
        fr = ss(t, .10, .85) * 59
        for i, o in enumerate(B_): u = fr - i * .9; o.hide_render = u < 0; j = int(min(max(u, 0), 58)); o.location = pl[j] + (pl[j + 1] - pl[j]) * (min(max(u, 0), 59) - j)
        u = ss(t, 0, 1.05); p = np.array([hx, hy]) - D_ * lin(15, 24, u) + N2 * lin(17, 11, u); q = np.array([hx, hy]) + D_ * lin(8, 70, u) - N2 * 2; cam((*p, max(z + lin(6, 17, u), zz(*p) + 3)), (*q, z + lin(4, -9, u)), 20)
    return st, .6
# ---------- свет
@shot
def e_paneli():                                                                # солнечные панели поднимаются рядами, за ними посёлок и горы
    _svi(36, -128, .85); X, Y = g2i(420, -520); zemlya(c=(X, Y), flat=None); ra = mt('pra', (.78, .79, .80), .3, 0, .9); si = mt('psi', (.006, .016, .055), .09); li = mt('pli', (.55, .58, .62), .3, 0, .8); G_ = []
    vm = [(-1.02, -.5, 0), (1.02, -.5, 0), (1.02, .5, 0), (-1.02, .5, 0)]
    for r in range(9):
        for c_ in range(-5, 6):
            x, y = X + c_ * 4.6, Y + r * 5.2; z = zz(x, y); cu((x, y, z + .5), (.10, .10, 1.3), ra); b0 = set(sc.objects); cu((0, 0, 0), (4.3, 2.2, .05), ra); cu((0, 0, .032), (4.2, 2.1, .02), si); [cu((-2.1 + .7 * i, 0, .045), (.03, 2.1, .008), li) for i in range(1, 6)]; cu((0, 0, .045), (4.2, .03, .008), li); e = empt(set(sc.objects) - b0, 'PAN'); e.location = (x, y, z + 1.2); G_.append((e, r, c_))
    def st(t):
        for e, r, c_ in G_: q = ss(t, .03 + .045 * r + .012 * abs(c_), .25 + .045 * r + .012 * abs(c_)); e.rotation_euler = (.58 * q + .02, 0, 0); e.scale = (1, max(.05, min(1, q * 3)), 1)
        u = ss(t, -.05, 1.1); z = zz(X, Y); cam((X - lin(8, 3, u), Y - lin(8, 5, u), z + lin(2.3, 6.2, u)), (X + lin(0, 2, u), Y + 30, z + lin(2.4, 1.2, u)), 20)
    return st, .6
@shot
def e_svet():                                                                  # вечер: столбы встают вдоль улицы, провода, окна загораются по одному
    svet_pu(4, -100, .22, 'qwantani_sunset_puresky', (1, .55, .30), 1.3); P = [np.array(p) for p in _ulica()]; a, b = (P[0], P[-1]) if P[0][1] < P[-1][1] else (P[-1], P[0]); d = (b - a) / np.hypot(*(b - a)); n_ = np.array([-d[1], d[0]]); c = a + d * 30; zemlya(c=tuple(c), flat=None); dr = worn('stb', (.24, .16, .10), rnd=.2); iz = mt('izl', (.75, .80, .80), .15); pr = mt('prv', (.02, .02, .02), .5); K = []
    for i in range(9):
        p = c + d * (8 + 24 * i) + n_ * 5.6; z = zz(*p); b0 = set(sc.objects); cu((0, 0, 4.2), (.24, .24, 8.8), dr); cu((0, 0, 7.9), (2.4, .14, .16), dr); [tube([(s, 0, 7.95), (s, 0, 8.22)], .055, iz) for s in (-1.05, -.4, .4, 1.05)]; e = empt(set(sc.objects) - b0, 'STB'); e.location = (*p, z); az = math.atan2(d[1], d[0]) - pi / 2; e.rotation_euler = (0, 0, az); w = []
        if i < 8:
            p2 = c + d * (32 + 24 * i) + n_ * 5.6; z2 = zz(*p2); ex = np.array([math.cos(az), math.sin(az)])
            for s in (-1.05, -.4, .4, 1.05): A_, B_ = p + ex * s, p2 + ex * s; w.append(tube([(*(A_ + (B_ - A_) * u), lin(z, z2, u) + 8.22 - 1.1 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 14)], .022, pr))
        K.append((e, w, az))
    ok_ = mt('okg', (1, .62, .25), .5, 9.); O_ = []
    for e, n, w, dd, a_, t_, col in IGJ['doma']:
        x, y = g2i(e, n); q = np.array([x, y]) - c; u, v = q @ d, q @ n_
        if -5 < u < 240 and abs(v) < 60:
            a1 = a_ - IGC[2]; ca, sa = math.cos(a1), math.sin(a1); z = zz(x, y) + 1.75
            for px, py, ln, rt in [(fx * w * .28, sy * (dd / 2 + .07), min(2.2, w * .2), 0) for sy in (-1, 1) for fx in (-1, 1)] + [(sx * (w / 2 + .07), 0, 1.7, pi / 2) for sx in (-1, 1)]: o = cu((0, 0, 0), (ln, .06, 1.15), ok_); o.location = (x + px * ca - py * sa, y + px * sa + py * ca, z); o.rotation_euler = (0, 0, a1 + rt); O_.append((o, u))
    O_.sort(key=lambda q: q[1]); L_ = [lamp((*(c + d * (10 + 24 * i) + n_ * 5.2 * (-1) ** i), zz(*(c + d * (10 + 24 * i))) + 3), 0, (1, .66, .34), .4) for i in range(5)]
    def st(t):
        for i, (e, w, az) in enumerate(K): q = ss(t, .03 * i, .03 * i + .16); e.rotation_euler = (-1.5 * (1 - q), 0, az); [setattr(x, 'hide_render', t < .20 + .03 * i) for x in w]
        for i, (o, u) in enumerate(O_): o.hide_render = t < .52 + .40 * (i / max(1, len(O_))) ** .7
        for i, l in enumerate(L_): l.data.energy = 420 if t > .54 + .06 * i else 0
        u = ss(t, -.1, 1.1); p = c + d * lin(-2, 14, u) + n_ * lin(-1.5, .4, u); q = c + d * 110; cam((*p, zz(*p) + lin(1.6, 4.8, u)), (*q, zz(*q) + lin(8, 5, u)), 20)
    return st, .85

# ---------- дороги
def _zhel(): return mt('mzh', (.90, .42, .004), .32, 0, 0, .35, 60, .002), mt('mch', (.03, .03, .032), .6), mt('mst', (.52, .53, .55), .28, 0, .95), mt('mgl', (.03, .06, .08), .05), mt('mig', (1, .35, .02), .4, 6.)
def _kab(z, y, w=1.5): j, c, st_, g, mi = _zhel(); [cu((a * w / 2, y + b * .7, z + .75), (.07, .07, 1.5), c) for a in (-1, 1) for b in (-1, 1)]; cu((0, y, z + 1.56), (w + .35, 1.8, .10), j); cu((0, y + .71, z + .75), (w - .1, .02, 1.3), g); cu((0, y - .2, z + .32), (.55, .5, .6), c); tube([(.5, y, z + 1.6), (.5, y, z + 1.8)], .07, mi)
def katok():                                                                   # двухвальцовый каток, едет в +y; возвращает вальцы
    j, c, st_, g, mi = _zhel(); b0 = set(sc.objects); W = []
    for y in (-1.75, 1.75):
        b1 = set(sc.objects); tube([(-.98, 0, 0), (.98, 0, 0)], .66, st_, 12); [cu((s * .99, 0, 0), (.02, .9, .16), c) for s in (-1, 1)]; w = empt(set(sc.objects) - b1, 'VAL'); w.location = (0, y, .66); W.append(w); [cu((s * 1.10, y, .95), (.10, .5, .80), j) for s in (-1, 1)]; cu((0, y, 1.42), (2.3, .9, .22), j)
    _detal(-.85, .85, -.9, 1.2, .8, 1.5, 3); [cu((s * .6, 2.26, 1.42), (.24, .03, .13), mt('far', (1, .9, .7), .3, 2.)) for s in (-1, 1)]; cu((0, .1, 1.15), (1.7, 2.3, .8), j); cu((0, 1.35, 1.30), (1.6, .5, .5), j); [cu((0, 1.62, 1.14 + .09 * i), (1.3, .02, .03), c) for i in range(5)]; _kab(1.55, -.35); K = empt([o for o in set(sc.objects) - b0 if o.parent is None], 'KAT'); return K, W
def freza():                                                                   # дорожная фреза: барабан, лента, гусеницы
    j, c, st_, g, mi = _zhel(); b0 = set(sc.objects); cu((0, 0, 1.55), (2.5, 6.4, 1.3), j); cu((0, -2.4, 2.45), (2.3, 1.6, .6), j); [cu((s * 1.0, y, .42), (.42, 1.5, .74), c) for s in (-1, 1) for y in (-2.5, 2.5)]; [cu((s * 1.26, .0, .62), (.05, 2.4, 1.0), st_) for s in (-1, 1)]; [cu((s * 1.262, .4 * i - 1.0, 1.75), (.02, .26, .5), c) for s in (-1, 1) for i in range(6)]
    _detal(-1.25, 1.25, -3.1, 3.1, .95, 2.2, 6); [_gus(s * 1.0, y, 1.6) for s in (-1, 1) for y in (-2.5, 2.5)]; cu((0, -3.22, 1.7), (1.5, .04, .7), c); [cu((0, -3.25, 1.45 + .1 * i), (1.4, .03, .03), st_) for i in range(6)]; [cu((s * .95, -3.23, 2.0), (.28, .03, .14), mt('fon', (.9, .05, .03), .3, 1.5)) for s in (-1, 1)]
    q = cu((0, 6.0, 2.75), (.95, 6.2, .22), c); q.rotation_euler = (.42, 0, 0); [setattr(cu((s * .52, 6.0, 2.85), (.08, 6.2, .30), j), 'rotation_euler', (.42, 0, 0)) for s in (-1, 1)]; cu((0, -.6, 2.3), (2.2, 2.4, .08), c); [tube([(s * 1.1, -1.7, 2.3), (s * 1.1, -1.7, 3.2), (s * 1.1, .5, 3.2), (s * 1.1, .5, 2.3)], .03, st_) for s in (-1, 1)]; cu((0, -.6, 3.75), (2.4, 2.4, .08), j); [cu((a * 1.1, -.6 + b * 1.1, 3.0), (.06, .06, 1.5), c) for a in (-1, 1) for b in (-1, 1)]; cu((0, .2, 2.65), (.9, .4, .6), c); tube([(.9, -2.5, 2.7), (.9, -2.5, 3.3)], .09, st_); return empt(set(sc.objects) - b0, 'FRE')
def ukladchik():                                                               # асфальтоукладчик: бункер спереди, плита сзади
    j, c, st_, g, mi = _zhel(); b0 = set(sc.objects); cu((0, .2, 1.15), (2.3, 3.2, 1.1), j); [cu((s * .95, .3, .42), (.40, 3.1, .74), c) for s in (-1, 1)]; _detal(-1.15, 1.15, -1.3, 1.7, .7, 1.7, 4); [_gus(s * .95, .3, 3.2) for s in (-1, 1)]; [setattr(cu((s * 1.25, 2.9, 1.15), (1.3, 1.9, .10), j), 'rotation_euler', (0, -s * .75, 0)) for s in (-1, 1)]; cu((0, 2.9, .78), (1.5, 1.9, .10), j); hp = mt('gas', (.016, .015, .015), .75, 0, 0, .9, 9, .06); ball((0, 2.8, 1.15), (1.15, .85, .5), hp); cu((0, -2.35, .38), (6.6, .9, .42), st_); [cu((s * 3.2, -2.2, .7), (.12, 1.1, .8), j) for s in (-1, 1)]; cu((0, -1.8, .55), (6.4, .35, .35), c); [cu((s * .9, -1.0, 2.2), (.07, .07, 2.3), c) for s in (-1, 1)]; cu((0, -.5, 3.35), (2.3, 2.3, .08), j); cu((0, -.9, 2.05), (1.5, .45, .7), c); tube([(.8, .9, 1.7), (.8, .9, 2.5)], .08, st_); tube([(-.8, -.5, 3.4), (-.8, -.5, 3.62)], .07, mi); return empt(set(sc.objects) - b0, 'UKL')
def _trassa(star=True):                                                        # прямая улица вдоль +y через ровную площадку, обочины, столбы
    _svi(30, -122, .82); X, Y = CEN[0], CEN[1] - 150; zemlya(); W_ = 3.5; zhizn_((X, Y - 20), (X, Y + 40), 150, 170, 0, 6.5, 7, 10); gr = mt('grv', (.30, .25, .20), .95, 0, 0, .9, 4, .05); cu((X, Y + 120, -.05), (W_ * 2 + .5, 400, .14), gr); dr = worn('stb', (.24, .16, .10), rnd=.2)
    for i in range(9): y = Y - 12 + 26 * i; cu((X + 7.5, y, 4.2), (.24, .24, 8.6), dr); cu((X + 7.5, y, 7.9), (2.2, .14, .16), dr); pr = mt('prv', (.02, .02, .02), .5); [tube([(X + 7.5 + s, y + 26 * u, 8.0 - .9 * 4 * u * (1 - u)) for u in np.linspace(0, 1, 9)], .02, pr) for s in (-1, 1)]
    return X, Y, W_
def _detal(x0, x1, y0, y1, z0, z1, n=5):                                         # мелочь на машинах: люки, болты, полоса, поручни, грунтозацепы
    j, c, st_, g, mi = _zhel(); be = mt('mbe', (.85, .84, .80), .4)
    for s, x in ((-1, x0), (1, x1)):
        cu((x + s * .012, (y0 + y1) / 2, z0 + .14), (.02, y1 - y0 - .1, .10), be); [cu((x + s * .012, y0 + (y1 - y0) * (i + .5) / n, (z0 + z1) / 2 + .1), (.022, (y1 - y0) / n - .12, (z1 - z0) * .45), j) for i in range(n)]; [cu((x + s * .025, y0 + (y1 - y0) * (i + .5) / n, (z0 + z1) / 2 + .1), (.03, .12, .03), c) for i in range(n)]
        tube([(x, y0 + .2, z1), (x, y0 + .2, z1 + .55), (x, y1 - .2, z1 + .55), (x, y1 - .2, z1)], .022, st_)
def _gus(x, y, l, w=.44, h=.74):
    j, c, st_, g, mi = _zhel(); [tube([(x - w / 2 - .01, y - l / 2 + h / 2 + (l - h) * i / 3, h * .42), (x + w / 2 + .01, y - l / 2 + h / 2 + (l - h) * i / 3, h * .42)], h * .24, st_) for i in range(4)]; n = int(l / .16)
    for i in range(n): yy = y - l / 2 + l * (i + .5) / n; [cu((x, yy, z), (w + .05, .07, .05), c) for z in (.05, h + .03)]
def _pol(X, W_, z, h, m, n='pol'): o = cu((X, 0, z), (W_ * 2, 1, h), m); s0 = tuple(o.scale); return lambda a, b: (setattr(o, 'location', (X, (a + b) / 2, z)), setattr(o, 'scale', (s0[0], s0[1] * max(b - a, .01), s0[2])), setattr(o, 'hide_render', b - a < .02))
def scheb(X, W_, Y0, Y1, z, n, seed=3):                                        # россыпь щебня; видна до линии
    R = RND(seed); M_ = [mt(f'sch{i}', c, .85) for i, c in enumerate(((.17, .16, .15), (.10, .098, .095), (.24, .215, .19)))]; L = []
    for i in range(n): r = R.uniform(.025, .060); o = shar((X + R.uniform(-W_, W_), Y0 + (Y1 - Y0) * R.random() ** 1.5, z), (r * 1.3, r, r * .8), M_[i % 3]); o.rotation_euler = (R.random() * 3,) * 3; L.append(o)
    return L
@shot
def ro_srez():                                                                 # фреза снимает старый асфальт, за ней ложится щебень
    X, Y, W_ = _trassa(); old = _pol(X, W_, .10, .16, asf_st('iga2', (.19, .18, .17), (.40, .34, .27))); F_ = freza(); scb = mt('scb', (.15, .14, .13), .95, 0, 0, .9, 22, .05); sl = _pol(X, W_, .07, .10, scb); L = scheb(X, W_, Y - 12, Y + 14, .13, 2600); PF = [Puffs(11, (.60, .52, .44), .6, i) for i in range(3)]; km = mt('kro', (.06, .058, .056), .9); R = RND(5); C = [(shar((0, 0, 0), R.uniform(.05, .13), km), R.random(), R.uniform(-.35, .35), R.uniform(-.5, .5)) for _ in range(110)]
    def st(t):
        sc.cycles.transparent_max_bounces = 90
        y = Y + lin(-3, 13, t); F_.location = (X, y, .0 + .012 * math.sin(t * 160)); old(y - .2, Y + 300); g = Y + lin(-14, 7.5, ss(t, .1, 1.0)); sl(Y - 30, g); [setattr(o, 'hide_render', o.location.y > g) for o in L]
        for o, f, a, v in C:
            k = (t * 7 + f) % 1; o.location = (X + a, y + 8.6 + 2.2 * k, 4.0 + .8 * k - 5.2 * k * k) if k > .0 else (0, 0, -9); o.hide_render = o.location.z < .1
        [p.at((X, y - .5, .3), (t * 2.2 + i / 3) % 1, 1.6, 2.8) for i, p in enumerate(PF)]; u = ss(t); cam((X - lin(3.9, 3.0, u), Y - lin(8.2, 3.2, u), lin(.75, 2.3, u)), (X + .1, Y + lin(1, 9.5, u), lin(1.7, 1.1, u)), 22)
    return st, .55
@shot
def ro_asf():                                                                  # укладчик кладёт горячий асфальт, от него пар, следом каток
    X, Y, W_ = _trassa(); scb = mt('scb', (.15, .14, .13), .95, 0, 0, .9, 22, .05); _pol(X, W_, .07, .10, scb)(Y - 30, Y + 300); scheb(X, W_, Y - 2, Y + 30, .13, 2200); m1 = mt('asg', (.011, .010, .010), .55, 0, 0, .9, 16, .035); m2 = mt('asr', (.020, .020, .021), .42, 0, 0, .5, 40, .006); a1, a2 = _pol(X, W_ - .1, .165, .13, m1), _pol(X, W_ - .1, .155, .11, m2); U = ukladchik(); K, V_ = katok(); PF = [Puffs(10, (.86, .86, .88), .30, i) for i in range(5)]
    def st(t):
        sc.cycles.transparent_max_bounces = 90
        y = Y + lin(3.5, 15, t); U.location = (X, y, .14); k = Y + lin(-9.5, 4.0, t); K.location = (X - 1.2, k, .215); [setattr(w, 'rotation_euler', (-(k - Y) / .66, 0, 0)) for w in V_]; a1(k + 1.6, y - 2.0); a2(Y - 30, k + 1.75); [p.at((X + (i - 2) * 1.2, y - 3.2 - .5 * (i % 2), .3), (t * 1.5 + i / 5) % 1, .9, 3.0) for i, p in enumerate(PF)]; u = ss(t); cam((X + lin(3.3, 2.2, u), Y - lin(13.5, 7.0, u), lin(.8, 2.6, u)), (X - .5, Y + lin(-3, 7, u), lin(1.5, .9, u)), 23)
    return st, .55
# ---------- ремонт одного дома крупно
def _uchastok(el=32, az=-122): _svi(el, az, .84); X, Y = CEN[0], CEN[1] - 120; zemlya(); zhizn_((X - 2, Y - 14), (X, Y + 40), 120, 130, 0, 9.5, 11, 8); return X, Y
def dom_blizko(X, Y, nov):                                                     # щитовой дом 12 × 7: листы обшивки, окна, дверь, крыша рядами
    k = dict(list=[], kr=[], ok=[], fan=[], kra=[]); H, L_, D_ = 2.75, 12., 7.; kark = worn('krk', (.46, .33, .19), rnd=.15); osb = mt('osb', (.44, .32, .18), .9, 0, 0, .5, 7, .01); cu((X, Y, .18), (L_ + .2, D_ + .2, .5), mt('fnd', (.45, .43, .40), .9)); cu((X, Y, .4 + H / 2), (L_ - .1, D_ - .1, H), osb); [cu((X - L_ / 2 + .6 * i, Y - D_ / 2 + .02, .4 + H / 2), (.07, .10, H), kark) for i in range(21)]
    sh = worn('shi', (.56, .58, .55), (.36, .31, .25), .5, 1.1) if not nov else None; WN = ((-3.6, 1.9), (3.4, 2.4))
    if not nov:
        for i in range(10): x = X - L_ / 2 + .6 + 1.2 * i; [k['list'].append(cu((x, Y - D_ / 2 - .05, .4 + H * (.25 + .5 * j)), (1.17, .035, H / 2 - .02), sh)) for j in range(2)]
    else:
        m = mt('kra', (.80, .46, .20), .7); b_ = mt('belk', (.88, .87, .83), .6)
        for j in range(13): k['kra'].append((cu((X, Y - D_ / 2 - .07, .5 + H / 13 * j), (L_ + .06, .05, H / 13 - .012), m), j))
    fa = mt('fan', (.43, .30, .17), .85, 0, 0, .5, 4, .01); ra = mt('ram', (.90, .89, .86), .5); gl = mt('stk', (.06, .11, .15), .04)
    for x, w in WN:
        b0 = set(sc.objects); [cu((X + x + s * w / 2, Y - D_ / 2 - .12, 1.95), (.10, .14, 1.35), ra) for s in (-1, 0, 1)]; [cu((X + x, Y - D_ / 2 - .12, 1.95 + s * .65), (w + .1, .14, .10), ra) for s in (-1, 1)]; cu((X + x, Y - D_ / 2 - .09, 1.95), (w, .03, 1.25), gl); e = empt(set(sc.objects) - b0, 'OKN'); k['ok'].append(e); k['fan'].append(cu((X + x, Y - D_ / 2 - .15, 1.95), (w + .2, .03, 1.4), fa))
    cu((X + .1, Y - D_ / 2 - .12, 1.45), (1.0, .10, 2.1), worn('dv2', (.10, .28, .24), rnd=.1) if nov else fa); cu((X + .1, Y - D_ / 2 - .6, .2), (1.8, 1.2, .35), mt('fnd', (.45, .43, .40), .9)); rz = 1.5; n = 9; cm = mt('che', (.44, .13, .06), .7, 0, 0, .5, 9, .012) if nov else worn('ches', (.16, .14, .13), (.30, .25, .20), .5, 1.3); cu((X, Y, .4 + H + .05), (L_ + .9, D_ + .9, .12), kark)
    for s in (-1, 1): mesh('sk', [(X - L_ / 2 - .5, Y + s * (D_ / 2 + .5), .45 + H), (X + L_ / 2 + .5, Y + s * (D_ / 2 + .5), .45 + H), (X + L_ / 2 + .5, Y, .45 + H + rz), (X - L_ / 2 - .5, Y, .45 + H + rz)], [(0, 1, 2, 3)], osb, False)
    [mesh('fro', [(X + s * L_ / 2, Y - D_ / 2, .4 + H), (X + s * L_ / 2, Y + D_ / 2, .4 + H), (X + s * L_ / 2, Y, .4 + H + rz)], [(0, 1, 2)], osb, False) for s in (-1, 1)]; a = math.atan2(rz, D_ / 2 + .5); l_ = math.hypot(rz, D_ / 2 + .5) / n
    for i in range(n):
        for q in range(22):
            o = cu((X - L_ / 2 - .5 + (L_ + 1) / 22 * (q + .5), Y - (D_ / 2 + .5) * (1 - (i + .5) / n), .52 + H + rz * (i + .5) / n), ((L_ + 1) / 22 - .03, l_ * 1.12, .05), cm); o.rotation_euler = (a + .05, 0, 0); k['kr'].append((o, i, q, tuple(o.location)))
    return k
@shot
def re_asb():                                                                  # листы с асбестом: сначала туман воды, потом снимаем и пакуем
    X, Y = _uchastok(); k = dom_blizko(X, Y, False); L = k['list']; P0 = [tuple(o.location) for o in L]; PF = [Puffs(14, (.88, .95, 1.), .62, i) for i in range(6)]; pk = mt('pak', (.86, .80, .30), .25, 0, 0, .9, 5, .05); le = mt('lent', (.72, .05, .03), .4); M_ = []; R = RND(2)
    for i in range(14): b0 = set(sc.objects); o_ = cu((0, 0, .26), (.92, .62, .50), pk); o_.data = o_.data.copy(); md = o_.modifiers.new('b', 'BEVEL'); md.width = .16; md.segments = 5; cu((0, 0, .27), (.10, .635, .515), le); cu((0, 0, .27), (.935, .09, .515), le); e = empt(set(sc.objects) - b0, 'MES'); e.location = (X + 1.4 + (i % 5) * .98 + .4 * (i // 5), Y - 6.0 - .25 * (i % 2), .52 * (i // 5) + .02); e.rotation_euler = (0, 0, R.uniform(-.4, .4)); M_.append(e)
    def st(t):
        sc.cycles.transparent_max_bounces = 90
        for i, p in enumerate(PF): p.at((X + lin(-6, 5, (t * 1.25 + i / 6) % 1), Y - 4.2, 2.1), (t * 2.6 + i / 6) % 1, .9, 2.4)
        for i, (o, p) in enumerate(zip(L, P0)): a = .30 + .026 * i; q = ss(t, a, a + .16); o.location = (p[0] + (X + 3 - p[0]) * q ** 2, p[1] - 2.4 * q, p[2] + .6 * math.sin(q * pi) - (p[2] - .5) * q ** 2); o.rotation_euler = (-1.2 * q, .5 * q, 0); o.hide_render = q >= 1
        for i, e in enumerate(M_): on = t > .46 + .036 * i; [setattr(c, 'hide_render', not on) for c in e.children]
        u = ss(t); cam((X - lin(8.6, 6.0, u), Y - lin(7.6, 8.6, u), lin(1.2, 1.9, u)), (X + lin(-1.5, 1.2, u), Y - 3.6, lin(2.5, 2.0, u)), 21)
    return st, .62
@shot
def re_krysha():                                                               # тот же дом: черепица рядами, окна, краска снизу вверх
    X, Y = _uchastok(); k = dom_blizko(X, Y, True); gz = gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25); cu((X, Y - 7.4, -.02), (15, 6.2, .08), gz)
    def st(t):
        for o, i, q, p in k['kr']: a = .02 + .038 * i + .008 * q; v = ss(t, a, a + .13); o.location = (p[0], p[1] - .8 * (1 - v), p[2] + 3.6 * (1 - v)); o.hide_render = v <= 0
        for i, e in enumerate(k['ok']): v = ss(t, .46 + .07 * i, .60 + .07 * i); e.location = (0, -2.0 * (1 - v), 0); [setattr(c, 'hide_render', v <= 0) for c in e.children]; k['fan'][i].hide_render = v > 0
        for o, j in k['kra']: o.hide_render = t < .60 + .022 * j
        u = ss(t); cam((X - lin(7.6, 9.4, u), Y - lin(7.4, 8.8, u), lin(4.9, 1.7, u)), (X + lin(-1.6, -.6, u), Y - 2.6, lin(3.3, 2.5, u)), 21)
    return st, .6
# ---------- парк: рулонный газон и капельный полив
@shot
def y_gazon():
    svet_br(34, -126); zemlya(); gorod2(); [dom_(i, 88) for i in range(5)]; X, Y = CEN[0] - 6, CEN[1] - 12; zm = mt('zml', (.085, .050, .030), .95, 0, 0, .9, 6, .06); cu((X, Y + 8, .09), (30, 34, .06), zm); gz = gmat('gzn', 'leafy_grass', (.045, .085, .018), (.10, .15, .035), .25); ni = mt('niz', (.16, .09, .05), .95); tb = mt('shlg', (.03, .03, .035), .4); vo = _voda('kpl', .9); R_ = []; R = RND(8); W_ = 1.5
    for i in range(-4, 5): x = X + i * (W_ + .02); b0 = set(sc.objects); tube([(x - W_ / 2, 0, 0), (x + W_ / 2, 0, 0)], 1., ni, 10); [krug_v(x + s * W_ / 2, 0, 0, 1.0, gz) for s in ()]; e = empt(set(sc.objects) - b0, 'RUL'); s0 = None; R_.append((x, e, _pol(x, W_ / 2, .15, .05, gz), .10 * abs(i) + .03 * (i % 2)))
    TR = [tube([(X - 7.5, Y - 4 + 2.5 * j, .22), (X + 7.5, Y - 4 + 2.5 * j, .22)], .035, tb) for j in range(6)]; KP = [(shar((0, 0, 0), .035, vo), X + R.uniform(-7, 7), Y - 4 + 2.5 * R.randrange(6), R.random()) for _ in range(90)]; derevya(9, 30, 22, 4, ok=lambda a, b: b > 2, h=(5, 8))
    def st(t):
        for x, e, f, d in R_: q = ss(t, d, d + .55); y = Y - 5.5 + 17 * q; r = .46 * math.sqrt(max(.06, 1 - .9 * q)); e.location = (0, y + r, .17 + r); e.scale = (1, r, r); e.rotation_euler = (-q * 40, 0, 0); f(Y - 5.5, y + r); [setattr(c, 'hide_render', q > .98) for c in e.children]
        for o in TR: o.hide_render = t < .50
        for o, x, y, f in KP: k = (t * 5 + f) % 1; o.location = (x, y - .05, .34 * (1 - k * k) + .12 + .12 * k); o.hide_render = t < .58
        u = ss(t); cam((X - lin(5.5, 3.2, u), Y - lin(8.5, 5.6, u), lin(2.3, 1.25, u)), (X + .4, Y + lin(6, 5, u), lin(.9, .8, u)), 21)
    return st, .6
# ---------- Индио: финиковый сад и колесо обозрения фестиваля
@shot
def y_finiki():
    svet_pu(13, -150, 1.1, 'qwantani_sunset_puresky', (1, .66, .38), 5.2); X, Y = CEN[0], CEN[1] - 200; zemlya(); fm = mt('fin', (.50, .17, .03), .35); R = RND(3)
    for r in range(9):
        for s in (-1, 1):
            for c_ in (0, 1): x, y = X + s * (4.2 + 8 * c_), Y + 7.5 * r; glb1('palma', x, y, R.uniform(8.5, 10), R.uniform(0, 6)); [shar((x + .55 * math.cos(a) + R.uniform(-.16, .16), y + .55 * math.sin(a) + R.uniform(-.16, .16), 6.6 + R.uniform(-.8, .2)), .085, fm) for a in np.linspace(0, 5, 4) for _ in range(16) if r < 4 and c_ == 0]
    st_ = mt('kst', (.86, .86, .88), .35, 0, .4); cols = [mt(f'kk{i}', c, .4, .5) for i, c in enumerate(((.9, .12, .18), (.98, .62, .06), (.10, .52, .80), (.55, .18, .66)))]; cx, cy, cz = X, Y + 120, 25.; b0 = set(sc.objects); [tube([(r * math.cos(a), s, r * math.sin(a)) for a in np.linspace(0, 2 * pi, 65)], .22, st_) for r in (21, 18.5) for s in (-1, 1)]; [tube([(0, s, 0), (21 * math.cos(a), s, 21 * math.sin(a))], .13, st_) for a in np.linspace(0, 2 * pi, 25)[:-1] for s in (-1, 1)]; K = empt(set(sc.objects) - b0, 'KOL'); K.location = (cx, cy, cz); [tube([(cx + s * 11, cy + d, 0), (cx, cy + d, cz)], .5, st_) for s in (-1, 1) for d in (-2.4, 2.4)]; G_ = []
    for i in range(24): b0 = set(sc.objects); ball((0, 0, -1.5), (1.3, 1.2, 1.35), cols[i % 4]); e = empt(set(sc.objects) - b0, 'GON'); G_.append((e, 2 * pi * i / 24))
    def st(t):
        q = t * .5; K.rotation_euler = (0, -q, 0); [setattr(e, 'location', (cx + 21 * math.cos(a + q), cy, cz + 21 * math.sin(a + q))) for e, a in G_]; u = ss(t, -.1, 1.1); cam((X + lin(-1.2, .8, u), Y - lin(9, -2, u), lin(1.5, 3.4, u)), (X, Y + 70, lin(13, 16, u)), 21)
    return st, .5

@shot
def u_karta():                                                                 # Хорватия и Сербия отодвигаются от точки: «это не наше»
    global K0
    K0 = merc(18.87, 45.77); w = bpy.data.worlds.new('k'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .60, .85, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55; sun(140, 38, 4.2, (1, .90, .76), .01); mo = mt('mor', (.02, .09, .15), .35); cu((0, 0, -6), (4000, 4000, 2), mo); G = {}
    for i, n in enumerate(('Hungary', 'Bosnia', 'Romania', 'Slovenia', 'Austria', 'Slovakia', 'Montenegro', 'Bulgaria', 'Kosovo', 'Albania', 'Macedonia', 'Italy', 'Poland', 'Czech', 'Ukraine', 'Germany', 'Moldova', 'Greece', 'Turkey')):
        for g in NEA('ne_admin_0_countries', n) if False else [g for x in json.load(open(f'{GEO}/ne_admin_0_countries.json'))['features'] if n in x['properties'].get('NAME', '') for g in ([x['geometry']['coordinates']] if x['geometry']['type'] == 'Polygon' else x['geometry']['coordinates'])]: plita([tuple(q) for q in g[0][:-1]], 5, mt(f'sos{i % 3}', ((.30, .27, .21), (.26, .24, .19), (.34, .30, .23))[i % 3], .9), mt('sbk', (.14, .12, .10), .9), -5)
    def str_(n, c): P_ = [x for x in json.load(open(f'{GEO}/ne_admin_0_countries.json'))['features'] if n in x['properties'].get('NAME', '')][0]['geometry']; P_ = [P_['coordinates']] if P_['type'] == 'Polygon' else P_['coordinates']; return [plita([tuple(q) for q in g[0][:-1]], 9, mt('st' + n, c, .6), em('sk' + n, c, .9), 0) for g in P_]
    HR, RS = str_('Croatia', (.62, .10, .07)), str_('Serbia', (.06, .22, .52)); be = em('kbe', BE, 1.3); tx = [nad('ХОРВАТИЯ', 17.55, 45.42, 21, be, 12), nad('СЕРБИЯ', 20.25, 45.15, 26, be, 12)]; x0 = [tuple(o.location) for o in tx]; go = em('kgo', GO, 3.); D = cu((0, 0, 9), (11, 11, 18), go); R1 = krug(0, 0, 14, 17, go, .4); a, b = slo('u_karta', 'hrv', .1), slo('u_karta', 'srb', .55)
    def st(t):
        u1, u2 = ss(t, a, a + .16), ss(t, b, b + .16); d1, d2 = (-20 * u1, -4 * u1), (22 * u2, -6 * u2)
        for o in HR: o.location = (*d1, 7 * math.sin(u1 * pi))
        for o in RS: o.location = (*d2, 7 * math.sin(u2 * pi))
        tx[0].location = (x0[0][0] + d1[0], x0[0][1] + d1[1], x0[0][2] + 7 * math.sin(u1 * pi)); tx[1].location = (x0[1][0] + d2[0], x0[1][1] + d2[1], x0[1][2] + 7 * math.sin(u2 * pi)); D.location.z = 9 + 3 * abs(math.sin(t * 9)); u = ss(t); cam((lin(-45, 50, u), lin(-440, -410, u), lin(480, 430, u)), (lin(0, 8, u), lin(-30, -22, u), 0), 22)
    return st, -.1
@shot
def u_flag():                                                                  # флаг втыкают в берег, за ним три домика
    svet_br(30, -128); polye_dun(les=5200); x, y = CEN; f = flag_l(0, 0, 0, 4.2); fl = [o for o in sc.objects if o.name.startswith('fl')][-1]; sh_ = [o for o in sc.objects if o.type == 'CURVE'][-1]; E = empt([fl, sh_], 'FLG'); [izba(x - 9 + 8 * i, y + 9 + (i % 2) * 2, (-.15, .1, -.1)[i]) for i in range(3)]; derevya(20, 70, 90, 5, ok=lambda a, b: b > 14 or abs(a) > 20); PF = Puffs(9, (.30, .22, .14), .6, 3)
    def st(t): sc.cycles.transparent_max_bounces = 90; q = min(max(t / .16, 0), 1); f(t); E.location = (x + .6, y - 2.5, -.3 + 2.8 * (1 - q * q)); E.rotation_euler = (0, .06 * math.sin(min(max(t - .16, 0) * 40, 9)) * math.exp(-max(t - .16, 0) * 14), 0); PF.at((x + .6, y - 2.5, .1), (t - .16) * 3, .3, 1.3); u = ss(t); cam((x - lin(3.6, 2.2, u), y - lin(8.6, 10.6, u), lin(.8, 1.5, u)), (x + .5, y, lin(2.4, 2.5, u)), 23, 8)
    return st, .6
@shot
def i_tv(): return _ktv((1, 1), bok=-.5)
def _stend(txt, x, y, z, w=3.3):                                               # щит у въезда
    br = worn('zbr', (.55, .50, .42), (.34, .24, .16), .55); be = worn('zbel', (.84, .80, .70), (.50, .42, .32), .35); [cu((x + s * w * .42, y + .08, z + 1.1), (.14, .14, 3.0), br) for s in (-1, 1)]; cu((x, y, z + 1.95), (w, .06, 1.5), be); return br, be
@shot
def i_vyveska():                                                               # старое имя отваливается, сверху прибивают «ДОЛГОГРАД»
    _svi(27, -130, .78); X, Y = g2i(560, -560); zemlya(c=(X, Y), flat=None); z = zz(X, Y); br, be = _stend('', X, Y, z); ch = mt('zch', (.03, .03, .03), .6); zhizn_((X, Y - 5), (X, Y + 40), 130, 120, 0, 3.0, 8, 6); kr_ = mt('zkr', (.58, .035, .025), .5); zl = mt('zzl', (.90, .62, .10), .4); dk = worn('dsk', (.30, .18, .09), rnd=.2)
    b0 = set(sc.objects); cu((1.5, 0, 0), (3.1, .05, .58), dk); nomer('EAGLE MOUNTAIN', (1.5, -.035, 0), .34, (pi / 2, 0, 0), be); A_ = empt(set(sc.objects) - b0, 'STAR'); b0 = set(sc.objects); cu((0, 0, 0), (3.5, .06, .86), kr_); nomer('ДОЛГОГРАД', (0, -.04, 0), .60, (pi / 2, 0, 0), be); [ball((s * 1.62, -.04, q * .32), .035, mt('gvz', (.5, .5, .5), .3, 0, 1)) for s in (-1, 1) for q in (-1, 1)]; B_ = empt(set(sc.objects) - b0, 'NOVA')
    b0 = set(sc.objects); cu((0, 0, 0), (2.5, .04, .44), zl); nomer('ДОЛГ 55 000 000 $', (0, -.03, 0), .25, (pi / 2, 0, 0), ch); [tube([(s * 1.1, 0, .2), (s * 1.1, 0, .46)], .012, ch) for s in (-1, 1)]; C_ = empt(set(sc.objects) - b0, 'DOLG'); a = slo('i_vyveska', 'dol', .45); PF = Puffs(9, (.72, .56, .40), .5, 3)
    def st(t):
        sc.cycles.transparent_max_bounces = 90; q = ss(t, .04, .20); A_.location = (X - 1.5, Y - .08, z + 1.95 - 2.6 * max(0, t - .24) ** 2 * 30); A_.rotation_euler = (0, 1.25 * q, 0); [setattr(o, 'hide_render', A_.location.z < z - 2) for o in A_.children]; k = min(max((t - a) / .07, 0), 1); B_.location = (X, Y - .10 - 1.8 * (1 - k) ** 2, z + 2.18); B_.rotation_euler = (0, -.035, 0); B_.scale = (1 + .9 * (1 - k),) * 3; [setattr(o, 'hide_render', t < a) for o in B_.children]; m = ss(t, a + .16, a + .24); C_.location = (X + .1, Y - .12, z + 1.36 + 1.3 * (1 - m)); C_.rotation_euler = (0, .05 + .10 * math.sin((t - a) * 30) * math.exp(-max(0, t - a - .16) * 9), 0); [setattr(o, 'hide_render', t < a + .16) for o in C_.children]; PF.at((X, Y - .2, z + 2.1), (t - a - .06) * 2.4, .6, 1.5); u = ss(t, -.1, 1.1); cam((X - lin(2.4, .9, u), Y - lin(6.6, 5.2, u), z + lin(1.5, 2.2, u)), (X + .05, Y + 4, z + lin(2.3, 1.9, u)), 23)
    return st, .5
@shot
def i_pusto():                                                                 # «и не заплатили»: пустой дом, листы болтаются на ветру
    X, Y = _uchastok(20, -115); k = dom_blizko(X, Y, False); R = RND(3); Q = [(o, tuple(o.location), R.uniform(0, 6), R.uniform(.2, 1)) for i, o in enumerate(k['list']) if i % 4 == 1]; PF = [Puffs(10, (.66, .55, .42), .35, i) for i in range(4)]
    def st(t):
        sc.cycles.transparent_max_bounces = 90
        for o, p, f, a in Q: v = .18 + .14 * math.sin(t * 16 + f); o.rotation_euler = (-v * a, 0, .05 * a); o.location = (p[0], p[1] - .6 * math.sin(v * a), p[2])
        [p.at((X + lin(-12, 10, (t * .9 + i / 4) % 1), Y - 6, .4), (t * .9 + i / 4) % 1, 1.5, 4) for i, p in enumerate(PF)]; u = ss(t, -.1, 1.1); cam((X - lin(9.6, 7.0, u), Y - lin(6.4, 7.2, u), lin(1.3, 1.7, u)), (X + lin(-1, 1, u), Y - 3.4, lin(2.5, 2.2, u)), 21)
    return st, .55

# ---------- ЖК подробнее: сварка стыка и рост этажей
@shot
def st_svar():                                                                 # стык панелей крупно: закладная пластина, электрод, искры
    svet_br(30, -128); polye(); x, y = CEN; dom_sbor(x, y, 9, 4, 3); zf = .7 + 2 * (PH + .2); px = x + (4 - 4.5) * PW; me_ = mt('zkl', (.30, .29, .28), .35, 0, .9); [cu((px, y - .22, zf + h), (.62, .05, .22), me_) for h in (.5, 1.5, 2.4)]; [ball((px + a * .22, y - .25, zf + h + b * .06), .028, me_) for a in (-1, 1) for b in (-1, 1) for h in (.5, 1.5, 2.4)]
    sh = mt('shov', (1., .30, .05), .5, 7.); se = mt('svet', (.80, .92, 1.), .5, 25.); dz = mt('dzh', (.12, .11, .10), .5); tp = mt('tep', (.05, .05, .055), .6); L_ = lamp((px, y - .6, zf + 1.5), 0, (.70, .86, 1), .05); D_ = ball((0, 0, 0), .045, se); b0 = set(sc.objects); tube([(0, 0, 0), (.16, -.42, .30)], .008, dz); tube([(.16, -.42, .30), (.30, -.80, .50)], .035, tp); tube([(.30, -.80, .50), (.42, -1.2, .30), (.55, -1.7, -.6)], .022, tp); H_ = empt(set(sc.objects) - b0, 'DER'); sm = mt('iskr', (1, .36, .05), .5, 14.); _SH.pop('iskr', None); R = RND(7); I_ = [(shar((0, 0, 0), R.uniform(.0025, .0065), sm), R.random(), R.uniform(-2.2, 2.2), R.uniform(-2.6, -.3), R.uniform(-.3, 2.4)) for _ in range(150)]; W_ = [cu((px - .28 + .035 * i, y - .25, zf + 1.395), (.034, .022, .030), sh) for i in range(17)]; PF = [Puffs(7, (.75, .78, .82), .35, i) for i in range(2)]
    def st(t):
        sc.cycles.transparent_max_bounces = 90; u = min(max(t, 0), 1); wx = px - .28 + .58 * u; p = (wx, y - .27, zf + 1.395); D_.location = p; H_.location = p; i = FR[0]; L_.location = (p[0], p[1] - .25, p[2] + .05); L_.data.energy = 7 + 7 * ((i * 7919) % 5) / 4; [setattr(o, 'hide_render', o.location.x > wx) for o in W_]
        for o, f, a, b, c in I_: k = (t * 6 + f) % 1; v = k * .55; o.location = (p[0] + a * v, p[1] + b * v, p[2] + c * v - 4.9 * v * v)
        [q.at((p[0], p[1] - .1, p[2] + .25), (t * 1.6 + j / 2) % 1, .15, .8) for j, q in enumerate(PF)]; cam((px - lin(1.25, .55, ss(t)), y - lin(2.3, 1.9, ss(t)), zf + lin(1.15, 1.75, ss(t))), (px, y, zf + 1.42), 27, 2.1)
    return st, -.55
@shot
def st_etazh():                                                                # дом растёт: панели встают волной, этаж за этажом
    svet_br(36, -128); polye(); x, y = CEN; grunt(x - 45, x + 45, y - 40, y + 45); kuchi(RND(4), 8, x - 15, x + 16, y - 12, y - 6); b0 = set(sc.objects); dom_sbor(x, y, 9, 4, 9); N_ = [(o, tuple(o.location)) for o in set(sc.objects) - b0]; zm = .7; A = []
    for o, p in N_: f = max(0, (p[2] - zm + .15) / (PH + .2)); A.append((o, p, f + .55 * ((p[0] - x) / (9 * PW) + .5) + (.25 if p[1] > y + 1 else 0)))
    mx = max(q for *_, q in A); K = bolshoy_kran(x + 17, y + 16, 58, .9); glb1('ekskav', x - 21, y - 9, 3.3, .6, .05)
    def st(t):
        fr = lin(1.4, mx + .8, ss(t, -.1, .95) * .9 + .1 * t)
        for o, p, q in A: v = min(max((fr - q) / .8, 0), 1); o.hide_render = v <= 0; o.location = (p[0], p[1], p[2] + 2.6 * (1 - v) ** 2)
        u = ss(t, -.1, 1.1); cam((x - lin(17, 21, u), y - lin(23, 30, u), lin(2.2, 9, u)), (x - .5, y, lin(7, 15.5, u)), 20)
    return st, .5

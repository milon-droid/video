# v6: дорога по Франции вместо степи (лаванда, пшеница, платаны, деревня с колокольней), большой чертёж-инструкция
import bmesh
_s2 = open(HERE + '/plany2.py').read(); _s2 = _s2[_s2.index('def step2'):_s2.index('def _mak(')]
_fr = _s2.replace('def step2', 'def franc').replace('_polya(g); dal(g, a=250, b=6500, k=.7)', "dal(g, col=(.60, .70, .82), a=250, b=5200, k=.75)").replace('dem(.5)', 'holmy()').replace("st_ = mt('stolb2'", "return a, F_(car, m), R, m\n    st_ = mt('stolb2'").replace('(.055, .085, .022), (.19, .165, .062)', '(.050, .095, .020), (.13, .16, .045)')
_fr = _fr.replace('for i in range(15000 if rect else 9000):', 'for i in range(0):').replace('for i in range(420):', 'for i in range(120):').replace('for i in range(130):', 'for i in range(20):').replace('for i in range(46): x, y =', 'for i in range(0): x, y =')
assert _fr.count('holmy()') == 1 and 'F_(car' in _fr
F_ = lambda n, m: [fura(2.7, -70 + i * 21.5, pi, .12, i, m) for i in range(n)]
exec(_fr)
def holmy():                                                          # мягкие зелёные холмы с лесами и полями, без снежных гор
    big()
    m, T, b = _mat('holm', .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); q = None
    for sc_, lo, col, k_ in ((.008, .48, (.13, .15, .045), .18), (.016, .50, (.030, .062, .018), .10)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc_, sc_ * .4, sc_); mp.inputs['Location'].default_value = (lo * 90, sc_ * 9000, 0); L.new(g.outputs['Position'], mp.inputs[0]); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Detail'].default_value = 3; ns.inputs['Scale'].default_value = 1; L.new(mp.outputs[0], ns.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = lo; r.inputs[2].default_value = lo + k_; L.new(ns.outputs[0], r.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(r.outputs[0], x.inputs[0])
        if q is None: x.inputs[6].default_value = (.075, .125, .030, 1)
        else: L.new(q, x.inputs[6])
        x.inputs[7].default_value = (*col, 1); q = x.outputs[2]
    L.new(q, b.inputs['Base Color']); hazy(m, (.56, .68, .86), 300, 6500, .78); X = np.linspace(-3600, 3600, 130); Y = np.linspace(700, 5200, 80)
    h = lambda x, y: (noise.noise(Vector((x / 900, y / 700, 2))) + .45) * 300 * min((y - 700) / 1500, 1.4) + 22 * noise.noise(Vector((x / 160, y / 140, 5))) * min((y - 700) / 600, 1) - 3
    mesh('holm', [(x, y, h(x, y)) for y in Y for x in X], [(j * 130 + i, j * 130 + i + 1, (j + 1) * 130 + i + 1, (j + 1) * 130 + i) for j in range(79) for i in range(129)], m); R = RND(8); [setattr(tree(x, y, R.uniform(14, 24), R.uniform(0, 6), 'far').location, 'z', h(x, y) - .5) for x, y in ((R.gauss(0, 420), 760 + 900 * R.random() ** 1.4) for _ in range(420))]
def _kust():                                                          # куст лаванды: пучок стеблей с фиолетовыми колосками
    if 'lav' in _F: return _F['lav']
    p = [mt(f'lav{i}', c, .75) for i, c in enumerate(((.17, .085, .34), (.26, .15, .44), (.115, .055, .26)))]; s = mt('lavs', (.10, .15, .05), .85); V, F, M_ = [], [], []; R = RND(3)
    for i in range(120):
        a, r = R.uniform(0, 6.28), .30 * R.random() ** .5; n = Vector((math.cos(a) * r * 1.5, math.sin(a) * r * 1.5, .62 + .16 * R.random() - r * .5)); b0 = Vector((math.cos(a) * r * .35, math.sin(a) * r * .35, 0)); u = Vector((-math.sin(a), math.cos(a), 0)); j = len(V); V += [b0 - u * .004, b0 + u * .004, n + u * .004, n - u * .004]; F.append((j, j + 1, j + 2, j + 3)); M_.append(3); d = (n - b0).normalized(); mi = R.randrange(3)
        for w_ in (u, d.cross(u)): j = len(V); V += [n - w_ * .008, n + d * .05 - w_ * .015, n + d * .15, n + d * .05 + w_ * .015, n + w_ * .008]; F.append((j, j + 1, j + 2, j + 3, j + 4)); M_.append(mi)
    me = bpy.data.meshes.new('lav'); me.from_pydata([tuple(v) for v in V], [], F); [me.materials.append(q) for q in (*p, s)]; me.polygons.foreach_set('material_index', M_); _F['lav'] = me; return me
def derevnya(cx, cy, s=1., seed=2, n=17):                             # каменные дома под черепицей, церковь со шпилем
    R = RND(seed); b0 = set(sc.objects); st = [fasad(f'kd{i}', c, (.07, .07, .08), 3.4, 3.2, (.36, .62), (.30, .72)) for i, c in enumerate(((.60, .52, .40), (.68, .61, .50), (.52, .44, .34)))]; ch = [mt(f'cher{i}', c, .9) for i, c in enumerate(((.42, .16, .075), (.36, .13, .06), (.48, .21, .10)))]; ka = mt('kamc', (.58, .52, .42), .9, 0, 0, .4, 2, .04); sl = mt('slan', (.10, .12, .16), .6)
    def dom(x, y, w, d, h, rz, q=None, kr=None):
        z = _hol(x, y) if abs(x) < 190 else 2; e = novoe(lambda: (cu((0, 0, h / 2 - 1), (w, d, h + 2), q or R.choice(st)), poly([(-w / 2 - .4, -d / 2 - .5, h - .1), (w / 2 + .4, -d / 2 - .5, h - .1), (w / 2 + .4, d / 2 + .5, h - .1), (-w / 2 - .4, d / 2 + .5, h - .1), (-w / 2 - .4, 0, h + d * .34), (w / 2 + .4, 0, h + d * .34)], [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5)], kr or R.choice(ch)), cu((w * .3, d * .12, h + d * .30), (.9, .9, 2.2), ka))); e.location = (x, y, z); e.rotation_euler = (0, 0, rz)
    for i in range(n): a = i * 2.4; r = (10 + 5.2 * i ** .78) * s; dom(cx + r * math.cos(a), cy + r * math.sin(a) * .8, R.uniform(9, 15), R.uniform(7, 9), R.uniform(5, 8.5), R.uniform(-.4, .4) + (pi / 2 if i % 3 == 0 else 0))
    dom(cx, cy, 24, 11, 11, .15, ka, ch[1]); z = _hol(cx, cy) if abs(cx) < 190 else 2; cu((cx - 14, cy - 2, z + 11), (6.5, 6.5, 24), ka, rz=.15); [cu((cx - 14 + dx, cy - 2 + dy, z + 19), (1.6, 1.6, 3.6), mt('okt', (.03, .03, .04), .6), rz=.15) for dx, dy in ((0, -2.6), (2.6, 0))]; poly([(cx - 14 + a * 3.8, cy - 2 + b * 3.8, z + 23) for a, b in SGN] + [(cx - 14, cy - 2, z + 39)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], sl)
    for i in range(26): a, r = R.uniform(0, 6.28), R.uniform(14, 48) * s; x, y = cx + r * math.cos(a), cy + r * math.sin(a); tree(x, y, R.uniform(7, 12), R.uniform(0, 6), 'far').location.z = _hol(x, y) - .3
def polya(c, rows=26, L_=260, blizko=70):                             # справа грядки лаванды до холмов, слева пшеница с тюками
    m = mt('gryad', (.155, .080, .27), .95, 0, 0, .8, 7, .12); m2 = mt('zeml', (.23, .16, .09), .95, 0, 0, .5, 4, .05); [dal(q, a=250, b=5200, k=.7) for q in (m, m2)]; R = RND(12); K = _kust(); Y = np.concatenate([np.arange(-60, 160, 1.3), np.arange(160, 640, 6)]); X = [8.6 + i * 1.75 for i in range(rows * 2)]; V, F = [], []
    zx = np.linspace(8, X[-1] + 1, 40); mesh('zem2', [(x, y, _hol(x, y) + .03) for y in Y for x in zx], [(j * 40 + i, j * 40 + i + 1, (j + 1) * 40 + i + 1, (j + 1) * 40 + i) for j in range(len(Y) - 1) for i in range(39)], m2)
    for x in X:
        for y in Y:
            j = len(V); h = .42 + .13 * noise.noise(Vector((x * 3, y * 1.6, 1))); z = _hol(x, y); V += [(x - .46, y, z), (x - .30, y, z + h * .8), (x, y, z + h), (x + .30, y, z + h * .8), (x + .46, y, z)]
            if y > Y[0]: F += [(j - 5 + q, j - 4 + q, j + 1 + q, j + q) for q in range(4)]
    mesh('gr', V, F, m)
    for x in X:
        for y in np.arange(c[1] - (24 if blizko > 80 else 8), c[1] + blizko, .42):
            d = math.hypot(x - c[0], y - c[1])
            if d < 1.0 or R.random() < (d - 22) / (blizko - 22): continue
            o = link(bpy.data.objects.new('l', K)); o.location = (x + R.uniform(-.12, .12), y + R.uniform(-.1, .1), _hol(x, y) - .02); o.rotation_euler = (0, 0, R.uniform(0, 6)); s = R.uniform(.9, 1.25) * (1 + d / 90); o.scale = (s, s, s)
    pz = mt('psh', (.52, .36, .11), .95, 0, 0, .8, 9, .10); dal(pz, a=250, b=5200, k=.7); xs = np.linspace(-50, -9, 34); ys = np.concatenate([np.linspace(-120, 160, 120), np.linspace(166, 640, 60)]); mesh('pole', [(x, y, _hol(x, y) + (.75 + .12 * noise.noise(Vector((x, y, 0))) if -49 < x < -10 else 0)) for y in ys for x in xs], [(j * 34 + i, j * 34 + i + 1, (j + 1) * 34 + i + 1, (j + 1) * 34 + i) for j in range(len(ys) - 1) for i in range(33)], pz)
    tk = mt('tuk', (.58, .42, .15), .95, 0, 0, .8, 9, .08); me = bpy.data.meshes.new('tuk'); bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=26, radius1=1.0, radius2=1.0, depth=1.5); bm.to_mesh(me); me.materials.append(tk)
    for i in range(34): x, y = R.uniform(-46, -12), 6 + i * 11 + R.uniform(-3, 3); o = link(bpy.data.objects.new('tk', me)); o.location = (x, y, _hol(x, y) + 1.6); o.rotation_euler = (pi / 2, 0, R.uniform(0, 3))
    for i in range(60):                                               # платаны вдоль дороги, с левой стороны и вдали справа
        y = 40 + i * 17; tree(-7.6, y, R.uniform(10, 13), R.uniform(0, 6), 'far')
        if y > 150: tree(7.6, y, R.uniform(10, 13), R.uniform(0, 6), 'far')
def znak(x, y, rz):                                                   # французский указатель
    si = mt('zsin', (.01, .07, .30), .4); be = mt('zbel', (.85, .85, .85), .5); se = mt('zser', (.35, .36, .38), .4, 0, .7); z = _hol(x, y)
    e = novoe(lambda: ([cu((s * 1.3, 0, 1.6), (.12, .12, 3.6), se) for s in (-1, 1)], cu((0, 0, 2.95), (3.7, .07, 1.5), be), cu((0, -.02, 2.95), (3.56, .07, 1.36), si), nomer('ALMATY', (-.35, -.07, 3.23), .62, (pi / 2, 0, 0), be), nomer('7 000 km', (-.35, -.07, 2.62), .50, (pi / 2, 0, 0), be), poly([(1.05, -.07, 2.75), (1.25, -.07, 2.75), (1.25, -.07, 3.05), (1.45, -.07, 3.05), (1.15, -.07, 3.45), (.85, -.07, 3.05), (1.05, -.07, 3.05)], [tuple(range(7))], be))); e.location = (x, y, z); e.rotation_euler = (0, 0, rz)
def FR_(car, rect, c, look): a, F, R, m = franc(car, rect=rect, c=c, look=look); polya(c, blizko=70 if not rect else 90); derevnya(-100, 150, 1.0); derevnya(150, 420, 1.3, 5); return F, R
@shot
def n_kol():                                                          # хук: фуры мимо камеры у самой земли, лаванда
    F, R = FR_(40, False, (11.5, -35), (3, 20))
    def st(t): _ed2(F, 30 * t); cam((lin(11.6, 10.8, t), -36 + 6 * t, lin(1.75, 2.2, t)), (lin(2.2, 1.2, t), 2, 4.6), 21, roll=.03)
    return st, .5
@shot
def n_365():                                                          # «фур 365»: от кабины вверх, хвост до горизонта
    F, R = FR_(120, True, (7, -50), (2, 40))
    def st(t): _ed2(F, 14 * t); u = ss(t, 0, .95); cam((lin(6.6, 15, u), lin(-39, -66, u), lin(2.2, 27, u)), (lin(2.4, -4, u), lin(0, 60, u), lin(3.2, 9, u)), 23)
    return st, .5
@shot
def n_tabun():                                                        # вдоль лаванды рядом с колонной, указатель «ALMATY 7 000 km»
    F, R = FR_(40, False, (17.5, -22), (5, 12)); znak(10.4, 1.5, .42)
    def st(t): _ed2(F, 22 * t); cam((lin(17.6, 16.6, t), lin(-21, -5, t), lin(2.9, 4.4, t)), (lin(5.5, 1, t), lin(4, 26, t), 3.6), 21)
    return st, .5
@shot
def n_vozd():                                                         # с воздуха: лаванда, деревня, колонна уходит к холмам; в конце вверх, к облакам
    F, R = FR_(110, True, (10, -30), (-6, 80))
    def st(t): _ed2(F, 26 * t); u = ss(t); w = ss(t, .55, 1.25); cam((lin(26, 2, u), lin(-52, -24, u), lin(12, 40, u) + 14 * w), (lin(-4, -14, u), lin(40, 130, u), lin(6, 4, u) + 40 * w), 22, roll=lin(.05, -.03, u))
    return st, .5
# ---------- чертёж башни для инструкции: ортогональный вид белым, потом линии (instr.py)
def _ch(y0, h, d):
    w = bpy.data.worlds.new('w'); w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (1, 1, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = 1.; sc.world = w; Bsh(mt('belm', (.55, .55, .55), .9), (0, 0, 0), 0)
    def st(t): cam((0, -900, y0), (0, 0, y0), 50); c = CAM[0].data; c.type = 'ORTHO'; c.ortho_scale = h; c.clip_start = d
    return st, 0.
@shot
def r_vid(): return _ch(166, 344, 10)
@shot
def r_noga(): return _ch(44, 104, 10)

@shot
def n_instr():                                                        # большой разворот инструкции на ящике, камера скользит по чертежу, голубь на углу
    light('day', az=-118, el=46); parizh(); b = Bsh(zhelezo(), (0, 0, 0), 0); b.vid(120, net=('e3',)); br = worn('brus2', (.10, .055, .026), rnd=.25); x, y = -6, -262; [cu((x, y + (i - 4) * .165, .80), (1.75, .155, .035), br) for i in range(9)]; cu((x, y, .39), (1.6, 1.35, .77), br); bm = mt('bumi', (.55, .44, .27), .85); b0 = set(sc.objects)
    for s in (-1, 1): b1 = set(sc.objects); pechat(.46, .644, bm, f'{B}/pr6/lis{(s + 1) // 2}.png'); e = empt(set(sc.objects) - b1, 'I'); e.location = (s * .231, 0, .012); e.rotation_euler = (0, -s * .045, 0)
    e = empt([o for o in set(sc.objects) - b0 if o.parent is None], 'IN'); e.location = (x, y - .16, .826); e.rotation_euler = (0, 0, .05); prop('cross_pein_hammer', x - .60, y - .02, .06, .5, z=.818); g = glb('golub', x + .40, y + .30, .25, -2.2, z=.818); g0 = g.rotation_euler.z
    zk = mt('zakl', (.20, .13, .09), .45, 0, .8)
    for i, (a, c) in enumerate(((-.62, -.30), (-.57, -.36), (-.65, -.40), (.58, -.42), (.63, -.36))): me = cyl_(.016, .05, zk) if 'cyl_' in globals() else cu((x + a, y + c, .833), (.03, .06, .03), zk, rz=i * 1.1)
    def st(t): u = ss(t); g.rotation_euler = (.16 * ss(t, .35, .5) * (1 - ss(t, .62, .8)), 0, g0 + .2 * math.sin(t * 5)); w = ss(t, 0, .62); cam((x + lin(-.02, -.10, w) + .30 * ss(t, .5, 1.1), y + lin(-1.22, -.62, w), lin(1.28, 1.70, w)), (x + lin(.02, -.13, w) + .30 * ss(t, .5, 1.1), y + lin(.30, -.13, w), lin(1.02, .83, w)), lin(21, 29, w), 16)
    return st, .32

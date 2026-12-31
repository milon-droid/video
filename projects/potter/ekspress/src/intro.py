"""Интро рубрики про кино: тот же макет, что «Строим заново» (gaillard/src/shots3.py mk), но слова другие, буквы — киношная вывеска с лампочками, вокруг кино и сериалы.
Слова: переменные R1 и R2 (последняя буква R2 — «О», через неё переход)."""
KAM, HLO, TVR = [float(q) for q in os.environ.get('UGLY', '2.5 1.85 0').split()]
R1, R2 = os.environ.get('INTRO', 'ЭТО НЕ/КИНО').split('/')
def disk_(r, dirki, m, d=.03):                                                     # диск с дырками лицом к камере
    cu = bpy.data.curves.new('d', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'; cu.extrude = d; cu.bevel_depth = .008
    for x, y, q in [(0, 0, r)] + dirki:
        s = cu.splines.new('POLY'); s.points.add(47); s.use_cyclic_u = True
        for i in range(48): a = 2 * pi * i / 48; s.points[i].co = (x + q * math.cos(a), y + q * math.sin(a), 0, 1)
    o = link(bpy.data.objects.new('d', cu)); o.rotation_euler = (pi / 2, 0, 0); cu.materials.append(m); return o
def bobina(r, m, plenka, os_m):                                                    # катушка плёнки
    H_ = [(.60 * r * math.cos(a), .60 * r * math.sin(a), .235 * r) for a in np.linspace(0, 2 * pi, 6)[:-1]]
    for y in (-.13, .13): disk_(r, H_ + [(0, 0, .07 * r)], m).location.y = y * r / .42
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r * .86, depth=.20 * r / .42, rotation=(pi / 2, 0, 0)); bpy.context.object.data.materials.append(plenka)
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=r * .15, depth=.32 * r / .42, rotation=(pi / 2, 0, 0)); bpy.context.object.data.materials.append(os_m)
def lampy_(ch, F_, wx, h, x, z, par, t):                                           # лампочки по контуру буквы
    cu = bpy.data.curves.new('l', 'FONT'); cu.body = ch; cu.font = F_; cu.size = 1; cu.fill_mode = 'NONE'; o = link(bpy.data.objects.new('l', cu)); bpy.context.view_layer.update(); f = bpy.data.meshes.new_from_object(o); P = np.array([v.co for v in f.vertices]); a, b = P.min(0), P.max(0)
    cu.offset = -.048; bpy.context.view_layer.update(); me = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o); Q = [((v.co.x - (a[0] + b[0]) / 2) * wx / (b[0] - a[0]), (v.co.y - a[1]) * h / (b[1] - a[1])) for v in me.vertices]; E = {}
    for e in me.edges: i, j = e.vertices; E.setdefault(i, []).append(j); E.setdefault(j, []).append(i)
    seen = set(); T = []
    for s in E:
        if s in seen: continue
        L = [s]; seen.add(s)
        while True:
            n = [q for q in E[L[-1]] if q not in seen]
            if not n: break
            L.append(n[0]); seen.add(n[0])
        L = [Q[i] for i in L] + [Q[s]]; D = np.r_[0, np.cumsum([math.dist(p, q) for p, q in zip(L, L[1:])])]
        if D[-1] < .2: continue
        k = max(3, round(D[-1] / .165))
        for u in np.arange(k) / k * D[-1]: T.append((np.interp(u, D, [p[0] for p in L]), np.interp(u, D, [p[1] for p in L])))
    b0 = set(bpy.data.objects); C = []
    for p in T:
        if all(math.dist(p, q) > .10 for q in C): C.append(p)      # тесные лампочки на узких местах выкинуть
    for p in C: ball_((p[0], -.215, p[1]), (.023,) * 3, 'lmk')
    for q in set(bpy.data.objects) - b0: q.parent = par
def kamera_(pl):                                                                   # своя кинокамера: корпус, две катушки, объектив, штатив (чужая модель была «без заработка»)
    ch = pl('kmk', (.045, .05, .065), .38, .3); st = pl('kms', (.62, .66, .72), .28, .9); zo = pl('kmz', (1, .56, .10), .3, 1); kr = pl('kmr', (.62, .05, .03), .45)
    cyl_ = lambda r, d, p, rot, m: (bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=d, location=p, rotation=rot), bpy.context.object.data.materials.append(m))
    bxx((0, 0, 1.42), (1.15, .52, .80), ch); bxx((0, -.27, 1.42), (1.0, .03, .64), kr); bxx((0, -.29, 1.42), (.80, .03, .10), zo); bxx((-.10, 0, 1.87), (.9, .30, .12), st)
    for x, z, r in ((-.42, 2.36, .50), (.52, 2.30, .44)): g = group(lambda: bobina(r, st, ch, zo)); g.location = (x, 0, z)
    cyl_(.23, .34, (.72, 0, 1.46), (0, pi / 2, 0), st); cyl_(.17, .30, (.98, 0, 1.46), (0, pi / 2, 0), ch); cyl_(.20, .06, (1.12, 0, 1.46), (0, pi / 2, 0), zo); bxx((1.26, 0, 1.46), (.20, .62, .56), ch); cyl_(.09, .36, (-.70, -.05, 1.62), (0, pi / 2, 0), ch)
    cyl_(.035, .30, (-.30, -.40, 1.20), (pi / 2, 0, 0), st); bxx((-.30, -.54, 1.10), (.05, .05, .26), st); cyl_(.045, .16, (-.30, -.62, .98), (pi / 2, 0, 0), kr); cyl_(.24, .14, (0, 0, .97), (0, 0, 0), st)
    for a in (-pi / 2, pi / 6, pi * 5 / 6):
        v = Vector((.72 * math.cos(a), .55 * math.sin(a), -.92)); bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=.05, depth=v.length, location=Vector((0, 0, .93)) + v / 2, rotation=v.to_track_quat('Z', 'Y').to_euler()); bpy.context.object.data.materials.append(zo)
def kinomir(prm, pl, R, wd):                                                       # вместо чудес света — чудеса кино, всё крупное, за лесами
    def at(f, x, y, z, k=1., rz=0, ry=0): g = group(f); g.location = (x, y, z); g.scale = (k,) * 3; g.rotation_euler = (0, ry, rz); return g
    def ekran():                                                                   # экран под открытым небом, на нём обратный отсчёт
        kr = pl('ekr', (.62, .05, .03), .5); gd = pl('ekg', (1, .56, .10), .3, 1); cr = emi('ekc', (1, .86, .62), 1.15); bk = pl('ekb', (.03, .02, .02), .6)
        bxx((0, .10, 1.55), (3.7, .14, 2.35), gd); bxx((0, .02, 1.55), (3.5, .10, 2.15), bk); mesh('ek', [(-1.65, -.04, .57), (1.65, -.04, .57), (1.65, -.04, 2.53), (-1.65, -.04, 2.53)], [(0, 1, 2, 3)], cr, False)
        for r in (.80, .68): bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.014, major_segments=64, location=(0, -.06, 1.55), rotation=(pi / 2, 0, 0)); bpy.context.object.data.materials.append(bk)
        for v in ((3.3, .02), (.02, 1.96)): bxx((0, -.05, 1.55), (v[0], .01, v[1]), bk)
        cu = bpy.data.curves.new('t', 'FONT'); cu.body = '3'; cu.font = bpy.data.fonts.load(f'{B}/M900.ttf'); cu.size = 1.35; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.extrude = .02; o = link(bpy.data.objects.new('t', cu)); o.location = (0, -.10, 1.55); o.rotation_euler = (pi / 2, 0, 0); cu.materials.append(kr)
        for s in (-1, 1): bxx((s * 1.35, .2, -.5), (.12, .12, 2.6), wd); [bxx((s * (2.0 + .16 * i), -.02 - .05 * (i % 2), 1.45), (.17, .10, 2.7), kr) for i in range(3)]
        bxx((0, -.10, 2.86), (4.9, .22, .30), kr); [ball_((-2.3 + i * .23, -.24, 2.86), (.05,) * 3, 'lmk') for i in range(21)]
    at(ekran, .55, 8.2, 4.35, .98)
    at(lambda: kamera_(pl), -2.55, 5.6, 3.05, 1., -.30); lamp((-4.2, 2.6, 6.2), 260, (1, .80, .55), .6); model('hlopushka', .62, .98, .66, 3.045, HLO); model('vedro', 1.75, 2.45, 4.6, 3.05, .3)
    kr = pl('ppk', (1, .90, .66), .8); MT['ppk'] = kr
    for _ in range(90): a = R.uniform(0, 6.3); q = .60 * R.random() ** .5; ball_((2.45 + q * math.cos(a), 4.6 + q * math.sin(a), 4.78 + .34 * (1 - (q / .6) ** 2) + R.uniform(-.05, .05)), (R.uniform(.07, .12),) * 3, 'ppk')
    for n, h, x, y, z, rz in (('tv6', .80, .55, 5.0, 2.05, .2), ('tv7', .85, 1.35, 5.1, 2.05, -.25), ('tv12', .70, .95, 5.1, 2.82, .1), ('telezhka', 1.15, -.35, 4.0, 1.75, -.5)):
        try: model(n, h, x, y, z, rz)
        except Exception as ex: print('вещь', n, ex)
    for x, z, s in ((-3.3, 6.3, .55), (3.2, 6.7, .5)):
        g = group(lambda: bobina(.9, pl('bbs', (.70, .10, .04) if x > 0 else (.10, .22, .46), .4), pl('bbp', (.05, .03, .03), .4), pl('bbo', (1, .56, .10), .3, 1))); g.location = (x, 9.0, z); g.scale = (s,) * 3; g.rotation_euler = (0, .4, .5 * (1 if x < 0 else -1))
    lu = bpy.data.materials.new('luch'); lu.use_nodes = True; T = lu.node_tree; o = next(q for q in T.nodes if q.type == 'OUTPUT_MATERIAL'); em = T.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (1, .86, .60, 1); em.inputs[1].default_value = 1.1; tr = T.nodes.new('ShaderNodeBsdfTransparent'); mx = T.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .20; T.links.new(tr.outputs[0], mx.inputs[1]); T.links.new(em.outputs[0], mx.inputs[2]); T.links.new(mx.outputs[0], o.inputs[0])
    for x, d in ((-1.9, -.32), (2.3, .30)): mesh('lu', [(x - .06, 9.6, 3.2), (x + .06, 9.6, 3.2), (x + d * 5 + .55, 9.6, 9.6), (x + d * 5 - .55, 9.6, 9.6)], [(0, 1, 2, 3)], lu, False)
def _mk():
    t = open(_ga + '/shots3.py').read(); t = t[t.index('@shot\ndef mk():'):]; j = t.find('\n@shot', 10); t = t[:j] if j > 0 else t
    def z(a, b, n=1): nonlocal t; assert t.count(a) >= 1, a[:60]; t = t.replace(a, b, n)
    z("shir = {'С': .74,", "MT['lmk'] = emi('lmk', (1, .74, .34), 4.2); shir = {'Й': .80, 'Т': .70, 'Р': .70, 'И': .80, 'Э': .72, 'Е': .64, 'К': .74, ' ': .30, 'Ы': .92, 'Л': .82, 'Б': .72, 'С': .74,"); z("'О': .86,", "'О': .80,")
    z("(ch, m, x, z, wx, h, t0, vid):\n", "(ch, m, x, z, wx, h, t0, vid):\n        cc = {'r': (.55, .018, .012), 'n': (.012, .05, .20), 't': (.85, .22, .008)}[m[1]]\n")
    z("me.materials.append(MA[m])", "me.materials.append(pl('bk' + m[1], cc, .32)); [setattr(f, 'use_smooth', False) for f in me.polygons]"); z("BU.append((o, x, z, t0, vid, R.uniform(-1, 1))); return o", "BU.append((o, x, z, t0, vid, R.uniform(-1, 1))); lampy_(ch, F_, wx, h, x, z, o, t0); return o")
    z("def ryad(s, z, mats, t0, vid):\n        W_ = [shir[c] for c in s]", "def ryad(s, z, mats, t0, vid):\n        ZH = .82 if vid == 'v' else 1.0; W_ = [shir[c] * (.84 if c == 'О' and vid == 'z' else 1) for c in s]")
    z("            if c != 'О': buk", "            if c == ' ': x += wx + g; continue\n            if c != 'О': buk"); z("ring_(cx, z, .425, .20, mats[i], t, vid)", "ring_(cx, z, .50, .235, mats[i], t, vid)")
    z("BU.append((e, x, z + r0, t0, vid, 0)); return e", "BU.append((e, x, z + r0, t0, vid, 0)); b0 = set(bpy.data.objects); [ball_((.365 * math.cos(a), -.225, .365 * math.sin(a)), (.021,) * 3, 'lmk') for a in np.linspace(0, 2 * pi, 15)[:-1]]; [setattr(o, 'parent', e) for o in set(bpy.data.objects) - b0]; return e")
    i = t.index("    ryad('СТРОИМ'"); k = t.index('\n', i); M_ = "[('kir', 'r'), ('dos', 'n'), ('kam', 't')] * 3"
    t = t[:i] + f"    ma = {M_}; q1 = [c if ch != 'О' else c[1] for c, ch in zip(ma, R1)]; q2 = [c if ch != 'О' else c[1] for c, ch in zip(ma[1:], R2)]; ryad(R1, 1.17, q1, .62, 'v'); ryad(R2, .02, q2, .12, 'z')" + t[k:]
    # «О» верхнего ряда — катушка плёнки
    i = t.index("    for y in (-.17, .17):\n        bpy.ops.mesh.primitive_torus_add(major_radius=.40"); k = t.index("    for o in set(sc.objects) - b0:", i); t = t[:i] + "    bobina(.42, kr1, pl('plk', (.06, .03, .025), .35), gold)\n" + t[k:]
    z("1.02 + .44 + 1.75", "1.17 + .42 + 1.75"); z("BEG.o.location = (wx, 0, wz - .365)", "BEG.o.location = (0, 60, 0)"); z("zc = oz + .425", "zc = oz + .50"); z("(ox + .30 * math.cos(a), .40, zc + .30 * math.sin(a))", "(ox + .36 * math.cos(a), .40, zc + .36 * math.sin(a))")
    # под землёй: вместо кувшина, колонны и шестерни — кассета, телевизор и катушка
    z("g_.location = (-2.05, yk, -1.72)", "g_.location = (0, 80, 0)"); z("g_.location = (-.42, yk + .02, -1.98)", "g_.location = (0, 80, 0)"); z("SH_ = group(shest)", "SH_ = group(lambda: bobina(.42, pl('brz', (.75, .42, .12), .35, 1), pl('plk', (.06, .03, .025), .35), gold))")
    z("podzemka(prm, pl, R, wd, yk, stone_);", "podzemka(prm, pl, R, wd, yk, stone_); model('vhs', .50, -2.12, yk - .12, -1.42, .12, .0).rotation_euler = (0, .28, .1); prop('Television_01', -.40, yk - .02, .80, TVR, z=-2.02); model('ochki', .46, 2.25, yk - .15, -2.62, -.3);")
    z("CH_ = group(lambda: chudesa(prm, pl, R, wd))", "kinomir(prm, pl, R, wd); CH_ = group(lambda: None)")
    z("LU[0].molot(wd)", "LU[0].molot(wd); [prop(n, x_, .62, h_, r_, z=z_) for n, x_, h_, r_, z_ in (('vintage_video_camera', .36, .34, 2.6, 3.045), ('filmstrip_projector_8mm', -1.42, .42, .5, 2.005), ('Megaphone_01', -.12, .20, .6, 3.045), ('boombox', 2.0, .24, .1, 2.005))]; model('kreslo', .62, -.98, .74, 3.045, .5)")
    exec(compile(t, 'mk', 'exec'), globals())
_mk()

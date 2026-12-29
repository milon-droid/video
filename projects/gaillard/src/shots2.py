"""Планы v2: белый камень по фото и покои короля. SHOTS=shots2.py; всё из shots.py доступно."""
exec(open(os.path.dirname(os.environ['SHOTS']) + '/shots.py').read())
MT['wall'] = img('wall', 'white_sandstone_blocks_02', 1 / 3.2, (1.28, 1.24, 1.14), .13, bump=.8); MT['stone'] = img('stone', 'sandstone_cracks', .5, (1.45, 1.55, 1.6), obj=True, bump=.45); MT['top'] = img('top', 'sandstone_cracks', .3, (1.2, 1.25, 1.25))
_y = open(os.path.dirname(os.environ['SHOTS']) + '/../../yurta/src/shots3d.py').read(); exec(_y[_y.index('def fire('):_y.index('DL = []')])
@shot
def w0():                                                                          # белый замок над Сеной, как на снимке с дрона
    day(.8, 8, 36); earth(900); castle()
    def step(t): a = .95 + .35 * t; r = 112 - 14 * t; cam((r * math.cos(a), 10 + r * math.sin(a), 66 - 8 * t), (-10, 4, 2), 25)
    return step, .4
def cyl(x, y, z, r, h, m, n=32): bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=(x, y, z)); o = bpy.context.object; o.data.materials.append(m); return o
def cube(m):
    b = bpy.data.meshes.new('cb'); b.from_pydata([(x, y, z) for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)], [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); b.materials.append(m); return b
bxx = lambda c, s, m, rz=0: (lambda o: (setattr(o, 'location', c), setattr(o, 'scale', s), setattr(o, 'rotation_euler', (0, 0, rz)), o)[-1])(link(bpy.data.objects.new('p', cube(m))))
RI, TH, CEIL = 4.6, 2.6, 5.2                                                         # комната: радиус, толща стены, потолок
def curt(p, q, z0, z1, m, folds=9, amp=.055, gather=1.):                            # занавес складками между двумя точками
    n = folds * 10; d = Vector((q[0] - p[0], q[1] - p[1], 0)); nn = Vector((-d.y, d.x, 0)).normalized(); V = []
    for j in range(12):
        v = j / 11; k = 1 - (1 - gather) * math.sin(pi * min(v * 1.15, 1)) ** 2
        for i in range(n + 1): u = i / n; c = Vector((p[0], p[1], 0)) + d * u * k + nn * amp * math.sin(u * folds * 2 * pi) * (.5 + .5 * v); V.append((c.x, c.y, z1 + (z0 - z1) * v))
    o = mesh('cu', V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(11) for i in range(n)], m)
def chamber():
    sky('kloofendal_48d_partly_cloudy_puresky', 1.1, 75, 5); k = MB(); MT['in'] = img('in', 'white_sandstone_blocks_02', 1 / 2.4, (1.02, .98, .90), .12, bump=.9); MT['fl'] = img('fl', 'sandstone_cracks', .30, (1.05, 1.0, .90), .25, bump=.35); wd = img('wd', 'medieval_wood', .5, (.85, .68, .52), .2, obj=True); vel = img('vel', 'velour_velvet', 1.2, (1.5, .16, .13), .1, obj=True, bump=.3); gold = _mat('gold', .35, (.75, .48, .13), 1)[0]; dark = _mat('sut', .95, (.03, .024, .02))[0]
    n = 96; OP = [(-pi / 2, .62, 0, 2.7), (.55, .62, 1.05, 3.5), (2.45, .62, 1.05, 3.5)]                       # проёмы: дверь, два окна (угол, полуширина м, низ, верх)
    def hole(a):
        for i, (c, w, lo, hi) in enumerate(OP):
            d = (a - c + pi) % (2 * pi) - pi
            if abs(d) * RI < w: s = abs(d) * RI / w; return lo, hi - .55 + .55 * math.sqrt(max(1 - s ** 2, 0))
    P = lambda a, r, z: (r * math.cos(a), r * math.sin(a), z)
    for i in range(n * 12):
        a0, a1 = 2 * pi * i / (n * 12), 2 * pi * (i + 1) / (n * 12); hl = hole((a0 + a1) / 2)
        for z0, z1 in ([(0, CEIL)] if not hl else [(0, hl[0]), (hl[1], CEIL)]):
            if z1 - z0 > .01:
                for r in (RI, RI + TH): k.q('in', [P(a0, r, z0), P(a1, r, z0), P(a1, r, z1), P(a0, r, z1)], [(a0 * r, z0), (a1 * r, z0), (a1 * r, z1), (a0 * r, z1)])
        if hl: [k.q('in', [P(a0, RI, z), P(a1, RI, z), P(a1, RI + TH, z), P(a0, RI + TH, z)], [(a0 * RI, 0), (a1 * RI, 0), (a1 * RI, TH), (a0 * RI, TH)]) for z in hl if z > .01]
    for c, w, lo, hi in OP:
        for s in (-1, 1): a = c + s * w / RI; k.q('in', [P(a, RI, lo), P(a, RI + TH, lo), P(a, RI + TH, hi - .55), P(a, RI, hi - .55)], [(0, lo), (TH, lo), (TH, hi - .55), (0, hi - .55)])
    k.q('fl', [P(2 * pi * i / 64, RI + TH + 2, 0) for i in range(64)], [(3.5 * math.cos(2 * pi * i / 64), 3.5 * math.sin(2 * pi * i / 64)) for i in range(64)]); k.done()
    [bxx((x, 0, CEIL - .16), (.26, 2 * math.sqrt(max(RI ** 2 - x * x, 0)) + .3, .32), wd) for x in np.arange(-4, 4.1, 1.0)]; [bxx((0, y, CEIL + .04), (2 * RI, .30, .06), wd) for y in np.arange(-4.5, 4.6, .31)]
    # камин: оштукатуренный колпак (штукатурка для каминов есть в счёте 1198 г.)
    ca = pi / 2 + .28; F = link(bpy.data.objects.new('fp', None)); F.location = P(ca, RI - .05, 0); F.rotation_euler = (0, 0, ca - pi / 2); pl = _mat('pls', .9, (.72, .66, .55))[0]; O0 = set(sc.objects)
    [bxx((s * .92, -.32, .75), (.28, .64, 1.5), M('stone')) for s in (-1, 1)]; bxx((0, -.36, 1.58), (2.3, .78, .22), M('stone')); mesh('hd', [(-1.1, -.72, 1.69), (1.1, -.72, 1.69), (1.1, .05, 1.69), (-1.1, .05, 1.69), (-.5, -.12, CEIL), (.5, -.12, CEIL), (.5, .05, CEIL), (-.5, .05, CEIL)], [(0, 1, 5, 4), (1, 2, 6, 5), (3, 0, 4, 7)], pl, False); bxx((0, .02, .75), (1.6, .05, 1.5), dark); bxx((0, -.4, .04), (2.3, 1.1, .08), M('stone')); lg = _mat('log', .95, (.10, .055, .03))[0]; [rod((-.4, -.2 - .12 * i, .16), (.4, -.16 - .12 * i, .18), .06, lg) for i in (0, 1)]; rod((-.3, -.3, .28), (.34, -.16, .30), .055, lg)
    for o in set(sc.objects) - O0: o.parent = F
    fw = F.matrix_basis @ Vector((0, -.25, .18)); lamp(tuple(F.matrix_basis @ Vector((0, -1.0, .8))), 170, (1, .48, .17), .25)
    # ложе: рама, балдахин, занавеси, меховое покрывало
    O0 = set(sc.objects); E = link(bpy.data.objects.new('bd', None)); W_, L_ = 1.95, 2.35; [bxx((s * W_ / 2, y, 1.35), (.11, .11, 2.7), wd) for s in (-1, 1) for y in (0, -L_)]; bxx((0, -L_ / 2, .32), (W_, L_, .34), wd); bxx((0, .02, .95), (W_, .08, 1.1), wd); [bxx((0, y, 2.66), (W_ + .16, .09, .14), wd) for y in (0, -L_)]; [bxx((s * W_ / 2, -L_ / 2, 2.66), (.09, L_ + .16, .14), wd) for s in (-1, 1)]; bxx((0, -L_ / 2, 2.72), (W_ + .1, L_ + .1, .03), vel)
    lin = _mat('lin', .9, (.80, .75, .64))[0]; fur = _mat('fur', 1, (.30, .19, .11))[0]
    def soft(c, s, m, sub=3): bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = s; b = o.modifiers.new('b', 'SUBSURF'); b.levels = b.render_levels = sub; b.subdivision_type = 'CATMULL_CLARK'; o.data.materials.append(m); [setattr(e, 'crease', .0) for e in ()]; [setattr(p, 'use_smooth', True) for p in o.data.polygons]; return o
    bxx((0, -L_ / 2, .58), (W_ - .12, L_ - .12, .22), lin); [soft((s * .42, -.34, .84), (.86, .55, .34), lin) for s in (-1, 1)]; fm, FT, fb = _mat('furm', 1, (.23, .135, .07)); ns = FT.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 60; ns.inputs['Detail'].default_value = 6; cr = FT.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .35; cr.color_ramp.elements[0].color = (.07, .038, .02, 1); cr.color_ramp.elements[1].position = .7; cr.color_ramp.elements[1].color = (.42, .27, .15, 1); FT.links.new(ns.outputs[0], cr.inputs[0]); FT.links.new(cr.outputs[0], fb.inputs['Base Color']); bp = FT.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 1; bp.inputs['Distance'].default_value = .03; FT.links.new(ns.outputs[0], bp.inputs['Height']); FT.links.new(bp.outputs[0], fb.inputs['Normal'])
    nx, ny = 60, 40; hw = W_ / 2 + .03; V = []                                      # покрывало лежит и свисает складками
    for iy in range(ny + 1):
        for ix in range(nx + 1):
            u = (ix / nx - .5) * (2 * hw + .9); y = -.85 - (iy / ny) * (L_ - .85 + .02); ov = max(abs(u) - hw, 0); x = math.copysign(min(abs(u), hw + .03 * math.sin(y * 16)), u); V.append((x, y, .76 - ov + .035 * noise.noise(Vector((u * 2.4, y * 2.4, 3))) - .05 * max(abs(x) / hw - .9, 0) * 10 * .3))
    mesh('fur', V, [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(ny) for i in range(nx)], fm)
    curt((-W_ / 2, -.1), (-W_ / 2, -L_ + .05), .12, 2.6, vel, 8, gather=.42); curt((W_ / 2, -.1), (W_ / 2, -L_ + .05), .12, 2.6, vel, 8, gather=.42); curt((-W_ / 2, .0), (W_ / 2, .0), .5, 2.6, vel, 10, .03)
    for s, (a, b) in ((0, ((-W_ / 2, -L_), (W_ / 2, -L_))), (1, ((-W_ / 2, 0), (-W_ / 2, -L_))), (2, ((W_ / 2, 0), (W_ / 2, -L_)))): curt(a, b, 2.36, 2.66, vel, 7, .02); d = Vector((b[0] - a[0], b[1] - a[1], 0)); rod((a[0], a[1] - (.05 if not s else 0), 2.37), (b[0], b[1] - (.05 if not s else 0), 2.37), .018, gold)
    for o in set(sc.objects) - O0:
        if o is not E and not o.parent: o.parent = E
    ba = pi - .35; E.location = P(ba, RI - .45, 0); E.rotation_euler = (0, 0, ba - pi / 2)
    prop('treasure_chest', *P(ba + .62, 2.9, 0)[:2], .62, ba + .3, z=0); prop('GothicCabinet_01', *P(-.35, RI - .35, 0)[:2], 2.1, -.35 - pi / 2, z=0); TB = link(bpy.data.objects.new('tb', None)); q0 = set(sc.objects); [bxx((0, (i - 1.5) * .20, .76), (1.5, .19, .055), wd) for i in range(4)]; [rod((s * .55 + d * .0, d * .36, 0), (s * .55, d * .10, .74), .04, wd) for s in (-1, 1) for d in (-1, 1)]; [bxx((s * .55, 0, .70), (.09, .62, .07), wd) for s in (-1, 1)]
    for o in set(sc.objects) - q0: o.parent = TB
    TB.location = (1.35, .05, 0); TB.rotation_euler = (0, 0, .5); prop('wooden_stool_01', .75, -.75, .48, .4, z=0); prop('brass_goblets', .85, -.1, .22, .3, z=.78); prop('wooden_candlestick', 1.35, .1, .34, 0, z=.78); lamp((1.35, .1, 1.25), 14, (1, .6, .28), .03); prop('kite_shield', *P(1.12, RI - .12, 0)[:2], 1.05, 1.12 - pi / 2, z=2.0); prop('antique_estoc', *P(-1.02, RI - .2, 0)[:2], 1.2, 0, z=.1)
    prop('lantern_chandelier_01', 0, .2, 1.0, 0, z=CEIL - 1.75); lamp((0, .2, CEIL - 1.5), 60, (1, .66, .36), .3)
    m, T, b = _mat('ru', .95); im_ = T.nodes.new('ShaderNodeTexImage'); im_.image = tex(os.path.dirname(os.environ['SHOTS']) + '/../assets/tex/kover.png', True); T.links.new(im_.outputs[0], b.inputs['Base Color']); ru = mesh('rug', [(-1.5, -1.05, 0), (1.5, -1.05, 0), (1.5, 1.05, 0), (-1.5, 1.05, 0)], [(0, 1, 2, 3)], m, False, [(0, 0), (1, 0), (1, 1), (0, 1)]); ru.location = (-.35, -.35, .015); ru.rotation_euler = (0, 0, .35); fr = _mat('fr', .9, (.70, .58, .36))[0]; [rod(tuple(ru.matrix_basis @ Vector((s * 1.5, y, .0))), tuple(ru.matrix_basis @ Vector((s * 1.6, y + .01, .0))), .008, fr) for s in (-1, 1) for y in np.arange(-1.0, 1.01, .05)]
    for c, w, lo, hi in OP[1:]: a = link(bpy.data.objects.new('ar', bpy.data.lights.new('ar', 'AREA'))); a.data.size = 1.3; a.data.energy = 260; a.data.color = (.86, .93, 1); a.location = P(c, RI + TH * .8, 2.4); a.rotation_euler = (pi / 2, 0, c + pi / 2); a.visible_camera = False
    return fw
@shot
def pk():                                                                          # вход: из темноты через толщу стены, взгляд сверху вниз по комнате
    fw = chamber(); G = Re(); LB.H = lambda x, y: 0.
    def step(t):
        fire(tuple(fw), G, t); p = [(.0, -8.6, 1.7), (0, -5.0, 1.75), (.25, -3.6, 3.0), (1.5, -2.9, 3.9)]; q = [(0, 0, 1.7), (0, 1, 1.7), (-.6, 1.5, 1.4), (-1.6, 1.2, .9)]; u = ss(t) * 3; i = min(int(u), 2); cam(add(mix(p[i], p[i + 1], u - i), hand(t, .3)), mix(q[i], q[i + 1], u - i), 21, None)
    return step, .75
exec(open(os.path.dirname(os.environ['SHOTS']) + '/lyudi.py').read())
@shot
def tl():                                                                          # проба людей
    day(.8, -140, 40); LB.H = globals()['H'] = lambda x, y: 0.; mesh('gr', [(-30, -30, 0), (30, -30, 0), (30, 30, 0), (-30, 30, 0)], [(0, 1, 2, 3)], M('stone'), False)
    P = [digp(.0), digp(.5), digp(.72), walkp(.0), walkp(.25), walkp(.6)]
    for i, p in enumerate(P): m = Man('robe', (i - 2.5) * 1.15, 0, 0, .5, i, **p); i < 3 and m.hold(pick(), 1)
    for i, p in enumerate([dict(), walkp(.2), dict(sh=(2.6, 2.4), el=(.2, .3), hip=(.9, .1), knee=(1.2, .2)), dict(lean=.5, sh=(.5, .5), el=(1, 1), knee=(1.2, 1.2), hip=(1.1, 1.1), dz=-.35)]): Man('archer', (i - 2.5) * 1.15, 1.6, 0, .4, i, **p)
    A = Army([(-2 + i * .9, 3.4 + j * 1.1) for i in range(5) for j in range(3)])
    def step(t): A.step(t); cam((3.5, -5.5, 1.8), (-.6, 3, 1.0), 34)
    return step, .5

"""Три 3D-кадра (Blender Cycles), всё новое, кроме модели машины и фигуры Алихана.
blender -b --python tri3d.py -- <kabel|terminal|taksi> <папка> <кадры через запятую|a-b> [pct] [samples]   (кадр 0…35, 15 к/с)"""
import sys, os, math; H0 = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, H0 + '/../../p4v43/src'); from world import *
A = sys.argv[sys.argv.index('--') + 1:]; NM, OUT, FR = A[:3]; PCT = int(A[3]) if len(A) > 3 else 25; SMP = int(A[4]) if len(A) > 4 else 24; R = random.Random(3); cur = lambda o, f, v, i=-1: None
FL = [int(q) for q in FR.split(',')] if '-' not in FR else list(range(int(FR.split('-')[0]), int(FR.split('-')[1]) + 1)); sm = lambda x: max(0, min(1, x)) ** 2 * (3 - 2 * max(0, min(1, x))); scn = reset()
def putph(name, x, y, z=0, rot=0, s=1.):
    b0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH}/mod/{name}/{name}.gltf'); e = link(bpy.data.objects.new(name, None)); N = [o for o in bpy.data.objects if o not in b0 and o != e]
    for o in N:
        if o.parent is None: o.parent = e
    e.location = (x, y, z); e.rotation_euler[2] = rot; e.scale = (s, s, s); return e
def ico(r, sub, mat, amp=.25, seed=0, sc=(1, 1, 1)):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r); o = bpy.context.object
    for v in o.data.vertices: n = noise.noise(v.co * (1.7 / r) + Vector((seed * 7.1, 0, 0))) + .5 * noise.noise(v.co * (4 / r) + Vector((0, seed * 3.3, 0))); v.co *= 1 + amp * n; v.co = Vector((v.co.x * sc[0], v.co.y * sc[1], v.co.z * sc[2]))
    o.data.materials.append(mat); o.data.polygons.foreach_set('use_smooth', [sub > 2] * len(o.data.polygons)); d = o.data; bpy.data.objects.remove(o); return d
def tube(P, r, mat, n=28, name='t', rib=0):
    v = []; f = []; m = len(P)
    for i, p in enumerate(P):
        t = (Vector(P[min(m - 1, i + 1)]) - Vector(P[max(0, i - 1)])).normalized(); a = t.cross(Vector((0, 0, 1)) if abs(t.z) < .95 else Vector((0, 1, 0))).normalized(); b = t.cross(a)
        for j in range(n): q = j / n * 2 * math.pi; rr = r * (1 + rib * (.5 + .5 * math.sin(q * 9 + i * .55))); v.append(tuple(Vector(p) + a * math.cos(q) * rr + b * math.sin(q) * rr))
    for i in range(m - 1):
        for j in range(n): f.append((i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j))
    return mesh(name, v, f, mat, None, True)
def kabel():
    """камера в земле: разрез почвы, корни, кабель, сверху бьёт лопата"""
    soil = pbr('soil', 'dry_decay_leaves', 1.3, tint=(.62, .42, .30), bump=1., dark=.8); n = 150; v = []; f = []
    for j in range(n):
        for i in range(n):
            x, z = (i / (n - 1) - .5) * 3.4, -1.7 + j / (n - 1) * 2.1; p = Vector((x, z, 0)); dug = math.exp(-((x - .12) / .30) ** 2) * sm((z + .75) / .7); y = .62 + .10 * noise.noise(p * 2.2) + .07 * noise.noise(p * 6) + .035 * noise.noise(p * 17) + .55 * dug + .5 * sm((-.55 - z) / .8) * -1 * .55; v.append((x, y, z))
    for j in range(n - 1):
        for i in range(n - 1): a = j * n + i; f.append((a, a + 1, a + n + 1, a + n))
    mesh('wall', v, f, soil, None, True); grass_top = pbr('gr', 'leafy_grass', .9, bump=.8, dark=.8)
    CL = [ico(1, 2, soil, .5, i) for i in range(5)]; ST = [ico(1, 3, pbr('st', 'aerial_grass_rock', 2., bump=.6, dark=.9), .35, i + 9) for i in range(3)]
    for _ in range(620): x, z = R.uniform(-1.6, 1.6), R.uniform(-1.6, .30); s = .012 + .05 * R.random() ** 3; o = put(R.choice(CL if R.random() < .82 else ST), x, .60 + .02 * R.random() - .30 * sm((-.55 - z) / .8) + .5 * math.exp(-((x - .12) / .30) ** 2) * sm((z + .75) / .7), z, R.random() * 6, s); o.rotation_euler[0] = R.random() * 6
    for _ in range(420): x, y = R.uniform(-1.3, 1.3), R.uniform(-.5, .5); s = .015 + .055 * R.random() ** 2.4; o = put(R.choice(CL), x, y, -.95 + .03 * R.random() + .10 * abs(x), R.random() * 6, s); o.rotation_euler[1] = R.random() * 6
    root = pbr('root', 'bark_brown_02', 6., dark=.9, tint=(1.1, .8, .6)); S = []
    for k in range(26):
        x, z = R.uniform(-1.5, 1.5), .34; y = .52 + .1 * R.random(); d = Vector((R.uniform(-.5, .5), -.25 * R.random(), -1)).normalized(); P = []; rad = R.uniform(.007, .024); L = R.randint(10, 22)
        if abs(x - .12) < .28: continue
        for i in range(L): P.append((x, y, z, rad * (1 - i / L) ** .7)); d = (d + Vector((R.gauss(0, .28), R.gauss(-.02, .12), R.gauss(0, .10)))).normalized(); x += d.x * .06; y += d.y * .06; z += d.z * .06
        S.append(P)
    curve(S, 1, root, 'roots', 3); g = flat('blade', (.20, .22, .05), .5); gl = flat('blade2', (.55, .38, .08), .5); V = []; F = []; V2 = []; F2 = []
    for _ in range(4200):
        x = R.uniform(-1.7, 1.7); y = R.uniform(.45, 1.6); h = R.uniform(.10, .34); lx, ly = R.gauss(0, .07), R.gauss(-.04, .07); w = R.uniform(.004, .009); vv, ff = (V, F) if R.random() < .55 else (V2, F2)
        if abs(x - .12) < .30: continue
        i = len(vv); z = .33; vv += [(x - w, y, z), (x + w, y, z), (x + lx * .4 + w * .7, y + ly * .4, z + h * .55), (x + lx * .4 - w * .7, y + ly * .4, z + h * .55), (x + lx, y + ly, z + h)]; ff += [(i, i + 1, i + 2, i + 3), (i + 3, i + 2, i + 4)]
    mesh('g1', V, F, g); mesh('g2', V2, F2, gl); rect(-3, 3, .58, 6, .325, soil)
    jk = M('jacket'); nn = jk.n('ShaderNodeTexNoise', {'Scale': 40., 'Detail': 5.}).outputs[0]; jk.set(Base_Color=jk.mix(jk.ramp(nn, .45, .62), (.010, .011, .015, 1), (.05, .036, .026, 1)), Roughness=.46, Normal=jk.n('ShaderNodeBump', {'Height': nn, 'Strength': .25, 'Distance': .004}).outputs[0]); cop = M('cop').set(Base_Color=(.72, .27, .10, 1), Metallic=1., Roughness=.28).m; K = lambda u: (-1.7 + 3.4 * u, .02 + .10 * math.sin(u * 5), -.62 + .06 * math.sin(u * 4 + .6)); cut = .52
    tube([K(u / 60 * (cut - .02)) for u in range(61)], .105, jk.m, 40, 'c1', .05); tube([K(cut + .035 + u / 60 * (.97 - cut)) for u in range(61)], .105, jk.m, 40, 'c2', .05); P0 = [K(cut - .04 + u / 20 * .035) for u in range(21)]; tube(P0, .084, cop, 40, 'cop1'); tube([K(cut + .02 + u / 20 * .03) for u in range(21)], .084, cop, 40, 'cop2')
    FO = []; FB = []; COL = [(.10, .85, 1), (1, .62, .08), (.25, 1, .45), (1, .18, .42), (.75, .8, 1)]
    for i in range(34):
        a = R.random() * 6.28; q = .062 * math.sqrt(R.random()); s0 = K(cut - .006); d = Vector((1, R.gauss(0, .55) - .25, R.gauss(.1, .6))).normalized(); p = Vector(s0) + Vector((0, math.cos(a) * q, math.sin(a) * q)); P = [tuple(p)]
        for j in range(12): d = (d + Vector((R.gauss(0, .16), R.gauss(0, .16), R.gauss(-.03, .16)))).normalized(); p = p + d * R.uniform(.012, .021); P.append(tuple(p))
        c = COL[i % 5]; m = bpy.data.materials.get(f'fb{i % 5}') or flat(f'fb{i % 5}', c, .3, 0, 4.); tube(P, .0032, m, 6, 'fib'); FB.append(m); e = orb(P[-1], .0050, c, 34)
    CEL = tube([K(cut - .05 + u / 30 * .12) for u in range(31)], .1055, jk.m, 40, 'cel', .05); FO += [o for o in bpy.data.objects if o.name.startswith(('cop', 'fib', 'orb', 'Sphere'))]
    glow_ = lamp('POINT', K(cut + .01), None, 1.6, (.35, .8, 1), .05)
    st = M('steel'); gg = st.n('ShaderNodeTexCoord').outputs['Object']; a1 = st.n('ShaderNodeTexNoise', {'Vector': gg, 'Scale': 9., 'Detail': 9., 'Roughness': .68}).outputs[0]; a2 = st.n('ShaderNodeTexNoise', {'Vector': gg, 'Scale': 70., 'Detail': 4.}).outputs[0]; st.set(Base_Color=st.mix(st.ramp(a1, .52, .64), (.42, .46, .52, 1), (.20, .085, .035, 1)), Metallic=.6, Roughness=.38, Normal=st.n('ShaderNodeBump', {'Height': st.mix(.5, a1, a2), 'Strength': .35, 'Distance': .004}).outputs[0]); st = st.m; e = bpy.data.objects.new('lop', None); link(e); n = 26; v = []; f = []
    for j in range(n):
        t = j / (n - 1); w = .165 * (1 if t < .55 else math.sqrt(max(0, 1 - ((t - .55) / .45) ** 2.2))); 
        for i in range(n): s = i / (n - 1) * 2 - 1; v.append((s * w, .045 * (1 - s * s) + .05 * (1 - t) ** 2, .46 * (1 - t)))
    for j in range(n - 1):
        for i in range(n - 1): a = j * n + i; f.append((a, a + 1, a + n + 1, a + n))
    bl = mesh('bl', v, f, st, None, True); mo = bl.modifiers.new('s', 'SOLIDIFY'); mo.thickness = .007; bl.parent = e; wd = pbr('wd', 'oak_veneer_01', 2., bump=.3, dark=.8); h = tube([(0, .05, .40 + .06 * i) for i in range(24)], .021, wd, 20); h.parent = e; so = tube([(0, .05, .36 + .02 * i) for i in range(9)], .029, st, 20); so.parent = e
    FLY = []
    for i in range(46): o = put(R.choice(CL), 0, 0, 0, 0, .010 + .03 * R.random() ** 2); FLY.append((o, R.uniform(-1, 1), R.uniform(-.9, .1), R.uniform(.5, 2.2), R.random() * 6, R.uniform(-.1, .1)))
    sky('the_sky_is_on_fire', .55, 1.9, (1, .92, .85)); lamp('SPOT', (.7, 3.2, 2.6), (.05, .3, -.5), 900, (1, .62, .32), .12, 40, .6); lamp('AREA', (-1.6, -1.8, .4), (0, .2, -.6), 16, (.40, .60, 1), 1.6); lamp('AREA', (1.4, -.9, -1.3), (.1, .2, -.5), 5, (.3, .75, 1), .8); lamp('SPOT', (-.9, -1.5, .75), (.13, .0, -.25), 95, (.75, .86, 1), .15, 34, .7); lamp('AREA', (.2, -1.6, -.2), (.1, .3, -.6), 9, (1, .72, .5), 1.2); fog(.045, (-1.7, 1.7, -.9, 1.7, -1.1, 1.9), .6, (1, .86, .72)); 
    BC = {}
    def kadr(k):
        u = k / 35; hit = 9; s = k / hit; z = (.30 * (1 - sm(s)) - .505) if k <= hit else -.505 + .012 * math.exp(-(k - hit) / 2) * math.sin((k - hit) * 2.4); e.location = (.13, .0, z); e.rotation_euler = (-.16, .10 * (1 - sm(s)), .12); CEL.hide_render = k >= hit; [setattr(o, 'hide_render', k < hit) for o in FO]; t = max(0, (k - hit) / 15); fl = 1 if k < hit else max(.0, math.exp(-t * 2.6) * (.45 + .55 * (math.sin(k * 2.9) > -.1)))
        for m in FB + [bpy.data.materials[x.name] for x in bpy.data.materials if x.name.startswith('orb')]:
            for nd in m.node_tree.nodes:
                if nd.type == 'BSDF_PRINCIPLED': q0 = BC.setdefault(m.name, tuple(nd.inputs['Base Color'].default_value)); nd.inputs['Base Color'].default_value = (*[v * (.10 + .9 * fl) for v in q0[:3]], 1)
                if nd.type == 'BSDF_PRINCIPLED': nd.inputs['Emission Strength'].default_value = (4 if m.name.startswith('fb') else 14) * (.004 + .996 * fl)
                if nd.type == 'EMISSION': nd.inputs[1].default_value = 14 * (.004 + .996 * fl)
        glow_.data.energy = (k >= hit) * 1.6 * (.05 + fl) + (26 if k in (hit, hit + 1) else 0)
        for o, vx, vy, vz, a, y0 in FLY: o.location = (.13 + vx * t * .8, y0 + vy * t * .6, -.50 + vz * t - 2.4 * t * t) if k >= hit else (0, 5, -5); o.rotation_euler = (a + t * 7, a * 2 + t * 5, 0)
        sh = .014 * math.exp(-max(0, k - hit) / 3) * (k >= hit); cam((-.30 + .26 * u + sh * math.sin(k * 5), -1.42 + .22 * u, -.80 + .05 * u + sh * math.cos(k * 7)), (.10, .15, -.34 - .06 * u), 40, (.08, -.02, -.56), 2.2, -.05 + .05 * u)
    return kadr, -.15
def terminal():
    """прилавок ночью: терминал пишет «НЕТ СВЯЗИ», рядом последние монеты"""
    top = pbr('top', 'wood_table_001', 1.6, bump=.35, dark=.65); rect(-3, 3, -1.2, 1.1, 0, top); box(-3, 3, -1.25, -1.2, -.4, .0, top); bk = pbr('bk', 'dark_wooden_planks', .8, dark=.5); rect(-6, 6, 1.1, 6, -.6, bk); mesh('wl', [(-6, 5, -1), (6, 5, -1), (6, 5, 4), (-6, 5, 4)], [(0, 1, 2, 3)], pbr('pw', 'worn_plaster_wall', .5, dark=.5, tint=(.8, .65, .6))); lamp('AREA', (-1.5, 3.5, 2), (-1, 5, .6), 60, (1, .55, .28), .6)
    bd = flat('bd', (.018, .020, .026), .34); g2 = flat('g2', (.055, .06, .075), .42); e = link(bpy.data.objects.new('term', None)); par = lambda o: (setattr(o, 'parent', e), o)[1]
    par(box(-.085, .085, -.20, .16, .0, .050, bd, 'b', .016)); par(box(-.079, .079, .015, .150, .045, .062, g2, 'b', .008)); FONT = bpy.data.fonts.load('/home/user/video/fonts/Inter-Black.otf'); scr = M('scr'); ga = scr.n('ShaderNodeNewGeometry'); wv = scr.n('ShaderNodeTexNoise', {'Vector': ga.outputs['Position'], 'Scale': 6.}).outputs[0]; scr.set(Base_Color=(.01, .01, .02, 1), Emission_Color=scr.mix(wv, (.55, .02, .03, 1), (.95, .10, .08, 1)), Emission_Strength=1.1, Roughness=.25); par(box(-.070, .070, .028, .140, .0625, .0632, scr.m, 's'))
    def txt(t, x, y, z, s, mt): c = bpy.data.curves.new(t, 'FONT'); c.body = t; c.size = s; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.font = FONT; c.materials.append(mt); o = link(bpy.data.objects.new(t, c)); o.location = (x, y, z); return par(o)
    wt = flat('wt', (1, .93, .9), .4, 0, 6.); txt('НЕТ', 0, .104, .0637, .038, wt); txt('СВЯЗИ', 0, .066, .0637, .034, wt)
    for j in range(4):
        for i in range(3): par(box(-.066 + i * .046, -.026 + i * .046, -.030 - j * .036, -.004 - j * .036, .050, .058, g2 if j < 3 else flat(f'k{i}', [(.6, .03, .03), (.75, .45, .03), (.04, .45, .12)][i], .4), 'key', .005)); (txt('123456789'[j * 3 + i], -.046 + i * .046, -.017 - j * .036, .0584, .017, flat('dg', (.75, .78, .85), .5)) if j < 3 else 0)
    e.rotation_euler = (.0, 0, -.28); e.location = (.02, 0, .012); par(box(-.080, .080, .145, .21, .0, .075, bd, 'pr', .02)); wh = pbr('pap', 'beige_wall_001', 3., tint=(1.5, 1.5, 1.5), bump=.1); wh = flat('pap2', (.82, .80, .76), .7); P = [(0, .19 - .02 * math.sin(i / 14 * 1.5), .07 + .11 * i / 14) for i in range(15)]; v = [(x, p[1] + .030 * (i / 14) ** 2, p[2]) for i, p in enumerate(P) for x in (-.028, .028)]; par(mesh('rc', v, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(14)], wh, None, True))
    au = M('au').set(Base_Color=(.80, .55, .22, 1), Metallic=1., Roughness=.30).m; ag = M('ag').set(Base_Color=(.70, .71, .74, 1), Metallic=1., Roughness=.30).m
    def moneta(x, y, z, r, mt, rx=0, ry=0):
        bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=.0024, vertices=72, location=(x, y, z)); o = bpy.context.object; o.rotation_euler = (rx, ry, R.random() * 6); o.data.materials.append(mt); b = o.modifiers.new('b', 'BEVEL'); b.width = .0006; b.segments = 2
        for q in (.86, .5): bpy.ops.mesh.primitive_torus_add(major_radius=r * q, minor_radius=.0006, location=(0, 0, .0012), major_segments=60, minor_segments=8); t = bpy.context.object; t.data.materials.append(mt); t.parent = o
        return o
    for i, (x, y, n) in enumerate([(-.20, -.10, 6), (-.155, -.15, 3), (-.245, -.165, 2)]):
        for k in range(n): moneta(x + R.gauss(0, .0016), y + R.gauss(0, .0016), .0014 + k * .0025, .0145, au if i != 1 else ag)
    for x, y, r in [(-.11, -.19, .013), (-.30, -.10, .0145), (.16, -.24, .013), (-.19, -.235, .0145)]: moneta(x, y, .0014, r, R.choice((au, ag)))
    roll = moneta(0, 0, 0, .0145, au); putph('potted_plant_04', .55, .55, 0, 0, 1.); putph('coffee_table_round_01', -1.6, 3.2, -.6, 0, 1.); putph('hanging_industrial_lamp', .35, 2.2, 1.0, 0, .9); putph('modern_wooden_cabinet', 1.7, 4.2, -.6, 0, 1.)
    for i in range(26): orb((R.uniform(-2.6, 2.6), R.uniform(2.6, 4.8), R.uniform(.1, 2.0)), R.uniform(.012, .03), R.choice([(1, .55, .2), (1, .72, .35), (.4, .6, 1)]), R.uniform(10, 26))
    sky('rogland_clear_night', .25); lamp('AREA', (-.9, .8, 1.0), (0, 0, 0), 22, (1, .66, .40), .5); lamp('AREA', (1.0, -.7, .8), (0, 0, .05), 11, (.40, .58, 1), .7); lamp('AREA', (-.8, -1.0, .5), (-.15, -.1, 0), 4, (1, .8, .6), .4); lamp('SPOT', (.35, 2.2, 1.0), (.3, 1.6, 0), 60, (1, .6, .3), .05, 90, .6); rl = lamp('POINT', (.03, .07, .14), None, .10, (1, .10, .08), .06); fog(.10, (-3, 3, -1.2, 4.9, 0, 2.2), .4, (1, .9, .8))
    def kadr(k):
        u = k / 35; on = 1.0 if (k // 5) % 2 == 0 or k > 22 else .35; next(n for n in scr.m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = on; rl.data.energy = .10 * on / 1.5; q = min(1, k / 24); a = q * 5.2; x = .30 - .40 * q; y = -.31 + .10 * q * q; w = max(0, (k - 21) / 14); tl = math.pi / 2 * (1 - (0 if k < 21 else min(1, w * 1.05))) + (.22 * math.sin(k * 2.6) * w * (1 - w)); roll.location = (x, y, max(.0014, .0145 * math.sin(tl))); roll.rotation_mode = 'XYZ'; roll.rotation_euler = (tl, a * 6 if k < 21 else 0, -.24)
        cam((-.40 + .17 * u, -.80 + .10 * u, .36 - .03 * u), (-.03, .02 + .02 * u, .045), 44, (.0, .02, .06), 3.2, .05 - .08 * u)
    return kadr, .35
def taksi():
    """зимняя ночь: Алихан в свете фар посреди пустой улицы, вокруг тёмные дома"""
    snow = M('snow'); g = snow.n('ShaderNodeNewGeometry'); n1 = snow.n('ShaderNodeTexNoise', {'Vector': g.outputs['Position'], 'Scale': 1.3, 'Detail': 8., 'Roughness': .62}).outputs[0]; n2 = snow.n('ShaderNodeTexNoise', {'Vector': g.outputs['Position'], 'Scale': 60., 'Detail': 3.}).outputs[0]; snow.set(Base_Color=snow.mix(n1, (.50, .56, .70, 1), (.80, .84, .92, 1)), Roughness=.62, Subsurface_Weight=.25, Subsurface_Scale=.05, Normal=snow.n('ShaderNodeBump', {'Height': snow.mix(.3, n1, n2), 'Strength': .6, 'Distance': .08}).outputs[0]); n = 260; v = []; f = []
    for j in range(n):
        for i in range(n): x, y = (i / (n - 1) - .5) * 46, -14 + j / (n - 1) * 92; p = Vector((x, y, 0)); a = abs(x); z = .05 * noise.noise(p * .5) + .02 * noise.noise(p * 2.4) + .42 * sm((a - 5.2) / 1.2) * (1 + .5 * noise.noise(p * .8)) - sum(.075 * math.exp(-((x - q) / .16) ** 2) for q in (-2.45, -1.05, 1.05, 2.45)); v.append((x, y, z))
    for j in range(n - 1):
        for i in range(n - 1): q = j * n + i; f.append((q, q + 1, q + n + 1, q + n))
    mesh('snow', v, f, snow.m, None, True); d, dm = model('khr', height=15.5); 
    for s in (-1, 1):
        for i in range(3): put(d, s * (17.5 + 1.5 * (i % 2)), 12 + i * 46, 0, 0 if s > 0 else math.pi, 1, 'house')
    put(d, -3, 96, 0, math.pi / 2, 1.1, 'house'); bark = pbr('bark', 'bark_brown_02', 1.2, dark=.35); T = [tree(i + 40, 8.5, bark) for i in range(4)]
    for s in (-1, 1):
        for i in range(8):
            for q in T[i % 4]: put(q, s * (7.4 + .5 * R.random()), 3 + i * 7.4 + 2 * R.random(), .3, R.random() * 6, R.uniform(.8, 1.1), 'tree')
    c = sedan(1.55, 15.5, 0, front=1, tail=0, col=(.55, .56, .58), beam=1500); hero('alik_back', -.35, 1.2, 1.78, rot=math.pi * 0); snw = flat('fl', (.9, .94, 1), .7, 0, .02); FD = [ico(.011, 1, snw, .3, i) for i in range(2)]; FLK = [(put(R.choice(FD), 0, 0, 0, 0, R.uniform(.6, 1.5)), R.uniform(-5, 5), R.uniform(-2.6, 22) if i % 3 else R.uniform(-3, 4), R.random() * 8, R.uniform(.8, 1.5), R.random() * 6) for i in range(1500)]
    sky('qwantani_night_puresky', .55, .4); moon(.10, (-6, 9, 9)); fog(.020, (-22, 22, -8, 78, 0, 15), .68, (.8, .88, 1)); lamp('AREA', (-3.5, -3, 3), (-.3, 1.2, 1.2), 26, (.42, .58, 1), 2.)
    def kadr(k):
        t = k / 15; u = k / 35
        for o, x, y, z, w, a in FLK: o.location = (x + .35 * math.sin(t * w + a) + .5 * t, y, (z - t * w * 1.1) % 8 + .05)
        cam((-1.35 + .55 * u, -4.3 + .75 * u, .62 + .10 * u), (.12, 5, 1.75 - .1 * u), 34, (-.35, 1.2, 1.2), 2.4, .02 - .03 * u)
    return kadr, .55
kadr, exp = {'kabel': kabel, 'terminal': terminal, 'taksi': taksi}[NM](); os.makedirs(OUT, exist_ok=True)
for k in FL:
    p = f'{OUT}/{k:02d}.png'
    if os.path.exists(p) and len(FL) > 6: continue
    for o in [o for o in bpy.data.objects if o.type == 'CAMERA']: bpy.data.objects.remove(o)
    kadr(k); render(p, PCT, SMP, exp, 720, 1280); print('КАДР', NM, k, flush=True)

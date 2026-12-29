from scena import *
from PIL import Image, ImageDraw
def world(k=.5): L.reset(bg=(.05 * k * 2, .06 * k * 2, .08 * k * 2))
def feather():                                               # перо: стержень и бородки
    if 'fe' in CH: return CH['fe']
    V = []; F = []; r = random.Random(2)
    for s in (-1, 1):
        for i in range(46):
            t = i / 45; y = t; w = .22 * sin(pi * min(1, t * .9 + .08)) * r.uniform(.8, 1.1); z = .12 * t * t; n = len(V); V += [(0, y, z), (0, y + .022, z), (s * w, y + .13, z + .05 * w * 4)]; F.append((n, n + 1, n + 2))
    d = bpy.data.meshes.new('fe'); d.from_pydata(V, [], F); d.materials.append(mm('down', (.92, .92, .90), .9, sss=.1)); CH['fe'] = d; return d
def feathers(n, c, sp, s=(.05, .14), seed=1, cl=None):
    r = random.Random(seed)
    for _ in range(n):
        q = [c[k] + r.gauss(0, sp[k]) for k in range(3)]
        if cl and cl(q): continue
        obj(feather(), None, q, (r.uniform(0, 6), r.uniform(0, 6), r.uniform(0, 6)), r.uniform(*s))
def mitt(p, c=(.80, .79, .74), arm=2.2):                     # стёганая варежка + рукав вдоль -Y; хват у (0,0,0) вокруг оси X
    m = bump(mm('mitt', c, .4, coat=.25), 9, .3, .03); me('uv_sphere', m, p, (0, -.10, 0), s=(.20, .17, .17)); me('uv_sphere', m, p, (.02, .06, .06), (.5, 0, 0), s=(.17, .11, .10)); me('uv_sphere', m, p, (-.13, .03, -.05), (0, .3, .5), s=(.07, .14, .07))
    for i in range(int(arm / .13)): me('torus', m, p, (0, -.30 - i * .13, 0), (pi / 2, 0, 0), major_radius=.12 + min(i, 5) * .012, minor_radius=.085, major_segments=40)
    me('torus', mm('knit', (.6, .04, .04), .9), p, (0, -.25, 0), (pi / 2, 0, 0), major_radius=.12, minor_radius=.05)
def blade(p, L_=2.1):                                        # длинный нож донерщика, лезвие вдоль +X
    V = []; n = 40
    for i in range(n + 1): t = i / n; h = .13 * (1 - .9 * max(0, t - .8) ** 1.4 * 5 ** 1.4 / 1.0 * .9 if t > .8 else 1); y = .10 * t * t; V += [(t * L_, y, .0), (t * L_, y + .012, -h), (t * L_, y + .016, 0)]
    F = [f for i in range(n) for a in [i * 3] for f in ((a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4), (a + 2, a, a + 3, a + 5))]
    d = bpy.data.meshes.new('bl'); d.from_pydata(V, [], F); d.materials.append(mm('blade', (.90, .91, .93), .32, 1)); o = obj(d, p, (.16, 0, .06)); me('cylinder', mm('wood', (.16, .06, .025), .45), p, (0, 0, 0), (0, pi / 2, 0), (.045, .06, .20)); return o
def slices(P, seed=4):                                       # срезанные ломти пуховиков
    r = random.Random(seed)
    for i, (x, y, z, s) in enumerate(P):
        c = CO[(i * 5 + 1) % len(CO)]; d = recolor(glb(f'{LIB}/m/jk2.glb'), c); b = bmesh.new(); b.from_mesh(d); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, -.02, 0), plane_no=(0, 1, 0), clear_outer=True); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, r.uniform(.3, .5)), plane_no=(0, r.uniform(-.3, .3), 1), clear_outer=True); b.to_mesh(d); b.free()
        e = obj(d, None, (x, y, z), (r.uniform(.5, 2.6), r.uniform(-.8, .8), r.uniform(-2, 2)), (.8 * s, .8 * s, .74 * s)); m = e.modifiers.new('b', 'SIMPLE_DEFORM'); m.deform_method = 'BEND'; m.deform_axis = 'X'; m.angle = r.uniform(.3, .8); k = e.modifiers.new('s', 'SOLIDIFY'); k.thickness = -.05
def carpet_img():
    f = LIB + '/carpet.png'; W, H = 1024, 1536; im = Image.new('RGB', (W, H), (96, 10, 14)); d = ImageDraw.Draw(im); C = [(16, 22, 50), (196, 150, 84), (120, 16, 18), (226, 206, 160), (20, 60, 62)]
    for k, (a, c) in enumerate(((0, 0), (26, 1), (34, 2), (120, 1), (128, 0), (160, 3), (168, 2))): d.rectangle((a, a, W - a, H - a), fill=C[c])
    dia = lambda x, y, r, q=1.: [d.polygon([(x, y - s * q), (x + s, y), (x, y + s * q), (x - s, y)], fill=C[c]) for s, c in ((r, 3), (r * .9, 0), (r * .68, 1), (r * .58, 2), (r * .34, 3), (r * .24, 4))]
    for y in range(77, H - 60, 86): dia(77, y, 34); dia(W - 77, y, 34)
    for x in range(163, W - 140, 87): dia(x, 77, 34); dia(x, H - 77, 34)
    for j in range(-3, 4): dia(W / 2, H / 2 + j * 190, 150 if j % 2 else 190, 1.1); [dia(W / 2 + s * 250, H / 2 + j * 190 + 95, 70) for s in (-1, 1)]
    im.save(f); return f
def carpet_mat():
    m = L.mat('carpet', (.5, .1, .1), .95, sheen=.5); n = m.node_tree; i = n.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(carpet_img()); B = n.nodes['Principled BSDF']; n.links.new(i.outputs[0], B.inputs['Base Color']); t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 130; tc = n.nodes.new('ShaderNodeTexCoord'); n.links.new(tc.outputs['Object'], t.inputs['Vector']); b = n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .6; b.inputs['Distance'].default_value = .02; n.links.new(t.outputs[0], b.inputs['Height']); n.links.new(b.outputs[0], B.inputs['Normal']); return m
def roll(p, h=2.2, r=.62, foil=.42, people=True, seed=0, kind='toon'):   # шаурма: ковёр рулоном, фольга снизу, сверху торчат люди
    N = 150; M_ = 34; V = []; F = []; U = []
    for i in range(N + 1):
        a = i / N * 2 * pi * 1.35 - 2.6; q = i / N
        for j in range(M_ + 1): t = j / M_; k = (.60 + .40 * t ** .7) * (r + .05 * q) + .012 * sin(a * 5 + t * 9); V.append((k * sin(a), -k * cos(a), h * t + .16 * sin(a + .6) * t ** 3)); U.append((q * 1.35, t))
    W = M_ + 1; F = [(i * W + j, (i + 1) * W + j, (i + 1) * W + j + 1, i * W + j + 1) for i in range(N) for j in range(M_)]; d = bpy.data.meshes.new('roll'); d.from_pydata(V, [], F); u = d.uv_layers.new()
    for l in d.loops: u.data[l.index].uv = U[l.vertex_index]
    d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); d.materials.append(carpet_mat()); o = obj(d, p); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    f = bump(mm('foil', (.80, .80, .82), .20, 1), 5, 1., .10, 'ShaderNodeTexVoronoi'); c = me('cone', f, p, (0, 0, h * foil / 2 - .02), vertices=96, radius1=r * .66, radius2=r * .97, depth=h * foil, end_fill_type='NGON'); me('uv_sphere', f, p, (0, 0, 0), s=(r * .655, r * .655, .12))
    if people:
        g = random.Random(seed)
        for i in range(9): a = i * 2.4; q = r * (.0 if i == 0 else .40 if i < 4 else .60); e = person(p, i + 11 + seed, kind, turn=g.uniform(-.3, .3), look=(g.uniform(-.5, .5), .1)); e.location = (q * sin(a), -q * cos(a), h - (.12 if i < 4 else .30) + g.uniform(-.08, .1)); e.rotation_euler = (.35 * (i > 0), 0, a if i else 0); e.scale = (.62,) * 3 if i else (.7,) * 3
def lettuce(p, h, r, n=11):
    m = mm('leaf', (.16, .42, .05), .45, sss=.2)
    for i in range(n): a = i * 2 * pi / n; o = me('grid', m, p, (r * .86 * sin(a), -r * .86 * cos(a), h - .02), (.95, 0, a), (.17, .17, 1), x_subdivisions=24, y_subdivisions=24); d = o.modifiers.new('d', 'DISPLACE'); x = bpy.data.textures.new('l', 'CLOUDS'); x.noise_scale = .25; d.texture = x; d.strength = .5
def sauce(P, R, p=None, drops=26, seed=3):
    mb = bpy.data.metaballs.new('s'); mb.resolution = .035; mb.render_resolution = .022; o = link(bpy.data.objects.new('s', mb), p); mb.materials.append(mm('sauce', (.90, .87, .78), .13, sss=.25, coat=.5)); r = random.Random(seed)
    for i in range(len(P) - 1):
        a, b = Vector(P[i]), Vector(P[i + 1]); n = max(2, int((b - a).length / (R[i] * .45)))
        for k in range(n): e = mb.elements.new(); e.co = a.lerp(b, k / n) + Vector([r.gauss(0, R[i] * .10) for _ in 'xyz']); e.radius = (R[i] + (R[i + 1] - R[i]) * k / n) * 1.5
    c = Vector(P[-1])
    for _ in range(drops): e = mb.elements.new(); e.co = c + Vector((r.gauss(0, .5), r.gauss(0, .4), r.uniform(-.1, .7))); e.radius = r.uniform(.05, .11)
    return o
def shot_knife():                                            # нож срезает пуховики
    world(); kiosk(); grill(); spit(spin=.1); k = empty(None, (.62, -1.62, 1.62), (0, 0, 0)); k.rotation_euler = (-.25, .20, pi - .22); blade(k, 2.0); h = empty(k, (0, 0, 0), (0, 0, 1.75 + pi)); mitt(h)
    slices([(-.45, -1.35, 1.35, 1), (.15, -1.45, 1.0, .9), (-.75, -1.25, .55, 1), (.45, -1.3, .35, 1), (-.2, -1.55, .25, .9)]); feathers(150, (-.1, -1.5, 1.3), (.75, .28, .7)); L.camera((-.35, -4.3, 1.5), (.12, 0, 1.42), 42, 4, 3.0)
def shot_knife_macro():                                      # крупно: лезвие проходит у самого носа, лицо не меняется
    world(); kiosk(); grill(); spit(spin=.1); k = empty(None, (.62, -1.50, 1.54)); k.rotation_euler = (-.35, .10, pi - .15); blade(k, 2.0); h = empty(k, (0, 0, 0), (0, 0, 1.75 + pi)); mitt(h); feathers(90, (-.1, -1.45, 1.55), (.4, .16, .25), (.04, .11)); L.camera((-.18, -3.0, 1.86), (.02, -.8, 1.60), 56, 3.2, 1.9)
def shot_core():                                             # разрез: слои пуховиков и крошечный мужик внутри
    world(); kiosk(); grill(glow=.8); dn = bump(mm('downfill', (.93, .92, .88), .95), 40, 1, .03)
    for t in range(9):
        z = t * .30
        for k in range(6):
            r = .42 + k * .125; c = CO[(t * 3 + k * 7) % len(CO)]; m = mm(f'p{c}', c, .34, coat=.25); n = 60; a0 = .62 + .05 * k - (abs(t - 4) < 2) * .16; V = []; F = []
            for i in range(n + 1):
                a = a0 + (2 * pi - 2 * a0) * i / n
                for j in range(16): b = j / 16 * 2 * pi; q = r + .075 * cos(b) * (1 + .12 * sin(a * 23 + k)); V.append((q * sin(a), -q * cos(a), z + .165 * sin(b)))
            F = [(i * 16 + j, (i + 1) * 16 + j, (i + 1) * 16 + (j + 1) % 16, i * 16 + (j + 1) % 16) for i in range(n) for j in range(16)]; d = bpy.data.meshes.new('l'); d.from_pydata(V, [], F + [tuple(range(15, -1, -1)), tuple(range(n * 16, n * 16 + 16))]); d.materials.append(m); d.materials.append(dn); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); d.polygons[-1].material_index = 1; d.polygons[-2].material_index = 1; obj(d)
    e = person(None, 4, 'toon', look=(0, .2), lid=.55, hk=1, col=(.75, .72, .66)); e.location = (0, -.12, .92); e.scale = (.62,) * 3; L.area((0, -.5, 2.0), (0, -.1, 1.2), 14, .3, (1, .75, .45)); feathers(70, (0, -1.0, 1.0), (.5, .3, .6), (.04, .09)); L.camera((0, -3.6, 1.45), (0, 0, 1.28), 46, 4, 3.4)
def table(): t = tex('metal_plate_02', .8, (.8, .82, .85), .3); me('cube', t, None, (0, 0, -.06), s=(9, 7, .1)); me('plane', tex('blue_floor_tiles_01', .9, (1, .95, .85)), None, (0, 2.6, 2), (pi / 2, 0, 0), (7, 5, 1)); ph('yellow_onion', .30, (-1.25, -.35, 0)); ph('russian_food_cans_01', .5, (1.35, .7, 0), .4); ph('pot_enamel_01', .8, (-1.5, 1.2, 0)); area((-2.6, -3, 4), (0, 0, 1.4), 330, 1.5, (.85, .92, 1)); area((2.8, 1.2, 2.4), (0, 0, 1.6), 200, 1.2, (1, .5, .2)); area((0, -4, 1), (0, 0, 1.4), 60, 2, (1, .8, .6))
def shot_wrap(): world(); table(); p = empty(None, (0, 0, .1), (0, .10, .2)); lettuce(p, 2.2, .66); roll(p); L.camera((.2, -5.2, 2.6), (.05, 0, 1.62), 45, 5)
def shot_sauce():
    world(); table(); p = empty(None, (0, 0, .1), (0, 0, .3)); lettuce(p, 2.2, .66); roll(p); st = mm('steel', (.6, .6, .62), .2, 1); n = empty(None, (1.35, -.75, 3.75)); n.rotation_euler = (Vector((0, -.1, 2.7)) - Vector((1.35, -.75, 3.75))).to_track_quat('Z', 'Y').to_euler(); me('cone', st, n, (0, 0, 0), vertices=48, radius1=.17, radius2=.10, depth=.7); me('torus', mm('brass', (.7, .42, .12), .25, 1), n, (0, 0, .33), major_radius=.11, minor_radius=.03)
    tube([(1.38, -.77, 3.8), (1.75, -.95, 4.1), (2.2, -1.1, 4.0), (2.6, -1.2, 3.4), (2.9, -1.3, 2.4)], .19, bump(mm('hose', (.62, .04, .03), .8), 60, .5, .02)); sauce([(1.05, -.62, 3.5), (.6, -.4, 3.25), (.2, -.2, 2.95), (0, -.1, 2.7)], [.11, .13, .17, .26]); 
    for a, l in ((-1.3, .5), (-.85, .95), (-.5, .35), (-.12, 1.25), (.2, .55), (.62, .8), (1.1, .3)): sauce([(.40 * sin(a), -.45 * cos(a), 2.62), (.72 * sin(a), -.74 * cos(a), 2.35), (.70 * sin(a), -.73 * cos(a), 2.35 - l)], [.13, .075, .05 + l * .02], drops=0)
    L.camera((-.6, -5.4, 3.0), (.42, 0, 2.45), 38, 5)
def fused(p, h=3.1, n=40, c=(.62, .03, .03)):
    m = bump(mm('fus', c, .34, coat=.3), 12, .35, .03); k = 24
    for i in range(k): t = i / (k - 1); r = .42 + .50 * t; me('torus', m, p, (0, 0, h * t), major_radius=r, minor_radius=.095, major_segments=90, minor_segments=18); 
    me('cone', m, p, (0, 0, h / 2), radius1=.42, radius2=.92, depth=h, vertices=64)
    for i in range(n): t = (i + .7) / n; a = i * 2.39996; r = .42 + .50 * t + .10; q = empty(p, (r * sin(a), -r * cos(a), h * t - .12), (.32, 0, a)); rn = random.Random(i); H = head(q, i, 'toon', rn, (rn.uniform(-.6, .6), 0), None); hat(H, i, 'toon'); H.scale = (1.0,) * 3
def shot_fused(): world(); kiosk(); grill(glow=1.4); p = empty(None, rot=(0, 0, .2)); fused(p); p.keyframe_insert('rotation_euler', frame=0); p.rotation_euler[2] = .55; p.keyframe_insert('rotation_euler', frame=2); L.sc.frame_set(1); L.sc.render.use_motion_blur = True; L.sc.render.motion_blur_shutter = .7; L.camera((0, -5.6, 1.2), (0, 0, 1.55), 45, 6, roll=.07)
def shot_fused_still(): world(); kiosk(); grill(glow=1.4); p = empty(None, rot=(0, 0, .2)); fused(p); L.camera((0, -4.3, 1.5), (0, 0, 1.65), 45, 6)
def mouth(H, s=1., open_=1.):                                 # открытый рот: вырез в голове, зубы, язык
    c = Vector((0, -.150, .030)); b = me('uv_sphere', mm('gum', (.16, .015, .02), .3), H, c, s=(.062 * s, .075, .050 * open_)); b.hide_render = True; b.hide_viewport = True; m = H.modifiers.new('m', 'BOOLEAN'); m.object = b; m.solver = 'EXACT'; m.material_mode = 'TRANSFER'
    for z, k in ((.040 * open_, 1), (-.040 * open_, -1)):
        for i in range(-3, 4): me('cube', mm('tooth', (.85, .80, .66), .2, coat=.5), H, c + Vector((i * .0135, .004 + abs(i) ** 2 * .0035, z * (1 - abs(i) * .09))), s=(.013, .010, .020), bev=.003)
    me('uv_sphere', mm('tongue', (.55, .10, .10), .3, coat=.4), H, c + Vector((0, .03, -.030)), s=(.034, .05, .014))
def eater(p=None, open_=1.15, look=(0, -.5), seed=3):            # великан: синий пуховик, красная шапка, шаурма у рта
    q = person(p, 7, 'toon', look=look, lid=.75, hk=1, col=(.02, .10, .42)); H = next(c for c in q.children if c.name[:6] != 'jacket'); mouth(H, 1.2, open_); H.rotation_euler = (-.16, 0, .06); r = empty(q, (.03, -.575, .475), (-.86, .0, .1), .135); lettuce(r, 2.2, .66); roll(r, seed=seed)
    for x in (-1, 1): h = empty(q, (.03 + x * .115, -.565, .52), (1.15, 0, x * .75), .40); mitt(h, (.02, .10, .42), .85)
    return q
def shot_bite(): world(); kiosk(); grill(); eater(); feathers(26, (.03, -.46, .80), (.16, .06, .08), (.02, .045)); area((-1, -2, 1.6), (0, 0, .7), 40, .7, (.9, .95, 1)); L.camera((-.42, -1.75, .98), (.02, -.15, .70), 45, 5, 1.45)
def shot_bite_low(): world(); kiosk(); grill(); eater(open_=1.4); area((-1, -2, 1.6), (0, 0, .7), 40, .7, (.9, .95, 1)); L.camera((.42, -1.35, .30), (.02, -.2, .70), 30, 5, .95)
def shot_reveal():                                           # тот же великан сам на вертеле
    world(); kiosk(); grill(); spit(skip=((1, 0), (1, 7))); e = empty(None, (-.02, -.78, .80), (.06, 0, 0), 1.06); eater(e, look=(0, .1)); area((-.8, -2.8, 2.6), (0, -1, 1.4), 40, .5); L.camera((0, -5.4, 1.5), (0, 0, 1.55), 45, 6, 4.2)
def shot_queue():                                            # очередь к окошку
    L.reset(bg=(.012, .020, .045)); me('plane', tex('snow_02', .35), None, (0, 0, -.75), s=(40, 40, 1)); w = tex('metal_plate_02', .5, (.55, .12, .10), .4); y = 5.2
    for c, s in (((0, y + 1.9, .30), (5.2, .15, 2.1)), ((-1.95, y, 1.0), (1.3, .15, 3.5)), ((1.95, y, 1.0), (1.3, .15, 3.5)), ((0, y, -.25), (2.7, .15, 1.0)), ((0, y, 2.55), (2.7, .15, .5)), ((0, y - .35, 2.95), (5.6, 1.7, .12)), ((0, y + 1, 2.9), (5.2, 2, .1))): me('cube', w, None, c, s=s, bev=.02)
    g = grill(glow=.0); g.scale = (.60,) * 3; g.location = (0, y + 1.0, .55); R, _ = spit(None, (5, 6, 7)); R.location = (0, y + .95, .45); R.scale = (.62,) * 3; area((0, y + .1, 2.2), (0, y + 1, 1), 60, 1.2, (1, .72, .40)); area((0, y + 1.7, 1.2), (0, 0, .6), 330, 2.2, (1, .42, .13), 1.4); me('cube', mm('neon', (1, .10, .05), .5, emit=7), None, (0, y - 1.22, 2.95), s=(4.6, .03, .05)); ph('street_lamp_01', 6, (-3.1, 7.5, -.75)); area((-2.9, 6, 5), (0, 1, 0), 260, .5, (1, .75, .45))
    for i in range(7): e = person(None, i + 2, 'toon', turn=(2.75, -.3, 2.9, .2, 2.6, .3, 0)[i], look=(0, 0)); e.location = ((-.42, .36, -.22, .30, -.18, .18, 0)[i], (-1.1, -.5, .5, 1.4, 2.3, 3.2, 4.0)[i], 0); e.rotation_euler = (0, 0, pi); me('cylinder', mm('jeans', (.03, .04, .07), .9), e, (-.11, 0, -.32), s=(.085, .095, .40)); me('uv_sphere', mm('boot', (.03, .02, .015), .5), e, (-.11, -.07, -.70), s=(.095, .19, .085)); me('cylinder', mm('jeans', (.03, .04, .07), .9), e, (.11, 0, -.32), s=(.085, .095, .40)); me('uv_sphere', mm('boot', (.03, .02, .015), .5), e, (.11, -.07, -.70), s=(.095, .19, .085))
    fl = me('ico_sphere', mm('flake', (.9, .92, 1), .8), None, (0, -50, 0), s=(.01,) * 3); r = random.Random(5); [obj(fl.data, None, (r.uniform(-2.5, 2.5), r.uniform(-2.2, 5), r.uniform(-.6, 3.6)), s=r.uniform(.004, .010)) for _ in range(600)]; area((-2.5, -3, 2.6), (0, 0, .5), 240, 1, (.45, .62, 1)); area((2.6, 1.0, 2.8), (0, 2.5, .6), 170, 1, (1, .6, .3)); me('cube', w, None, (0, y + 2.2, 1.4), s=(5.2, .1, 3)); L.camera((1.35, -3.0, 1.75), (-.05, 3.2, .95), 36, 5, 3.2)
def shot_squash():                                           # новенького вжимают в вертел две варежки
    world(); kiosk(); grill(); spit(spin=.25, skip=((2, 0),)); q = person(None, 3, 'toon', look=(.2, .3), lid=1., hk=1, col=(.75, .42, .02)); q.location = (.10, -1.22, 1.35); q.rotation_euler = (.05, .12, .1); q.scale = (1.05, .8, 1.05)
    for x in (-1, 1): h = empty(None, (.10 + x * .52, -1.42, 1.68 + x * .06), (0, .1, x * 1.25)); mitt(h, arm=2.2)
    feathers(30, (.1, -1.4, 1.7), (.5, .15, .4), (.04, .09)); L.camera((-.75, -4.7, 2.15), (.05, 0, 1.62), 42, 4, 3.5)

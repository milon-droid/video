"""«Построим и проверим»: два своих дома, версия 2 (уровень юрты и ставен). A — кирпичный дом зимой, B — узкий зелёный дом среди стройки.
SHOTS=.../shots.py python3 ../yurta/src/film.py <план> <папка> 1. Метры, фасад на -y. Трава, деревья, материалы — из stavni/src."""
_ST = os.path.dirname(os.environ['SHOTS']) + '/../../stavni/src'
exec(open(_ST + '/shots.py').read().split('\n@shot')[0].replace("os.path.dirname(os.environ['SHOTS'])", repr(_ST)))
SH = {}; mats()
def mt(n, col, r=.7, em=0, metal=0, bump=0, sc_=6, dist=.05):
    m, T, b = _mat(n, r, col, metal)
    if em: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = em
    if bump: N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = sc_; z.inputs['Detail'].default_value = 8; L.new(g.outputs['Position'], z.inputs['Vector']); p = N.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = dist; L.new(z.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal'])
    return m
def worn(n, col, wood=(.36, .27, .19), k=.52, sc_=1.6, rnd=.16, r=.6):     # крашеная доска: снимок дерева, разброс от доски к доске, облупленные места до дерева
    m, T, b = _mat(n, r); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); oi = N.new('ShaderNodeObjectInfo'); i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/oak_veneer_01_d.jpg', True); i.projection = 'BOX'; i.projection_blend = .1; L.new(g.outputs['Position'], i.inputs[0]); bw = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], bw.inputs[0])
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = sc_; ns.inputs['Detail'].default_value = 12; ns.inputs['Roughness'].default_value = .72; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.7, .7, 2.6); L.new(g.outputs['Position'], mp.inputs[0]); L.new(mp.outputs[0], ns.inputs['Vector']); rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = k + .08; rp.color_ramp.elements[1].position = k + .115; rp.color_ramp.elements[0].color = (*col, 1); rp.color_ramp.elements[1].color = (*wood, 1); L.new(ns.outputs[0], rp.inputs[0])
    rr = N.new('ShaderNodeMapRange'); rr.inputs[3].default_value = 1 - rnd; rr.inputs[4].default_value = 1 + rnd; L.new(oi.outputs['Random'], rr.inputs[0]); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .1; mr.inputs[2].default_value = .6; mr.inputs[3].default_value = .62; mr.inputs[4].default_value = 1.25; L.new(bw.outputs[0], mr.inputs[0]); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; L.new(rr.outputs[0], q.inputs[0]); L.new(mr.outputs[0], q.inputs[1]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(rp.outputs[0], s.inputs[0]); L.new(q.outputs[0], s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .55; bp.inputs['Distance'].default_value = .006; ad = N.new('ShaderNodeMath'); ad.operation = 'SUBTRACT'; L.new(bw.outputs[0], ad.inputs[0]); L.new(rp.outputs[0], ad.inputs[1]); L.new(ad.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
def cu(c, s, m, rx=0, ry=0, rz=0): o = link(bpy.data.objects.new('c', cube(m))); o.location = c; o.scale = s; o.rotation_euler = (rx, ry, rz); return o
def bar(a, b, w, d, m): a, b = Vector(a), Vector(b); o = cu((a + b) / 2, (w, d, (b - a).length), m); o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); return o
def poly(V, F, m, sm=False): return mesh('pl', V, F, m, sm)
def ball(c, s, m, rot=(0, 0, 0)):
    if m not in BL: bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14, radius=1); o = bpy.context.object; bpy.ops.object.shade_smooth(); me = o.data; me.materials.append(m); me.use_fake_user = True; bpy.data.objects.remove(o); BL[m] = me
    o = link(bpy.data.objects.new('s', BL[m])); o.location = c; o.scale = s if isinstance(s, tuple) else (s,) * 3; o.rotation_euler = rot; return o
BL = {}
def glass():                                                       # стекло: видно комнату, по краю отражается небо
    m = bpy.data.materials.new('gls'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); t = N.new('ShaderNodeBsdfTransparent'); t.inputs[0].default_value = (.86, .90, .90, 1); g = N.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value = .03; x = N.new('ShaderNodeMixShader'); f = N.new('ShaderNodeFresnel'); f.inputs[0].default_value = 1.9; L.new(f.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(g.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
def glowwall(k, col=(1, .50, .19)):                                # дальняя стена комнаты: тёплое пятно лампы, к краям темнее
    m = bpy.data.materials.new('gw'); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Location'].default_value = (-.15, 0, -.22); mp.inputs['Scale'].default_value = (1.7, 0, 1.5); g = N.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .10 * k; r.inputs[4].default_value = 1.5 * k; L.new(tc.outputs['Object'], mp.inputs[0]); L.new(mp.outputs[0], g.inputs[0]); L.new(g.outputs[0], r.inputs[0]); L.new(r.outputs[0], e.inputs[1]); e.inputs[0].default_value = (*col, 1); L.new(e.outputs[0], o.inputs[0]); return m
def curtain(x, y, z, w, h, m, side):                               # штора складками, подхвачена к краю
    V, F, n, k = [], [], 40, 10
    for j in range(k + 1):
        v = j / k; ww = w * (1 - .55 * math.exp(-((v - .42) / .22) ** 2))
        for i in range(n + 1): u = i / n; V.append((x + side * (ww * u), y + .022 * math.sin(u * 34 + v * 1.2), z + h / 2 - h * v))
    F = [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(k) for i in range(n)]; return poly(V, F, m, True)
def cloth(n, col):
    m, T, b = _mat(n, .95, col); N, L = T.nodes, T.links; o = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); t = N.new('ShaderNodeBsdfTranslucent'); t.inputs[0].default_value = (*col, 1); x = N.new('ShaderNodeMixShader'); x.inputs[0].default_value = .55; L.new(b.outputs[0], x.inputs[1]); L.new(t.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); return m
def window(x, yf, z, w, h, fr, gw, cl, gl, deep=.34, n=(2, 3), rz=0, inside=None):  # проём: комната — штора — стекло — рама — наличник с карнизом
    b0 = set(sc.objects); cu((0, deep, 0), (w, .01, h), gw); cu((0, .02, 0), (w, .006, h), gl); [curtain(s * w / 2, deep * .62, 0, w * .44, h * .98, cl, -s) for s in (-1, 1)]; inside and inside(deep)
    [cu((s * (w / 2 - .03), 0, 0), (.065, .07, h), fr) for s in (-1, 1)]; [cu((0, 0, s * (h / 2 - .035)), (w, .07, .07), fr) for s in (-1, 1)]; cu((0, -.015, 0), (w, .075, .055), fr); [cu((-w / 2 + w * i / n[0], .0, 0), (.026, .045, h), fr) for i in range(1, n[0])]; [cu((0, .0, -h / 2 + h * i / (2 * n[1] - 2)), (w, .04, .022), fr) for i in range(1, 2 * n[1] - 2) if 2 * i != 2 * n[1] - 2]
    [cu((s * (w / 2 + .06), -.06, 0), (.13, .055, h + .04), fr) for s in (-1, 1)]; cu((0, -.065, h / 2 + .09), (w + .27, .065, .17), fr); cu((0, -.10, h / 2 + .19), (w + .38, .14, .045), fr); cu((0, -.11, -h / 2 - .035), (w + .32, .20, .055), fr); cu((0, -.06, -h / 2 - .13), (w + .22, .045, .13), fr); e = link(bpy.data.objects.new('w', None))
    for o in set(sc.objects) - b0:
        if o.parent is None and o != e: o.parent = e
    e.location = (x, yf, z); e.rotation_euler = (0, 0, rz); return e
def group_(f, *a, **k):
    e = link(bpy.data.objects.new('G', None)); b0 = set(sc.objects); r_ = f(*a, **k)
    for o in set(sc.objects) - b0:
        if o.parent is None: o.parent = e
    return e
_cam = cam
def cam(c, l, lens=30, f=None, dist=None, roll=0):                 # CAMV="x,y,z,x,y,z,объектив" — другой ракурс того же плана
    v = os.environ.get('CAMV')
    if v: v = [float(q) for q in v.split(',')]; return _cam(v[:3], v[3:6], v[6], f and 5.6, None, roll)
    return _cam(c, l, lens, f, dist, roll)
def put(e, x, y):                                                  # поставить вещь по её настоящим границам
    bpy.context.view_layer.update(); P_ = [o.matrix_world @ Vector(q) for o in e.children_recursive if o.type == 'MESH' for q in o.bound_box]; e.location.x += x - (min(p.x for p in P_) + max(p.x for p in P_)) / 2; e.location.y += y - (min(p.y for p in P_) + max(p.y for p in P_)) / 2; return e
HERE = os.path.dirname(os.environ['SHOTS'])
exec(open(HERE + '/zima.py').read()); exec(open(HERE + '/shary.py').read()); exec(open(HERE + '/vnutri.py').read())

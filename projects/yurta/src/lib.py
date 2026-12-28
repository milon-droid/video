"""Общие детали сцены «Юрта»: небо, земля, трава, буря, каркас, войлок. Материалы — Poly Haven (CC0), папка BIG."""
import bpy, math, random, os
import numpy as np
from mathutils import Vector, noise
B = os.environ.get('BIG', '/tmp/claude-0/s/935394983640/scratchpad/big'); pi = math.pi
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection
def link(o): C.objects.link(o); return o
def H(x, y):   # рельеф: у юрты ровно, дальше холмы
    d = math.hypot(x, y); far = min(max((d - 22) / 120, 0), 1); n = noise.fractal(Vector((x / 150, y / 150, 3.1)), 1.15, 2.1, 7)
    return .10 * noise.noise(Vector((x / 3, y / 3, 0))) + far * (1 + 16 * n + max(y - 60, 0) * .055)
def tex(p, col=False): i = bpy.data.images.load(p); i.colorspace_settings.name = 'sRGB' if col else 'Non-Color'; return i
def mat(name, rough=.8, col=(.5, .5, .5), metal=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value = rough; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Metallic'].default_value = metal; return m, m.node_tree, b
def mesh(name, V, F, m, smooth=True, uv=None):
    me = bpy.data.meshes.new(name); me.from_pydata(V, [], F); me.materials.append(m)
    if smooth: me.polygons.foreach_set('use_smooth', [True] * len(F))
    if uv: l = me.uv_layers.new(); [setattr(l.data[i], 'uv', uv[v.vertex_index]) for i, v in enumerate(me.loops)]
    return link(bpy.data.objects.new(name, me))
def fabric(name, base, tint, scale, bump=.5, dirt=.35):      # ткань: снимок материала + грязь снизу и пятна
    m, t, b = mat(name, .95); N, L = t.nodes, t.links; uv = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; L.new(uv.outputs['UV'], mp.inputs[0])
    d = N.new('ShaderNodeTexImage'); d.image = tex(f'{B}/ph/{base}_d.jpg', True); n = N.new('ShaderNodeTexImage'); n.image = tex(f'{B}/ph/{base}_n.jpg'); [L.new(mp.outputs[0], x.inputs[0]) for x in (d, n)]
    bw = N.new('ShaderNodeRGBToBW'); L.new(d.outputs[0], bw.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .1; r.inputs[2].default_value = .75; r.inputs[3].default_value = .72; r.inputs[4].default_value = 1.1; L.new(bw.outputs[0], r.inputs[0])
    ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 1.3; ns.inputs['Detail'].default_value = 8; L.new(uv.outputs['Object'], ns.inputs['Vector']); rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position = .35; rp.color_ramp.elements[1].position = .68
    rp.color_ramp.elements[0].color = (*[c * (1 - dirt) for c in tint], 1); rp.color_ramp.elements[1].color = (*tint, 1); L.new(ns.outputs[0], rp.inputs[0]); mx = N.new('ShaderNodeVectorMath'); mx.operation = 'SCALE'; L.new(rp.outputs[0], mx.inputs[0]); L.new(r.outputs[0], mx.inputs['Scale']); L.new(mx.outputs[0], b.inputs['Base Color'])
    nm = N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = bump; L.new(n.outputs[0], nm.inputs[1]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .05; nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 5; nz.inputs['Detail'].default_value = 5; L.new(uv.outputs['Object'], nz.inputs['Vector']); L.new(nz.outputs[0], bp.inputs['Height']); L.new(nm.outputs[0], bp.inputs['Normal']); L.new(bp.outputs[0], b.inputs['Normal']); return m

def box(c, s, m, rz=0, bev=.012):
    x, y, z = s; o = mesh('b', [(sx * x / 2, sy * y / 2, sz * z / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False); o.location = c; o.rotation_euler = (0, 0, rz); b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2; return o
def tube(P, r, m, res=3): cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(sp.points, P)]; cu.materials.append(m); return link(bpy.data.objects.new('c', cu))
def sky(name, k=.62, rot=75, clamp=6, tint=(1, 1, 1)):
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{B}/ph/{name}.hdr'); tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot)); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0])
    c = N.new('ShaderNodeVectorMath'); c.operation = 'MINIMUM'; c.inputs[1].default_value = (clamp,) * 3; L.new(e.outputs[0], c.inputs[0]); t = N.new('ShaderNodeVectorMath'); t.operation = 'MULTIPLY'; t.inputs[1].default_value = tint; L.new(c.outputs[0], t.inputs[0]); bg = next(n for n in N if n.type == 'BACKGROUND'); L.new(t.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = k
def sun(az, el, e, col=(1, .76, .5), ang=.012):
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = e; s.angle = ang; s.color = col; o = link(bpy.data.objects.new('sun', s)); a, b = math.radians(az), math.radians(el); o.rotation_euler = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))).to_track_quat('Z', 'Y').to_euler(); return o
def lamp(p, e, col, r=.1): s = bpy.data.lights.new('l', 'POINT'); s.energy = e; s.color = col; s.shadow_soft_size = r; o = link(bpy.data.objects.new('l', s)); o.location = p; return o
def grid(xs, ys, m, name, k=2.2): V = [(x, y, H(x, y)) for y in ys for x in xs]; n = len(xs); return mesh(name, V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m, uv=[(v[0] / k, v[1] / k) for v in V])
def phmat(a, tint=None):
    with bpy.data.libraries.load(f'{B}/ph/{a}/{a}_1k.blend') as (f, t): t.materials = f.materials
    m = t.materials[0]; T = m.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED')
    if tint: s = b.inputs['Base Color'].links[0].from_socket; g = T.nodes.new('ShaderNodeVectorMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = tint; T.links.new(s, g.inputs[0]); T.links.new(g.outputs[0], b.inputs['Base Color'])
    return m
def ground(haze=(.50, .60, .78), hz=.8):
    grid(np.linspace(-30, 30, 200), np.linspace(-30, 45, 220), phmat('brown_mud_dry', (1.35, 1.12, .72)), 'near')
    m, T, b = mat('far', .95); n = T.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .16; n.inputs['Detail'].default_value = 12; tc = T.nodes.new('ShaderNodeTexCoord'); T.links.new(tc.outputs['Object'], n.inputs['Vector']); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = (.10, .095, .035, 1); r.color_ramp.elements[1].color = (.36, .26, .095, 1); T.links.new(n.outputs[0], r.inputs[0]); T.links.new(r.outputs[0], b.inputs['Base Color']); hazy(m, haze, 40, 620, hz); grid(np.linspace(-330, 330, 200), np.linspace(44, 520, 160), m, 'hills')
def hazy(m, col, a, b_, k):
    T = m.node_tree; o = next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL'); s = o.inputs[0].links[0].from_socket; c = T.nodes.new('ShaderNodeCameraData'); r = T.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = b_; r.inputs[4].default_value = k; T.links.new(c.outputs['View Distance'], r.inputs[0]); e = T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = .62; x = T.nodes.new('ShaderNodeMixShader'); T.links.new(r.outputs[0], x.inputs[0]); T.links.new(s, x.inputs[1]); T.links.new(e.outputs[0], x.inputs[2]); T.links.new(x.outputs[0], o.inputs[0])
def lib(a, pick, tint=None):
    with bpy.data.libraries.load(f'{B}/ph/{a}/{a}_1k.blend') as (f, t): t.objects = [n for n in f.objects if pick(n)]
    for m in {s.material for o in t.objects for s in o.material_slots} if tint else ():
        T = m.node_tree
        for b in [n for n in T.nodes if n.type == 'BSDF_PRINCIPLED']:
            if not b.inputs['Base Color'].links: continue
            s = b.inputs['Base Color'].links[0].from_socket; oi = T.nodes.new('ShaderNodeObjectInfo'); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*tint[0], 1); r.color_ramp.elements[1].color = (*tint[1], 1); T.links.new(oi.outputs['Random'], r.inputs[0]); w = T.nodes.new('ShaderNodeRGBToBW'); T.links.new(s, w.inputs[0]); x = T.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; T.links.new(w.outputs[0], x.inputs[0]); T.links.new(r.outputs[0], x.inputs[1]); T.links.new(x.outputs[0], b.inputs['Base Color'])
    return [o.data for o in t.objects]
def put(me, x, y, s, sink=0, rz=None): o = link(bpy.data.objects.new('i', me)); o.location = (x, y, H(x, y) - sink); o.rotation_euler = (random.uniform(-.1, .1), random.uniform(-.1, .1), random.uniform(0, 2 * pi) if rz is None else rz); o.scale = (s, s, s * random.uniform(.85, 1.25)); return o
def grass(n, cam, look, clear=3.2, spread=.6, far=34, lean=None):
    D = ((5.4, 3.6, 1.5), (3.3, 2.8, 1.0)); G = lib('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, D) + lib('grass_medium_02', lambda n: n[-2:] in ('_a', '_b', '_c', '_d', '_e'), D); a = math.atan2(look[1] - cam[1], look[0] - cam[0])
    for _ in range(n):
        d = 1.2 + far * random.random() ** 1.6; t = a + random.uniform(-spread, spread); x, y = cam[0] + d * math.cos(t), cam[1] + d * math.sin(t); r = math.hypot(x, y)
        if r < clear or random.random() > min((r - clear) / 2, 1) * (.4 + .8 * (noise.noise(Vector((x / 2.4, y / 2.4, 8))) + .5)): continue
        o = put(random.choice(G), x, y, random.uniform(.6, 1.3) * (1 + d / 60))
        if lean: o.rotation_euler = (0, lean * random.uniform(.8, 1.2), random.uniform(-.2, .2))
def storm(y0=70, h=46, gain=.8, shift=0., w=None, k=1.):          # стена бури — картинка burya.py на изогнутом экране
    m = bpy.data.materials.new('dust'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; out = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); w = w or h * 3
    q = N.new('ShaderNodeTexImage'); q.image = tex(f'{B}/burya.png', True); q.extension = 'MIRROR'; e = N.new('ShaderNodeEmission'); e.inputs[1].default_value = gain; L.new(q.outputs[0], e.inputs[0]); tr = N.new('ShaderNodeBsdfTransparent'); x = N.new('ShaderNodeMixShader'); ka = N.new('ShaderNodeMath'); ka.operation = 'MULTIPLY'; ka.inputs[1].default_value = k; L.new(q.outputs[1], ka.inputs[0]); L.new(ka.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs[0])
    X = np.linspace(-w, w, 41); V = [(a, y0 + .15 * a * a / w, z) for a in X for z in (-h * .06, h)]; o = mesh('dust', V, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(40)], m, False, uv=[(v[0] / (3 * h) + .5 + shift, .01 if v[2] < 0 else .99) for v in V]); o.visible_shadow = False
R, Hw, Rt, Ht = 2.65, 1.62, .55, 3.02; DOOR = -pi / 2 - .16; DW = .21
P3 = lambda a, r, z: (r * math.cos(a), r * math.sin(a), z)
def woods(): return mat('wood', .5, (.30, .055, .025))[0], mat('dark', .6, (.15, .03, .016))[0], mat('gold', .5, (.55, .30, .06))[0]
_unit = {}
def rod(a, b, r, m, par=None):
    if m.name not in _unit: bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=1, depth=1, location=(0, 0, -99)); o = bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); _unit[m.name] = o.data; o.data.use_fake_user = True
    a, b = Vector(a), Vector(b); o = link(bpy.data.objects.new('rod', _unit[m.name])); o.location = (a + b) / 2; o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); o.scale = (r, r, (b - a).length); return o
def adiff(a, c): return abs((a - c + pi) % (2 * pi) - pi)
def kerege(m, tie, a0=0, a1=2 * pi, n=52):
    for j in range(n):
        for s in (-1, 1):
            t = [j / n * 2 * pi + s * q * .55 for q in np.linspace(0, 1, 6)]
            if any(adiff(a, DOOR) < DW + .02 for a in t) or not all(a0 <= (a - DOOR) % (2 * pi) <= a1 for a in t): continue
            for q in range(5): r = R - .05 + s * .014; rod(P3(t[q], r, Hw * q / 5), P3(t[q + 1], r, Hw * (q + 1) / 5), .017, m)
def imat(k, rough=.6, bump=.25):                            # узор-картинка (tex/uzory.mjs) с лёгким рельефом
    m, T, b = mat('uz_' + k, rough); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(f'{B}/uz_{k}.png', True); T.links.new(q.outputs[0], b.inputs['Base Color']); p = T.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .004; T.links.new(q.outputs[0], p.inputs['Height']); T.links.new(p.outputs[0], b.inputs['Normal']); return m
def plate(c, ax, w, h, m, u0=0, u1=1, v0=0, v1=1):           # прямоугольник с узором: центр, направление ширины, вверх — z
    c, ax = Vector(c), Vector(ax); z = Vector((0, 0, h / 2)); q = ax * w / 2; return mesh('pl', [c - q - z, c + q - z, c + q + z, c - q + z], [(0, 1, 2, 3)], m, False, [(u0, v0), (u1, v0), (u1, v1), (u0, v1)])
def door(wood, dark, gold):
    rz = DOOR + pi / 2; u = Vector((math.cos(rz), math.sin(rz), 0)); f = Vector((math.cos(DOOR), math.sin(DOOR), 0)); D0 = f * (R + .02)
    for sx in (-1, 1): box(D0 + u * sx * .50 + Vector((0, 0, .80)), (.10, .20, 1.62), wood, rz)
    box(D0 + Vector((0, 0, 1.60)), (1.16, .24, .13), wood, rz); box(D0 + Vector((0, 0, .06)), (1.12, .24, .12), dark, rz)
    for sx in (-1, 1):
        c = D0 + u * sx * .225 + Vector((0, 0, .82)); box(c, (.44, .06, 1.40), dark, rz)
        for zz, hh in ((-.40, .46), (.12, .46), (.52, .22)): box(c + f * .035 + Vector((0, 0, zz)), (.34, .03, hh), wood, rz, .02); hh > .3 and plate(c + f * .0535 + Vector((0, 0, zz)), u, .318, .438, imat('door', .45, .5)); hh < .3 and plate(c + f * .0535 + Vector((0, 0, zz)), u, .318, .198, imat('baskur', .5, .5), .21, .79)
    plate(D0 + f * .1215 + Vector((0, 0, 1.60)), u, 1.13, .11, imat('baskur', .5, .5), 0, 4)
def shanyrak(m, dz=0, holes=None):
    tube([P3(a, Rt + .02, Ht + .08 + dz) for a in np.linspace(0, 2 * pi, 60)], .058, m)
    for ax in (0, 1):
        for k in (-1, 0, 1): tube([((t if ax else k * .15), (k * .15 if ax else t), Ht + .10 + dz + .20 * math.cos(t / Rt * pi / 2)) for t in np.linspace(-Rt, Rt, 18)], .021, m)
def uyk(m, n=64, upto=None, start=0, loose=0):
    for j in range(n if upto is None else upto):
        a = start + j / n * 2 * pi; k = max(0, j - ((n if upto is None else upto) - loose)) * .35; q = [(R - .04, Hw), (R * .72, Hw + .52), (R * .36, Hw + 1.12), (Rt, Ht + .07)]
        tube([P3(a, r + k, z + k * .6) for r, z in q], .019, m, 2)
roof = lambda t: (R + .06 + (Rt - R - .06) * t, Hw - .03 + (Ht - Hw) * (t + .10 * math.sin(pi * t)))
def surf(name, prof, a0, a1, m, wob=.02, n=220, seed=0.):
    V, UV = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        for j, (r, z) in enumerate(prof): q = noise.noise(Vector((math.cos(a) * 3.2 + seed, math.sin(a) * 3.2, z * 1.5))) + .5 * noise.noise(Vector((a * 11 + seed, z * .8, 5))); wb = wob * min(1, .12 + max(0, r - Rt) / .5); r2 = r + wb * q * 2; V.append((r2 * math.cos(a), r2 * math.sin(a), z + wob * .8 * noise.noise(Vector((a * 6, r * 2, seed))))); UV.append((a * r / 2.6, z / 2.6 + r / 2.6))
    k = len(prof); o = mesh(name, V, [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n) for j in range(k - 1)], m, uv=UV); d = o.modifiers.new('t', 'SOLIDIFY'); d.thickness = .035; d.offset = 1; return o
def ornmat():
    m, T, b = mat('orn', .95); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(f'{B}/uz_baskur.png', True); T.links.new(q.outputs[0], b.inputs['Base Color']); return m
def felt(cover=1., band=True, rope=True):                    # cover — какая часть круга закрыта войлоком
    f1 = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5); f2 = fabric('felt2', 'wool_boucle', (.50, .41, .29), 9, .8, .4); rp = mat('rope', .9, (.23, .14, .075))[0]; L = lambda a, b, n: [tuple(np.array(a) + (np.array(b) - np.array(a)) * i / n) for i in range(n + 1)]
    s = DOOR + DW; e = s + (2 * pi - 2 * DW) * cover; surf('wall', L((R + .03, 0), (R, Hw), 26), s, e, f1, .03)
    p = [(R + .075, Hw - .30 + .30 * i / 8) for i in range(9)] + [(lambda q: (q[0], q[1] + .05 * i / 24))(roof(i / 24 * .985)) for i in range(25)]
    if cover >= 1: surf('r1', p, DOOR + .30, DOOR + pi + .25, f2, .03, seed=3); surf('r2', [(r + .03, z + .035) for r, z in p], DOOR + pi - .1, DOOR + 2 * pi + .42, f1, .03, seed=7)
    elif cover > .5: surf('r1', p, s, s + (e - s) * .82, f2, .04, seed=3)
    if rope and cover >= 1:
        for z in (.55, 1.12): tube([P3(s + (2 * pi - 2 * DW) * i / 160, R + .085, z + .02 * math.sin(i)) for i in range(161)], .014, rp)
        for q in range(16):
            for k in (-1, 1): a = q / 16 * 2 * pi + .1; tube([P3(a + k * .42 * t, *(lambda p: (p[0] + .095, p[1] + .10))(roof(t))) for t in np.linspace(0, .93, 22)], .010, rp)
    if band and cover >= 1:
        n = 260; V, UV = [], []
        for i in range(n + 1):
            a = s + .02 + (2 * pi - 2 * DW - .04) * i / n
            for j in range(2): V.append(P3(a, R + .165, Hw - .40 + j * .30)); UV.append((i / n * 21, j))
        mesh('band', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], ornmat(), uv=UV)
def bb(os_): P = [o.matrix_world @ Vector(c) for o in os_ if o.type == 'MESH' for c in o.bound_box]; return Vector([min(p[i] for p in P) for i in range(3)]), Vector([max(p[i] for p in P) for i in range(3)])
def prop(a, x, y, h, rz=0, dz=0, z=None):                   # вещь Poly Haven по высоте h
    with bpy.data.libraries.load(f'{B}/ph/{a}/{a}_1k.blend') as (q, t): t.objects = [n for n in q.objects if 'LOD' not in n or n.endswith('LOD0')]
    os_ = [o for o in t.objects if o.type == 'MESH']; return _place(os_, a, x, y, h, rz, dz, z)
def glb(n, x, y, h, rz=0, dz=0, z=None):
    b = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/{n}.glb'); return _place([o for o in sc.objects if o not in b], n, x, y, h, rz, dz, z)
def _place(os_, a, x, y, h, rz, dz, z):
    e = link(bpy.data.objects.new(a, None)); [link(o) for o in os_ if o.name not in sc.objects]; bpy.context.view_layer.update(); lo, hi = bb(os_)
    for o in os_:
        if o.parent is None: o.parent = e
    s = h / (hi.z - lo.z); c = (lo + hi) / 2; e.scale = (s,) * 3; e.rotation_euler = (0, 0, rz); q = Vector((c.x, c.y, 0)) * s; q.rotate(e.rotation_euler); e.location = (x - q.x, y - q.y, (H(x, y) if z is None else z) - lo.z * s + dz); return e
def camera(p, t, lens=32, f=None, dist=None, roll=0):
    d = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', d)); sc.camera = o; o.location = p; q = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis('Z', roll); d.lens = lens; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.clip_end = 3000; d.clip_start = .02
    if f: d.dof.use_dof = True; d.dof.focus_distance = dist or (Vector(t) - Vector(p)).length; d.dof.aperture_fstop = f
    return o
def render(out, pct=50, spp=32, exp=.35, look='AgX - Medium High Contrast'):
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = spp; c.use_denoising = True; c.max_bounces = 7; c.transparent_max_bounces = 40; c.sample_clamp_indirect = 6; r.resolution_x, r.resolution_y, r.resolution_percentage = 1080, 1920, pct; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look; sc.view_settings.exposure = exp; r.image_settings.file_format = 'PNG'; r.filepath = os.path.abspath(out); bpy.ops.render.render(write_still=True)

"""Стоп-кадр степи из больших библиотек (Poly Haven + Objaverse): проверка уровня картинки.
python3 steppe.py <папка big> <вывод.png> [масштаб %] [сэмплы]"""
import bpy, sys, math, random, os
import numpy as np
from mathutils import Vector, noise
B, OUT = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]); PCT = int((sys.argv[3:] or [50])[0]); SPP = int((sys.argv[4:] or [48])[0]); pi = math.pi
random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; C = sc.collection
def link(o): C.objects.link(o); return o
def H(x, y):                                   # рельеф: у юрты ровно, дальше холмы
    d = math.hypot(x, y - 9); far = min(max((d - 22) / 120, 0), 1); n = noise.fractal(Vector((x / 150, y / 150, 3.1)), 1.15, 2.1, 7)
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
# ---------- небо и свет
SUN = math.radians(-128)                       # направление на солнце в плоскости
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{B}/ph/kloofendal_48d_partly_cloudy_puresky.hdr')
tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(75)); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); cl = N.new('ShaderNodeVectorMath'); cl.operation = 'MINIMUM'; cl.inputs[1].default_value = (6, 5.4, 4.8); L.new(e.outputs[0], cl.inputs[0])
bg = next(n for n in N if n.type == 'BACKGROUND'); L.new(cl.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .62
s = bpy.data.lights.new('sun', 'SUN'); s.energy = 4.6; s.angle = .012; s.color = (1, .76, .50); so = link(bpy.data.objects.new('sun', s)); d = Vector((math.cos(SUN) * math.cos(.30), math.sin(SUN) * math.cos(.30), math.sin(.30))); so.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
# ---------- земля
def grid(xs, ys, m, name): V = [(x, y, H(x, y)) for y in ys for x in xs]; n = len(xs); return mesh(name, V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m, uv=[(v[0] / 2.2, v[1] / 2.2) for v in V])
with bpy.data.libraries.load(f'{B}/ph/brown_mud_dry/brown_mud_dry_1k.blend') as (f, t): t.materials = f.materials
gm = t.materials[0]; T = gm.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); src = b.inputs['Base Color'].links[0].from_socket; gd = T.nodes.new('ShaderNodeVectorMath'); gd.operation = 'MULTIPLY'; gd.inputs[1].default_value = (1.35, 1.12, .72); T.links.new(src, gd.inputs[0]); T.links.new(gd.outputs[0], b.inputs['Base Color'])
grid(np.linspace(-26, 26, 210), np.linspace(-9, 45, 210), gm, 'near')
fm, T, b = mat('far', .95); n = T.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .16; n.inputs['Detail'].default_value = 12; tc = T.nodes.new('ShaderNodeTexCoord'); T.links.new(tc.outputs['Object'], n.inputs['Vector']); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .36; r.color_ramp.elements[1].position = .66; r.color_ramp.elements[0].color = (.10, .095, .035, 1); r.color_ramp.elements[1].color = (.36, .26, .095, 1); T.links.new(n.outputs[0], r.inputs[0]); T.links.new(r.outputs[0], b.inputs['Base Color'])
cdn = T.nodes.new('ShaderNodeCameraData'); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 40; mr.inputs[2].default_value = 620; mr.inputs[4].default_value = .80; mr.interpolation_type = 'SMOOTHERSTEP'; T.links.new(cdn.outputs['View Distance'], mr.inputs[0]); em = T.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value = (.50, .60, .78, 1); em.inputs[1].default_value = .62; mxs = T.nodes.new('ShaderNodeMixShader'); T.links.new(mr.outputs[0], mxs.inputs[0]); T.links.new(b.outputs[0], mxs.inputs[1]); T.links.new(em.outputs[0], mxs.inputs[2]); T.links.new(mxs.outputs[0], next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
g = grid(np.linspace(-330, 330, 260), np.linspace(44, 620, 230), fm, 'hills')
# ---------- трава, цветы, камни
def lib(a, pick, tint=None):
    with bpy.data.libraries.load(f'{B}/ph/{a}/{a}_1k.blend') as (f, t): t.objects = [n for n in f.objects if pick(n)]
    if tint:
        for m in {s.material for o in t.objects for s in o.material_slots}:
            T = m.node_tree
            for b in [n for n in T.nodes if n.type == 'BSDF_PRINCIPLED']:
                if not b.inputs['Base Color'].links: continue
                so_ = b.inputs['Base Color'].links[0].from_socket; oi = T.nodes.new('ShaderNodeObjectInfo'); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*tint[0], 1); r.color_ramp.elements[1].color = (*tint[1], 1); T.links.new(oi.outputs['Random'], r.inputs[0]); x = T.nodes.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; bw = T.nodes.new('ShaderNodeRGBToBW'); T.links.new(so_, bw.inputs[0]); T.links.new(bw.outputs[0], x.inputs[0]); T.links.new(r.outputs[0], x.inputs[1]); T.links.new(x.outputs[0], b.inputs['Base Color'])
    return [o.data for o in t.objects]
DRY = ((4.6, 3.15, 1.35), (2.7, 2.35, .85))
g1 = lib('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, DRY); g2 = lib('grass_medium_02', lambda n: n[-2:] in ('_a', '_b', '_c', '_d', '_e'), DRY); wd = lib('weed_plant_02', lambda n: n.endswith('LOD0')); rk = lib('namaqualand_boulder_02', lambda n: n.endswith('LOD1')) + lib('boulder_01', lambda n: n.endswith('LOD1'))
Y = Vector((.7, 10.5)); CAM = Vector((-1.9, -1.2, 1.35))
def put(me, x, y, s, sink=0): o = link(bpy.data.objects.new('i', me)); o.location = (x, y, H(x, y) - sink); o.rotation_euler = (random.uniform(-.1, .1), random.uniform(-.1, .1), random.uniform(0, 2 * pi)); o.scale = (s, s, s * random.uniform(.85, 1.25)); return o
k = 0
while k < 30000:
    y = -1 + 48 * random.random() ** 1.55; x = CAM.x + (y + 3) * random.uniform(-.62, .72)
    r = math.hypot(x - Y.x, y - Y.y); path = abs(x - (Y.x - 1.0) + (Y.y - y) * .20) if y < Y.y else 9       # вытоптано у юрты и тропа к двери
    if r < 3.0 or math.hypot(x - CAM.x, y - CAM.y) < 1.1: k += 1; continue
    dens = min(max((r - 3.0) / 2.6, 0), 1) * min(max((path - .25) / .8, .02), 1) * (.45 + .75 * (noise.noise(Vector((x / 2.4, y / 2.4, 8))) + .5)); k += 1
    if random.random() > dens or math.hypot(x - 1.75, y - 5.2) < 1.1 or (y < 5 and abs(x - (CAM.x + (y + 1.2) * .36)) < .75 and random.random() < .35): continue
    put(random.choice(g1 if random.random() < .72 else g2), x, y, random.uniform(.6, 1.35) * (1 + y / 60))
for _ in range(260): y = 1 + 12 * random.random(); x = CAM.x + (y + 2) * random.uniform(-.6, .7); math.hypot(x - Y.x, y - Y.y) > 3 and put(random.choice(wd), x, y, random.uniform(.6, 1.1))
for x, y, s in ((-3.6, 4.4, .42), (-4.2, 4.9, .26), (3.6, 5.2, .30), (6.8, 15, .9), (-8, 19, 1.2), (2.9, 4.6, .16)): put(random.choice(rk), x, y, s, .12 * s)
# ---------- юрта
felt = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5); felt2 = fabric('felt2', 'wool_boucle', (.50, .41, .29), 9, .8, .4); rope, T, b = mat('rope', .9, (.23, .14, .075)); wood, T, b = mat('wood', .55, (.30, .055, .025)); dark, *_ = mat('dark', .6, (.16, .035, .018))
R, Hw, Rt, Ht = 2.65, 1.62, .55, 3.02; z0 = H(Y.x, Y.y) - .04
def surf(name, prof, a0, a1, m, wob=.02, n=220, seed=0.):      # полотнище войлока со складками и толщиной
    V, UV = [], []
    for i in range(n + 1):
        a = a0 + (a1 - a0) * i / n
        for j, (r, z) in enumerate(prof): q = noise.noise(Vector((math.cos(a) * 3.2 + seed, math.sin(a) * 3.2, z * 1.5))) + .5 * noise.noise(Vector((a * 11 + seed, z * .8, 5))); r2 = r + wob * q * 2; V.append((Y.x + r2 * math.cos(a), Y.y + r2 * math.sin(a), z0 + z + wob * .8 * noise.noise(Vector((a * 6, r * 2, seed))))); UV.append((a * r / 2.6, z / 2.6 + r / 2.6))
    k = len(prof); o = mesh(name, V, [(i * k + j, (i + 1) * k + j, (i + 1) * k + j + 1, i * k + j + 1) for i in range(n) for j in range(k - 1)], m, uv=UV); md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = .035; md.offset = 1; return o
lerp = lambda a, b, n: [tuple(np.array(a) + (np.array(b) - np.array(a)) * i / n) for i in range(n + 1)]
door = -pi / 2 - .16; dw = .21
surf('wall', lerp((R + .03, 0), (R, Hw), 26), door + dw, door + 2 * pi - dw, felt, .022)
roof = lambda t: (R + .06 + (Rt - R - .06) * t, Hw - .03 + (Ht - Hw) * (t + .10 * math.sin(pi * t)))
surf('skirt', [(R + .075, Hw - .30 + .30 * i / 8) for i in range(9)] + [roof(i / 24 * .96) for i in range(25)], door + .30, door + pi + .25, felt2, .024, seed=3); surf('roof2', [(R + .10, Hw - .24 + .24 * i / 8) for i in range(9)] + [(lambda q: (q[0] + .03, q[1] + .035))(roof(i / 24 * .93)) for i in range(25)], door + pi - .1, door + 2 * pi + .42, felt, .024, seed=7)
def tube(P, r, m, res=3): cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = res; sp = cu.splines.new('POLY'); sp.points.add(len(P) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(sp.points, P)]; cu.materials.append(m); return link(bpy.data.objects.new('c', cu))
P3 = lambda a, r, z: (Y.x + r * math.cos(a), Y.y + r * math.sin(a), z0 + z)
for z in (.55, 1.12): tube([P3(door + dw + (2 * pi - 2 * dw) * i / 160, R + .075, z + .02 * math.sin(i)) for i in range(161)], .014, rope)
for q in range(16):                            # косые верёвки крыши крест-накрест
    for s_ in (-1, 1): a = q / 16 * 2 * pi + .1; tube([P3(a + s_ * .42 * t, *(lambda p: (p[0] + .085, p[1] + .09))(roof(t))) for t in np.linspace(0, .93, 22)], .010, rope)
# тканая лента с орнаментом «қошқар мүйіз»
from PIL import Image, ImageDraw
W_ = 512; im = Image.new('RGB', (W_, 256), (120, 22, 16)); d_ = ImageDraw.Draw(im); cream, blue = (226, 200, 150), (24, 52, 84)
d_.rectangle((0, 0, W_, 22), fill=blue); d_.rectangle((0, 234, W_, 256), fill=blue)
for yy in (30, 220): d_.rectangle((0, yy, W_, yy + 6), fill=cream)
for sx in (-1, 1):
    X = lambda v: 256 + sx * v
    pts = [(X(8 + 78 * math.sin(t * 2.2) + 26 * t), 205 - 135 * math.sin(t * 1.42)) for t in np.linspace(0, 1, 24)]; d_.line(pts, fill=cream, width=20, joint='curve'); cx, cy = X(118), 92; d_.line([(cx + sx * (44 - 6.0 * t) * math.cos(-1.9 + t), cy + (44 - 6.0 * t) * math.sin(-1.9 + t)) for t in np.linspace(0, 5.6, 40)], fill=cream, width=17, joint='curve')
d_.polygon([(256, 48), (276, 84), (256, 120), (236, 84)], fill=cream); [d_.polygon([(x, 90), (x + 26, 128), (x, 166), (x - 26, 128)], fill=blue) for x in (0, 512)]
im.save(f'{B}/orn.png'); om, T, b = mat('orn', .95); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(f'{B}/orn.png', True); T.links.new(q.outputs[0], b.inputs['Base Color']); nn = T.nodes.new('ShaderNodeTexImage'); nn.image = tex(f'{B}/ph/wool_boucle_n.jpg'); m_ = T.nodes.new('ShaderNodeNormalMap'); m_.inputs[0].default_value = .8; T.links.new(nn.outputs[0], m_.inputs[1]); T.links.new(m_.outputs[0], b.inputs['Normal'])
n = 260; V = []; UV = []
for i in range(n + 1):
    a = door + dw + .02 + (2 * pi - 2 * dw - .04) * i / n; wv = .012 * noise.noise(Vector((a * 7, 1, 1)))
    for j in range(2): V.append(P3(a, R + .155 + wv, Hw - .40 + j * .30 + wv)); UV.append((i / n * 52, j))
mesh('band', V, [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)], om, uv=UV)
# дверь: рама, створки, резьба
def box(c, s, m, rz, bev=.012): x, y, z = s; o = mesh('b', [(sx * x / 2, sy * y / 2, sz * z / 2) for sx in (-1, 1) for sy in (-1, 1) for sz in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False); o.location = c; o.rotation_euler = (0, 0, rz); bv = o.modifiers.new('b', 'BEVEL'); bv.width = bev; bv.segments = 2; return o
rz = door + pi / 2; u = Vector((math.cos(rz), math.sin(rz), 0)); f_ = Vector((math.cos(door), math.sin(door), 0)); D0 = Vector((*Y, z0)) + f_ * (R + .04)
gold, *_ = mat('gold', .5, (.55, .30, .06)); [box(D0 + u * sx * .50 + Vector((0, 0, .80)), (.10, .20, 1.62), wood, rz) for sx in (-1, 1)]; box(D0 + Vector((0, 0, 1.60)), (1.16, .24, .13), wood, rz); box(D0 + Vector((0, 0, .06)), (1.12, .24, .12), dark, rz)
for sx in (-1, 1):
    c = D0 + u * sx * .225 + Vector((0, 0, .82)); box(c, (.44, .06, 1.40), dark, rz)
    for zz, hh in ((-.40, .46), (.12, .46), (.52, .22)): box(c + f_ * .035 + Vector((0, 0, zz)), (.34, .03, hh), wood, rz, .02); hh > .3 and tube([c + f_ * .058 + Vector((0, 0, zz)) + u * (.11 * math.cos(t) * (1 - t / 14)) + Vector((0, 0, .15 * math.sin(t) * (1 - t / 14))) for t in np.linspace(0, 10, 60)], .008, gold)
# шанырақ
for j in range(1): tube([P3(a, Rt + .02, Ht + .08) for a in np.linspace(0, 2 * pi, 60)], .055, wood)
for ax in (0, 1):
    for k in (-1, 0, 1): tube([(Y.x + (t if ax else k * .15), Y.y + (k * .15 if ax else t), z0 + Ht + .10 + .20 * math.cos(t / Rt * pi / 2)) for t in np.linspace(-Rt, Rt, 18)], .020, wood)
surf('flap', [(Rt * (1.12 - .9 * i / 10), Ht + .16 + .17 * math.sin(i / 10 * pi / 2)) for i in range(11)] , door + 1.7, door + 4.1, felt2, .02, 60, 2)
# ---------- беркут на камне (скан, CC0)
bpy.ops.import_scene.gltf(filepath=f'{B}/glb/eagle.glb'); ro = [o for o in bpy.context.selected_objects if o.parent is None]; e_ = link(bpy.data.objects.new('eagle', None)); [setattr(o, 'parent', e_) for o in ro]; bpy.context.view_layer.update()
def bb(os_): P = [o.matrix_world @ Vector(c) for o in os_ if o.type == 'MESH' for c in o.bound_box]; return Vector([min(p[i] for p in P) for i in range(3)]), Vector([max(p[i] for p in P) for i in range(3)])
E = Vector((-2.20, 2.55)); st = put(rk[0], E.x, E.y, .52, .06); st.rotation_euler = (0, 0, .5); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); inv = st.matrix_world.inverted(); top = max((st.matrix_world @ v.co for v in st.data.vertices), key=lambda q: q.z)
e_.scale = (.72,) * 3; e_.rotation_euler = (0, 0, math.radians(20)); bpy.context.view_layer.update(); lo, hi = bb(e_.children_recursive); e_.location = (top.x - (lo.x + hi.x) / 2, top.y - (lo.y + hi.y) / 2, top.z - lo.z - .13)
# вещи у юрты (Poly Haven, CC0)
def prop(a, x, y, h, rz=0, dz=0):
    f = f'{B}/ph/{a}/{a}_1k.blend'
    if not os.path.exists(f): print('нет', a); return
    with bpy.data.libraries.load(f) as (q, t): t.objects = [n for n in q.objects if 'LOD' not in n or n.endswith('LOD0')]
    os_ = [o for o in t.objects if o.type == 'MESH']; e = link(bpy.data.objects.new(a, None)); [link(o) for o in os_]; bpy.context.view_layer.update(); lo, hi = bb(os_)
    for o in os_:
        if o.parent is None: o.parent = e
    s_ = h / (hi.z - lo.z); e.scale = (s_,) * 3; e.rotation_euler = (0, 0, rz); e.location = (x, y, H(x, y) - lo.z * s_ + dz)
prop('stone_fire_pit', 1.45, 4.6, .30, .3); prop('wooden_bucket_01', 2.35, 6.35, .36, 1); prop('brass_pot_01', 1.95, 5.35, .24, 2); prop('metal_jug', 2.75, 6.0, .34, .5); prop('wooden_stool_01', .72, 5.35, .32, .9); prop('wicker_basket_01', -1.75, 7.6, .32, .4); prop('treasure_chest', -2.35, 7.55, .50, .55)
# ---------- камера, воздух, вывод
cd = bpy.data.cameras.new('c'); co = link(bpy.data.objects.new('c', cd)); sc.camera = co; co.location = (CAM.x, CAM.y, H(CAM.x, CAM.y) + CAM.z); t = Vector((.10, 10, 1.75)); co.rotation_euler = (t - co.location).to_track_quat('-Z', 'Y').to_euler(); cd.lens = 31; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36; cd.clip_end = 3000; cd.dof.use_dof = True; cd.dof.focus_distance = 5.2; cd.dof.aperture_fstop = 5.6
sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = SPP; cy.use_denoising = True; cy.max_bounces = 6; cy.transparent_max_bounces = 12; cy.sample_clamp_indirect = 6; sc.render.resolution_x = 1080; sc.render.resolution_y = 1920; sc.render.resolution_percentage = PCT; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .35
vl = sc.view_layers[0]; vl.use_pass_mist = True; w.mist_settings.start = 25; w.mist_settings.depth = 520; w.mist_settings.falloff = 'LINEAR'; vl.use_pass_z = False
sc.render.image_settings.media_type = 'IMAGE' if hasattr(sc.render.image_settings, 'media_type') else None; sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = OUT; print('объектов', len(sc.objects)); bpy.ops.render.render(write_still=True); print('ГОТОВО')

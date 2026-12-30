"""Монумент Независимости (Алматы) по фото: стела 28 м, воин на крылатом барсе, 4 фигуры, ажурные панели, книга. python3 mon.py [проба.png] → $O/glb/mon.blend
Заготовки (CC BY): барс GremorySaiyan, рыцарь DM-913, лошадь; «Мадонна на троне» (CC0). Панели — свои, по силуэтам"""
import bpy, sys, math, numpy as np, random, bmesh, mathutils as mu
from math import pi, sin, cos
G = '/tmp/claude-0/s/935394983640/scratchpad/big/glb/'; V = mu.Vector; bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; random.seed(3)
def mat(n, c, r, m=0, bump=0, sc=8, sh=0, wear=None):
    x = bpy.data.materials.new(n); x.use_nodes = True; N, L = x.node_tree.nodes, x.node_tree.links; p = N['Principled BSDF']; p.inputs['Roughness'].default_value = r; p.inputs['Metallic'].default_value = m; t = N.new('ShaderNodeTexCoord'); q = N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value = sc; q.inputs['Detail'].default_value = 6; L.new(t.outputs['Object'], q.inputs['Vector'])
    R = N.new('ShaderNodeValToRGB'); R.color_ramp.elements[0].position = .33; R.color_ramp.elements[1].position = .68; R.color_ramp.elements[0].color = (*[v * (1 - sh) for v in c], 1); R.color_ramp.elements[1].color = (*[v * (1 + sh * .6) for v in c], 1); L.new(q.outputs[0], R.inputs[0]); out = R.outputs[0]
    if wear: g = N.new('ShaderNodeNewGeometry'); w = N.new('ShaderNodeValToRGB'); w.color_ramp.elements[0].position = .50; w.color_ramp.elements[1].position = .60; w.color_ramp.elements[0].color = (0, 0, 0, 1); w.color_ramp.elements[1].color = (1, 1, 1, 1); L.new(g.outputs['Pointiness'], w.inputs[0]); mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[7].default_value = (*wear, 1); L.new(w.outputs[0], mx.inputs[0]); L.new(out, mx.inputs[6]); out = mx.outputs[2]
    L.new(out, p.inputs['Base Color'])
    if bump: b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .03; L.new(q.outputs[0], b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
    return x
GR = mat('mon_granit', (.36, .205, .145), .55, 0, .25, 6, .22); GS = mat('mon_svet', (.52, .37, .29), .6, 0, .2, 6, .15); GT = mat('mon_shov', (.17, .11, .085), .8); BR = mat('mon_bronza', (.075, .058, .042), .40, .85, .2, 3, .35, (.23, .16, .095)); ZO = mat('mon_zoloto', (.95, .60, .14), .24, 1, 0, 5, .1)
def ob(n, vs, fs, m, sm=False):
    me = bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in vs], [], fs); me.update(); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(n, me); S.collection.objects.link(o); me.materials.append(m); me.polygons.foreach_set('use_smooth', [sm] * len(me.polygons)); return o
def bev(o, w=.04, k=2): b = o.modifiers.new('b', 'BEVEL'); b.width = w; b.segments = k; b.limit_method = 'ANGLE'; b.angle_limit = .6; return o
def cube(p, s, m, rz=0, w=.04): x, y, z = [v / 2 for v in s]; o = ob('k', [(a * x, b * y, c * z) for a in (-1, 1) for b in (-1, 1) for c in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m); o.location = p; o.rotation_euler = (0, 0, rz); return bev(o, w)
def prof(P, m, w=.05): V_ = [(a * r, b * r, z) for z, r in P for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; n = len(P); return bev(ob('st', V_, [(0, 1, 2, 3), tuple((n - 1) * 4 + i for i in range(4))] + [(k * 4 + i, k * 4 + (i + 1) % 4, k * 4 + 4 + (i + 1) % 4, k * 4 + 4 + i) for k in range(n - 1) for i in range(4)], m), w)
def tube(P, r, m, cyc=False, rr=None): c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 3; s = c.splines.new('POLY'); s.points.add(len(P) - 1); [setattr(s.points[i], 'co', (*p, 1)) or setattr(s.points[i], 'radius', rr[i] if rr else 1) for i, p in enumerate(P)]; s.use_cyclic_u = cyc; c.use_fill_caps = True; o = bpy.data.objects.new('t', c); S.collection.objects.link(o); c.materials.append(m); return o
def disk(p, r, h, m, ax='Y', n=48): bpy.ops.mesh.primitive_cylinder_add(vertices=n, radius=r, depth=h, location=p, rotation=(pi / 2, 0, 0) if ax == 'Y' else (0, pi / 2, 0) if ax == 'X' else (0, 0, 0)); o = bpy.context.object; o.data.materials.append(m); return bev(o, .025)
def sph(p, s, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=18, radius=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def glb(n): d = np.load(G + n + '.npz'); return [V(q) for q in d['v'].tolist()], [tuple(q) for q in d['f'].tolist()]     # облегчённые заготовки (lite.py имя кадр вершин)
def fit(vs, H, rz=0, ax=2):
    R = mu.Matrix.Rotation(rz, 3, 'Z'); vs = [R @ v for v in vs]; lo = [min(v[i] for v in vs) for i in range(3)]; hi = [max(v[i] for v in vs) for i in range(3)]; k = H / (hi[ax] - lo[ax]); c = V(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2])); return [(v - c) * k for v in vs]
def sost(L, m, vox=.03):                                              # фигура из мягких объёмов → один литой меш
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]; bpy.ops.object.convert(target='MESH'); bpy.ops.object.join(); o = bpy.context.object; r = o.modifiers.new('r', 'REMESH'); r.voxel_size = vox; r.use_smooth_shade = True; s = o.modifiers.new('s', 'SMOOTH'); s.iterations = 6; s.factor = .5; o.data.materials.clear(); o.data.materials.append(m); return o
def ryad(b0, loc, rz=0, k=1): e = bpy.data.objects.new('g', None); S.collection.objects.link(e); [setattr(o, 'parent', e) for o in list(S.objects) if o not in b0 and o is not e and o.parent is None]; e.location = loc; e.rotation_euler = (0, 0, rz); e.scale = (k,) * 3; return e
# ── основание и стела
[disk((0, 0, .12 + i * .22), 8.6 - i * 1.15, .24, GS, 'Z', 96) for i in range(4)]; Z0 = .9
prof([(Z0, 1.75), (Z0 + .55, 1.75), (Z0 + .56, 1.45), (Z0 + 2.9, 1.42), (Z0 + 3.0, 1.28), (20.2, 1.0)], GR)
[prof([(z, w := 1.29 - (z - 3.9) * .0171), (z + .035, w)], GT, .002) for z in [3.9 + i * 1.35 for i in range(12)]]
for a in range(4):                                                    # резьба на гранях: рамки и ромбы кошкар-муйиз
    R = mu.Matrix.Rotation(a * pi / 2, 4, 'Z')
    for i in range(11):
        z = 4.6 + i * 1.35; w = 1.29 - (z - 3.9) * .0171; o = cube((0, -w, z), (.9, .09, 1.0), GR, 0, .03); o.matrix_world = R @ mu.Matrix.Translation((0, -w, z)); L = []
        for s in (-1, 1): L.append(tube([(s * .035, 0, -.38), (s * .035, 0, .06)] + [(s * (.205 - (.17 - .022 * t) * cos(t)), 0, .10 + (.17 - .022 * t) * sin(t)) for t in [j * .4 for j in range(13)]], .032, GS)); L.append(tube([(s * .33, 0, -.38), (s * .20, 0, -.16), (s * .07, 0, -.38)], .026, GS))
        for q in L: q.matrix_world = R @ mu.Matrix.Translation((0, -w - .05, z))
    for q in (disk((0, 0, 0), .80, .16, GS), disk((0, 0, 0), .64, .22, GR), disk((0, 0, 0), .15, .30, GS), *[tube([(.2 * cos(t), -.12, .2 * sin(t)), (.58 * cos(t), -.12, .58 * sin(t))], .045, GS) for t in [j * pi / 6 for j in range(12)]]): q.matrix_world = R @ mu.Matrix.Translation((0, -1.05, 21.35)) @ q.matrix_basis
prof([(20.2, 1.22), (20.55, 1.22), (20.56, .98), (22.15, .98), (22.16, 1.2), (22.7, 1.2), (22.71, .92), (23.15, .74), (23.5, .72), (23.8, .95), (23.81, 1.12), (24.1, 1.12)], GR)
[tube([(x, y, 23.0), (x * 1.25, y * 1.25, 23.3), (x * 1.3, y * 1.3, 23.7)], .13, GS) for x, y in ((.78, 0), (-.78, 0), (0, .78), (0, -.78))]
ob('skala', [(x, y, z) for z, r in ((24.05, .9), (24.5, .45), (24.75, .35)) for x, y in ((r, r * .5), (-r, r * .5), (-r, -r * .5), (r, -r * .5))], [(0, 1, 2, 3), (8, 9, 10, 11)] + [(k * 4 + i, k * 4 + (i + 1) % 4, k * 4 + 4 + (i + 1) % 4, k * 4 + 4 + i) for k in range(2) for i in range(4)], BR)
# ── крылатый барс (бежит в −X), на нём воин
b0 = set(S.objects); vs, fs = glb('m_leo'); vs = fit(vs, 3.5, pi, 0); ob('bars', vs, fs, BR, True); zt = max(v.z for v in vs if abs(v.x) < .3)
for s in (-1, 1):
    for i in range(9): u = i / 8; P = [(-.55 + .12 * i, s * .28, zt * .72), (-.25 + .16 * i, s * (.75 + .1 * u), zt * .85 + .30 * (1 - u)), (.55 + .20 * i * (1 - .3 * u), s * (1.0 + .1 * u), zt * .95 + .95 * (1 - u * .9))]; o = tube([tuple(V(P[0]) * (1 - t) ** 2 + V(P[1]) * 2 * t * (1 - t) + V(P[2]) * t * t) for t in [j / 8 for j in range(9)]], .085, ZO if i < 6 else BR, False, [1, 1.1, 1.2, 1.2, 1.15, 1.05, .9, .7, .25]); o.scale = (1, 1, 1)
ryad(b0, (0, 0, 24.45), 0)
b0 = set(S.objects); vs, fs = glb('m_kni'); vs = fit(vs, 3.0, pi)
q_ = lambda a_, b_, r: (lambda L: (sum(v.x for v in L) / len(L), sum(v.y for v in L) / len(L), sum(v.z for v in L) / len(L)))([v for v in vs if a_ < v.z < b_ and math.hypot(v.x, v.y) > r]); A_, B_ = q_(2.6, 9, .35), q_(-1, .5, .45)     # копьё убрать: всё у его оси
def os_(v): k = (v.z - B_[2]) / (A_[2] - B_[2]); return math.hypot(v.x - B_[0] - (A_[0] - B_[0]) * k, v.y - B_[1] - (A_[1] - B_[1]) * k)
fs = [p for p in fs if not all(os_(vs[i]) < (.035 if 1.2 < vs[i].z < 1.75 else .22) for i in p)]
us = sorted({i for p in fs for i in p}); ix = {a: i for i, a in enumerate(us)}; vs = fit([vs[i] for i in us], 2.75); fs = [tuple(ix[i] for i in p) for p in fs]; ob('voin', vs, fs, BR, True); print('копьё', A_, B_)
hd = [v for v in vs if v.z > 2.35]; hx, hy = sum(v.x for v in hd) / len(hd), sum(v.y for v in hd) / len(hd); hr = [v for v in vs if v.z < 1.6 and v.x > .3]; X = max(vs, key=lambda v: v.x if .9 < v.z < 1.7 else -9); X2 = min(vs, key=lambda v: v.x if .9 < v.z < 1.7 else 9); fy = min(v.y for v in vs if 1.8 < v.z < 2.1 and abs(v.x) < .2)
n = 32; P = ((2.42, .235), (2.52, .24), (2.62, .215), (2.95, .13), (3.35, .055), (3.6, .03), (3.7, .012)); ob('shapka', [(hx + r * cos(i * 2 * pi / n), hy + r * sin(i * 2 * pi / n), z) for z, r in P for i in range(n)], [tuple(range(n))] + [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for k in range(len(P) - 1) for i in range(n)], BR, True); sph((hx, hy, 3.72), (.05, .05, .07), ZO); tube([(hx + .245 * cos(t), hy + .245 * sin(t), 2.54) for t in [i * pi / 12 for i in range(24)]], .03, ZO, True)
for s in (-1, 1): tube([(hx + s * .06, hy - .23, 2.56), (hx + s * .10, hy - .22, 2.9), (hx + s * .09, hy - .15, 3.12)], .032, ZO, rr=[1, 1, .3]); tube([(hx + s * .15, hy - .17, 2.56), (hx + s * .20, hy - .15, 2.78), (hx + s * .24, hy - .12, 2.95)], .028, ZO, rr=[1, 1, .3])
tube([(hx, hy - .24, 2.56), (hx, hy - .20, 2.8), (hx, hy - .12, 3.05)], .035, ZO, rr=[1, 1, .3]); disk((0, fy - .02, 1.98), .15, .05, ZO); disk((0, fy - .05, 1.98), .09, .05, ZO)
for i in range(3): x = .16 + i * .10; tube([(x, .22, 1.7), (x + .1, .26, 2.75)], .014, BR); tube([(x + .06, .25, 2.45), (x + .1, .26, 2.8)], .05, ZO, rr=[.6, .15])
x, y, z = X; tube([(x + .02 + .22 * sin(t * 1.0) ** 2 * (1 if abs(t) < 2 else 1), y - .75 * t / 1.5, z - .05 + .10 * abs(t) ** 2 * .5) for t in [-1.5 + i * .15 for i in range(21)]], .035, BR, rr=[.4 + .6 * (1 - abs(i - 10) / 10) for i in range(21)]); x, y, z = X2; tube([(x + .03, y - .05, z - .2), (x, y - .08, z + .12), (x - .02, y - .1, z + .42)], .06, BR, rr=[.4, 1.2, .3])
ryad(b0, (.1, 0, 24.45 + zt - .1), -pi / 2 * .55, 1.0)
# ── книга и плита с текстом
for i in range(6): [cube((s * .55, -1.47, Z0 + 2.35 - i * .22), (.85 - .3 * (i == 5), .03, .05), GS, 0, .005) for s in (-1, 1)]
[ob('kniga', [(0, -2.75, Z0 + .10), (s * .35, -2.75, Z0 + .22), (s * .8, -2.75, Z0 + .12), (0, -2.0, Z0 + .32), (s * .35, -2.0, Z0 + .46), (s * .8, -2.0, Z0 + .34), (0, -2.75, Z0), (s * .8, -2.75, Z0), (0, -2.0, Z0), (s * .8, -2.0, Z0)], [(0, 1, 4, 3), (1, 2, 5, 4), (0, 6, 7, 2, 1), (3, 4, 5, 9, 8), (2, 7, 9, 5)], BR) for s in (-1, 1)]; sph((.38, -2.35, Z0 + .37), (.16, .2, .03), ZO)
# ── полукруг: гранитные столбы и бронзовые ажурные панели
R0 = 17.; N = 10
def stolb(): b0 = set(S.objects); cube((0, 0, 1.45), (.85, .6, 2.9), GR); disk((0, 0, 2.9), .46, .62, GR); disk((0, -.3, 2.9), .30, .08, GS); [tube([(.26 * cos(t), -.35, 2.9 + .26 * sin(t)), (0, -.35, 2.9)], .02, GT) for t in [j * pi / 4 for j in range(8)]]; cube((0, -.31, 1.5), (.55, .05, 1.9), GS, 0, .02); cube((0, 0, .2), (1.05, .8, .4), GS); return b0
def chel(x, k, m, tip):                                               # барельефная фигурка: халат, голова, шапка, руки
    L = [tube([(x, 0, 0), (x, 0, .55 * k), (x, 0, .95 * k)], .19 * k, m, rr=[1.35, 1.0, .8]), sph((x, 0, 1.18 * k), (.115 * k, .11 * k, .135 * k), m)]
    for s in (-1, 1): a = random.uniform(-.2, 1.2) if tip else -.1; L.append(tube([(x + s * .15 * k, 0, .95 * k), (x + s * .32 * k, -.04, (.68 + .1 * a) * k), (x + s * (.22 + .12 * a) * k, -.1, (.62 + .42 * a) * k)], .055 * k, m))
    L.append(tube([(x, 0, 1.24 * k), (x, 0, (1.42 if tip % 2 else 1.6) * k)], .12 * k, m, rr=[1, .15 if tip % 2 == 0 else .8])); return L
def panel(j):
    b0 = set(S.objects); W = 3.6; cube((0, 0, .35), (W + .3, .55, .7), GR); [cube((x, -.29, .38), (.8, .05, .34), GS, 0, .02) for x in (-1.2, 0, 1.2)]; [cube((s * W / 2, 0, 1.65), (.09, .12, 1.8), BR) for s in (-1, 1)]; cube((0, 0, .80), (W, .14, .12), BR); tube([(-W / 2, 0, 2.5), (-W / 2 + .3, 0, 2.62), (-.75, 0, 2.62), (-.4, 0, 2.85), (0, 0, 2.95), (.4, 0, 2.85), (.75, 0, 2.62), (W / 2 - .3, 0, 2.62), (W / 2, 0, 2.5)], .06, BR)
    L = []; n = 5; [L.extend(chel(-1.35 + i * .68 + random.uniform(-.08, .08), random.choice((.62, .7, .95, 1.08, 1.15)), BR, random.randrange(4))) for i in range(n)]
    for q in L: q.location = (q.location[0], q.location[1], q.location[2] + .85)
    M = sost(L, BR, .035); [tube([(random.uniform(-1.7, 1.7), .04, .85), (random.uniform(-1.7, 1.7), .05, 1.8), (random.uniform(-1.7, 1.7), .04, 2.65)], .03, BR) for _ in range(4)]
    for s in (-1, 1): tube([(s * (1.2 + .32 * cos(t) * (1 - t / 12)), .02, 2.25 + .3 * sin(t) * (1 - t / 12)) for t in [i * .4 for i in range(18)]], .035, BR)
    if j % 3 == 1: tube([(-1.5, .03, 2.2), (-.7, .03, 2.45), (0, .03, 2.3), (.7, .03, 2.45), (1.5, .03, 2.2)], .05, BR)
    return b0
for j in range(N + 1):
    a = pi * (.02 + .96 * j / N); 
    b0 = stolb(); ryad(b0, (R0 * cos(a), R0 * sin(a), 0), a - pi / 2)
    if j < N and j != N // 2 - 1 + 0 or j == N: 
        if j < N: am = pi * (.02 + .96 * (j + .5) / N); b0 = panel(j); ryad(b0, (R0 * cos(am), R0 * sin(am), 0), am - pi / 2)
    elif j < N: am = pi * (.02 + .96 * (j + .5) / N); b0 = panel(j); ryad(b0, (R0 * cos(am), R0 * sin(am), 0), am - pi / 2)
# ── четыре фигуры: двое детей на жеребятах, Мать-Земля, Мудрец-Небо
def ped(h=1.1, s=(3.0, 1.5)): prof([(0, 1), (.3, 1), (.31, .9), (h, .84)], GS).scale = (s[0] / 2, s[1] / 2, 1)
def rebenok(z): return sost([tube([(0, 0, z), (0, 0, z + .32), (0, 0, z + .52)], .15, BR, rr=[1.05, .95, .85]), tube([(0, 0, z + .5), (0, 0, z + .66)], .06, BR), sph((0, 0, z + .74), (.14, .15, .17), BR)] + [q for s in (-1, 1) for q in (tube([(0, s * .1, z + .02), (-.22, s * .28, z - .08), (-.12, s * .33, z - .5), (-.18, s * .33, z - .62)], .085, BR, rr=[1.1, 1, .8, .6]), tube([(0, s * .17, z + .5), (-.14, s * .27, z + .24), (-.36, s * .14, z + .28)], .055, BR))], BR, .025)
hv, hf = glb('kon'); hv = fit(hv, 1.8, pi / 2); hz = max(v.z for v in hv if abs(v.x - .15) < .1); print('конь спина', hz)
for s in (-1, 1): b0 = set(S.objects); ped(1.1, (3.6, 1.5)); o = ob('zhereb', hv, hf, BR, True); o.location = (0, 0, 1.1); r = rebenok(hz + .1); r.location = (r.location[0] + .12, r.location[1], r.location[2] + 1.1); ryad(b0, (s * 9.5, -4.5, 0), 0 if s > 0 else pi)
b0 = set(S.objects); ped(1.1, (1.9, 1.9)); vs, fs = glb('m_mad'); o = ob('mat', fit(vs, 2.4, float(sys.argv[3]) if len(sys.argv) > 3 else 0), fs, BR, True); o.location = (0, 0, 1.1); ryad(b0, (10.2, 2.6, 0), -.5)
b0 = set(S.objects); ped(1.1, (1.9, 1.9)); o = sost([tube([(0, .1, 0), (0, .05, .6), (0, .08, 1.3), (0, .05, 1.62)], .42, BR, rr=[1.7, 1.5, 1.0, .55]), sph((0, 0, 1.95), (.18, .2, .24), BR), tube([(0, .02, 2.08), (0, .03, 2.55)], .2, BR, rr=[1.1, .15]), tube([(0, -.15, 1.85), (0, -.24, 1.4)], .12, BR, rr=[1, .2]), sph((0, -.45, .55), (.62, .4, .28), BR)] + [tube([(s * .36, .05, 1.45), (s * .55, -.2, 1.0), (s * .3, -.5, .85)], .14, BR) for s in (-1, 1)], BR, .04); o.location = (o.location[0], o.location[1], o.location[2] + 1.1); ryad(b0, (-10.2, 2.6, 0), .5)
# ── всё в один корень и файл
bpy.context.view_layer.update(); bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.convert(target='MESH'); bpy.context.view_layer.update(); M = [o for o in S.objects if o.type == 'MESH']
for o in M: w = o.matrix_world.copy(); o.parent = None; o.matrix_world = w
[bpy.data.objects.remove(o) for o in list(S.objects) if o.type != 'MESH']; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in M]; bpy.context.view_layer.objects.active = M[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = 'MONUMENT'; bpy.ops.object.transform_apply(); print('вершин', len(o.data.vertices)); bpy.data.libraries.write(G + 'mon.blend', {o}, compress=True)
if len(sys.argv) > 1:
    KA = (((-14, -40, 5), (0, 0, 13), 32), ((-6, -10.5, 28), (0, 0, 27), 55), ((-13, -14, 3), (0, 4, 2.4), 35))
    w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; q = w.node_tree.nodes['Background']; q.inputs[0].default_value = (.45, .62, .95, 1); q.inputs[1].default_value = .8; L = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); L.data.energy = 4.5; L.data.angle = .02; L.rotation_euler = (.85, 0, .6); S.collection.objects.link(L); S.render.engine = 'CYCLES'; S.cycles.samples = 20; S.cycles.use_denoising = True; S.view_settings.view_transform = 'AgX'; bpy.ops.mesh.primitive_plane_add(size=200); bpy.context.object.data.materials.append(GS)
    for i, (p, t, l) in enumerate(KA): c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); S.collection.objects.link(c); c.data.lens = l; c.location = p; c.rotation_euler = (V(t) - V(p)).to_track_quat('-Z', 'Y').to_euler(); S.camera = c; S.render.resolution_x, S.render.resolution_y = 540, 760; S.render.filepath = f'{sys.argv[1]}{i}.png'; bpy.ops.render.render(write_still=True)

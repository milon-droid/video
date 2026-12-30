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
prof([(Z0, 1.75), (Z0 + .55, 1.75), (Z0 + .56, 1.45), (Z0 + 2.9, 1.42), (Z0 + 3.0, 1.28)], GR)
def lat(P, m, p=(0, 0, 0), n=28): return ob('lat', [(p[0] + r * cos(2 * pi * i / n), p[1] + r * sin(2 * pi * i / n), p[2] + z) for z, r in P for i in range(n)], [tuple(range(n))] + [tuple((len(P) - 1) * n + i for i in range(n))] + [(k * n + i, k * n + (i + 1) % n, k * n + n + (i + 1) % n, k * n + n + i) for k in range(len(P) - 1) for i in range(n)], m, True)
def zav(x, z, r, d, a0=0, k=11, w=.03): return tube([(x + d * (r * (1 - t / (k * .5))) * cos(a0 + t), 0, z + (r * (1 - t / (k * .5))) * sin(a0 + t)) for t in [j * .4 for j in range(k)]], w, GS)      # завиток
def uzor(w, h, r=.03):                                                # казахский узор «кошкар-муйиз» в рамке w×h
    L = [tube([(-w, 0, -h), (w, 0, -h), (w, 0, h), (-w, 0, h)], r * .7, GS, True), tube([(0, 0, -h * .85), (0, 0, h * .15)], r, GS)]
    for d in (-1, 1): L += [tube([(0, 0, h * .15), (d * w * .25, 0, h * .55), (d * w * .62, 0, h * .62), (d * w * .78, 0, h * .30), (d * w * .55, 0, h * .08), (d * w * .36, 0, h * .24)], r, GS), tube([(0, 0, -h * .55), (d * w * .40, 0, -h * .18), (d * w * .78, 0, -h * .32), (d * w * .68, 0, -h * .66), (d * w * .38, 0, -h * .58)], r, GS), tube([(d * w * .1, 0, h * .85), (d * w * .5, 0, h * .80), (d * w * .85, 0, h * .85)], r, GS)]
    return L
ZA, ZB = 3.9, 17.1; sh = lambda z: 1.22 - (z - ZA) * .0125             # полуширина ствола
prof([(ZA, sh(ZA) - .14), (ZB, sh(ZB) - .14)], GR, .01); prof([(ZA, sh(ZA) + .05), (ZA + .45, sh(ZA) + .05)], GR)
def plita(z, h, w): prof([(z, w - .05), (z + .06, w), (z + h - .06, w), (z + h, w - .05)], GR, .03)
plita(17.1, .5, 1.17); plita(18.9, .5, 1.17); plita(21.1, .5, 1.17); prof([(21.6, 1.02), (21.72, 1.02), (21.95, 1.15), (22.15, 1.15), (22.32, .85)], GR)
prof([(17.6, .82), (18.9, .82)], GR); prof([(22.3, .60), (22.45, .66), (22.75, .78), (23.05, .72), (23.35, .58), (23.6, .62)], GR, .06)
n = 14; ob('bochka', [(q * r, p_ * r, z) for z, r in [(19.4 + 1.7 * i / n, .86 + .32 * (1 - abs(2 * i / n - 1) ** 3) ** .5) for i in range(n + 1)] for q, p_ in [(math.copysign(abs(cos(t)) ** .42, cos(t)), math.copysign(abs(sin(t)) ** .42, sin(t))) for t in [2 * pi * j / 48 for j in range(48)]]], [tuple(range(48)), tuple(n * 48 + i for i in range(48))] + [(k * 48 + i, k * 48 + (i + 1) % 48, k * 48 + 48 + (i + 1) % 48, k * 48 + 48 + i) for k in range(n) for i in range(48)], GR, True)
prof([(23.58, 1.02), (23.66, 1.16), (23.92, 1.20), (24.05, 1.10)], GR, .06)
for a in range(4):
    R = mu.Matrix.Rotation(a * pi / 2, 4, 'Z'); st = lambda L, y, z: [setattr(q, 'matrix_world', R @ mu.Matrix.Translation((0, y, z)) @ q.matrix_basis) for q in L]
    c = lat([(0, .20), (.5, .20), (.55, .25), (.68, .25), (.73, .19), (.85, .27), (1.1, .27), (1.2, .19), (1.25, .235)] + [(1.3 + i * (ZB - ZA - 2.6) / 8, .225) for i in range(9)] + [(ZB - ZA - q, r) for q, r in ((1.25, .235), (1.2, .19), (1.1, .27), (.85, .27), (.73, .19), (.68, .25), (.55, .25), (.5, .20), (0, .20))], GR); st([c], 0, 0)
    c.matrix_world = R @ mu.Matrix.Translation((sh(ZA) - .20, -sh(ZA) + .20, ZA)) @ mu.Matrix.Shear('XY', 4, (-.0125, .0125))          # угловая колонна с «луковицами», ствол сужается
    for i in range(10): z = ZA + 1.05 + i * 1.24; w = sh(z) - .12; q = cube((0, 0, 0), (1.12, .10, 1.21), GR, 0, .02); st([q], -w, z); st(uzor(.42, .54), -w - .055, z)
    st([cube((0, 0, 0), (.78, .12, 1.26), GR, 0, .02)], -.86, 18.25); st(uzor(.30, .54), -.925, 18.25)
    for d in (-1, 1): st([disk((d * .72, 0, .36), .27, .34, GR), disk((d * .72, 0, -.30), .34, .30, GR)], -.90, 18.25); st([zav(d * .72, .36, .20, d), zav(d * .72, -.30, .14, d)], -1.08, 18.25)
    M_ = [disk((0, 0, 0), .84, .12, GR, 'Y', 72), tube([(.80 * cos(t), -.06, .80 * sin(t)) for t in [j * pi / 32 for j in range(64)]], .045, GS, True), tube([(.17 * cos(t), -.06, .17 * sin(t)) for t in [j * pi / 12 for j in range(24)]], .035, GS, True), tube([(-.14, -.06, 0), (.14, -.06, 0)], .02, GS), tube([(0, -.06, -.14), (0, -.06, .14)], .02, GS)]
    if a == 0:                                                        # герб: шанырак, лучи, крылья
        M_ += [tube([(.23 * cos(t), -.06, .23 * sin(t)), ((.66 if .9 < t < 2.3 else .40) * cos(t), -.06, (.66 if .9 < t < 2.3 else .40) * sin(t))], .024, GS) for t in [j * pi / 16 for j in range(32)]]
        for d in (-1, 1): M_ += [tube([(d * (.42 + .07 * k) * cos(t), -.06, .10 + (.36 + .07 * k) * sin(t) * 1.1) for t in [-.5 + j * .16 for j in range(10)]], .024, GS) for k in range(4)] + [tube([(d * .40, -.06, -.2), (d * .55, -.06, -.42), (d * .30, -.06, -.62)], .035, GS, rr=[1, 1.3, .5])]
        M_ += [tube([(.62 * cos(t), -.06, .62 * sin(t)) for t in [4.1 + j * .125 for j in range(10)]], .05, GS)]
    elif a == 2: M_ += [tube([(.80 * cos(k * pi / 2) + .52 * cos(t), -.06, .80 * sin(k * pi / 2) + .52 * sin(t)) for t in [k * pi / 2 + pi - 1.05 + j * .21 for j in range(11)]], .028, GS) for k in range(4)] + [zav(.30 * cos(t), .30 * sin(t), .11, 1) for t in (pi / 4, 3 * pi / 4, 5 * pi / 4, 7 * pi / 4)]
    else: M_ += [tube([((.22 + .54 * u) * cos(t + .9 * u), -.06, (.22 + .54 * u) * sin(t + .9 * u)) for u in [j / 7 for j in range(8)]], .045, GS, rr=[.5, .8, 1, 1.2, 1.3, 1.2, .9, .4]) for t in [j * pi / 9 for j in range(18)]]
    st(M_, -1.20, 20.25)
    v = cube((0, 0, 0), (1.7, .02, .02), GR); v.data.transform(mu.Matrix.Scale(.01, 4)); r_ = disk((0, 0, 0), .20, 1.75, GR, 'X'); st([r_], -.84, 23.38); st([disk((0, 0, 0), .10, 1.80, GS, 'X')], -.84, 23.38)                     # валики капители
    st([zav(d * .24, 0, .20, d, 0, 11, .026) for d in (-1, 1)] + [tube([(d * .08, 0, -.25), (d * .42, 0, .02), (d * .50, 0, .30)], .03, GS, rr=[1, 1, .4]) for d in (-1, 1)], -.80, 22.75)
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

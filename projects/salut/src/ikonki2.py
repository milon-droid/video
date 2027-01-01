"""Иконки призыва v2: ракету ловят, снос небоскрёба, молния в самолёт. blender -b -P ikonki2.py -- <папка glb> <выход>"""
import bpy, sys, math, random
from mathutils import Vector
A, O = sys.argv[sys.argv.index('--') + 1:][:2]
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def mat(n, c, r=.5, m=0., e=0.):
    x = bpy.data.materials.new(n); x.use_nodes = True; b = next(q for q in x.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    if e: b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e
    return x
def cube(c, s, m, rot=(0, 0, 0)): bpy.ops.mesh.primitive_cube_add(size=1, location=c, rotation=rot); o = bpy.context.object; o.scale = s; o.data.materials.append(m); return o
def ball(c, r, m, sub=3): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=c); o = bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def tube(P, r, m): cu = bpy.data.curves.new('t', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; s = cu.splines.new('POLY'); s.points.add(len(P) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(s.points, P)]; o = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(m); return o
def glb(f, H):                                                                          # модель: центр в нуле, наибольший размер H
    bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update(); ms = [o for o in bpy.context.scene.objects if o.type == 'MESH']; P = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); k = H / max(hi - lo); print('ГАБ', f[-12:], hi - lo); e = bpy.data.objects.new('e', None); bpy.context.scene.collection.objects.link(e); [setattr(o, 'parent', e) for o in bpy.context.scene.objects if o.parent is None and o is not e]; e.scale = (k,) * 3; e.location = -(lo + hi) / 2 * k; h = bpy.data.objects.new('h', None); bpy.context.scene.collection.objects.link(h); e.parent = h; return h
def snyat(k, c, d, r):
    sc = bpy.context.scene; d = Vector(d).normalized(); cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co); sc.camera = co; cd.lens = 60; cd.clip_end = 1e5; co.location = Vector(c) + d * r * 3.6; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    for q, en, col in ((Vector((-1, -1, 1.2)), 4.2, (1, .88, .72)), (Vector((1, .6, .8)), 4, (.5, .7, 1)), (d, 1.4, (1, 1, 1))): l = bpy.data.lights.new('s', 'SUN'); l.energy = en; l.color = col; l.angle = .3; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = q.to_track_quat('Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (.3, .36, .5, 1); r_ = sc.render; r_.engine = 'CYCLES'; sc.cycles.samples = 40; sc.cycles.use_denoising = True; r_.film_transparent = True; r_.resolution_x = r_.resolution_y = 600; r_.image_settings.file_format = 'PNG'; r_.image_settings.color_mode = 'RGBA'; r_.filepath = f'{O}/{k}.png'; bpy.ops.render.render(write_still=True)
# 1. башня ловит ракету двумя «палочками»
new(); st = mat('st', (.16, .17, .20), .5, .7); zh = mat('zh', (1, .55, .08), .5); h = glb(f'{A}/raketa.glb', 7.5); h.location = (0, 0, 1.2); og = mat('og', (1, .45, .10), .5, 0, 9); ball((0, 0, -2.75), .30, og).scale = (1, 1, 2.6)
T = (2.2, .4)
for a in (-.55, .55):
    for b in (-.55, .55): cube((T[0] + a, T[1] + b, .2), (.16, .16, 9), st)
for j in range(8):
    z = -4 + j * 1.12
    for a, b, rz in ((0, -.55, 0), (0, .55, 0), (-.55, 0, 1), (.55, 0, 1)): cube((T[0] + a, T[1] + b, z), (1.1, .10, .10) if not rz else (.10, 1.1, .10), st); cube((T[0] + a, T[1] + b, z + .56), (1.5, .07, .07) if not rz else (.07, 1.5, .07), st, (0, .8, 0) if not rz else (.8, 0, 0))
for s in (-1, 1): cube((.55, .1 + s * .62, 2.2), (3.6, .22, .42), zh, (0, 0, s * -.05))
snyat('raketa', (.9, 0, .2), (-.55, -1, .22), 4.6)
# 2. снос: дом оседает, внизу пыль и вспышки
new(); random.seed(4); be = mat('be', (.62, .60, .58), .8); sk = mat('sk', (.10, .20, .32), .15, .3); pl = mat('pl', (.62, .52, .42), 1.); pl2 = mat('pl2', (.45, .38, .32), 1.); og = mat('og', (1, .42, .08), .5, 0, 8)
for j in range(13):
    t = max(0, j - 2) * .020; x = .045 * max(0, j - 2) ** 1.55; z = -2.2 + j * .52; cube((x, 0, z), (2.3, 2.1, .16), be, (0, t * 1.2, 0)); cube((x, 0, z + .26), (2.1, 1.9, .38), sk, (0, t * 1.2, 0)); [cube((x + a, -1.0, z + .26), (.10, .12, .42), be, (0, t * 1.2, 0)) for a in (-1.05, -.53, 0, .53, 1.05)]
for j in range(46): a = random.uniform(0, 6.28); q = random.uniform(.9, 3.0); ball((q * math.cos(a), q * math.sin(a) * .8, -2.5 + random.uniform(0, .9) * (3.4 - q) / 2), random.uniform(.45, .95), pl if j % 3 else pl2, 2)
for x, z in ((-1.15, -1.1), (.3, -1.0), (1.2, -.6), (-.5, -.1)): ball((x, -1.25, z), .24, og)
for j in range(16): cube((random.uniform(-3, 3), random.uniform(-1.6, 1), random.uniform(-1, 2)), (random.uniform(.1, .28),) * 3, be, (random.random() * 3, random.random() * 3, 0))
snyat('snos', (.35, 0, .55), (-.5, -1, .25), 4.5)
# 3. молния бьёт в самолёт
new(); h = glb(f'{A}/samolet.glb', 7); h.rotation_euler = (math.radians(12), math.radians(-8), math.radians(35)); mo = mat('mo', (.62, .80, 1), .5, 0, 16); random.seed(2)
def zig(a, b, n, k): a, b = Vector(a), Vector(b); return [a] + [a.lerp(b, i / n) + Vector((random.uniform(-k, k), 0, random.uniform(-k, k) * .3)) for i in range(1, n)] + [b]
P = zig((-.9, -.6, 4.4), (.1, -.3, .45), 7, .42); tube(P, .10, mo); tube(zig(P[3], (1.9, -.6, 2.3), 4, .2), .05, mo); tube(zig((.5, -.4, -.35), (1.3, -.6, -3.6), 6, .36), .085, mo); tube(zig((.9, -.5, -1.6), (-.4, -.6, -3.0), 4, .2), .045, mo); ball((.1, -.5, .45), .26, mo)
snyat('molniya', (.1, 0, .2), (-.35, -1, .30), 3.9)

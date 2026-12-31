"""Hogwarts Express Export2 — guildwhoops (Sketchfab, CC BY) → hog.blend: метры, нос по −y, рельсы z=0, разрезан на детали по этапам стройки.
Имена: ram рама, kol_N ведущие и kom_N малые колёса (центр в своей оси), sha дышла, kot котёл, dymk дымовая коробка, tru труба и купол, top топка, bud будка, zol отделка. python3 prep_hog.py <BIG>"""
import bpy, sys, math, bmesh
from mathutils import Vector as V, Matrix as M
B = sys.argv[-1]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=B + '/himeji/hog.glb'); bpy.context.view_layer.update()
O = [o for o in bpy.data.objects if o.type == 'MESH']; P = [o.matrix_world @ V(c) for o in O for c in o.bound_box]; lo = V([min(p[i] for p in P) for i in range(3)]); hi = V([max(p[i] for p in P) for i in range(3)])
T = M.Rotation(math.pi / 2, 4, 'Z') @ M.Scale(.455, 4) @ M.Translation(-V(((lo.x + hi.x) / 2, 0, lo.z)))
for o in O:
    mw = T @ o.matrix_world; o.parent = None; o.matrix_world = M(); o.data = o.data.copy(); o.data.transform(mw); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0004); b.to_mesh(o.data); b.free()
for o in list(bpy.data.objects):
    if o.type != 'MESH': bpy.data.objects.remove(o)
ZOL = {'Object_14', 'Object_15', 'Object_16', 'Object_18'}; bpy.ops.object.select_all(action='DESELECT')
for o in O:
    if o.name not in ZOL: o.select_set(True)
bpy.context.view_layer.objects.active = next(o for o in O if o.name not in ZOL); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='LOOSE'); bpy.ops.object.mode_set(mode='OBJECT')
n = 0
for o in [x for x in bpy.data.objects if x.type == 'MESH']:
    X = [v.co for v in o.data.vertices]; a = V([min(p[i] for p in X) for i in range(3)]); b = V([max(p[i] for p in X) for i in range(3)]); c = (a + b) / 2; d = b - a; mt = o.data.materials[0].name; nm0 = o.name
    if nm0 in ZOL: k = 'zol'
    elif abs(d.y - d.z) < .12 * max(d.y, d.z) and d.y > .5 and d.x < .6 and c.z < 1.3 and a.z < .3: k = ('kol' if d.y > 1.4 else 'kom')
    elif mt.startswith('MetalBars'): k = 'sha'
    elif b.z < 1.95 or mt.startswith('Rusted'): k = 'ram'
    elif c.y > 3.2: k = 'bud'
    elif c.z > 3.2 and d.y < 1.2: k = 'tru'
    elif c.y < -3.6: k = 'dymk'
    elif c.y > 1.2: k = 'top'
    else: k = 'kot'
    n += 1; o.name = f'{k}_{n}'; print('ДЕТАЛЬ', o.name, mt[:14], 'y', round(a.y, 2), round(b.y, 2), 'z', round(a.z, 2), round(b.z, 2), 'x', round(a.x, 2), round(b.x, 2), len(o.data.polygons))
    if k in ('kol', 'kom'): o.data.transform(M.Translation(-c)); o.location = c
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.set_sharp_from_angle(angle=.6)
bpy.ops.wm.save_as_mainfile(filepath=B + '/himeji/hog.blend')

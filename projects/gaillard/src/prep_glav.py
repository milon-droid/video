"""Готовые модели главных титанов (Sketchfab, CC BY) → blend для съёмки + бюст PNG. Каждый — ОДИН на ролик.
python3 prep_glav.py <папка glb/blend> <папка png> gris,chel,…   Поза: руки вперёд, на край стены; лицом к −Y, ступни в z = 0, рост 1."""
import bpy, sys, math
from mathutils import Vector, Matrix
B, O, W = sys.argv[1:4]
P = dict(gris=(0, .30), chel=(0, .32), molo=(0, .5), eren=(0, .34), bc45=(180, .30))          # поворот вокруг Z, доля роста в портрете
SKIP = dict(molo=('base', 'espinhos'))
def aim(a, b, d):                                                                              # повернуть кость b так, чтобы она смотрела по d (мир)
    M = a.matrix_world; h = M @ b.head; ch = [c for c in b.children if (M @ c.head - h).length > 1e-4 * max(a.dimensions)]
    q = (M @ (ch[0].head if ch else b.tail) - h).normalized().rotation_difference(Vector(d).normalized()).to_matrix().to_4x4()
    b.matrix = M.inverted() @ Matrix.Translation(h) @ q @ Matrix.Translation(-h) @ M @ b.matrix; bpy.context.view_layer.update()
for n in W.split(','):
    rz, fr = P[n]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f'{B}/{n}.glb')
    for o in list(sc.objects):
        if o.name.startswith('Icosphere') or o.type in ('LIGHT', 'CAMERA') or (o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0].rstrip('0123456789') in SKIP.get(n, ())): bpy.data.objects.remove(o)
    for a in [o for o in sc.objects if o.type == 'ARMATURE']:
        for sd, s in (('Left', 1), ('Right', -1)):
            u = next((b for b in a.pose.bones if b.name.startswith(sd + ' arm')), None)
            if not u: continue
            aim(a, u, (.62 * s, -.72, .02)); L = [c for c in u.children if c.children]
            if L: aim(a, L[0], (-.05 * s, -.9, -.42))
    if n == 'bc45':
        for m in bpy.data.materials:
            if m.use_nodes:
                for x in m.node_tree.nodes:
                    if x.type == 'BSDF_PRINCIPLED': print('МАТ', m.name, [round(v, 2) for v in x.inputs['Base Color'].default_value], [l.from_node.type for l in x.inputs['Base Color'].links], x.inputs['Metallic'].default_value); x.inputs['Metallic'].default_value = 0
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); R = []; Z = Matrix.Rotation(math.radians(rz), 4, 'Z')
    for o in [o for o in sc.objects if o.type == 'MESH']:
        x = o.evaluated_get(dg); m = bpy.data.meshes.new_from_object(x, preserve_all_data_layers=True, depsgraph=dg); m.transform(Z @ x.matrix_world); q = bpy.data.objects.new(f'gl_{n}', m); R.append(q)
    for o in list(sc.objects): bpy.data.objects.remove(o)
    V = [v.co for q in R for v in list(q.data.vertices)[::5]]; lo, hi = [Vector([fn(v[k] for v in V) for k in range(3)]) for fn in (min, max)]; h = hi.z - lo.z; top = [v for v in V if v.z > hi.z - h * .10]; c0 = sum(top, Vector()) / len(top)
    M = Matrix.Scale(1 / h, 4) @ Matrix.Translation((-c0.x, -c0.y, -lo.z))
    for q in R: q.data.transform(M); sc.collection.objects.link(q)
    bpy.data.libraries.write(f'{B}/ob_{n}.blend', set(R), fake_user=True); print('ГОТОВ', n, sum(len(q.data.polygons) for q in R))
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; g = w.node_tree.nodes['Background']; g.inputs[0].default_value = (.72, .84, 1, 1); g.inputs[1].default_value = .7
    for en, r in ((4.0, (.95, 0, .8)), (2.4, (1.25, 0, -2.5))): l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = en; l.rotation_euler = r; sc.collection.objects.link(l)
    c = bpy.data.cameras.new('c'); C = bpy.data.objects.new('c', c); sc.collection.objects.link(C); sc.camera = C; c.lens = 60; t = Vector((0, 0, 1 - fr * .46)); C.location = t + Vector((-.26, -1.9, -.10)) * fr; C.rotation_euler = (t - C.location).to_track_quat('-Z', 'Y').to_euler(); c.clip_start = .01
    r = sc.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2; sc.cycles.samples = 16; sc.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x = r.resolution_y = 800; r.filepath = f'{O}/gl_{n}.png'; bpy.ops.render.render(write_still=True)

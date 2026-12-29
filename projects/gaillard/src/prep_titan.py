"""Титан (Colossal Titan — Sidaivan, CC BY): позы и вырезки. python3 prep_titan.py <glb> <папка> peek|full|bust"""
import bpy, sys, math
from mathutils import Vector, Matrix
G, O = sys.argv[1:3]; MODE = sys.argv[3:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
bpy.ops.import_scene.gltf(filepath=G)
for o in list(sc.objects):
    if o.name.startswith('Icosphere'): bpy.data.objects.remove(o)
a = [o for o in sc.objects if o.type == 'ARMATURE'][0]; ms = [o for o in sc.objects if o.type == 'MESH']
if a.animation_data: a.animation_data_clear()
def B(n): return next(b for b in a.pose.bones if n in b.name)
def aim(n, ch, to):                                      # повернуть кость n так, чтобы сустав ch смотрел в мировую точку to
    bpy.context.view_layer.update(); p = B(n); W = a.matrix_world; h = W @ p.head; c = W @ B(ch).head
    q = (c - h).rotation_difference(Vector(to) - h); M = Matrix.Translation(h) @ q.to_matrix().to_4x4() @ Matrix.Translation(-h)
    p.matrix = W.inverted() @ M @ W @ p.matrix; bpy.context.view_layer.update()
def rot(n, ax, d):
    bpy.context.view_layer.update(); p = B(n); W = a.matrix_world; h = W @ p.head
    p.matrix = W.inverted() @ Matrix.Translation(h) @ Matrix.Rotation(math.radians(d), 4, ax) @ Matrix.Translation(-h) @ W @ p.matrix; bpy.context.view_layer.update()
def pose(k):
    for b in a.pose.bones: b.matrix_basis.identity()
    for s, z in (('Left', 1), ('Right', -1)):
        if k == 'peek':                                   # держится за край стены: край на высоте 16.6, перед грудью
            aim(s + 'Arm_', s + 'ForeArm_', (z * 5.6, -1.2, 13.6)); aim(s + 'ForeArm_', s + 'Hand_', (z * 5.2, -3.4, 17.1)); rot(s + 'Hand_', 'X', 78)
            for f in ('Index', 'Middle', 'Ring', 'Pinky'): rot(s + 'Hand' + f + '1', 'X', 22); rot(s + 'Hand' + f + '2', 'X', 30)
        elif k == 'film':                                 # вплотную к стене: пальцы через край (край на 15.4), тело ниже груди отрезаем
            aim(s + 'Arm_', s + 'ForeArm_', (z * 5.4, -.6, 13.2)); aim(s + 'ForeArm_', s + 'Hand_', (z * 4.2, -2.2, 16.0)); rot(s + 'Hand_', 'X', 88)
            for f in ('Index', 'Middle', 'Ring', 'Pinky'): rot(s + 'Hand' + f + '1', 'X', 26); rot(s + 'Hand' + f + '2', 'X', 34)
        else:
            aim(s + 'Arm_', s + 'ForeArm_', (z * 4.6, .4, 12.9)); aim(s + 'ForeArm_', s + 'Hand_', (z * 5.0, -.7, 9.0))
    rot('Head_06', 'X', {'peek': 10, 'film': 34}.get(k, 6))
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .8, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .55
for e, r in ((4.2, (.75, 0, .7)), (1.6, (1.2, 0, -2.4))):
    L = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); L.data.energy = e; L.data.angle = .05; L.rotation_euler = r; sc.collection.objects.link(L)
c = bpy.data.cameras.new('c'); C = bpy.data.objects.new('c', c); sc.collection.objects.link(C); sc.camera = C; c.lens = 70
r = sc.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2; sc.cycles.samples = 40; sc.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'
V = {'peek': ((0, -34, 14.5), (0, 0, 17.0), (900, 620)), 'bust': ((-7, -17, 17.6), (0, 0, 17.6), (760, 760)), 'full': ((-14, -58, 7), (0, 0, 10.1), (560, 1000))}
for k in MODE:
    pose(k)
    if k == 'film':
        import bmesh                                      # голова с шеей и две кисти (поза peek) отдельными предметами, ноль в шее / запястье
        for nm, pz, f in (('body', 'full', lambda v: True), ('head', 'full', lambda v: abs(v.x) < 1.9 and v.z > 16.4), ('hl', 'peek', lambda v: v.x > 4.1 and v.z > 14.2 and v.y < -2.7), ('hr', 'peek', lambda v: v.x < -4.1 and v.z > 14.2 and v.y < -2.7)):
            pose(pz); dg = bpy.context.evaluated_depsgraph_get(); O0 = Vector((0, 0, 0)) if nm == 'body' else Vector((0, 0, 17)) if nm == 'head' else a.matrix_world @ B('LeftHand_' if nm == 'hl' else 'RightHand_').head
            TH = None if nm in ('head', 'body') else a.matrix_world @ B(('Left' if nm == 'hl' else 'Right') + 'HandThumb3').head
            for i, o in enumerate(ms):
                m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); m.transform(o.evaluated_get(dg).matrix_world); b = bmesh.new(); b.from_mesh(m); bmesh.ops.delete(b, geom=[v for v in b.verts if not f(v.co) or TH and (v.co - TH).length < .42], context='VERTS'); b.to_mesh(m); m.transform(Matrix.Translation(-O0))
                if len(m.vertices): q = bpy.data.objects.new(f'tit_{nm}_{i}', m); q.use_fake_user = True; sc.collection.objects.link(q)
        bpy.ops.wm.save_as_mainfile(filepath=G.replace('.glb', '-film.blend')); continue
    p, t, (W, H) = V[k]; C.location = p; C.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); r.resolution_x, r.resolution_y = W, H
    if k == 'peek':                                       # стена-маска: всё, что ниже края, прячет стена (её самой на вырезке нет)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -2.6, 6.6)); q = bpy.context.object; q.scale = (60, 1.2, 20); q.is_holdout = True
    r.filepath = f'{O}/titan-{k}.png'; bpy.ops.render.render(write_still=True)
    if k == 'peek':
        bpy.data.objects.remove(q)

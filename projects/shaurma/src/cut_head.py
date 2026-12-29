"""Вырезать голову персонажа Blender Studio в отдельный файл: python3 cut_head.py <имя> <файл.blend> <кость головы: доля вниз> [исключить,по,имени]
Модификаторы и риг запечены, материалы сохранены; начало координат — основание шеи, ширина лица = 1/scale в свойстве."""
import bpy, sys, os
from mathutils import Vector, Matrix
n, f, dn = sys.argv[1], sys.argv[2], float(sys.argv[3]); ex = [x for x in (sys.argv[4] if len(sys.argv) > 4 else '').split(',') if x]; OUT = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad') + '/heads'
bpy.ops.wm.open_mainfile(filepath=f, use_scripts=False); sc = bpy.context.scene; sc.render.use_simplify = True; sc.render.simplify_subdivision = 1; hb = None
for a in [o for o in bpy.data.objects if o.type == 'ARMATURE']:
    for k in ('DEF-Head', 'Head'):
        if k in a.pose.bones and hb is None: hb = (a.matrix_world @ a.pose.bones[k].head, a.matrix_world @ a.pose.bones[k].tail)
L = (hb[1] - hb[0]).length; z0 = hb[0].z - L * dn; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); res = []; log = []
for o in list(sc.objects):
    hm = any(c.name.endswith('hair.mesh') for c in o.users_collection)      # сеточная причёска: для рендера выключена, но это настоящие волосы
    if o.type not in ('MESH', 'CURVES', 'CURVE') or (o.hide_render and not hm) or (not o.visible_get() and o.name != 'GEO-snow-eyes') or any(x in o.name.lower() for x in ex): continue
    zs = [(o.matrix_world @ Vector(c)).z for c in o.bound_box]
    if max(zs) < z0 + .01: continue
    if o.type == 'CURVES': c = o.evaluated_get(dg).data.copy() if 0 else o.data.copy(); q = bpy.data.objects.new(n + '_' + o.name, c); q.matrix_world = Matrix.Translation(-Vector((0, 0, z0))) @ o.matrix_world; res.append(q); log.append(o.name + '(волосы)'); continue
    m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); m.transform(o.matrix_world); b = __import__('bmesh').new(); b.from_mesh(m); b.verts.ensure_lookup_table()
    __import__('bmesh').ops.delete(b, geom=[v for v in b.verts if v.co.z < z0 or abs(v.co.x) > L * 3.2 or (('body' in o.name or 'head' in o.name) and v.co.z < z0 + L * .8 and abs(v.co.x) > L * 1.55)], context='VERTS')
    if len(b.verts) < 4: b.free(); continue
    b.to_mesh(m); b.free(); log.append([(x.name, [(i.image.name, tuple(i.image.size)) for i in x.node_tree.nodes if i.type == 'TEX_IMAGE' and i.image]) for x in m.materials if x and x.use_nodes]) if '-v' in sys.argv else 0; m.transform(Matrix.Translation(-Vector((0, 0, z0)))); q = bpy.data.objects.new(n + '_' + o.name, m); res.append(q); log.append(f'{o.name}:{len(m.polygons)}')
col = bpy.data.collections.new('HEAD_' + n); [col.objects.link(q) for q in res]; bpy.data.libraries.write(f'{OUT}/{n}.blend', {col}, fake_user=True, path_remap='ABSOLUTE'); V = [v.co for q in res if q.type == 'MESH' for v in q.data.vertices]
print(n, 'L', round(L, 3), 'выс', round(max(v.z for v in V), 3), 'шир', round(max(v.x for v in V) - min(v.x for v in V), 3), log)

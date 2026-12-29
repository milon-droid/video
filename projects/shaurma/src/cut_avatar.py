"""Голова из аватара VRM/GLB (100Avatars, CC0) -> heads/av_<имя>.blend. python3 cut_avatar.py Имя,Имя"""
import bpy, sys, os
from mathutils import Matrix, Vector
from mpfb_people import cut
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad')
for n in sys.argv[1].split(','):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{LIB}/av/{n}.glb'); bpy.context.view_layer.update(); A = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); hb = next((b for b in A.pose.bones if 'head' in b.name.lower() and 'end' not in b.name.lower()), None); ms = [o for o in bpy.data.objects if o.type == 'MESH' and o.parent and o.data.polygons and 'Icosphere' not in o.name]
    z = (A.matrix_world @ hb.head).z if hb else 0; top = max((o.matrix_world @ Vector(c)).z for o in ms for c in o.bound_box)
    for o in ms:                                             # голова = вершины с весом костей головы, а не всё выше шеи (руки в позе Т)
        kids = {hb.name} | {c.name for c in hb.children_recursive}; gi = {g.index for g in o.vertex_groups if g.name in kids}; b = __import__('bmesh').new(); b.from_mesh(o.data); dl = b.verts.layers.deform.active; o.data = o.data.copy()
        __import__('bmesh').ops.delete(b, geom=[v for v in b.verts if not dl or sum(w for g, w in v[dl].items() if g in gi) < .35], context='VERTS'); b.to_mesh(o.data); b.free()
    import mpfb_people; cut([o for o in ms if len(o.data.polygons)], 'av_' + n, z - 9); print(n, hb and hb.name, round(z, 2), round(top, 2))

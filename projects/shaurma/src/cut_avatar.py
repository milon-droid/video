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
    import numpy as np; from mpfb_people import cut as _c; M4 = Matrix.Rotation(0, 4, 'Z'); MAP = dict(blink=('blink_L', 'blink_R'), smile=('happy',), sad=('sorrow',), open=('a',))   # мимика аватара -> наши имена ключей
    col = bpy.data.collections.new('HEAD_av_' + n)
    for o in ms:
        if not len(o.data.polygons): continue
        W = np.array(o.matrix_world); wx = lambda kb: (lambda v: v.reshape(-1, 3) @ W[:3, :3].T + W[:3, 3])(np.array([c for q in kb.data for c in q.co], 'f')); KB = o.data.shape_keys.key_blocks if o.data.shape_keys else []; B = wx(KB[0]) if KB else np.array([o.matrix_world @ v.co for v in o.data.vertices]); D = {k: sum(wx(b) - B for b in KB if b.name.split('.')[-1] in nn) for k, nn in MAP.items()} if KB else {}
        m = o.data.copy(); q = bpy.data.objects.new('av_' + n + '_' + o.name, m); q.shape_key_clear() if KB else 0; m.transform(o.matrix_world); m.vertices.foreach_set('co', B.astype('f').ravel()); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); col.objects.link(q); q.shape_key_add(name='Basis')
        for k, d in D.items():
            if np.ndim(d): s = q.shape_key_add(name=k); s.data.foreach_set('co', (B + d).astype('f').ravel()); s.value = 0
    bpy.data.libraries.write(f'{LIB}/heads/av_{n}.blend', {col}, fake_user=True, path_remap='ABSOLUTE'); print('OK', n, len(col.objects))

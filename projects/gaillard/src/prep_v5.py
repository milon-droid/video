"""v5: мастер в жилете (Leonardo Carvalho, CC BY) → man_zhilet.blend (рост 1.8, лицом к −y); хомяк (Doghost, CC BY) → hamr.blend + hamr.npz (веса 6 частей). python3 prep_v5.py <BIG>"""
import bpy, sys, numpy as np
B = sys.argv[1]
def load(k):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/{k}.glb'); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); O = []; W = []
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and 'Icosphere' not in o.name]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(o.matrix_world); n = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(n); O.append(n); g = [x.name for x in o.vertex_groups]; w = np.zeros((len(me.vertices), 6))
        for v in o.data.vertices:
            for q in v.groups: s = g[q.group]; w[v.index, 1 if s.startswith(('Cuello', 'Cabeza')) else (2 if s[0] == 'L' else 3) if any(z in s for z in ('pierna', 'pie_')) else (4 if s[0] == 'L' else 5) if s[:2] in ('L.', 'R.') else 0] += q.weight
        W.append(w)
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.context.view_layer.objects.active = O[0]; len(O) > 1 and bpy.ops.object.join(); return O[0], W
o, _ = load('zhilet'); me = o.data; P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); lo, hi = P.min(0), P.max(0); s = 1.8 / (hi[2] - lo[2]); P = (P - (0, 3., lo[2])) * s; me.vertices.foreach_set('co', P.ravel()); me.update(); o.name = me.name = 'zhilet'; bpy.data.libraries.write(f'{B}/glb/man_zhilet.blend', {o}, fake_user=True); print('zhilet', P.min(0), P.max(0))
o, W = load('hamr'); o.name = o.data.name = 'hamr'; w = W[0]; w /= w.sum(1, keepdims=True) + 1e-9; np.savez(f'{B}/glb/hamr.npz', W=w); bpy.data.libraries.write(f'{B}/glb/hamr.blend', {o}, fake_user=True); print('hamr', len(w), w.sum(0))

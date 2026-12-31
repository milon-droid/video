"""Люди «Экспресса» из man_<k>.blend (см. gaillard/src/prep_rab.py): лицо и кисти — своим материалом, чтобы красить только одежду; варианты *_k — в кепке.
python3 prep_lyudi.py <папка glb с man_garri, man_delets, man_luis> <куда>"""
import bpy, sys, math, numpy as np
A, O = sys.argv[1:3]
def load(k):
    with bpy.data.libraries.load(f'{A}/man_{k}.blend') as (q, t): t.objects = [k]
    return t.objects[0]
for k, kep in (('garri', 0), ('delets', 0), ('delets', 1), ('luis', 1)):
    bpy.ops.wm.read_factory_settings(use_empty=True); o = load(k); bpy.context.scene.collection.objects.link(o); me = o.data; n = k + ('_k' if kep else '')
    if k == 'delets':
        m = me.materials[0].copy(); m.name = 'lico'; me.materials.append(m)
        for p in me.polygons: c = sum((me.vertices[i].co for i in p.vertices), start=p.center * 0) / len(p.vertices); p.material_index = 1 if c.z > 1.515 or (abs(c.x) > .20 and c.z < .93) else 0
    if k == 'luis':
        m = bpy.data.materials.new('botinki_lico'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.025, .018, .013, 1); me.materials.append(m)
        for p in me.polygons: p.material_index = len(me.materials) - 1 if sum(me.vertices[i].co.z for i in p.vertices) / len(p.vertices) < .115 else p.material_index
    if kep:                                                                        # плоская кепка с козырьком
        z0 = max(v.co.z for v in me.vertices); V, F = [], []; N = 20; R = [(.104, z0 - .075), (.112, z0 - .055), (.128, z0 - .028), (.122, z0 + .004), (.080, z0 + .018), (.0, z0 + .021)]
        for r, z in R: V += [(r * math.cos(2 * math.pi * i / N), -.02 + 1.12 * r * math.sin(2 * math.pi * i / N) + (.012 if r > .11 else 0) * -1, z) for i in range(N)]
        for a in range(len(R) - 1): F += [(a * N + i, a * N + (i + 1) % N, (a + 1) * N + (i + 1) % N, (a + 1) * N + i) for i in range(N)]
        b = len(V); K = [math.pi * 1.5 + q for q in np.linspace(-.95, .95, 9)]
        for d, z in ((0, z0 - .068), (.055, z0 - .088)): V += [((.108 + d) * math.cos(a), -.02 + 1.12 * (.108 + d) * math.sin(a), z) for a in K]
        F += [(b + i, b + i + 1, b + 10 + i, b + 9 + i) for i in range(8)]; q = bpy.data.meshes.new('kep'); q.from_pydata(V, [], F); m = bpy.data.materials.new('kepka'); m.use_nodes = True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.055, .048, .042, 1); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .95; q.materials.append(m); [setattr(p, 'use_smooth', True) for p in q.polygons]
        w = bpy.data.objects.new('kep', q); bpy.context.scene.collection.objects.link(w); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); w.select_set(True); bpy.context.view_layer.objects.active = o; bpy.ops.object.join()
    o.name = n; o.data.name = n; bpy.data.libraries.write(f'{O}/man_{n}.blend', {o}, fake_user=True); print('##', n, [m.name for m in o.data.materials])

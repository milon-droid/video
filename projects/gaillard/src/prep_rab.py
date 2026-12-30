"""Новые рабочие (Sketchfab, CC BY): muzh — Chenuka Wijesundara, star — Fazlul Karim, peas — Low-Poly Medieval Peasant → man_<имя>.blend: рост 1.8 м, лицом к −y, ступни на 0. python3 prep_rab.py <BIG> [проба.png]"""
import bpy, sys, numpy as np
from mathutils import Vector
B = sys.argv[1]; K = sys.argv[3].split(',') if len(sys.argv) > 3 else ['muzh', 'star', 'peas']
for k in K:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/{k}.glb'); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); O = []
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and 'Icosphere' not in o.name]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), depsgraph=dg); me.transform(o.matrix_world); q = o.name.lower(); s_ = 7 if 'right' in q else 3; e = (s_ + 1 if 'lower' in q or 'hand' in q or 'wrist' in q else s_) if 'arm' in q else (s_ + 3 if 'lower' in q or 'foot' in q else s_ + 2) if 'leg' in q else 2 if 'head' in q else 1 if 'torso' in q else 0
        a_ = me.attributes.new('part', 'INT', 'POINT'); a_.data.foreach_set('value', np.full(len(me.vertices), e, np.int32)); n = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(n); O.append(n)
    A = [(b.name, a.matrix_world @ b.head) for a in bpy.data.objects if a.type == 'ARMATURE' for b in a.pose.bones]
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.context.view_layer.objects.active = O[0]
    if len(O) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; me = o.data; P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); P = P @ np.array([[0, 1, 0], [-1, 0, 0], [0, 0, 1]]) if k == 'muzh' else P; lo, hi = P.min(0), P.max(0); s = 1.8 / (hi[2] - lo[2]); c = np.array([(lo[0] + hi[0]) / 2, np.median(P[:, 1]), lo[2]]); P = (P - c) * s
    me.vertices.foreach_set('co', P.ravel()); me.update(); o.name = k; me.name = k; print('##', k, 'размах', P.min(0).round(2), P.max(0).round(2), [m.name for m in me.materials])
    for n, h in A: 
        q = (np.array(h) - c) * s
        if any(w in n.lower() for w in ('arm', 'hand', 'leg', 'shoulder', 'head', 'spine', 'foot', 'thigh', 'calf', 'neck', 'knee', 'hip')) and not any(w in n.lower() for w in ('thumb', 'index', 'ring', 'pinky', 'middle')): print('   ', n[:34], q.round(2).tolist())
    bpy.data.libraries.write(f'{B}/glb/man_{k}.blend', {o}, fake_user=True)
if len(sys.argv) > 2:
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    for i, k in enumerate(K + ['robe']):
        with bpy.data.libraries.load(f'{B}/glb/man_{k}.blend') as (q, t): t.objects = [k]
        o = t.objects[0]; sc.collection.objects.link(o); o.location = (i * 2, 0, 0)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = 1100, 420; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.7, .8, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .8
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); l.data.energy = 3; l.rotation_euler = (.8, .3, 0); sc.collection.objects.link(l); c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); c.data.type = 'ORTHO'; c.data.ortho_scale = 8.2; c.location = (3, -9, 1.6); c.rotation_euler = (1.52, 0, 0); sc.collection.objects.link(c); sc.camera = c; sc.render.filepath = sys.argv[2]; bpy.ops.render.render(write_still=True)

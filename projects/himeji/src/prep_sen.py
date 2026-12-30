"""Сэн: Geisha — Chiara Arambarri (Sketchfab, CC BY), скан куклы → sen.glb: без подставки, лицом к −y, рост 1. python3 prep_sen.py <BIG>"""
import bpy, sys, numpy as np
B = sys.argv[1] + '/himeji/'; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=B + 'geisha1.glb'); bpy.context.view_layer.update()
M = [o for o in bpy.data.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in M]; bpy.context.view_layer.objects.active = M[0]; bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM'); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
me = o.data; P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); z0, z1 = P[:, 2].min(), P[:, 2].max(); h = z1 - z0; bod = (P[:, 2] > z0 + .3 * h) & (P[:, 2] < z0 + .9 * h); c = np.median(P[bod], 0); cut = z0 + .085 * h
import bmesh
bm = bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); r = .17 * h; bad = [v for v in bm.verts if v.co.z < cut or (v.co.z < z0 + .14 * h and ((v.co.x - c[0]) ** 2 + (v.co.y - c[1]) ** 2) ** .5 > r * .75)]; bmesh.ops.delete(bm, geom=bad, context='VERTS'); bm.to_mesh(me)
s = 1 / (z1 - cut); [setattr(v, 'co', ((v.co.x - c[0]) * s, (v.co.y - c[1]) * s, (v.co.z - cut) * s)) for v in me.vertices]
d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .3; bpy.ops.object.modifier_apply(modifier='d'); print('##', len(me.polygons)); bpy.ops.export_scene.gltf(filepath=B + 'sen.glb', use_selection=True)

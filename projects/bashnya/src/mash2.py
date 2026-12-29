"""Новые машины: glb → gorod/cars2.blend, каждая 'N_<имя>': метры, перёд в +y, колёса на нуле, краска = цвет объекта. python3 mash2.py [лист.png]"""
import bpy, sys, math, numpy as np
from mathutils import Matrix
B = '/tmp/claude-0/s/935394983640/scratchpad/big'
# имя: длина, материал краски, доп. поворот, выбросить
T = dict(c_rx=(4.58, None, 0, ''), c_gs=(4.82, None, 0, ''), c_suv=(4.7, 'Body', 0, 'Shadow'), c_shc=(4.8, 'grey_car_paint', 0, ''), c_w212=(4.88, 'mat_body', 0, ''), c_g=(4.7, 'Material.001', 0, ''), c_spr=(5.9, 'Carrosserie', 0, ''), c_b1=(4.3, 'Carosserie', 0, ''), c_crown=(4.7, 'main_body_colour', 0, ''), c_es=(4.95, None, 0, ''))
FL = set('c_rx c_gs'.split()); out = []
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
FLIP = set(open(B + '/flip.txt').read().split()) if __import__('os').path.exists(B + '/flip.txt') else set()
for n, (L, paint, rz, drop) in T.items():
    b0 = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/{n}.glb'); bpy.context.view_layer.update(); N = [o for o in sc.objects if o not in b0]; Q = []
    for o in N:
        if o.type != 'MESH' or (drop and any(m and drop in m.name for m in o.data.materials)): continue
        me = o.data.copy(); me.transform(o.matrix_world); q = bpy.data.objects.new('q', me); sc.collection.objects.link(q); Q.append(q)
    [bpy.data.objects.remove(o) for o in N]; bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in Q]; bpy.context.view_layer.objects.active = Q[0]; len(Q) > 1 and bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; me = o.data
    if len(me.vertices) > 200000: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = 160000 / len(me.vertices); bpy.ops.object.modifier_apply(modifier='d'); me = o.data
    P = np.empty(len(me.vertices) * 3, 'f4'); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); d = np.ptp(P, 0)
    if d[0] > d[1]: P = P @ np.array(Matrix.Rotation(math.pi / 2, 3, 'Z'), 'f4').T
    if n in FLIP: P[:, :2] *= -1
    P *= L / np.ptp(P[:, 1]); P -= np.array([*((P.max(0) + P.min(0)) / 2)[:2], P[:, 2].min()]); me.vertices.foreach_set('co', P.astype('f4').ravel()); me.update(); me.name = 'N_' + n[2:]; me.use_fake_user = True
    for m in me.materials:
        if not m or not m.node_tree: continue
        b = next((q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        if paint and m.name.split('.0')[0] == paint.split('.0')[0] and (paint.count('.') == 0 or m.name == paint):
            oi = m.node_tree.nodes.new('ShaderNodeObjectInfo'); [m.node_tree.links.remove(l) for l in list(b.inputs['Base Color'].links)]; m.node_tree.links.new(oi.outputs['Color'], b.inputs['Base Color']); [m.node_tree.links.remove(l) for k in ('Metallic', 'Roughness') for l in list(b.inputs[k].links)]; b.inputs['Metallic'].default_value = .35; b.inputs['Roughness'].default_value = .30; b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .04
        elif n in FL: [m.node_tree.links.remove(l) for l in list(b.inputs['Roughness'].links)]; b.inputs['Roughness'].default_value = .30; b.inputs['Coat Weight'].default_value = .8; b.inputs['Coat Roughness'].default_value = .05
    out.append(me); o.name = n; print(n, len(me.vertices), np.round(np.ptp(P, 0), 2), flush=True)
bpy.ops.file.pack_all(); bpy.data.libraries.write(f'{B}/gorod/cars2.blend', set(out), fake_user=True)
if len(sys.argv) > 1:                                                 # лист: все носом к камере
    C = [(.8, .8, .8), (.05, .05, .055), (.25, .03, .03), (.05, .08, .2), (.4, .4, .42)]
    for i, o in enumerate(x for x in sc.objects if x.type == 'MESH'): o.location = ((i % 5) * 3 - 6, -(i // 5) * -7, 0); o.color = (*C[i % 5], 1)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; e = w.node_tree.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(B + '/ph/kloofendal_48d_partly_cloudy_puresky.hdr'); w.node_tree.links.new(e.outputs[0], w.node_tree.nodes['Background'].inputs[0]); bpy.ops.mesh.primitive_plane_add(size=200)
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(c); sc.camera = c; c.location = (5, 19, 8); c.rotation_euler = (__import__('mathutils').Vector((0, 3, 0)) - c.location).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = 32; r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; r.resolution_x, r.resolution_y = 1400, 700; r.filepath = sys.argv[1]; bpy.ops.render.render(write_still=True)

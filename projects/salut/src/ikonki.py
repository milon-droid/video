"""Иконки призыва: 3D-модели CC BY → прозрачный PNG. blender -b -P ikonki.py -- <папка glb> <выход>"""
import bpy, sys, math
from mathutils import Vector
A, O = sys.argv[sys.argv.index('--') + 1:][:2]
LISH = ('schiene', 'eisen', 'boden', 'haus'); IKAZ = 58
for k, az, el, rz in (('parovoz', IKAZ, 9, 0), ('vertolet', -38, 12, 0), ('lodka', -35, 16, 0)):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; bpy.ops.import_scene.gltf(filepath=f'{A}/{k}.glb'); bpy.context.view_layer.update(); ms = [o for o in sc.objects if o.type == 'MESH']; lis = [o for o in ms if k == 'parovoz' and any(w in (o.data.materials[0].name if o.data.materials else '').lower() for w in LISH)]; [setattr(o, 'hide_render', True) for o in lis]; ms = [o for o in ms if o not in lis]; P = [o.matrix_world @ Vector(c) for o in ms for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); c = (lo + hi) / 2; r = (hi - lo).length / 2; print('ГАБ', k, hi - lo)
    a, e = math.radians(az), math.radians(el); d = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
    if (hi - lo).y > (hi - lo).x: d = Vector((-d.y, d.x, d.z))
    cd = bpy.data.cameras.new('c'); co = bpy.data.objects.new('c', cd); sc.collection.objects.link(co); sc.camera = co; cd.lens = 60; cd.clip_end = 1e6; co.location = c + d * r * 3.5; co.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    for q, en, col in ((Vector((-1, -1, 1.2)), 4.5, (1, .9, .78)), (Vector((1, .6, .8)), 5, (.6, .75, 1)), (d, 1.6, (1, 1, 1))): l = bpy.data.lights.new('s', 'SUN'); l.energy = en; l.color = col; l.angle = .3; o = bpy.data.objects.new('s', l); sc.collection.objects.link(o); o.rotation_euler = q.to_track_quat('Z', 'Y').to_euler()
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND').inputs[0].default_value = (.35, .4, .5, 1); r_ = sc.render; r_.engine = 'CYCLES'; sc.cycles.samples = 32; sc.cycles.use_denoising = True; r_.film_transparent = True; r_.resolution_x = r_.resolution_y = 600; r_.image_settings.file_format = 'PNG'; r_.image_settings.color_mode = 'RGBA'; r_.filepath = f'{O}/{k}.png'; bpy.ops.render.render(write_still=True)

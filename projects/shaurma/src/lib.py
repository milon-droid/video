"""Шаурма из пуховиков: люди, гриль, свет. Blender (bpy). Материалы — $LIB (модели m/, Poly Haven ph/, головы hbm/)."""
import bpy, os, glob, math, random, sys
from math import pi, sin, cos
from mathutils import Vector, Matrix, Euler
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); sc = None
def link(o, p=None): sc.collection.objects.link(o); o.parent = p; return o
def empty(p=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1):
    o = link(bpy.data.objects.new('e', None), p); o.location = loc; o.rotation_euler = rot; o.scale = (s,) * 3 if not hasattr(s, '__len__') else s; return o
def mat(name, col, rough=.5, metal=0, sss=0, emit=0, coat=0, sheen=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; I = b.inputs
    I['Base Color'].default_value = (*col, 1); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.02, .008, .005); I['Subsurface Scale'].default_value = 1; I['Coat Weight'].default_value = coat; I['Sheen Weight'].default_value = sheen
    if emit: I['Emission Color'].default_value = (*col, 1); I['Emission Strength'].default_value = emit
    return m
def bump(m, scale=30, k=.3, d=.01, kind='ShaderNodeTexNoise'):
    n = m.node_tree; t = n.nodes.new(kind); t.inputs['Scale'].default_value = scale; b = n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = k; b.inputs['Distance'].default_value = d; tc = n.nodes.new('ShaderNodeTexCoord'); n.links.new(tc.outputs['Object'], t.inputs['Vector']); n.links.new(t.outputs[0], b.inputs['Height']); n.links.new(b.outputs[0], n.nodes['Principled BSDF'].inputs['Normal']); return m
def tex(a, k=1., tint=None, rough=None):                    # снимок Poly Haven, мировые координаты (коробочная проекция)
    m = mat(a, (.5, .5, .5)); n = m.node_tree; B = n.nodes['Principled BSDF']; tc = n.nodes.new('ShaderNodeNewGeometry'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (k,) * 3; n.links.new(tc.outputs['Position'], mp.inputs['Vector'])
    def im(f, col):
        i = n.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{LIB}/ph/{a}/{f}.jpg', check_existing=True); i.projection = 'BOX'; i.projection_blend = .2; n.links.new(mp.outputs[0], i.inputs[0])
        if not col: i.image.colorspace_settings.name = 'Non-Color'
        return i.outputs[0]
    c = im('c', 1)
    if tint:
        x = n.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = 1; n.links.new(c, x.inputs[6]); x.inputs[7].default_value = (*tint, 1); c = x.outputs[2]
    n.links.new(c, B.inputs['Base Color']); nm = n.nodes.new('ShaderNodeNormalMap'); n.links.new(im('n', 0), nm.inputs['Color']); n.links.new(nm.outputs[0], B.inputs['Normal'])
    if rough is None: n.links.new(im('r', 0), B.inputs['Roughness'])
    else: B.inputs['Roughness'].default_value = rough
    return m
def me(prim, m, p=None, loc=(0, 0, 0), rot=(0, 0, 0), s=(1, 1, 1), smooth=True, bev=0, **k):
    if prim == 'cube': k.setdefault('size', 1)
    getattr(bpy.ops.mesh, f'primitive_{prim}_add')(**k); o = bpy.context.object
    for c in o.users_collection: c.objects.unlink(o)
    link(o, p); o.location = loc; o.rotation_euler = rot; o.scale = s; m and o.data.materials.append(m)
    if prim == 'plane': o.data.transform(Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*s, 1))); o.rotation_euler = (0, 0, 0); o.scale = (1, 1, 1)      # иначе снимок материала тянется полосами
    if smooth and prim != 'cube_': o.data.polygons.foreach_set('use_smooth', [prim not in ('cube', 'plane')] * len(o.data.polygons))
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 3
    return o
def tube(P, r, m, p=None, taper=None):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = 1; c.bevel_resolution = 5; s = c.splines.new('NURBS'); s.points.add(len(P) - 1); s.use_endpoint_u = True; s.order_u = 4; c.use_fill_caps = True
    for i, (q, v) in enumerate(zip(s.points, P)): q.co = (*v, 1); q.radius = r * (taper(i / (len(P) - 1)) if taper else 1)
    c.materials.append(m); return link(bpy.data.objects.new('t', c), p)
MS = {}
def glb(f, keep=None):                                      # модель -> один меш, центр по xy, низ на 0, высота 1; лицом к -Y
    if f in MS: return MS[f]
    a = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in bpy.data.objects if o not in a]; bpy.context.view_layer.update(); ms = [o for o in new if o.type == 'MESH' and (keep is None or keep(o))]
    for o in ms: M = o.matrix_world.copy(); o.data = o.data.copy(); o.data.transform(M); o.parent = None; o.matrix_world = Matrix()
    with bpy.context.temp_override(active_object=ms[0], selected_editable_objects=ms, selected_objects=ms, object=ms[0]): bpy.ops.object.join()
    d = ms[0].data; V = [v.co for v in d.vertices]; lo = [min(v[i] for v in V) for i in range(3)]; hi = [max(v[i] for v in V) for i in range(3)]; h = hi[2] - lo[2]
    d.transform(Matrix.Scale(1 / h, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); d.use_fake_user = True
    for o in new:
        try: bpy.data.objects.remove(o)
        except ReferenceError: pass
    MS[f] = d; return d
def obj(d, p=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1): o = link(bpy.data.objects.new('o', d), p); o.location = loc; o.rotation_euler = rot; o.scale = (s,) * 3 if not hasattr(s, '__len__') else s; return o
def ph(a, h, loc, rz=0, p=None): return obj(glb(f'{LIB}/ph/{a}/a.gltf'), p, loc, (0, 0, rz), h)
def recolor(d, col, rough=.38):                             # тот же пуховик другого цвета (рельеф стёжки сохраняем)
    d = d.copy()
    for i, m in enumerate(d.materials):
        m = m.copy(); d.materials[i] = m; b = next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        c = b.inputs['Base Color']; [m.node_tree.links.remove(l) for l in list(c.links)]; c.default_value = (*col, 1)
        q = b.inputs['Roughness']; [m.node_tree.links.remove(l) for l in list(q.links)]; q.default_value = rough; b.inputs['Metallic'].default_value = 0; b.inputs['Coat Weight'].default_value = .25; b.inputs['Coat Roughness'].default_value = .25
    return d
HD = {}
def base(n):
    if n in HD: return HD[n]
    with bpy.data.libraries.load(glob.glob(LIB + '/hbm/**/*.blend', recursive=True)[0]) as (s, d): d.objects = [o for o in s.objects if o == n or o.startswith(n + '.')]
    r = {}
    for o in d.objects: o.modifiers.clear(); r[o.name] = o
    HD[n] = r; return r
def reset(hdr=None, k=1., rot=0, bg=(.02, .025, .04)):
    global sc; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; MS.clear(); HD.clear(); w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = w.node_tree; b = n.nodes['Background']; b.inputs[1].default_value = k; b.inputs[0].default_value = (*bg, 1)
    if hdr: e = n.nodes.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{LIB}/ph/{hdr}.hdr'); m = n.nodes.new('ShaderNodeMapping'); m.inputs['Rotation'].default_value[2] = rot; t = n.nodes.new('ShaderNodeTexCoord'); n.links.new(t.outputs['Generated'], m.inputs[0]); n.links.new(m.outputs[0], e.inputs[0]); n.links.new(e.outputs[0], b.inputs[0])
def area(loc, look, e, size=1, col=(1, 1, 1), sy=None, hide=True):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = e; l.size = size; l.color = col
    if sy: l.shape = 'RECTANGLE'; l.size_y = sy
    o = link(bpy.data.objects.new('a', l)); o.location = loc; o.rotation_euler = (Vector(look) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); o.visible_camera = not hide; return o
def camera(p, t, lens=35, f=None, dist=None, roll=0):
    d = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', d)); sc.camera = o; o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.rotation_euler.rotate_axis('Z', roll); d.lens = lens; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.clip_start = .02
    if f: d.dof.use_dof = True; d.dof.focus_distance = dist or (Vector(t) - Vector(p)).length; d.dof.aperture_fstop = f
    return o
def render(out, w=540, h=960, spp=24, exp=0., look='AgX - Medium High Contrast', th=2):
    r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = spp; c.use_denoising = True; c.max_bounces = 5; c.sample_clamp_indirect = 5; r.threads_mode = 'FIXED'; r.threads = th; r.resolution_x = w; r.resolution_y = h; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look; sc.view_settings.exposure = exp; r.image_settings.file_format = 'PNG'; r.filepath = out; bpy.ops.render.render(write_still=True)

"""Живые примеры 3D-инструментов: python3 demos.py <имя,имя|all> [--test кадр] [--n 48]. Материалы — $LIB, кадры — $OUT/<имя>/"""
import sys, os, glob, json, warnings, time, math
warnings.filterwarnings('ignore')
import numpy as np, bpy, bmesh
from mathutils import Vector, Matrix, Euler, noise
S = '/tmp/claude-0/s/935394983640/scratchpad'; LIB = S + '/lib'; OUT = S + '/demo'
N = 40; rng = np.random.default_rng(4); pi = math.pi
def sm(a, b, x): t = min(max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t)

def reset(sky=((.55, .72, .88), (.16, .36, .66)), env=1., sun=(4.5, (-1, -.7, .9), (1, .84, .64)), hdr=None):
    global sc, w
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; r = sc.render
    r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = 384, 480; r.fps = 24; sc.frame_start, sc.frame_end = 1, 200
    c = sc.cycles; c.samples = 11; c.use_denoising = True; c.use_adaptive_sampling = False; c.max_bounces = 4; c.diffuse_bounces = 2; c.sample_clamp_indirect = 4; r.use_persistent_data = True; c.use_light_tree = False
    r.threads_mode = 'FIXED'; r.threads = 2
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - High Contrast'
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; bg = nt.nodes['Background']; bg.inputs[1].default_value = env
    if hdr: env_hdr(hdr)
    else:
        tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB')
        nt.links.new(tc.outputs['Generated'], sx.inputs[0]); nt.links.new(sx.outputs[2], rp.inputs[0]); nt.links.new(rp.outputs[0], bg.inputs[0])
        rp.color_ramp.elements[0].color = (*sky[0], 1); rp.color_ramp.elements[1].color = (*sky[1], 1); rp.color_ramp.elements[1].position = .6
    if sun:
        l = bpy.data.lights.new('sun', 'SUN'); l.energy = sun[0]; l.angle = .06; l.color = sun[2]; o = bpy.data.objects.new('sun', l); o.rotation_euler = Vector(sun[1]).to_track_quat('Z', 'Y').to_euler(); link(o)
    return sc
def env_hdr(f):
    nt = w.node_tree; e = nt.nodes.get('ENV') or nt.nodes.new('ShaderNodeTexEnvironment'); e.name = 'ENV'; e.image = bpy.data.images.load(f, check_existing=True); nt.links.new(e.outputs[0], nt.nodes['Background'].inputs[0])
def link(o): sc.collection.objects.link(o); return o
def cam(p, t, lens=50, fs=None, foc=None):
    o = sc.camera
    if not o: c = bpy.data.cameras.new('c'); o = link(bpy.data.objects.new('c', c)); sc.camera = o; c.sensor_fit = 'VERTICAL'; c.sensor_height = 36; c.clip_end = 5000; c.clip_start = .01
    o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.data.lens = lens
    if fs: o.data.dof.use_dof = True; o.data.dof.aperture_fstop = fs; o.data.dof.focus_distance = (Vector(foc or t) - Vector(p)).length
def mat(col=(.8, .8, .8), rough=.6, metal=0, emit=None, trans=0, sss=0, spec=.4, alpha=1, attr=None):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Transmission Weight'].default_value = trans; b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.12, .05, .03); b.inputs['Specular IOR Level'].default_value = spec; b.inputs['Alpha'].default_value = alpha
    if emit: b.inputs['Emission Color'].default_value = (*emit[0], 1); b.inputs['Emission Strength'].default_value = emit[1]
    if attr: a = m.node_tree.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; m.node_tree.links.new(a.outputs[0], b.inputs['Base Color'])
    return m
def noisy(m, a, b, scale=6, bump=.4):
    nt = m.node_tree; B = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = scale; t.inputs['Detail'].default_value = 5; c = nt.nodes.new('ShaderNodeTexCoord'); r = nt.nodes.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = .35; r.color_ramp.elements[1].position = .65; r.color_ramp.elements[0].color = (*a, 1); r.color_ramp.elements[1].color = (*b, 1); p = nt.nodes.new('ShaderNodeBump'); p.inputs['Strength'].default_value = bump; p.inputs['Distance'].default_value = .03
    L = nt.links; L.new(c.outputs['Object'], t.inputs['Vector']); L.new(t.outputs[0], r.inputs[0]); L.new(r.outputs[0], B.inputs['Base Color']); L.new(t.outputs[0], p.inputs['Height']); L.new(p.outputs[0], B.inputs['Normal']); return m
def pbr(d, scale=1.):
    m = mat(); nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links; tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,) * 3; L.new(tc.outputs['Object'], mp.inputs[0])
    def im(k, cs):
        f = [x for x in glob.glob(f'{LIB}/tex/{d}/*_{k}.jpg')]
        if not f: return None
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f[0], check_existing=True); t.image.colorspace_settings.name = cs; t.projection = 'BOX'; t.projection_blend = .3; L.new(mp.outputs[0], t.inputs[0]); return t
    L.new(im('Color', 'sRGB').outputs[0], b.inputs['Base Color'])
    for k, i in (('Roughness', 'Roughness'), ('Metalness', 'Metallic')):
        t = im(k, 'Non-Color')
        if t: L.new(t.outputs[0], b.inputs[i])
    h = im('Displacement', 'Non-Color')
    if h: p = nt.nodes.new('ShaderNodeBump'); p.inputs['Distance'].default_value = .06; p.inputs['Strength'].default_value = .9; L.new(h.outputs[0], p.inputs['Height']); L.new(p.outputs[0], b.inputs['Normal'])
    return m
def me(v, f, m=None, smooth=False, col=None, name='o'):
    d = bpy.data.meshes.new(name); d.from_pydata(np.asarray(v).tolist(), [], np.asarray(f).tolist() if isinstance(f, np.ndarray) else f); d.update()
    if smooth: d.polygons.foreach_set('use_smooth', np.ones(len(d.polygons), bool))
    if col is not None: d.attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[col, np.ones(len(col))].astype('f').ravel())
    if m: d.materials.append(m)
    return link(bpy.data.objects.new(name, d))
def prim(k, m=None, smooth=False, bevel=0, **a):
    getattr(bpy.ops.mesh, f'primitive_{k}_add')(**a); o = bpy.context.object
    if m: o.data.materials.append(m)
    if smooth: o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3
    return o
def plane(m, s=60, z=0): return prim('plane', m, size=s, location=(0, 0, z))
def instances(P, src, S_=None, R_=None):        # много копий одной сетки
    out = []
    for i, p in enumerate(P):
        o = bpy.data.objects.new('i', src.data); o.location = p; link(o); out.append(o)
        if S_ is not None: o.scale = (S_[i],) * 3 if np.ndim(S_[i]) == 0 else S_[i]
        if R_ is not None: o.rotation_euler = R_[i]
    return out
def gltf(f):
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); return [o for o in bpy.data.objects if o not in b]
def bounds(obs):
    bpy.context.view_layer.update(); P = np.array([o.matrix_world @ Vector(c) for o in obs if o.type == 'MESH' for c in o.bound_box]); return P.min(0), P.max(0)
def fit(obs, h, axis=2):                         # масштаб по высоте, центр в 0, низ на полу
    a, b = bounds(obs); s = h / (b - a)[axis]; e = link(bpy.data.objects.new('root', None)); T = Matrix.Scale(s, 4) @ Matrix.Translation(-Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2])))
    for o in obs:
        if o.parent is None or o.parent not in obs: o.matrix_world = T @ o.matrix_world
    bpy.context.view_layer.update()
    for o in obs:
        if o.parent is None or o.parent not in obs: M = o.matrix_world.copy(); o.parent = e; o.matrix_world = M
    return e
def setv(o, v): o.data.vertices.foreach_set('co', np.asarray(v, 'f').ravel()); o.data.update()

# ---------------- примеры: каждая функция строит сцену и возвращает шаг(кадр 0..N-1) ----------------
def polyhaven():
    H = [f'{LIB}/{x}.hdr' for x in ('horn-koppe_snow', 'belfast_sunset', 'dresden_station_night')]; reset(hdr=H[0], sun=None); obs = gltf(LIB + '/ship/ship.gltf'); r = fit(obs, 1.5); plane(mat((.10, .16, .20), .12, spec=.8), 8)
    def f(i): env_hdr(H[min(i * 3 // N, 2)]); a = -.9 + i / N * .7; w.node_tree.nodes['Background'].inputs[1].default_value = (1, 1, 1.6)[min(i * 3 // N, 2)]; cam((3.4 * math.sin(a), -3.4 * math.cos(a), 1.0), (0, 0, .72), 46)
    return f
def ambientcg():
    reset(hdr=LIB + '/belfast_sunset.hdr', sun=None); M = [pbr(x, 1.2) for x in ('rock', 'wood', 'rust', 'snow')]; b = prim('uv_sphere', M[0], True, segments=96, ring_count=48, radius=.62, location=(0, 0, .62)); g = plane(M[0], 9)
    def f(i):
        k = min(i * 4 // N, 3)
        for o in (b, g): o.data.materials[0] = M[k]
        b.rotation_euler = (0, 0, i * .05); cam((.3, -2.5, 1.25), (0, 0, .56), 50)
    return f
def geonodes():
    reset(sun=(5, (-1, .4, .7), (1, .82, .56))); s = 60; x = np.linspace(-3, 3, s); X, Y = np.meshgrid(x, x, indexing='ij'); Z = .16 * np.sin(X * 1.3) + .13 * np.cos(Y * 1.7 + X); i, j = np.meshgrid(range(s - 1), range(s - 1), indexing='ij'); q = (i * s + j).ravel()
    F = np.c_[q, q + s, q + s + 1, q + 1]; o = me(np.stack([X, Y, Z], -1).reshape(-1, 3), F, mat((.12, .15, .05), .9), True)
    t = np.linspace(0, 1, 5); gb = []; gf = []
    for k in range(7):
        a = rng.uniform(0, 6.28); l = rng.uniform(.18, .34); b0 = rng.normal(0, .03, 2); d = np.array([math.cos(a), math.sin(a)]); n0 = len(gb)
        for u in t: c = b0 + d * l * .5 * u ** 2; wd = .009 * (1 - u * .92); gb += [(c[0] - d[1] * wd, c[1] + d[0] * wd, l * u), (c[0] + d[1] * wd, c[1] - d[0] * wd, l * u)]
        gf += [(n0 + 2 * m, n0 + 2 * m + 1, n0 + 2 * m + 3, n0 + 2 * m + 2) for m in range(4)]
    tuft = me(gb, gf, mat((.20, .42, .06), .6), True); tuft.location = (0, 0, -50)
    fl = prim('ico_sphere', mat((1, .72, .12), .5, emit=((1, .6, .05), .15)), True, subdivisions=2, radius=.042); fl.location = (0, 0, -50)
    g = bpy.data.node_groups.new('g', 'GeometryNodeTree'); g.interface.new_socket('G', in_out='INPUT', socket_type='NodeSocketGeometry'); g.interface.new_socket('G', in_out='OUTPUT', socket_type='NodeSocketGeometry'); A = g.nodes.new; L = g.links.new
    gi, go, jn = A('NodeGroupInput'), A('NodeGroupOutput'), A('GeometryNodeJoinGeometry'); L(gi.outputs[0], jn.inputs[0]); L(jn.outputs[0], go.inputs[0]); vals = []
    for src, dens, seed, up in ((tuft, 170, 1, 0), (fl, 9, 5, .33)):
        dp = A('GeometryNodeDistributePointsOnFaces'); dp.inputs['Density'].default_value = dens; dp.inputs['Seed'].default_value = seed; ip = A('GeometryNodeInstanceOnPoints'); oi = A('GeometryNodeObjectInfo'); oi.inputs[0].default_value = src
        rv = A('FunctionNodeRandomValue'); rv.data_type = 'FLOAT_VECTOR'; rv.inputs[0].default_value = (-.15, -.15, 0); rv.inputs[1].default_value = (.15, .15, 6.28); sv = A('ShaderNodeValue'); sp = A('GeometryNodeSetPosition'); cv = A('ShaderNodeCombineXYZ'); vals.append((sv, cv, up))
        L(gi.outputs[0], dp.inputs[0]); L(dp.outputs[0], sp.inputs[0]); L(cv.outputs[0], sp.inputs['Offset']); L(sp.outputs[0], ip.inputs[0]); L(oi.outputs['Geometry'], ip.inputs['Instance']); L(rv.outputs[0], ip.inputs['Rotation']); L(sv.outputs[0], ip.inputs['Scale']); L(ip.outputs[0], jn.inputs[0])
    o.modifiers.new('g', 'NODES').node_group = g
    def f(i):
        for k, (sv, cv, up) in enumerate(vals): v = sm(.04 + .3 * k, .62 + .25 * k, i / N); sv.outputs[0].default_value = max(v, .001); cv.inputs[2].default_value = up * v
        o.data.update_tag(); g.update_tag(); a = -.3 + i / N * .35; cam((3.2 * math.sin(a), -3.2 * math.cos(a), 1.05), (0, .3, .12), 42, 1.4, (0, -.5, .2))
    return f
def rigid():
    reset(); plane(mat((.62, .58, .52), .8)); bpy.ops.rigidbody.world_add(); sc.rigidbody_world.substeps_per_frame = 12
    def rb(o, t='ACTIVE', m=1, **k):
        bpy.context.view_layer.objects.active = o; bpy.ops.rigidbody.object_add(); r = o.rigid_body; r.type = t; r.mass = m; r.friction = .7
        for a, b in k.items(): setattr(r, a, b)
    rb(bpy.context.object, 'PASSIVE'); cs = [mat(c, .75) for c in ((.55, .16, .08), (.62, .22, .11), (.45, .12, .07))]
    for z in range(9):
        for x in range(6): b = prim('cube', cs[rng.integers(3)], bevel=.012, size=1, location=((x - 2.5 + .5 * (z % 2)) * .305, 0, .076 + z * .1505)); b.scale = (.15 * 2, .15, .15); bpy.ops.object.transform_apply(location=False, rotation=False); rb(b, collision_shape='BOX')
    s = prim('uv_sphere', mat((.05, .05, .06), .25, 1), True, radius=.27, location=(-.1, -2.6, .85)); rb(s, m=26, collision_shape='SPHERE'); s.rigid_body.kinematic = True
    for fr, y in ((1, -2.6), (14, -.55)): s.location = (-.1, y, .85); s.keyframe_insert('location', frame=fr)
    s.rigid_body.kinematic = True; s.rigid_body.keyframe_insert('kinematic', frame=13); s.rigid_body.kinematic = False; s.rigid_body.keyframe_insert('kinematic', frame=14)
    for a in s.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
        for kp in a.keyframe_points: kp.interpolation = 'LINEAR' if 'loc' in a.data_path else 'CONSTANT'
    def f(i): sc.frame_set(i + 1); cam((2.1, -3.2, 1.35), (0, .1, .58), 44)
    f.seq = 1; return f
def cloth():
    reset(sun=(4.5, (-1, -.8, 1), (1, .88, .7))); plane(mat((.78, .70, .60), .8)); T = mat((.33, .17, .08), .5)
    obs = [prim('uv_sphere', T, True, radius=.42, segments=48, ring_count=24, location=(0, 0, .5)), prim('cube', T, size=.55, location=(.42, .3, .28), bevel=.02)]
    for o in [bpy.data.objects['Plane']] + obs: o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .012
    m = mat((.62, .05, .06), .8, spec=.2); c = prim('grid', m, True, x_subdivisions=80, y_subdivisions=80, size=2.0, location=(.08, .05, 1.12)); c.rotation_euler = (.05, .08, .4)
    k = c.modifiers.new('cl', 'CLOTH'); s = k.settings; s.quality = 6; s.mass = .25; s.bending_stiffness = .3; s.air_damping = 1; k.collision_settings.use_self_collision = False; k.collision_settings.distance_min = .008; z = c.modifiers.new('s', 'SUBSURF'); z.render_levels = 1
    def f(i): sc.frame_set(i + 1); cam((1.6, -2.7, 1.55), (.08, .05, .42), 44)
    f.seq = 1; return f
def soft():
    reset(sky=((.98, .80, .72), (.90, .55, .55)), sun=(4, (-1, -.7, 1), (1, .9, .8))); plane(mat((.95, .82, .74), .7)); fl = bpy.context.object; fl.modifiers.new('c', 'COLLISION')
    O = []
    for k, (x, y, z, c) in enumerate(((-.36, 0, .95, (.95, .12, .2)), (.42, .12, 1.5, (.1, .62, .35)), (.02, .55, 2.0, (.98, .6, .05)))):
        o = prim('cube', mat(c, .12, trans=.35, sss=.4, spec=.6), True, size=.62, location=(x, y, z)); o.rotation_euler = (.3 * k + .2, .25, k)
        d = o.modifiers.new('sb', 'SUBSURF'); d.levels = d.render_levels = 3; bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='sb'); s = o.modifiers.new('so', 'SOFT_BODY').settings; s.use_goal = False; s.mass = .3; s.pull = s.push = .55; s.bend = 5; s.damping = 1.5; s.use_stiff_quads = True; s.shear = 1; s.step_min = 12
    def f(i): sc.frame_set(i + 1); cam((.6, -3.1, 1.15), (.02, .1, .45), 44)
    f.seq = 1; return f
def ocean():
    reset(sky=((.95, .66, .42), (.22, .36, .58)), sun=(4, (-.7, 1, .32), (1, .62, .34))); m = mat((.012, .10, .13), .09, spec=.8); o = prim('plane', m, size=1); k = o.modifiers.new('o', 'OCEAN'); k.geometry_mode = 'GENERATE'; k.repeat_x = k.repeat_y = 3; k.resolution = 11; k.viewport_resolution = 11; k.spatial_size = 34; k.size = 1; k.wave_scale = 1.25; k.choppiness = 1.15; k.wind_velocity = 11; k.use_normals = False
    o.location = (-51, -30, 0); o.data.materials[0] = m; obs = gltf(LIB + '/ship/ship.gltf'); r = fit(obs, 11)
    def f(i): k.time = i / 24 * 1.6; t = i / N * 2 * pi; r.location = (0, 6, -.75 + .30 * math.sin(t)); r.rotation_euler = (.06 * math.sin(t + 1), .07 * math.sin(t), .5); cam((-1.5 + i * .02, -15, 2.7), (0, 6, 3.3), 44)
    return f
def volume():
    reset(sky=((.01, .015, .03), (.01, .015, .03)), sun=None); W_ = mat((.30, .27, .24), .9); noisy(W_, (.20, .17, .15), (.36, .32, .28), 3); fl = plane(W_, 12)
    prim('cube', W_, size=1, location=(-2.1, 1, 1.5)).scale = (.2, 8, 3.4); prim('cube', W_, size=1, location=(0, 3.1, 1.5)).scale = (4.6, .2, 3.4)
    for z in np.arange(1.35, 2.75, .30): b = prim('cube', mat((.05, .04, .04), .5), size=1, location=(2.0, .8, z)); b.scale = (.05, 1.9, .10)
    prim('cube', W_, size=1, location=(2.05, .8, .55)).scale = (.15, 6, 1.4); prim('cube', W_, size=1, location=(2.05, .8, 3.3)).scale = (.15, 6, 1.0)
    for y in (-1.7, 3.3): prim('cube', W_, size=1, location=(2.05, y, 1.5)).scale = (.15, 3.1, 4)
    l = bpy.data.lights.new('s', 'SPOT'); l.energy = 9000; l.spot_size = .8; l.shadow_soft_size = .05; l.color = (1, .78, .5); lo = link(bpy.data.objects.new('s', l))
    v = prim('cube', None, size=1, location=(0, .5, 1.6)); v.scale = (3.9, 6, 3.2); m = bpy.data.materials.new('v'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); s = nt.nodes.new('ShaderNodeVolumeScatter'); s.inputs['Density'].default_value = .16; s.inputs['Anisotropy'].default_value = .45; q = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(s.outputs[0], q.inputs['Volume']); v.data.materials.append(m)
    ch = [prim('cube', mat((.35, .16, .07), .5), size=1, bevel=.02, location=p) for p in ((-.1, 1.3, .45),)]; ch[0].scale = (.55, .55, .06)
    for x in (-.32, .12):
        for y in (1.08, 1.52): prim('cylinder', ch[0].data.materials[0], radius=.03, depth=.45, location=(x, y, .22))
    b = prim('cube', ch[0].data.materials[0], size=1, bevel=.02, location=(-.35, 1.3, .85)); b.scale = (.06, .55, .75); sc.cycles.samples = 26; sc.cycles.volume_bounces = 0
    def f(i): lo.location = (5.4, .2 + i / N * 1.4, 4.1); lo.rotation_euler = (Vector((-.4, 1.2, .4)) - lo.location).to_track_quat('-Z', 'Y').to_euler(); cam((-.6, -2.9, 1.35), (.05, 1.4, 1.1), 34)
    return f
def _cells(C, f, n):                              # ячейки Вороного: пересечение полупространств
    import manifold3d as m3
    out = []
    for i in range(n):
        m = f
        for j in range(n):
            if i != j:
                d = C[j] - C[i]; l = np.linalg.norm(d)
                if l < 1.3: m = m.trim_by_plane(tuple(-d / l), float(-(d / l) @ ((C[i] + C[j]) / 2)))
        if not m.is_empty():
            g = m.to_mesh(); out.append((np.array(g.vert_properties)[:, :3], np.array(g.tri_verts)))
    return out
def voronoi():
    import manifold3d as m3
    reset(); plane(mat((.30, .34, .38), .6)); bpy.ops.rigidbody.world_add(); sc.rigidbody_world.substeps_per_frame = 12
    pr = [(0, 0), (.30, 0), (.42, .18), (.46, .42), (.36, .70), (.20, .86), (.19, 1.0), (.27, 1.08), (.22, 1.08), (.14, 1.0), (.15, .84), (.31, .68), (.40, .42), (.36, .2), (.26, .06), (0, .06)]
    V = m3.CrossSection([pr]).revolve(48); C = np.stack([rng.uniform(-.46, .46, 46), rng.uniform(-.46, .46, 46), rng.uniform(0, 1.08, 46)], -1); P = _cells(C, V, 46); m = noisy(mat((.1, .3, .6), .15, spec=.7), (.78, .80, .84), (.04, .16, .50), 5, 0)
    bpy.context.view_layer.objects.active = bpy.data.objects['Plane']; bpy.ops.rigidbody.object_add(); bpy.context.object.rigid_body.type = 'PASSIVE'; O = []
    for v, t in P:
        o = me(v + [0, 0, 1.0], t, m); O.append(o); bpy.context.view_layer.objects.active = o; o.select_set(True); bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY', center='MEDIAN'); bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = o; bpy.ops.rigidbody.object_add(); r = o.rigid_body; r.collision_shape = 'CONVEX_HULL'; r.collision_margin = 0; r.use_margin = True; r.mass = .1; r.friction = .6; r.restitution = .1
        r.kinematic = True; p = o.location.copy()
        for k in range(12): o.location = p - Vector((0, 0, 1.0 * (k / 11) ** 2)); o.keyframe_insert('location', frame=k + 1)
        o.location = p - Vector((0, 0, 1.0)) + Vector((p.x * .22, p.y * .22, .02 + .05 * rng.random())); o.keyframe_insert('location', frame=13)
        r.keyframe_insert('kinematic', frame=12); r.kinematic = False; r.keyframe_insert('kinematic', frame=13)
    def f(i): sc.frame_set(i + 1); cam((.7, -3.0, 1.05), (0, 0, .5), 44)
    f.seq = 1; return f
def manifold():
    import manifold3d as m3
    reset(sky=((.10, .12, .22), (.02, .03, .09)), sun=(4.2, (-.8, -1, .8), (1, .9, .8)), env=1.4); plane(mat((.05, .055, .09), .5), z=-.95)
    sh = [(.80, .74, (.42, .20, .09), None), (.735, .69, (.78, .62, .40), None)]; cut = m3.Manifold.cube((2, 2, 2)).translate((0, -2, 0)); parts = []
    for a, b, c, _ in sh: s = m3.Manifold.sphere(a, 96) - m3.Manifold.sphere(b, 96); parts.append((s, mat(c, .75)))
    parts.append((m3.Manifold.sphere(.27, 64), noisy(mat((.03, .03, .035), .9), (.015, .015, .02), (.07, .06, .06), 30)))
    parts.append((m3.Manifold.cylinder(.24, .15, .12, 48).translate((0, 0, .78)), mat((.7, .1, .08), .5)))
    O = []
    def geo(g): g = g.to_mesh(); return np.array(g.vert_properties)[:, :3], np.array(g.tri_verts)
    for g, m in parts: v, t = geo(g); w0 = me(v, t, m); v, t = geo(g - cut); O.append((w0, me(v, t, m)))
    st = []; g = pi * (3 - math.sqrt(5)); cs = [mat(c, .55, emit=(c, .5)) for c in ((1, .22, .08), (.1, .5, 1), (1, .78, .1))]; src = [prim('uv_sphere', c, True, segments=20, ring_count=12, radius=.062, location=(0, 0, -30)) for c in cs]
    for R_, n in ((.60, 130), (.46, 76), (.335, 36)):
        for k in range(n):
            z = 1 - 2 * (k + .5) / n; r = math.sqrt(1 - z * z); p = Vector((r * math.cos(g * k), r * math.sin(g * k), z)) * R_; o = bpy.data.objects.new('s', src[(130, 76, 36).index(n)].data); o.location = p; link(o); st.append((o, p.x > -.02 and p.y < .02 and p.z > -.02))
    def f(i):
        t = i / N; c = t > .30; a = -.15 + .65 * sm(0, 1, t)
        for a0, b0 in O: a0.hide_render = c; b0.hide_render = not c
        for o, h in st: o.hide_render = bool((c and h) or not c)
        cam((2.9 * math.sin(a), -2.9 * math.cos(a), 1.35), (0, 0, .02), 48)
    return f
def osm():
    reset(sky=((.95, .78, .62), (.28, .46, .72)), sun=(5, (-1, -.35, .55), (1, .78, .52))); d = json.load(open(LIB + '/osm.json'))['elements']; la, lo = 43.240, 76.9445; kx = 111.32 * math.cos(math.radians(la)) * 10; ky = 1110 / 1.0 * .1 * 10 / 10
    q = lambda g: np.array([((p['lon'] - lo) * 111320 * math.cos(math.radians(la)) / 100, (p['lat'] - la) * 110570 / 100) for p in g]); B = []
    ms = [mat(c, .8) for c in ((.82, .76, .66), (.72, .60, .48), (.66, .70, .74), (.86, .84, .80))]; hm = mat((.9, .32, .10), .6)
    prim('cube', noisy(mat(), (.30, .19, .11), (.42, .28, .17), 1.2), size=1, location=(0, 0, -.85)).scale = (9.4, 9.0, 1.6); prim('cube', mat((.36, .42, .25), .9), size=1, location=(0, 0, -.02)).scale = (9.4, 9.0, .04); rd = mat((.16, .16, .18), .8)
    for e in d:
        g = e.get('geometry'); t = e.get('tags', {})
        if not g: continue
        P = q(g)
        if 'highway' in t:
            if t['highway'] in ('footway', 'path', 'steps', 'service', 'pedestrian', 'cycleway'): continue
            wd = .10 if t['highway'] in ('primary', 'secondary', 'tertiary') else .05
            for a, b in zip(P[:-1], P[1:]):
                if max(abs(a[0]), abs(b[0])) > 4.6 or max(abs(a[1]), abs(b[1])) > 4.4: continue
                n = b - a; l = np.linalg.norm(n)
                if l > 1e-4: n = np.array([-n[1], n[0]]) / l * wd; me([(*(a - n), .006), (*(a + n), .006), (*(b + n), .006), (*(b - n), .006)], [(0, 1, 2, 3)], rd)
        elif 'building' in t:
            P = P[:-1]
            if len(P) < 3 or np.abs(P[:, 0]).max() > 4.6 or np.abs(P[:, 1]).max() > 4.4: continue
            if ((P[:, 0] * np.roll(P[:, 1], -1)) - (P[:, 1] * np.roll(P[:, 0], -1))).sum() < 0: P = P[::-1]
            try: h = float(t.get('building:levels', 0)) * .032 or .09
            except: h = .1
            n = len(P); v = np.r_[np.c_[P, np.zeros(n)], np.c_[P, np.ones(n)]]; o = me(v, [tuple(range(n, 2 * n))] + [(k, (k + 1) % n, n + (k + 1) % n, n + k) for k in range(n)], ms[rng.integers(4)]); B.append((o, h, np.linalg.norm(P.mean(0) - [0, -1]) / 7))
    print('зданий', len(B))
    def f(i):
        for o, h, r in B: o.scale = (1, 1, max(h * 1.7 * sm(r * .45, r * .45 + .3, i / N), 1e-3))
        a = -.55 + i / N * .5; cam((9.6 * math.sin(a), -9.6 * math.cos(a), 5.4), (0, -.3, -.2), 50)
    return f
def fox():
    reset(sky=((.92, .74, .58), (.35, .52, .72)), sun=(5, (-1, -.5, .6), (1, .8, .56))); obs = gltf(LIB + '/fox.glb'); arm = [o for o in obs if o.type == 'ARMATURE'][0]; A = {a.name: a for a in bpy.data.actions}; print(list(A)); run = [a for n, a in A.items() if 'Run' in n][0]
    for t in list(arm.animation_data.nla_tracks): arm.animation_data.nla_tracks.remove(t)
    arm.animation_data.action = run
    try: arm.animation_data.action_slot = run.slots[0]
    except Exception as e: print(e)
    L_ = run.frame_range[1] - run.frame_range[0]; r = fit(obs, 1.0); r.rotation_euler = (0, 0, pi / 2 if 0 else 0); G = plane(noisy(mat(), (.30, .22, .10), (.44, .33, .15), .8), 90)
    gm = mat((.52, .38, .13), .8); tf = me([(0, 0, 0), (.03, 0, 0), (.09, .02, .32), (0, .03, 0), (.02, .05, 0), (-.05, .05, .27), (.03, .04, 0), (.05, .02, 0), (.16, .05, .22)], [(0, 1, 2), (3, 4, 5), (6, 7, 8)], gm); tf.location.z = -9
    P = np.c_[rng.uniform(-14, 14, 900), rng.uniform(-16, 16, 900), np.zeros(900)]; P = P[(np.abs(P[:, 0]) > .55)]; I = instances(P, tf, rng.uniform(.5, 1.2, len(P)))
    def f(i):
        sc.frame_set(int(run.frame_range[0] + (i * 1.0) % L_)); s = i * .16
        for o, p in zip(I, P): o.location.y = (p[1] + 16 + s) % 32 - 16
        cam((2.5, -2.3, .85), (0, -.05, .45), 44, 2.)
    f.seq = 1; return f
def _blend(names):
    with bpy.data.libraries.load(LIB + '/human/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend') as (a, b): b.objects = [n for n in a.objects if n in names]
    for o in b.objects: link(o)
    return {o.name: o for o in b.objects}
def human():
    reset(sky=((.20, .23, .28), (.07, .08, .11)), sun=(3.6, (-1, -.8, .7), (1, .82, .66)), env=1.2); n = 'GEO-head_animation_realistic'; O = _blend([n, n + '.sclera.R', n + '.sclera.L', n + '.iris.R', n + '.iris.L']); h = O[n]
    sk = noisy(mat((.62, .38, .28), .42, sss=.25), (.60, .34, .24), (.65, .39, .28), 60, .06); h.data.materials.clear(); h.data.materials.append(sk); cl = mat((.55, .56, .58), .6)
    for k, o in O.items():
        if 'sclera' in k: 
            o.data.materials.clear(); o.data.materials.append(mat(rough=.06, spec=.8, attr='col')); v = np.array([x.co for x in o.data.vertices]); c = (v.max(0) + v.min(0)) / 2; q = v - c; a = np.arctan2(np.hypot(q[:, 0], q[:, 2]), -q[:, 1]); K = np.where((a < .20)[:, None], (.005, .005, .005), np.where((a < .47)[:, None], (.16, .075, .03), (.72, .68, .63)))
            o.data.attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.c_[K, np.ones(len(K))].astype('f').ravel())
        if 'iris' in k: o.hide_render = True
        for m in o.modifiers:
            if m.type == 'SUBSURF': m.render_levels = 2
    wf = h.copy(); wf.data = h.data.copy(); link(wf); wf.data.materials.clear(); wf.data.materials.append(mat((.95, .55, .15), .4, emit=((1, .5, .1), .6))); wf.modifiers.clear(); k = wf.modifiers.new('w', 'WIREFRAME'); k.thickness = .0014
    R_ = fit(list(O.values()) + [wf], 1.35); l = bpy.data.lights.new('r', 'AREA'); l.energy = 60; l.size = 1; l.color = (.5, .7, 1); lo = link(bpy.data.objects.new('r', l)); lo.location = (1.6, 1.4, 1.6); lo.rotation_euler = (Vector((0, 0, .8)) - lo.location).to_track_quat('-Z', 'Y').to_euler()
    def f(i): t = i / N; wf.hide_render = t > .34; h.data.materials[0] = cl if t < .34 else sk; R_.rotation_euler = (0, 0, -.55 + 1.0 * t); cam((0, -3.3, .95), (0, 0, .72), 62)
    return f
def bodyparts():
    D = LIB + '/bp/partof_BP3D_4.0_obj_99/'; T = {}
    for l in open(LIB + '/bp_parts.txt').read().split('\n')[1:]:
        p = l.split('\t')
        if len(p) == 3: T.setdefault(p[1], []).append(p[2].strip())
    reset(sky=((.05, .10, .18), (.02, .03, .07)), sun=(3.4, (-1, .9, .6), (1, .9, .8)), env=1.8, ); G = {}
    for n, c in (('skeletal system', (.80, .72, .58)), ('skull', (.80, .72, .58)), ('rib cage', (.80, .72, .58)), ('vertebral column', (.80, .72, .58)), ('heart', (.62, .05, .05)), ('right lung', (.80, .38, .38)), ('left lung', (.80, .38, .38)), ('liver', (.36, .09, .05)), ('stomach', (.80, .50, .34)), ('large intestine', (.72, .40, .30)), ('brain', (.86, .60, .54))):
        if n == 'skeletal system' or n not in T: continue
        V = []; F = []; k = 0
        for e in sorted(set(T[n])):
            if not os.path.exists(D + e + '.obj'): continue
            v = []; f = []
            for l in open(D + e + '.obj'):
                if l[:2] == 'v ': v.append([float(x) for x in l.split()[1:4]])
                elif l[:2] == 'f ': f.append([int(x.split('/')[0]) - 1 for x in l.split()[1:4]])
            V.append(np.array(v)); F.append(np.array(f) + k); k += len(v)
        if V: G[n] = me(np.concatenate(V) / 400, np.concatenate(F), mat(c, .45, sss=.12), True)
    a, b = bounds(G.values()); c = (a + b) / 2; print({k: (len(o.data.vertices)) for k, o in G.items()}, a, b); H_ = (b - a)[2]; O = list(G.items()); soft = [k for k in G if k not in ('skull', 'rib cage', 'vertebral column')]
    l = bpy.data.lights.new('r', 'AREA'); l.energy = 120; l.size = 2; l.color = (.6, .8, 1); lo = link(bpy.data.objects.new('r', l)); lo.location = c + np.array([-1.6, 2.6, 1.0]) * np.array([1, 1, 1]); lo.rotation_euler = (Vector(c) - lo.location).to_track_quat('-Z', 'Y').to_euler()
    front = -1
    def f(i):
        for j, k in enumerate(soft): G[k].scale = (1, 1, 1); G[k].hide_render = i / N < .12 + .09 * j
        a_ = -.5 + i / N * .9; cam((c[0] + 4.6 * math.sin(a_), c[1] - 4.6 * math.cos(a_), c[2] + .3), c, 36 * 4.6 / (H_ * 1.12))
    return f
def nasa():
    reset(sky=((.95, .62, .40), (.10, .22, .44)), sun=(4.5, (-1, -.6, .5), (1, .75, .5))); obs = gltf(LIB + '/saturn.glb'); a, b = bounds(obs); print('габариты', b - a); ax = int(np.argmax(b - a))
    if ax != 2:
        R_ = Matrix.Rotation(pi / 2, 4, 'Y' if ax == 0 else 'X')
        for o in obs:
            if o.parent is None: o.matrix_world = R_ @ o.matrix_world
    r = fit(obs, 10); plane(noisy(mat(), (.18, .20, .14), (.30, .28, .20), .3), 300); prim('cylinder', mat((.4, .4, .42), .8), radius=2.2, depth=.3, location=(0, 0, .15)); fl = [prim('cone', mat((1, .5, .1), 1, emit=(c, e)), True, radius1=.02, radius2=s, depth=L_, vertices=32) for c, e, s, L_ in (((1, .75, .35), 9, .26, 4.2), ((1, .28, .05), 4, .42, 5.6))]
    sm_ = noisy(mat((.8, .78, .76), 1, spec=0), (.62, .55, .52), (.9, .86, .82), 2, .8); src = prim('ico_sphere', sm_, True, subdivisions=5, radius=1, location=(0, 0, -99)); vv = np.array([x.co for x in src.data.vertices]); setv(src, vv * (1 + .30 * np.array([noise.noise(Vector(x * 2.2)) + .6 * noise.noise(Vector(x * 5)) for x in vv]))[:, None]); n = 190; A_ = rng.uniform(0, 6.28, n); V_ = rng.uniform(.4, 1.2, n); D_ = rng.uniform(0, .55, n); I = instances(np.zeros((n, 3)), src)
    pl = bpy.data.lights.new('p', 'POINT'); pl.energy = 9000; pl.color = (1, .55, .2); pl.shadow_soft_size = .5; po = link(bpy.data.objects.new('p', pl))
    def f(i):
        t = i / N; z = 7.5 * max(t - .18, 0) ** 2; r.location = (0, 0, .3 + z); on = t > .06
        for q, L_ in zip(fl, (4.2, 5.6)): q.hide_render = not on; k = (.9 + .12 * math.sin(i * 2.4)) * sm(.06, .2, t); q.scale = (1, 1, max(k, .01)); q.location = (0, 0, .35 + z - L_ * k / 2)
        po.location = (0, -.8, max(z - .6, .5)); pl.energy = 9000 * sm(.05, .15, t)
        for o, a0, v0, d0 in zip(I, A_, V_, D_):
            u = max(t - .06 - d0 * .6, 0); o.hide_render = bool(u <= 0); R0 = 7.5 * v0 * u ** .55; o.location = (R0 * math.cos(a0), R0 * math.sin(a0), .3 + 1.6 * u * v0); s = .22 + 1.25 * u ** .7 * (.6 + .7 * d0); o.scale = (s, s, s * .8); o.rotation_euler = (a0, d0 * 9, i * .03)
        cam((6.5, -15, 1.6), (0, 0, 4.6 + z * .7), 40)
    return f
def mammoth():
    reset(sky=((.70, .80, .90), (.25, .45, .72)), sun=(4.6, (-1, -.6, .6), (1, .80, .56))); z = np.load(LIB + '/mam.npz'); V = z['v']; V = np.array(V); o = me(V, z['f'], None, True); m = noisy(mat((.5, .36, .2), .7), (.24, .15, .08), (.52, .39, .24), 5, .25); o.data.materials.append(m); obs = [o]; r = fit(obs, 2.2); g = plane(pbr('snow', .5), 60); a, b = bounds(obs); print(b - a); r.rotation_euler = (0, 0, 0)
    for k in range(9): o = prim('ico_sphere', noisy(mat(), (.5, .56, .66), (.75, .8, .88), 1), True, subdivisions=4, radius=3, location=((k - 4) * 5 + rng.uniform(-1, 1), 16 + rng.uniform(0, 4), -.6)); o.scale = (1.6, 1, .8)
    def f(i): a = -1.45 + i / N * 1.1; cam((5.9 * math.sin(a), -5.9 * math.cos(a), 1.2), (0, 0, 1.12), 40, 2.8)
    return f
def pdb():
    reset(sky=((.30, .05, .07), (.10, .01, .03)), sun=(3.5, (-1, -.8, .9), (1, .85, .8)), env=1.6); X = []; ch = []; hm = []; bio = [np.eye(4)]; 
    for l in open(LIB + '/1HHO.pdb'):
        if l[:4] == 'ATOM' or (l[:6] == 'HETATM' and l[17:20] in ('HEM', 'OXY')): X.append([float(l[30:38]), float(l[38:46]), float(l[46:54])]); ch.append(l[21]); hm.append(l[:6] == 'HETATM')
    M_ = {}
    for l in open(LIB + '/1HHO.pdb'):
        if l.startswith('REMARK 350   BIOMT'): p = l.split(); M_.setdefault(p[3], []).append([float(x) for x in p[4:8]])
    X = np.array(X); hm = np.array(hm); P = []; K_ = []
    for k, m in M_.items(): m = np.array(m); P.append(X @ m[:, :3].T + m[:, 3]); K_ += [(0 if c == 'A' else 1) if not h else 2 for c, h in zip(ch, hm)]
    P = np.concatenate(P); K_ = np.array(K_); P -= P.mean(0); P /= 34; ms = [mat((.72, .13, .12), .45, sss=.1), mat((.85, .42, .30), .45, sss=.1), mat((1, .85, .2), .3, emit=((1, .65, .1), 1.6))]
    root = link(bpy.data.objects.new('r', None)); 
    for k in range(3):
        q = P[K_ == k]; d = bpy.data.pointclouds.new('p') if hasattr(bpy.data.pointclouds, 'new') else None; d.resize(len(q)); d.attributes['position'].data.foreach_set('vector', q.astype('f').ravel()); (d.attributes.get('radius') or d.attributes.new('radius', 'FLOAT', 'POINT')).data.foreach_set('value', np.full(len(q), .062 if k == 2 else .052, 'f')); d.materials.append(ms[k]); o = link(bpy.data.objects.new('p', d)); o.parent = root
    cl = mat((.7, .05, .05), .4, sss=.2); bg = prim('torus', cl, True, major_radius=.8, minor_radius=.42, major_segments=48, minor_segments=24)
    B = [bg] + instances(np.zeros((8, 3)), bg); Q = [(rng.uniform(-6, 6), rng.uniform(5, 12), rng.uniform(-6, 6)) for _ in B]
    def f(i):
        root.rotation_euler = (.2, i / N * 1.3, .3 + i / N * .9)
        for k, (o, q) in enumerate(zip(B, Q)): o.location = (q[0] + i * .03, q[1], q[2]); o.rotation_euler = (k + i * .02, k * 2 + i * .015, 0)
        cam((0, -4.6 + 1.0 * i / N, 0), (0, 0, 0), 46, .5, (0, -.6, 0))
    return f
def mujoco():
    import mujoco as mj
    L_ = lambda n, p, ft, r, q='', j='': f'<body name="{n}" pos="{p}">{j}<geom type="capsule" fromto="{ft}" size="{r}"/>{q}</body>'
    H = lambda ax, a, b: f'<joint type="hinge" axis="{ax}" range="{a} {b}" damping="1.5" stiffness="1"/>'
    arm = lambda s: L_(f'ua{s}', f'{.2 * s} 0 .5', f'0 0 0 {.06 * s} 0 -.27', .045, L_(f'fa{s}', f'{.06 * s} 0 -.29', '0 0 0 0 .02 -.25', .038, '', H('1 0 0', 0, 140)), H('1 0 0', -160, 60) + H('0 1 0', -100, 100))
    leg = lambda s: L_(f'th{s}', f'{.1 * s} 0 -.06', '0 0 0 0 0 -.38', .065, L_(f'sh{s}', '0 0 -.42', '0 0 0 0 0 -.36', .05, f'<geom type="capsule" fromto="0 0 -.42 0 -.15 -.43" size=".04"/>', H('1 0 0', -140, 0)), H('1 0 0', -30, 110) + H('0 1 0', -35, 35))
    xml = f'''<mujoco><option timestep=".002" gravity="0 0 -9.8"/><default><geom density="900" friction=".08 .005 .0001" solref=".008 1"/><joint limited="true"/></default><worldbody><geom type="plane" size="20 20 .1" friction=".04 .001 .0001"/><geom name="box" type="box" pos="0 -2.1 .2" size=".6 .3 .2" friction=".6 .01 .001"/>
    <body name="t" pos="0 1.6 .92"><freejoint/><geom type="capsule" fromto="0 0 .1 0 0 .42" size=".125"/><geom type="capsule" fromto="-.08 0 0 .08 0 0" size=".1"/>{L_('hd', '0 0 .56', '0 0 .08 0 0 .14', .1, '', H('1 0 0', -40, 40))}{arm(1)}{arm(-1)}{leg(1)}{leg(-1)}</body></worldbody></mujoco>'''
    m = mj.MjModel.from_xml_string(xml); d = mj.MjData(m); d.qvel[1] = -3.3; d.qvel[3] = 1.2; mj.mj_forward(m, d)
    reset(sky=((.80, .88, .96), (.40, .62, .86)), sun=(4.4, (-1, -.7, .8), (1, .88, .72))); ice = noisy(mat((.6, .8, .92), .07, spec=.8), (.42, .66, .82), (.72, .86, .94), 1.2, .05); plane(ice, 40); prim('cube', pbr('wood', 1), size=1, bevel=.02, location=(0, -2.1, .2)).scale = (1.2, .6, .4); cs = dict(t=(.80, .14, .08), ua=(.80, .14, .08), fa=(.80, .14, .08), th=(.10, .16, .32), sh=(.10, .16, .32), hd=(.72, .46, .33)); O = []
    for g in range(m.ngeom):
        if m.geom_type[g] != mj.mjtGeom.mjGEOM_CAPSULE: continue
        n = m.body(m.geom_bodyid[g]).name.rstrip('-1'); r, h = m.geom_size[g][0], m.geom_size[g][1]; c = prim('uv_sphere', mat(cs.get(n, (.5, .5, .5)), .7), True, segments=24, ring_count=16, radius=r); v = np.array([x.co for x in c.data.vertices]); v[:, 2] += np.sign(np.round(v[:, 2], 6)) * h; setv(c, v); O.append((g, c))
    st = [0]
    def f(i):
        while d.time < i / 24 * .8: mj.mj_step(m, d)
        for g, c in O: M = np.eye(4); M[:3, :3] = d.geom_xmat[g].reshape(3, 3); M[:3, 3] = d.geom_xpos[g]; c.matrix_world = Matrix(M.tolist())
        y = d.qpos[1]; cam((3.6, y * .5 - 1.6, 1.25), (0, y * .7 - .2, .5), 38)
    f.seq = 1; return f
def mocap():
    import importlib.util as iu
    s = iu.spec_from_file_location('ml', '/home/user/video/tools/mocap-lib.py'); ml = iu.module_from_spec(s); s.loader.exec_module(ml); J, pos, rot, dt = ml.load('142_08'); reset(sky=((.98, .82, .55), (.95, .60, .35)), sun=(4, (-1, -.8, 1), (1, .92, .8))); plane(mat((.96, .74, .42), .8)); nm = [j['name'] for j in J]; print(nm[:40], dt)
    A_ = np.stack([pos[n] for n in nm], 1); A_ = np.stack([A_[..., 0], -A_[..., 2], A_[..., 1]], -1); k = 1.7 / np.ptp(A_[5, :, 2]); A_ = A_ * k; A_[..., 2] -= A_[5, :, 2].min(); O = []; cs = dict(b=mat((.12, .30, .62), .7), l=mat((.13, .13, .17), .7), s=mat((.80, .52, .38), .6, sss=.1))
    for j, q in enumerate(J):
        if q['parent'] is None or any(x in q['name'].lower() for x in ('thumb', 'index', 'finger')): continue
        n = (J[q['parent']]['name'] + q['name']).lower(); r = .06 if 'leg' in n or 'foot' in n or 'knee' in n else .05; r = .115 if any(x in n for x in ('spine', 'chest', 'back')) else r; c = cs['l'] if any(x in n for x in ('leg', 'foot', 'toe', 'hip')) else cs['s'] if any(x in n for x in ('hand', 'head', 'neck')) else cs['b']; O.append((j, q['parent'], prim('uv_sphere', c, True, segments=20, ring_count=14, radius=1), r))
    hd = prim('uv_sphere', cs['s'], True, segments=32, ring_count=20, radius=.125); hi = [i for i, n in enumerate(nm) if n.lower() == 'head'][0]; i0 = int(1.0 / dt)
    def f(i):
        P = A_[min(i0 + int(i / 24 / dt), len(A_) - 1)]; root = P[0]
        for a, b, o, r in O:
            d = Vector(P[a] - P[b]); l = d.length; o.location = (P[a] + P[b]) / 2; o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler() if l > 1e-5 else (0, 0, 0); o.scale = (r, r, l / 2 + r * .8)
        hd.location = P[hi] + np.array([0, 0, .10]); cam((root[0] + 2.6, root[1] - 3.2, 1.25), (root[0], root[1], .92), 44)
    return f
def planets():
    import manifold3d as m3
    reset(sky=((.004, .005, .012), (.004, .005, .012)), sun=(4.6, (-1, -.75, .45), (1, .96, .9)), env=1); T = bpy.data.images.load(LIB + '/earth.jpg'); m = mat(rough=.5); nt = m.node_tree; tc = nt.nodes.new('ShaderNodeTexCoord'); t = nt.nodes.new('ShaderNodeTexEnvironment'); t.image = T; nt.links.new(tc.outputs['Object'], t.inputs[0]); nt.links.new(t.outputs[0], nt.nodes['Principled BSDF'].inputs['Base Color'])
    cut = m3.Manifold.cube((2, 2, 2)).translate((0, -2, 0)); L_ = [(1.0, .985, m), (.985, .56, noisy(mat((.6, .15, .04), .8, emit=((.75, .13, .02), .25)), (.45, .10, .03), (.75, .25, .06), 5)), (.56, .24, mat((1, .5, .1), .7, emit=((1, .42, .05), .9))), (.24, 0, mat((1, .85, .5), .6, emit=((1, .8, .4), 2.2)))]; O = []
    for a, b, k in L_:
        s = m3.Manifold.sphere(a, 160) - (m3.Manifold.sphere(b, 160) if b else m3.Manifold()); 
        for q in (s, s - cut if b else s): g = q.to_mesh(); o = me(np.array(g.vert_properties)[:, :3], np.array(g.tri_verts), k, False); O.append(o)
    st = prim('ico_sphere', mat(emit=((1, 1, 1), 6)), subdivisions=1, radius=.03, location=(0, 0, -900)); v = rng.normal(size=(260, 3)); v /= np.linalg.norm(v, axis=1)[:, None]; instances(v * 40, st, rng.uniform(.5, 2, 260)); root = link(bpy.data.objects.new('r', None))
    for o in O: o.parent = root
    def f(i):
        t = i / N
        for k, o in enumerate(O): o.hide_render = (t > .3) != (k % 2 == 1)
        root.rotation_euler = (0, 0, .8 - 1.0 * sm(0, .9, t)); cam((1.0, -3.6, 1.5), (0, 0, .02), 50)
    return f

ALL = dict(polyhaven=polyhaven, ambientcg=ambientcg, geonodes=geonodes, rigid=rigid, cloth=cloth, soft=soft, ocean=ocean, volume=volume, voronoi=voronoi, manifold=manifold, osm=osm, fox=fox, human=human, bodyparts=bodyparts, nasa=nasa, mammoth=mammoth, pdb=pdb, mujoco=mujoco, mocap=mocap, planets=planets)
if __name__ == '__main__':
    names = list(ALL) if sys.argv[1] == 'all' else sys.argv[1].split(','); test = int(sys.argv[sys.argv.index('--test') + 1]) if '--test' in sys.argv else None
    for n in names:
        try:
            t0 = time.time(); step = ALL[n](); d = f'{OUT}/{n}'; os.makedirs(d, exist_ok=True); sim = getattr(step, 'seq', 0)
            for i in range(N if test is None else test + 1):
                if test is not None and i != test and not sim: continue
                step(i)
                if test is not None and i != test: continue
                fn = f'{d}/{i:03d}.png' if test is None else f'{OUT}/t_{n}.png'
                if test is None and os.path.exists(fn): continue
                sc.render.filepath = fn; bpy.ops.render.render(write_still=True)
            print('OK', n, round(time.time() - t0, 1), flush=True)
        except Exception as e:
            import traceback; print('FAIL', n, repr(e)[:200], traceback.format_exc().strip().split('\n')[-3][:160], flush=True)

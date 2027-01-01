"""3D «Салюта» (Blender): blender -b -P s3d.py -- <план> <папка> <сек> [--fps 15] [--only 0,1.5] [--pct 80] [--spp 16] [--m '{"метка":сек}']
План = функция f(D, M) → шаг(t сек). Кроме кадров пишет cam.json: матрица камеры и точки (для подписей ui и огня ogni.py)."""
import bpy, math, random, os, sys, json, argparse, time
import numpy as np
from mathutils import Vector, Matrix, noise, Euler
from bpy_extras.object_utils import world_to_camera_view as w2c
ap = argparse.ArgumentParser(); ap.add_argument('shot'); ap.add_argument('out'); ap.add_argument('dur', type=float)
ap.add_argument('--fps', type=float, default=15); ap.add_argument('--only'); ap.add_argument('--pct', type=int, default=80); ap.add_argument('--spp', type=int, default=16); ap.add_argument('--m', default='{}'); ap.add_argument('--maska', action='store_true'); ap.add_argument('--tolko', action='store_true')
A = ap.parse_args(sys.argv[sys.argv.index('--') + 1:]); HERE = os.path.dirname(os.path.abspath(__file__)); B = os.environ.get('BIG', '/tmp/claude-0/s/844599000050/scratchpad/big'); pi = math.pi
random.seed(4); R = np.random.RandomState(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def link(o): sc.collection.objects.link(o); return o
ss = lambda t, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(min(max((t - a) / max(b - a, 1e-6), 0), 1)); lerp = lambda a, b, u: tuple(x + (y - x) * u for x, y in zip(a, b)) if isinstance(a, tuple) else a + (b - a) * u
# ---------- материалы
def mt(name, col=(.5, .5, .5), rough=.6, metal=0, em=0, emc=None, bump=0, bs=8., var=.25, tex=None, tk=1.):
    m = bpy.data.materials.new(name); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); I = b.inputs
    I['Roughness'].default_value = rough; I['Metallic'].default_value = metal; I['Base Color'].default_value = (*col, 1); I['Emission Color'].default_value = (*(emc or col), 1); I['Emission Strength'].default_value = em
    tc = N.new('ShaderNodeTexCoord')
    if tex:
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (tk,) * 3; L.new(tc.outputs['Object'], mp.inputs[0])
        def im(s, c): i = N.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{B}/ph/{tex}_{s}.jpg'); i.image.colorspace_settings.name = 'sRGB' if c else 'Non-Color'; i.projection = 'BOX'; i.projection_blend = .3; L.new(mp.outputs[0], i.inputs[0]); return i
        x = N.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; x.inputs[1].default_value = col; L.new(im('d', 1).outputs[0], x.inputs[0]); L.new(x.outputs[0], I['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .03; L.new(im('d', 1).outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], I['Normal'])
    elif bump or var:
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bs; n.inputs['Detail'].default_value = 7; L.new(tc.outputs['Object'], n.inputs['Vector'])
        r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .7; r.color_ramp.elements[0].color = (*[c * (1 - var) for c in col], 1); r.color_ramp.elements[1].color = (*[min(1, c * (1 + var * .6)) for c in col], 1); L.new(n.outputs[0], r.inputs[0]); L.new(r.outputs[0], I['Base Color'])
        if bump: bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .02; L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], I['Normal'])
    return m
def glow(m, v): next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Emission Strength'].default_value = v
def kraft(name='kraft', col=(.60, .45, .28)):                                       # бумага внахлёст: полосы в двух направлениях
    m = mt(name, col, .72, bump=.35, bs=9, var=.22); T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); tc = N.new('ShaderNodeTexCoord'); src = b.inputs['Base Color'].links[0].from_socket
    for rot, k in (((.5, .3, 0), .82), ((1.4, .2, .9), .88)):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = rot; L.new(tc.outputs['Object'], mp.inputs[0]); w = N.new('ShaderNodeTexWave'); w.inputs['Scale'].default_value = 1.15; w.inputs['Distortion'].default_value = .5; w.wave_profile = 'SAW'; L.new(mp.outputs[0], w.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (k * 1.06, k * 1.06, k * 1.06, 1); r.color_ramp.elements[1].position = .05; r.color_ramp.elements[1].color = (1, 1, 1, 1); L.new(w.outputs[0], r.inputs[0]); x = N.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; L.new(src, x.inputs[0]); L.new(r.outputs[0], x.inputs[1]); src = x.outputs[0]
    L.new(src, b.inputs['Base Color']); return m
# ---------- сетки
def mesh(name, V, F, m, smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in V], [], [tuple(int(i) for i in f) for f in F]); me.materials.append(m); me.polygons.foreach_set('use_smooth', [smooth] * len(me.polygons)); return link(bpy.data.objects.new(name, me))
def lathe(name, P, m, a0=0., a1=2 * pi, n=72, sm=40):                                # тело вращения из замкнутого профиля (r, z), вырез закрыт крышками
    full = abs(a1 - a0 - 2 * pi) < 1e-6; k = len(P); na = n if full else max(3, int(n * (a1 - a0) / 2 / pi)) + 1; az = [a0 + (a1 - a0) * i / (n if full else na - 1) for i in range(na)]
    V = [(r * math.cos(a), r * math.sin(a), z) for a in az for r, z in P]; F = [(i * k + j, ((i + 1) % na) * k + j, ((i + 1) % na) * k + (j + 1) % k, i * k + (j + 1) % k) for i in range(na if full else na - 1) for j in range(k)]
    if not full: F += [tuple(range(k)), tuple((na - 1) * k + j for j in reversed(range(k)))]
    o = mesh(name, V, F, m); e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(sm); return o
_ico = {}
def balls(name, P, rad, m, sub=2, jit=0.):                                            # много шариков одной сеткой
    if sub not in _ico: bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o = bpy.context.object; _ico[sub] = (np.array([v.co for v in o.data.vertices]), np.array([p.vertices for p in o.data.polygons])); bpy.data.objects.remove(o)
    v, f = _ico[sub]; rad = np.broadcast_to(rad, len(P)); V, F = [], []
    for i, p in enumerate(P): q = v * (1 + jit * R.randn(len(v), 1)) * rad[i] if jit else v * rad[i]; V.append(q + np.array(p)); F.append(f + i * len(v))
    return mesh(name, np.concatenate(V), np.concatenate(F), m, jit == 0)
def box(c, s, m, rot=(0, 0, 0), bev=.01):
    o = mesh('b', [(x * s[0] / 2, y * s[1] / 2, z * s[2] / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)], m, False); o.location = c; o.rotation_euler = rot
    if bev: b = o.modifiers.new('b', 'BEVEL'); b.width = bev; b.segments = 2
    return o
def tube(P, r, m): cu = bpy.data.curves.new('c', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 3; sp = cu.splines.new('NURBS'); sp.points.add(len(P) - 1); [setattr(q, 'co', (*p, 1)) for q, p in zip(sp.points, P)]; sp.use_endpoint_u = True; cu.materials.append(m); return link(bpy.data.objects.new('c', cu))
def cyl(r, z0, z1, m, n=32, r1=None): return lathe('cy', [(0, z0), (r, z0), (r if r1 is None else r1, z1), (0, z1)], m, n=n)
def group(f):
    e = link(bpy.data.objects.new('g', None)); b = set(sc.objects); f()
    for o in set(sc.objects) - b:
        if o.parent is None: o.parent = e
    return e
# ---------- свет, камера
def world(hdr=None, k=.25, tint=(1, 1, 1), rot=0, top=(.004, .007, .022), low=(.02, .035, .085), see=False):      # камера видит тёмно-синий градиент, свет — от снимка неба
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = next(n for n in N if n.type == 'BACKGROUND'); out = next(n for n in N if n.type == 'OUTPUT_WORLD'); tc = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.radians(rot)); L.new(tc.outputs['Generated'], mp.inputs[0]); e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{B}/ph/{hdr}.hdr'); L.new(mp.outputs[0], e.inputs[0]); c = N.new('ShaderNodeVectorMath'); c.operation = 'MULTIPLY'; c.inputs[1].default_value = tint; L.new(e.outputs[0], c.inputs[0]); L.new(c.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = k
    if not see:
        s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*low, 1); r.color_ramp.elements[1].color = (*top, 1); r.color_ramp.elements[1].position = .6; L.new(s.outputs[2], r.inputs[0]); b2 = N.new('ShaderNodeBackground'); L.new(r.outputs[0], b2.inputs[0]); lp = N.new('ShaderNodeLightPath'); x = N.new('ShaderNodeMixShader'); L.new(lp.outputs[0], x.inputs[0]); L.new(bg.outputs[0], x.inputs[1]); L.new(b2.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs[0])
def area(p, t, e, col, size=2.): d = bpy.data.lights.new('a', 'AREA'); d.energy = e; d.color = col; d.size = size; o = link(bpy.data.objects.new('a', d)); o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); return o
def lamp(p, e, col, r=.1): d = bpy.data.lights.new('l', 'POINT'); d.energy = e; d.color = col; d.shadow_soft_size = r; o = link(bpy.data.objects.new('l', d)); o.location = p; return o
def moon(az, el, e, col=(.55, .7, 1)): d = bpy.data.lights.new('s', 'SUN'); d.energy = e; d.color = col; d.angle = .02; o = link(bpy.data.objects.new('s', d)); a, b = math.radians(az), math.radians(el); o.rotation_euler = Vector((math.cos(a) * math.cos(b), math.sin(a) * math.cos(b), math.sin(b))).to_track_quat('Z', 'Y').to_euler(); return o
_c = bpy.data.cameras.new('c'); CAM = link(bpy.data.objects.new('c', _c)); sc.camera = CAM; _c.sensor_fit = 'VERTICAL'; _c.sensor_height = 36; _c.clip_end = 20000; _c.clip_start = .02
def cam(p, t, lens=45, f=None, roll=0):
    CAM.location = p; CAM.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); CAM.rotation_euler.rotate_axis('Z', roll); _c.lens = lens; _c.dof.use_dof = bool(f)
    if f: _c.dof.focus_distance = (Vector(t) - Vector(p)).length; _c.dof.aperture_fstop = f
PT = {}                                                                                  # точки для подписей: имя → координата (или функция)
# ---------- салют в разрезе
CUT = (-pi / 2 - .98, -pi / 2 + .98)                                                     # вырез смотрит на камеру (−Y)
def inwedge(x, y, mar=0.): a = (math.atan2(y, x) + pi / 2 + pi) % (2 * pi) - pi; return abs(a) < .98 + mar
def fib(n, r): i = np.arange(n) + .5; ph = np.arccos(1 - 2 * i / n); th = pi * (1 + 5 ** .5) * i; return np.stack([r * np.cos(th) * np.sin(ph), r * np.sin(th) * np.sin(ph), r * np.cos(ph)], 1)
def shar(lid=True, cut=True, leader=True, lift=True):
    K = kraft(); K2 = mt('srez', (.62, .44, .25), .8, bump=.3, bs=40, var=.3); G = {}; a0, a1 = (CUT[1], CUT[0] + 2 * pi) if cut else (0, 2 * pi)
    arc = lambda r, s=1, n=36: [(r * math.cos(u), r * math.sin(u)) for u in np.linspace(-pi / 2, pi / 2, n)[::s]]
    G['kora'] = lathe('kora', arc(1.) + arc(.90, -1), K, a0, a1); G['kora2'] = lathe('kora2', arc(.902) + arc(.885, -1), K2, a0, a1)
    cols = {'r': (.55, .045, .03), 'g': (.05, .33, .08), 'b': (.045, .13, .48)}; P = fib(170, .775); k = [np.array([not inwedge(x, y, -.05) or not cut for x, y, z in P]), None]; k[1] = ~k[0]; G['zv'] = []; lidz = []
    for j, (c, v) in enumerate(cols.items()):
        m = mt('zv_' + c, v, .85, bump=1., bs=30, var=.5, emc=tuple(min(1, x * 2.2) for x in v)); s = np.arange(len(P)) % 3 == j; G['zv'].append((balls('zv' + c, P[s & k[0]], .098, m, 3, .025), m))
        if lid and cut: lidz.append(P[s & k[1]]); lidz[-1] = (lidz[-1], m)
    g = R.randn(2600, 3); g = g / np.linalg.norm(g, axis=1, keepdims=True) * (.60 * R.rand(2600, 1) ** .33); q = np.array([(not cut or not inwedge(x, y, -.02)) and math.hypot(x, y) > .085 for x, y, z in g]); MB = mt('razr', (.055, .05, .048), .55, bump=.6, bs=40, var=.6, emc=(1, .28, .04)); G['razr'] = balls('razr', g[q], R.uniform(.030, .052, q.sum()), MB, 1, .10); G['mrazr'] = MB
    MF = mt('fit', (.60, .50, .36), .8, bump=.5, bs=30, var=.3, emc=(1, .5, .1)); G['fit'] = lathe('fit', [(.0, -1.06), (.062, -1.06), (.062, -.02), (.0, -.02)], MF, n=24); G['mfit'] = MF
    for i in range(9): o = lathe('vit', [(.062, -1.0 + i * .11), (.071, -.99 + i * .11), (.071, -.965 + i * .11), (.062, -.955 + i * .11)], mt('vit', (.16, .15, .13), .8, var=0), n=24)
    if lift:
        G['stak'] = lathe('stak', [(.60, -.84), (.55, -1.52), (.0, -1.52), (.0, -1.49), (.52, -1.49), (.57, -.84)], K, a0, a1); g = np.stack([R.uniform(-.5, .5, 1500), R.uniform(-.5, .5, 1500), R.uniform(-1.46, -1.06, 1500)], 1); q = np.array([math.hypot(x, y) < .49 and math.hypot(x, y) > .085 and x * x + y * y + z * z > 1.04 and (not cut or not inwedge(x, y, -.02)) for x, y, z in g]); ML = mt('vysh', (.05, .048, .05), .5, bump=.6, bs=40, var=.6, emc=(1, .42, .05)); G['vysh'] = balls('vysh', g[q], R.uniform(.028, .05, q.sum()), ML, 1, .1); G['mvysh'] = ML
    if leader: G['ld'] = tube([(.52, .12, -1.3), (.80, .2, -1.1), (1.10, .25, -.3), (1.02, .22, .7), (.45, .1, 1.18), (.1, 0, 1.45), (-.25, 0, 1.85), (-.10, 0, 2.4)], .035, mt('ld', (.75, .22, .03), .6, bump=.4, bs=25))
    if lid and cut:
        def f(): lathe('lid', arc(1.) + arc(.90, -1), K, CUT[0] + .004, CUT[1] - .004); [balls('lz', p, .098, m, 3, .025) for p, m in lidz if len(p)]
        G['lid'] = group(f)
    return G
STOL = lambda z=-1.56: box((0, 2, z - .1), (14, 12, .2), mt('stol', (.50, .36, .26), .45, tex='oak_wood_planks', tk=.35), bev=0)
def studio(k=1.):
    world('cobblestone_street_night', .9, (.75, .85, 1.1), 200, see=True); area((-3.2, -3.6, 4.2), (0, 0, 0), 330 * k, (1, .80, .58), 2.2); area((3.8, 1.8, 2.2), (0, 0, 0), 420 * k, (.30, .50, 1), 1.6); area((-3.4, 2.6, .6), (0, 0, 0), 160 * k, (1, .32, .10), 1.)
def rez(D, M):                                                                           # a1–a2: салют разрезают, части загораются по словам
    studio(); STOL(); g = group(lambda: G.update(shar())) if (G := {}) is None else None; G = shar(); fire = lamp((0, -.35, 0), 0, (1, .45, .12), .15); z = {k: M.get(k, D + 9) for k in ('zvezdy', 'razr', 'vysh', 'fit', 'konec')}
    PT.update(zvezdy=(.60, -.50, .42), razr=(.10, -.32, .22), vysh=(.05, -.35, -1.30), fit=(0, -.07, -.62)); spark = balls('isk', [(0, 0, 0)], .05, mt('isk', (1, .6, .2), em=60, emc=(1, .55, .15), var=0), 2)
    def st(t):
        u = ss(t, .25, 1.5); G['lid'].location = (-2.6 * u, -1.5 * u - .4 * math.sin(pi * u), .5 * u); G['lid'].rotation_euler = (.3 * u, 0, -1.3 * u); G['lid'].hide_render = u >= 1
        for o in G['lid'].children: o.hide_render = u >= 1
        pulse = lambda k, d=1.5: ss(t, z[k] - .1, z[k] + .2) * (1 - .75 * ss(t, z[k] + d, z[k] + d + .5))
        for _, m in G['zv']: glow(m, .03 + .75 * pulse('zvezdy', 3.))
        glow(G['mrazr'], .20 * pulse('razr', 1.1)); fire.data.energy = 14 * pulse('razr', 1.1); glow(G['mvysh'], .25 * pulse('vysh', 1.1)); glow(G['mfit'], .5 * pulse('fit', 2.)); q = ss(t, z['fit'] + .3, D); spark.hide_render = t < z['fit'] + .3; spark.location = (0, -.075, -1.0 + .95 * q)
        a = -.50 + .80 * ss(t, 0, D); k = ss(t, z['razr'] - .5, z['razr'] + .6); d = 6.5 - 1.2 * ss(t, 0, 3.5) + .4 * math.sin(t * .5); h = lerp(1.5, .5, ss(t, 0, D)); low = ss(t, z['vysh'] - .4, z['vysh'] + .5) * (1 - ss(t, z['fit'], z['fit'] + .8)); d -= 1.1 * low
        cam((d * math.sin(a), -d * math.cos(a), h - .35 * low), (0, 0, .12 - .28 * k - .55 * low), 52, 3.2)
    return st
# ---------- пуск из трубы
def truba(D, M):                                                                         # a3: земля в разрезе, шар опускают, фитиль, вылет
    noch('zakat'); moon(-120, 38, .8); area((-3, -5, 3), (0, 0, -.5), 380, (1, .78, .55), 2.5); area((4, -1, 3), (0, 0, 0), 300, (.3, .5, 1), 2)
    pes = mt('pes', (.95, .78, .58), .95, tex='playground_sand', tk=.55); box((0, 20.02, -4), (60, 40, 8), pes, bev=0); pole(bliz=False, y0=30); trava(150, (0, 1.2, 0), .6, 13, .05, 3.09, .55); area((0, 8, 5), (0, 3, 0), 260, (1, .72, .45), 4); T = mt('trub', (.78, .33, .035), .5, bump=.25, bs=5, var=.3); H0 = -2.5
    lathe('tr', [(.50, H0), (.50, .95), (.43, .95), (.43, H0 + .14), (0, H0 + .14), (0, H0)], T, 0, pi); lathe('ob', [(.50, .80), (.525, .80), (.525, .95), (.50, .95)], mt('ob', (.05, .05, .05), .4), 0, pi)
    for x in (-2.1, 2.3): box((x, 1.2, .2), (.16, .16, .9), mt('br', (.5, .36, .24), .7, tex='oak_wood_planks', tk=.6))
    g = group(lambda: shar(lid=False, cut=False, leader=False)); g.scale = (.40,) * 3; rope = tube([(.15, 0, 3), (.05, 0, 1.5), (0, 0, 0)], .018, mt('rope', (.8, .25, .03), .7)); fl = lamp((0, -.1, H0 + .3), 0, (1, .45, .12), .2); sky = lamp((0, -.8, 1.2), 0, (1, .5, .16), .4); z0 = H0 + .76; tp, tv = M.get('podzh', D * .45), M.get('vylet', D * .68)
    PT.update(dulo=(0, 0, .95), dno=(0, 0, H0 + .16), shar=lambda: tuple(g.matrix_world.translation), stenka=(.43, 0, .2))
    def st(t):
        u = ss(t, 0, tp - .3); z = lerp(2.3, z0, u); v = max(0, t - tv); z += 26 * v * v if v < .25 else 26 * .0625 + 13 * (v - .25); g.location = (0, 0, z); g.rotation_euler = (0, 0, t * .4); g.hide_render = False; rope.location = (0, 0, z + .36); rope.hide_render = t > tp
        q = ss(t, tv - .12, tv + .02) * math.exp(-max(0, t - tv) * 5); fl.data.energy = 900 * q; fl.location = (0, -.12, min(z - .5, 1.5)); sky.data.energy = 1500 * ss(t, tv + .06, tv + .12) * math.exp(-max(0, t - tv - .1) * 5)
        up = ss(t, tv + .1, tv + .9); cam((.9 - .5 * ss(t, 0, D), -7.4 + .7 * ss(t, 0, tv), .35), (0, 0, lerp(-.55, 2.1, up)), 42, 4)
    return st
def polet(D, M):                                                                         # a4: шар в полёте, внутри тлеет фитиль
    world('kloppenheim_07_puresky', .13, (.50, .68, 1.25), 120, see=True); area((-4, -4, 2), (0, 0, 0), 300, (.55, .72, 1), 3); area((3, 2, -3), (0, 0, 0), 420, (1, .45, .15), 1.5); lmp = lamp((0, -.2, -.5), 6, (1, .5, .15), .05)
    G = {}; g = group(lambda: G.update(shar(lid=False, leader=False, lift=False))); sp = balls('isk', [(0, 0, 0)], .06, mt('isk', (1, .6, .2), em=90, emc=(1, .5, .12), var=0), 2); sp.parent = g; lmp.parent = g; tb = M.get('bah', D - .4); PT.update(iskra=lambda: tuple(g.matrix_world @ sp.location), shar=(0, 0, 0))
    def st(t):
        u = min(t / tb, 1); z = lerp(-1.0, -.10, u); sp.location = (0, -.07, z); lmp.location = (0, -.22, z); lmp.data.energy = 7 + 3 * math.sin(t * 31) + 260 * ss(t, tb - .12, tb); glow(G['mrazr'], 9 * ss(t, tb - .15, tb) + .25 * ss(u, .7, 1)); g.rotation_euler = (.10 * math.sin(t * 1.7), .16 * math.sin(t * 1.3), .22 * math.sin(t * .9))
        d = lerp(6.4, 4.1, ss(t, 0, tb)); cam((.5 + .25 * math.sin(t * 2), -d, -.9 + .2 * math.sin(t * 1.5)), (0, 0, -.12), 50, 3, .05 * math.sin(t * 2.2))
    return st
# ---------- земля ночью
def relef(x, y):
    d = math.hypot(x, y); k = min(1, max(0, (d - 16) / 70)); far = min(max((math.hypot(x, max(y, 0)) - 850) / 1500, 0), 1)
    return .07 * noise.noise(Vector((x / 2.5, y / 2.5, 0))) * min(1, d / 6) + k * 1.6 * noise.fractal(Vector((x / 60, y / 60, 2)), 1, 2, 4) + far * (60 + 260 * max(0, noise.fractal(Vector((x / 620, y / 760, 7)), .9, 2.1, 6) + .35))
def dymka(m, a=250, b=3200, k=.86, col=(.045, .060, .105)):                                # даль тонет в воздухе
    T = m.node_tree; N, L = T.nodes, T.links; out = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); src = out.inputs[0].links[0].from_socket; c = N.new('ShaderNodeCameraData'); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = a; r.inputs[2].default_value = b; r.inputs[4].default_value = k; r.interpolation_type = 'SMOOTHERSTEP'; L.new(c.outputs['View Distance'], r.inputs[0]); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); x = N.new('ShaderNodeMixShader'); L.new(r.outputs[0], x.inputs[0]); L.new(src, x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs[0]); return m
DK = dict(col=(.045, .060, .105))
def setka(xs, ys, m, n_): V = [(x, y, relef(x, y)) for y in ys for x in xs]; n = len(xs); return mesh(n_, V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m)
def pole(far=1., col=(.62, .58, .50), bliz=True, lesa=True, y0=-900):
    u = np.linspace(-1, 1, 190); xs = np.sign(u) * np.abs(u) ** 2.3 * 2600; ys = np.sort(np.concatenate([np.linspace(0, 1, 170) ** 2.3 * 4200 + 40, np.linspace(y0, 40, 60)])); dm = dymka(mt('zem', (.34, .36, .27), .98, tex='aerial_grass_rock', tk=.035, bump=.0), 250, 3000, .88, **DK); g = setka(xs, ys, dm, 'pole')
    if bliz:
        for v in g.data.vertices:
            if abs(v.co.x) < 42 and -42 < v.co.y < 70: v.co.z -= .6
        setka(np.linspace(-48, 48, 170), np.linspace(-48, 78, 210), mt('zem2', col, .95, tex='brown_mud_leaves_01', tk=.30), 'bliz')
    if lesa: les(relef)
    return relef
def bib(a, pick, tint=None):                                                                # растения из Poly Haven; затемняем под ночь
    with bpy.data.libraries.load(f'{B}/ph/{a}/{a}_1k.blend') as (f, t): t.objects = [x for x in f.objects if pick(x)]
    return [o.data for o in t.objects if o]
def stav(me, x, y, s, h=relef, sink=0.): o = link(bpy.data.objects.new('ra', me)); o.location = (x, y, h(x, y) - sink); o.rotation_euler = (random.uniform(-.05, .05), random.uniform(-.05, .05), random.uniform(0, 6.3)); o.scale = (s * random.uniform(.9, 1.1), s * random.uniform(.9, 1.1), s * random.uniform(.85, 1.2)); return o
def les(h, n=1500):                                                                         # лес полосами на дальних холмах и отдельные деревья ближе
    D = bib('tree_small_02', lambda x: x == 'tree_small_02_LOD1') + bib('island_tree_02', lambda x: x == 'island_tree_02_LOD1'); k = 0
    for m in {m for d in D for m in d.materials}: dymka(m, 200, 2600, .80, **DK)
    while k < n:
        y = 190 + 2100 * random.random() ** 1.5; x = random.gauss(0, 1) * (160 + y * .55)
        if noise.noise(Vector((x / 190, y / 190, 4))) < .04 + .12 * (y < 420): k += .25; continue
        stav(random.choice(D), x, y, random.uniform(2., 3.6) * (1 + y / 2600), h, .3); k += 1
def trava(n, c, r0, r1, a0, a1, s=1.):                                                       # густая трава, сухие ветки, кусты, камни
    ms = bib('grass_medium_01', lambda x: x.endswith('LOD0') and 'tiny' not in x) + bib('grass_medium_02', lambda x: x[-2:] in ('_a', '_b', '_c', '_d', '_e')); wd = bib('weed_plant_02', lambda x: x.endswith('LOD0')) + bib('dry_branches_medium_01', lambda x: True); ks = bib('shrub_01', lambda x: x.endswith('LOD1')) + bib('shrub_03', lambda x: x.endswith('LOD1')); kb = bib('boulder_01', lambda x: x.endswith('LOD1'))
    for i in range(int(n * 9)):
        d = r0 + (r1 - r0) * random.random() ** 1.25; a = random.uniform(a0, a1); x, y = c[0] + d * math.cos(a), c[1] + d * math.sin(a)
        if noise.noise(Vector((x / 2.6, y / 2.6, 8))) < -.12: continue
        q = random.random(); stav(random.choice(ms if q < .93 else wd), x, y, s * random.uniform(.55, 1.25) * (1 + d / 50))
    for i in range(26): d = random.uniform(max(r0 * 2, 7), r1 * 1.9); a = random.uniform(a0, a1); stav(random.choice(ks), c[0] + d * math.cos(a), c[1] + d * math.sin(a), random.uniform(.7, 1.6), sink=.05)
    for i in range(7): d = random.uniform(r0 * 1.6, r1); a = random.uniform(a0, a1); stav(random.choice(kb), c[0] + d * math.cos(a), c[1] + d * math.sin(a), random.uniform(.12, .5), sink=.05)
def ogni_goroda(n=260, y=(1100, 2300), x=1300, z=6, h=None, s=(1.2, 3.2)):              # далёкие окна и фонари
    P = [(random.gauss(0, .55) * x, random.uniform(*y)) for _ in range(n)]; c = [(1, .55, .2), (1, .8, .5), (.7, .85, 1)]
    for j in range(3): q = P[j::3]; balls('og', [(a, b, (h(a, b) if h else 0) + random.uniform(1, z)) for a, b in q], R.uniform(*s, len(q)), mt(f'og{j}', c[j], em=14, emc=c[j], var=0), 1)
def nebo_(k, sil, tint, rot):                                                            # снимок неба 4K виден в кадре и светит сцене
    world(k, sil, tint, rot, see=True)
def noch(vid='luna', rot=None):
    if vid == 'zakat': nebo_('belfast_sunset_puresky', .060, (.78, .74, 1.10), 175 if rot is None else rot); moon(60, 30, .35)
    elif vid == 'zvezdy': nebo_('qwantani_moonrise_puresky', .20, (.60, .66, .95), 0 if rot is None else rot); moon(-60, 40, .5)
    else: nebo_('kloppenheim_07_puresky', .20, (.55, .72, 1.22), 0 if rot is None else rot); moon(-60, 42, .55)
# ---------- сравнения
def eifel():
    g = globals(); g.setdefault('C', sc.collection); src = open(HERE + '/../../bashnya/src/bash.py', encoding='utf-8').read(); m0 = mt
    from mathutils import Matrix
    ns = dict(Matrix=Matrix, cu=lambda c, s, m, rx=0, ry=0, rz=0: box(c, s, m, (rx, ry, rz), 0), ball=lambda c, s, m, rot=(0, 0, 0): (lambda o: (setattr(o, 'location', c), setattr(o, 'scale', s), o)[2])(balls('b', [(0, 0, 0)], 1., m, 3)), poly=lambda V, F, m, sm=False: mesh('pl', V, F, m, sm), np=np, math=math, pi=pi, Vector=Vector, noise=noise, bpy=bpy, sc=sc, link=link, random=random, mesh=lambda n, V, F, m, sm=True, uv=None: mesh(n, V, F, m, sm), box=lambda c, s, m, rz=0, bev=.012: box(c, s, m, (0, 0, rz), 0), tube=lambda P, r, m, res=3: tube(P, r, m), rod=lambda a, b, r, m, par=None: tube([a, lerp(tuple(a), tuple(b), .5), b], r, m), mt=lambda n, col=(.5, .5, .5), rough=.6, metal=0, *a, **k: m0(n, col, rough, metal, em=.35 if 'zhel' in n else 0, emc=(1, .45, .12), var=.2), os=os)
    exec(compile(src, 'bash.py', 'exec'), ns); return ns['bashnya'](ns['zhelezo']())
def bashnya(D, M):                                                                       # b3: раскрытие 384 м вокруг башни 330 м; 1 единица = 1 м
    noch(); h = pole(); ogni_goroda(900, (420, 2300), 1100, 14, relef, (.6, 1.7)); e = eifel(); e.location = (0, 420, 0); [lamp((x, 420 + y, 12), 90000, (1, .55, .2), 6) for x in (-50, 50) for y in (-50, 50)]; fl = lamp((0, 330, 205), 0, (1, .12, .08), 30); tb = M.get('bah', .6); PT.update(verh=(0, 420, 330), niz=(-62, 358, 0), cen=(0, 420, 192), lev=(-192, 420, 192), prav=(192, 420, 192))
    def st(t): u = ss(t, 0, D); fl.data.energy = 2.6e7 * ss(t, tb, tb + .12) * math.exp(-max(0, t - tb) * .8); a = lerp(-.25, .22, u); cam((math.sin(a) * 760, 420 - math.cos(a) * 760, lerp(26, 60, u)), (0, 420, 185), lerp(46, 43, u))
    return st
def burj_(tk=1.):                                                                        # Бурдж-Халифа: трилистник, уступы по спирали, шпиль; 828 м
    St = mt('bst', (.55, .62, .70), .22, .85, em=.10, emc=(.6, .75, 1), var=.1); Ok = mt('bok', (1, .78, .5), em=3.2, emc=(1, .72, .42), var=0)
    def f():
        P = [(x, h) for x, h in ((46, 90), (42, 150), (38, 205), (33, 260), (29, 315), (24, 372), (19, 425), (14, 480))]
        for w in range(3):
            a = w * 2 * pi / 3 + .3; z0 = 0
            for i, (l, h) in enumerate(P):
                h2 = h + w * 18; 
                c = (math.cos(a) * l, math.sin(a) * l); q = cyl(9.5, z0 and 0, h2, St, 18); q.location = (*c, 0); box((c[0] / 2, c[1] / 2, h2 / 2), (l, 17, h2), St, (0, 0, a), 0)
                for z in range(14, int(h2), 15): r = lathe('ok', [(9.55, z), (9.8, z), (9.8, z + 2.2), (9.55, z + 2.2)], Ok, n=18); r.location = (*c, 0)
        cyl(15, 0, 560, St, 24); cyl(11, 560, 610, St, 24); cyl(7.5, 610, 660, St, 20); cyl(4.5, 660, 720, St, 16); cyl(2.6, 720, 790, St, 12, 1.6); cyl(1.4, 790, 828, St, 8, .3)
        for z in range(20, 655, 14): r = 15.2 if z < 560 else 11.2 if z < 610 else 7.7; lathe('ok', [(r, z), (r + .3, z), (r + .3, z + 2), (r, z + 2)], Ok, n=24)
    return group(f)
UG = math.radians(58); DL = 908.                                                          # луч «камера → вспышка»: 908 м, наклон условный
def burj(D, M):                                                                          # c5: башню кладут вдоль луча, она кончается раньше вспышки
    noch(); h = pole(); ogni_goroda(500, (900, 2400), 1300, 14, h, (1.3, 3.2)); g = burj_(); tl = M.get('poloz', .2); lamp((-100, 200, 120), 3e6, (1, .6, .3), 20); mo = moon(-110, 30, 1.6, (1, .82, .62)); Y = 760
    d = Vector((math.cos(UG), 0, math.sin(UG))); o = Vector((-300, Y, 2)); PT.update(kam=tuple(o), vsp=tuple(o + d * DL), verh=tuple(o + d * 828), ser=tuple(o + d * 420))
    def st(t):
        u = ss(t, tl, tl + 1.15); k = u + .035 * math.sin(pi * min(max((t - tl - 1.15) / .5, 0), 1)) * (t > tl + 1.15); off = 34 * Vector((math.sin(UG), 0, -math.cos(UG))); g.rotation_euler = (0, (pi / 2 - UG) * k, 0); g.location = lerp((-60., float(Y), 0.), tuple(o + off), u); e = ss(t, 0, D); cam((lerp(-160, 60, e), -560, lerp(70, 150, e)), (-55, Y, 405), 41)
    return st
def rekord(D, M):                                                                        # c6: рекордный шар 1,44 м и ракета с палкой
    world('cobblestone_street_night', .5, (.75, .85, 1.1), 120, see=True); pl = box((0, 20, -.1), (60, 60, .2), mt('asf', (.75, .75, .8), .6, tex='asphalt_02', tk=.35), bev=0); area((-3, -3.4, 4.6), (0, 0, .6), 360, (1, .82, .62), 1.6); area((3.4, 2, 2.6), (0, 0, .7), 420, (.3, .5, 1), 1.4); g = group(lambda: shar(lid=False, cut=False, leader=False, lift=False)); g.scale = (.72,) * 3; g.location = (-.38, .3, .72)
    Ve = mt('ver', (.34, .20, .09), .9); [tube([(-.38 + .725 * (math.cos(a) * math.cos(f)), .3 + .725 * math.cos(a) * math.sin(f), .72 + .725 * math.sin(a)) for a in np.linspace(-pi / 2, 1.5 * pi, 60)], .012, Ve) for f in (0, .8, 1.57, 2.35)]; tube([(-.38 + .727 * math.cos(a), .3 + .727 * math.sin(a), .72) for a in np.linspace(0, 2 * pi, 60)], .014, Ve); r = group(lambda: raketa(False)); r.scale = (.17,) * 3; r.location = (.86, -.25, 1.14); PT.update(shar=(-.38, .3, 1.44), rak=(.86, -.25, 1.64), nizs=(-.38, .3, 0)); box((.86, -.13, .1), (.16, .16, .2), mt('pod', (.05, .05, .055), .5)); tr = M.get('rak', D * .7)
    def st(t): u = ss(t, 0, D); a = lerp(-.35, .22, u); k = ss(t, tr - .4, tr + .5); d = lerp(6.0, 5.1, u); g.rotation_euler = (0, 0, t * .12); cam((math.sin(a) * d + .3 * k, -math.cos(a) * d, lerp(.7, 1.15, u)), (lerp(.1, .34, k), 0, lerp(.82, 1.0, k)), 46, 4)
    return st
# ---------- ракеты
def raketa(cut=True, palka=True, G=None):                                                 # мотор + голова + палка; ось Z, сопло внизу, высота мотора 3.2
    G = {} if G is None else G; K = kraft('krr', (.55, .36, .19)); a0, a1 = (CUT[1], CUT[0] + 2 * pi) if cut else (0, 2 * pi); lathe('korp', [(.5, -1.6), (.5, 1.6), (.40, 1.6), (.40, -1.6)], K, a0, a1); G['kl'] = lathe('soplo', [(.40, -1.6), (.40, -1.28), (.15, -1.28), (.24, -1.6)], mt('glina', (.50, .44, .38), .9, bump=.4, bs=20), a0, a1)
    G['top'] = TP = mt('topl', (.06, .055, .055), .8, bump=.7, bs=24, var=.5, emc=(1, .30, .04)); G['ot'] = lathe('topl', [(.40, -1.27), (.40, 1.05), (.15, 1.05), (.15, -1.27)], TP, a0, a1); G['rad'] = mt('zhar', (1, .5, .12), em=12, emc=(1, .36, .06), var=0); G['oz'] = lathe('zhar', [(.15, -1.27), (.155, 1.05), (.145, 1.05), (.14, -1.27)], G['rad'], a0, a1); lathe('prob', [(.40, 1.06), (.40, 1.6), (0, 1.6), (0, 1.06)], mt('prob', (.42, .36, .30), .9, bump=.3), a0, a1)
    for z in (-1.25, .2, 1.35): lathe('sk', [(.5, z), (.512, z), (.512, z + .22), (.5, z + .22)], mt('sk', (.22, .23, .25), .3, .7), a0, a1)
    lathe('gol', [(.5, 1.6), (.66, 1.72)] + [(.66 * math.cos(u), 2.1 + .62 * math.sin(u)) for u in np.linspace(-.35, pi / 2, 14)] + [(0, 1.62)], mt('gol', (.06, .065, .08), .35, .2), 0, 2 * pi)
    if palka: box((0, .60, -2.5), (.17, .17, 8.4), mt('palk', (.80, .62, .42), .7, tex='oak_wood_planks', tk=.5))
    return G
def motor(D, M):                                                                         # c1: ракета в разрезе, топливо горит изнутри
    studio(.85); world('kloppenheim_07_puresky', .13, (.50, .68, 1.25), 60, see=True); G = {}; g = group(lambda: raketa(True, True, G)); fl = lamp((0, -.5, -1.9), 0, (1, .5, .15), .25); inn = lamp((0, -.3, 0), 0, (1, .45, .12), .2); tz = M.get('pusk', D * .4); PT.update(soplo=lambda: tuple(g.matrix_world @ Vector((0, 0, -1.6))), toplivo=lambda: tuple(g.matrix_world @ Vector((.28, -.15, .3))))
    base = {n: [v.co.copy() for v in G[n].data.vertices] for n in ('ot', 'oz')}
    def st(t):
        u = max(0, t - tz); on = ss(t, tz, tz + .15); ri = .15 + .20 * min(1, u / max(D - tz, .1)); G['oz'].hide_render = on < .05
        for n in base:
            for v, c in zip(G[n].data.vertices, base[n]): r = math.hypot(c.x, c.y); k = (ri + (r - .15)) / r if r < .2 else 1; v.co = (c.x * k, c.y * k, c.z)
        f = .8 + .2 * math.sin(t * 47) * math.sin(t * 29); glow(G['rad'], 13 * f * on); fl.data.energy = 420 * on * f; inn.data.energy = 26 * on * f; z = .10 * math.sin(t * 2.1) + (.02 * math.sin(t * 53)) * on; g.location = (.02 * math.sin(t * 61) * on, 0, z); g.rotation_euler = (0, .10 + .03 * math.sin(t * 1.4), .1 * math.sin(t)); a = lerp(-.42, .35, ss(t, 0, D)); d = lerp(8.8, 7.4, ss(t, 0, D)); cam((math.sin(a) * d, -math.cos(a) * d, .1), (0, 0, -.35), 44, 4)
    return st
def dom(x, y, rz=0):
    def f():
        W = mt('st', (.62, .56, .48), .85, bump=.2, bs=3); Kr = mt('kr', (.17, .07, .05), .7, bump=.4, bs=6); Ok = mt('okn', (1, .75, .4), em=5, emc=(1, .66, .32), var=0); box((0, 0, 2.4), (9, 7, 4.8), W, bev=.03); mesh('kr', [(-5, -4.1, 4.7), (5, -4.1, 4.7), (5, 4.1, 4.7), (-5, 4.1, 4.7), (-5, 0, 7.8), (5, 0, 7.8)], [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)], Kr, False); box((2.9, 1.2, 7.8), (.9, .9, 2.4), mt('kirp', (.32, .13, .08), .9, bump=.4))
        Rm = mt('rama', (.9, .9, .88), .5)
        for px in (-2.9, 2.9):
            box((px, -3.52, 2.5), (1.7, .06, 1.7), Ok, bev=0); [box(c, s, Rm, bev=0) for c, s in (((px, -3.57, 2.5), (.09, .08, 1.8)), ((px, -3.57, 2.5), (1.8, .08, .09)), ((px, -3.57, 3.38), (1.95, .12, .12)), ((px, -3.57, 1.62), (1.95, .16, .12)), ((px - .92, -3.57, 2.5), (.12, .1, 1.8)), ((px + .92, -3.57, 2.5), (.12, .1, 1.8)))]
        box((0, -3.53, 1.3), (1.25, .1, 2.6), mt('dv', (.10, .17, .22), .5)); box((0, -4.1, .12), (2.2, 1.2, .24), mt('kryl', (.4, .4, .4), .9)); lamp((0, -4.1, 3.2), 110, (1, .7, .4), .12)
    g = group(f); g.location = (x, y, 0); g.rotation_euler = (0, 0, rz); return g
def palka(D, M):                                                                         # c2: слева с палкой — ровно вверх, справа без палки — к соседям
    noch(); pole(); trava(760, (0, -7, 0), 2, 34, .2, 2.9, 1.); dom(9.5, 24, -.35); ogni_goroda(160, (300, 900), 500, 6, None, (.5, 1.1)); area((-6, -12, 8), (0, 6, 2), 900, (1, .8, .6), 4); a_ = group(lambda: raketa(False, True)); b_ = group(lambda: raketa(False, False)); [setattr(o, 'scale', (.34,) * 3) for o in (a_, b_)]; la, lb = lamp((0, 0, 0), 0, (1, .5, .15), .2), lamp((0, 0, 0), 0, (1, .5, .15), .2); [box((x, 5.25, .55), (.14, .14, 1.1), mt('stb', (.3, .3, .32), .5, .5)) for x in (-2.4, 1.4)]; tz = M.get('pusk', .5); tb = M.get('bez', D * .55)
    PT.update(a=lambda: tuple(a_.matrix_world @ Vector((0, 0, -1.7))), b=lambda: tuple(b_.matrix_world @ Vector((0, 0, -1.7))), ua=lambda: tuple(a_.matrix_world @ Vector((0, 0, -3.))), ub=lambda: tuple(b_.matrix_world @ Vector((0, 0, -3.))))
    def st(t):
        u = max(0, t - tz); a_.location = (-2.4 + .10 * math.sin(u * 5) * min(u, 1) * .3, 5, 1.75 + 5.5 * u * u); la.location = a_.matrix_world.translation + Vector((0, -.4, -1.)); la.data.energy = 900 * (u > 0) * (a_.location.z < 40)
        v = max(0, t - tb); w = min(v, 2.2); ph = w * 9; b_.location = (1.4 + 3.6 * w ** 1.6 + 1.1 * math.sin(ph) * min(w, 1), 5 + 7.2 * w ** 1.3, 1.75 + 3.4 * w - .62 * w * w + .9 * math.cos(ph) * min(w, 1) - .9 * min(w, 1) * 0); b_.rotation_euler = (1.1 * math.sin(ph * .9) * min(w * 2, 1), ph * 1.0, 0); lb.location = b_.location + Vector((0, -.5, 0)); lb.data.energy = 900 * (v > 0)
        k = ss(t, tb - .2, tb + .8); cam((lerp(-1.2, .6, k), -11.5, 2.3), (lerp(-.6, 2.4, k), 6, lerp(3.4, 4.2, ss(t, tz, tz + .8))), 38)
    return st
ETAP = [(.9 - .055 * i) for i in range(8)]
def etapy():                                                                             # 8 ступеней на рейках: нижняя самая толстая
    Gs = []; z = 0
    for i, r in enumerate(ETAP):
        H = 1.5 - .07 * i
        def f(i=i, r=r, H=H):
            lathe('et', [(r * .62, 0), (r * .62, H), (0, H), (0, 0)], kraft(f'ke{i}', (.56 - .01 * i, .36, .19)), n=48); lathe('ts', [(r * .625, H * .36), (r * .645, H * .36), (r * .645, H * .56), (r * .625, H * .56)], mt('skt', (.24, .25, .28), .28, .75), n=48); lathe('sp', [(r * .25, -.10), (r * .36, -.10), (r * .30, .02), (r * .2, .02)], mt('gln', (.5, .44, .38), .9), n=32); [box((s * r * .74, 0, H / 2), (.10, .13, H * 1.12), mt('rk', (.82, .64, .43), .7, tex='oak_wood_planks', tk=.5)) for s in (-1, 1)]
        g = group(f); Gs.append((g, z, H)); z += H + .02
    return Gs, z
def stup(D, M):                                                                          # d1–d2: восемь ступеней встают друг на друга; потом нижние отваливаются
    studio(.9); world('kloppenheim_07_puresky', .13, (.50, .68, 1.25), 200, see=True); Gs, Hh = etapy(); gol = balls('gol', [(0, 0, 0)], .52, mt('gol', (.05, .055, .07), .3, .2), 4); t0, t1 = .05, M.get('otval', D * .55); area((-3, -5, 9), (0, 0, 7), 420, (1, .8, .6), 3); area((4, 2, 8), (0, 0, 6), 500, (.3, .5, 1), 2); pl = box((0, 0, -.18), (4, 4, .14), mt('pls', (.05, .05, .06), .35, .3), bev=.04); PT.update(niz=(0, 0, 0), verh=(0, 0, Hh + .5)); dt = min(.24, (t1 - t0 - .8) / 8); otd = (D - t1) / 7.2; fl = lamp((0, 0, -1), 0, (1, .5, .15), .3); PT['ogon'] = lambda: (0, 0, fl.location.z)
    def st(t):
        fly = ss(t, t1 - .1, t1 + .5); pl.hide_render = t > t1; n_ot = max(0, min(6, int((t - t1 - .35) / otd) + 1)) if t > t1 + .35 else 0; zz = 0
        for i, (g, z, H) in enumerate(Gs):
            a = t0 + i * dt; u = min(max((t - a) / .22, 0), 1); fz = (1 - u) ** 2 * 5; v = t - (t1 + .35 + i * otd); g.location = (0, 0, z + fz); g.rotation_euler = (0, 0, .12 * (i % 2)); hid = u <= 0
            if i < 6 and v > 0: g.location = ((-1) ** i * 2.2 * v, .6 * v, z - 2.2 * v - 7 * v * v); g.rotation_euler = (1.6 * v, (-1) ** i * 2.6 * v, 0)
            g.hide_render = hid
            for o in g.children: o.hide_render = hid
        gol.location = (0, 0, Hh + .32 + 5 * (1 - min(max((t - t0 - 8 * dt) / .22, 0), 1)) ** 2); gol.hide_render = t < t0 + 8 * dt; low = Gs[min(n_ot, 7)][1]; fl.location = (0, -.3, low - .5); fl.data.energy = 700 * fly * (.8 + .2 * math.sin(t * 50)); c = lerp(Hh * .45, (low + Hh) / 2, fly); d = lerp(lerp(13, 21, ss(t, 0, t1)), lerp(21, 12, ss(t, t1, D)), fly); a = lerp(-.5, .5, t / D); zc = lerp(lerp(1.5, Hh * .47, ss(t, 0, t0 + 8 * dt)), c, fly); cam((math.sin(a) * d, -math.cos(a) * d, zc - .6), (0, 0, zc), 44, 5.6)
    return st
def vbok(D, M):                                                                          # p1: тяга по носу → ступень догорела, ракета заваливается → вторая толкает вбок
    studio(.95); world('kloppenheim_07_puresky', .13, (.50, .68, 1.25), 200, see=True); Gs, Hh = etapy(); gol = balls('gol', [(0, 0, 0)], .52, mt('gol', (.62, .07, .05), .35, .2), 4); root = link(bpy.data.objects.new('root', None)); tg, tv = M['gas'], M['vkl']; zc = Hh / 2
    for g, z, H in Gs: g.parent = root
    gol.parent = root; gol.location = (0, 0, Hh + .32 - zc); area((-4, -7, 7), (0, 0, 0), 900, (1, .82, .62), 4); area((6, 3, 4), (0, 0, 0), 800, (.3, .5, 1), 3); fl = lamp((0, 0, -6), 0, (1, .5, .15), .3); W_ = lambda z: tuple(root.matrix_world @ Vector((0, 0, z - zc))); nz = [0.]
    PT.update(ogon=lambda: W_(nz[0]), og2=lambda: W_(nz[0] - 2), nos=lambda: W_(Hh + 1.1), nos2=lambda: W_(Hh + 4.0), bok=lambda: W_(Hh * .5))
    def st(t):
        u = max(0, t - tv); a = math.radians(66 * ss(t, tg + .25, tv - .05) + 12 * ss(t, tv, D) + 1.2 * math.sin(t * 2.2)); ax = Vector((math.sin(a), 0, math.cos(a))); g1 = ss(t, tg, tv); c0 = Vector((-1.9 * g1, 0, .5 * g1)); root.location = c0 + ax * (.20 * u + .60 * u * u); root.rotation_euler = (0, a, 0); v = max(0, t - tg - .15); g, z, H = Gs[0]; g.location = (-.5 * v, 0, z - zc - 1.5 * v - 2.5 * v * v); g.rotation_euler = (0, -.5 * v, 0)
        for i, (g, z, H) in enumerate(Gs[1:], 1): g.location = (0, 0, z - zc); g.rotation_euler = (0, 0, .12 * (i % 2))
        nz[0] = -.1 if t < tg + .1 else Gs[1][1] - .1; on = (1 - ss(t, tg - .1, tg + .05)) + ss(t, tv, tv + .12); fl.data.energy = 900 * on * (.8 + .2 * math.sin(t * 50)); b = lerp(-.16, .16, ss(t, 0, D)); d = 26; cam((math.sin(b) * d, -math.cos(b) * d, -1.2), (0, 0, -.4), 44, 5.6); bpy.context.view_layer.update(); fl.location = Vector(W_(nz[0] - .6)) + Vector((0, -.5, 0))
    return st
def telefon(D, M):                                                                       # c3–c4: телефон на штативе снимает вспышку, волна звука летит к нему
    noch('zakat'); h = pole(); trava(620, (0, 0, 0), 1.4, 24, .1, 3.0, 1.); ogni_goroda(260, (900, 2200), 1300, 10, h, (1.3, 3.2)); Kb = mt('korp', (.02, .02, .024), .25, .6); g = group(lambda: (box((0, 0, 0), (.075, .009, .158), Kb, bev=.0042), [lathe('ob', [(0, 0), (.011, 0), (.011, .003), (0, .003)], mt('gl', (.01, .012, .02), .08, .2), n=24) for _ in range(0)])); im = bpy.data.images.load(f'{B}/tel/0000.jpg'); m = mt('ekr', (0, 0, 0), .2, var=0); T = m.node_tree; b = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); q = T.nodes.new('ShaderNodeTexImage'); q.image = im; T.links.new(q.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 1.15
    e = mesh('ekr', [(-.0345, -.0052, -.0745), (.0345, -.0052, -.0745), (.0345, -.0052, .0745), (-.0345, -.0052, .0745)], [(0, 1, 2, 3)], m, False); uv = e.data.uv_layers.new(); [setattr(uv.data[i], 'uv', c) for i, c in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; e.parent = g; g.location = (-.03, 0, 1.5); g.rotation_euler = (math.radians(-9), 0, .12); Sh = mt('sht', (.03, .03, .035), .35, .6); tube([(-.03, .03, 1.41), (-.03, .03, 1.2), (-.03, .03, .9)], .007, Sh); [tube([(-.03, .03, .95), (-.03 + .25 * math.cos(a), .03 + .25 * math.sin(a), .45), (-.03 + .5 * math.cos(a), .03 + .5 * math.sin(a), 0)], .007, Sh) for a in (.5, 2.6, 4.7)]
    box((-.03, .006, 1.415), (.05, .03, .02), Sh, bev=.003); V = Vector((90, 620, 560)); fl = lamp(tuple(V * .9), 0, (1, .12, .12), 40); tb = M.get('vsp', .8); area((-5, 1, 4), (1, 7, 0), 520, (1, .70, .42), 2.5); area((-1.2, -1.5, 2.4), (0, 0, 1.5), 9, (1, .85, .7), .5); PT.update(vsp=tuple(V), tel=(-.03, 0, 1.58)); nf = len(os.listdir(f'{B}/tel'))
    def st(t):
        i = min(nf - 1, max(0, int((t - tb) * 30 * (min(1., 2.67 / max(M.get('zv', tb + 2.67) - tb, .1)) if t > tb else 1)) + 24)); im.filepath = f'{B}/tel/{i:04d}.jpg'; im.reload(); fl.data.energy = 4e7 * ss(t, tb, tb + .05) * math.exp(-max(0, t - tb) * .9); u = ss(t, 0, D); cam((lerp(.10, .06, u), lerp(-.44, -.36, u), lerp(1.42, 1.40, u)), (lerp(.06, .05, u), 1, lerp(1.66, 1.70, u)), 27)
    return st
VID = dict(duga=((-45, -560, 78), (-30, 700, 205), 42), sravn=((-45, -700, 78), (-20, 700, 455), 33), shkola=((40, -560, 60), (30, 700, 345), 41), nebo=((-420, -420, 40), (-330, 700, 430), 38), groza=((420, -260, 24), (560, 900, 330), 32), fin=((-760, -380, 60), (-640, 700, 400), 36))      # фоны с неподвижной камерой: один чистый кадр
def fon_(k, D, M):
    noch(*dict(duga=('zakat', 160), sravn=('zakat', 130), shkola=('zvezdy', 200), nebo=('luna', 40), groza=('luna', 200), fin=('zvezdy', 80))[k]); h = pole(bliz=False); ogni_goroda(520, (1250, 2600), 1700, 10, h, (1.3, 3.2)); p, t, l = VID[k]
    PT.update(dict(duga=dict(st=(-260, 700, 8), kam=(-325, 690, 2), fin=(210, 700, 6), ver=(-176, 700, 166), luna=(-260 + 908 * math.cos(UG), 700, 908 * math.sin(UG))), sravn=dict(st=(-260, 700, 8), fin=(210, 700, 6), luna=(-260 + 908 * math.cos(UG), 700, 908 * math.sin(UG))), shkola=dict(kam=(0, 700, 2), v366=(0, 700, 366), v640=(0, 700, 640)), nebo=dict(n0=(-330, 700, 430), n1=(-440, 700, 520), n2=(-215, 700, 430), n3=(-350, 700, 330)), groza=dict(niz=(560, 1000, 4)), fin=dict(n0=(-640, 700, 430)))[k])
    if k in ('duga', 'sravn'): box((-260, 700, 4), (1.6, 1.6, 8), mt('stb', (.5, .5, .5), .5, em=.3), bev=0)
    return lambda t_: cam(p, t, l)
for _k in VID: globals()[_k] = (lambda k: lambda D, M: fon_(k, D, M))(_k)
def mashina(f='new'):                                                                       # машина CC BY (в подписи к посту)
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/../car/{f}.glb'); O = [o for o in bpy.data.objects if o not in b]; e = bpy.data.objects.new('mash', None); link(e); [setattr(o, 'parent', e) for o in O if o.parent is None]; e.scale = (.0102,) * 3; return e, O
def rentgen(O):
    L = []
    for m in {q.material for o in O if o.type == 'MESH' for q in o.material_slots if q.material and any(w in q.material.name for w in ('paint', 'Glass', 'Matte', 'Lens', 'Black'))}: L += [n.inputs['Alpha'] for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED']
    return L
def signal2(D, M): return signal(D, M, 2)
def signal3(D, M): return signal(D, M)
def signal(D, M, kam=1):                                                                        # g1–g3: волна бьёт по машине, датчик удара, аварийка
    noch('luna', 40); pole(); trava(420, (0, 9, 0), 1, 22, .1, 3.04, 1.); box((0, 1.5, -.02), (60, 9.5, .14), mt('asf', (.62, .62, .66), .55, tex='asphalt_02', tk=.30), bev=0); box((0, 6.45, .10), (60, .35, .26), mt('bord', (.50, .50, .48), .8, bump=.3), bev=.03); dom(7.5, 17.5, -.30); dom(21, 15, -.55); e, O = mashina(); Lp = bib('street_lamp_01', lambda x: True)
    for x in (-4.5, 6.5, 17.): o = link(bpy.data.objects.new('fon', Lp[0])); o.location = (x, 7.3, .05); o.rotation_euler = (0, 0, pi); lamp((x, 6.4, 3.3), 420, (1, .70, .38), .12)
    area((-7, -6, 6), (0, 1, .6), 900, (.72, .82, 1), 4); P = [o.matrix_world @ Vector(c) for o in O if o.type == 'MESH' for c in o.bound_box]; fr = [lamp((sx * 2.15, 1.5 + sy * .8, .72), 0, (1, .42, .05), .05) for sx in (-1, 1) for sy in (-1, 1)]; gl = [balls('mig', [(sx * 2.28, 1.5 + sy * .74, .70)], .055, mt(f'mig{sx}{sy}', (1, .4, .05), em=0, emc=(1, .40, .04), var=0), 2) for sx in (-1, 1) for sy in (-1, 1)]; Mg = [o.data.materials[0] for o in gl]; fl = lamp((70, 260, 105), 0, (1, .25, .15), 8); tv, to = M.get('volna', D * .4), M.get('oret', D * .8)
    dat = group(lambda: (box((0, 0, 0), (.16, .10, .05), mt('dat', (.02, .06, .03), .4, em=.0), bev=.01), balls('sh', [(0, 0, .055)], .030, mt('dsh', (1, .6, .2), em=8, emc=(1, .5, .12), var=0), 2))); dat.scale = (2.4,) * 3; dat.location = (-.35, 1.5, .78); RG = rentgen(O); td = M.get('dat', D * .6)
    PT.update(mash=(0, 1.5, 1.45), dat=lambda: tuple(dat.matrix_world.translation), niz=(0, -.6, 0), sal=(187, 155, 104))
    def st(t):
        u = t - tv; d = math.exp(-max(u, 0) * 2.6) * (u > 0); e.location = (.035 * math.sin(u * 24) * d, 1.5, .05 + .02 * math.sin(u * 19) * d); e.rotation_euler = (.024 * math.sin(u * 21) * d, .016 * math.sin(u * 25) * d, 0); g = (t > to) * (math.sin((t - to) * 15) > -.1); [setattr(l.data, 'energy', 60 * g) for l in fr]; [glow(m, 60 * g) for m in Mg]; fl.data.energy = 2.2e6 * ss(t, tv - .9, tv - .8) * math.exp(-max(0, t - tv + .8) * 1.5); [setattr(o, 'hide_render', not g) for o in gl]; dat.location.x = -.35 + e.location.x * 1.5
        if kam == 2: u_ = ss(t, 0, D); cam((lerp(-5.6, -4.9, u_), lerp(-3.4, -3.0, u_), .55), (lerp(.1, .4, u_), 2.2, lerp(1.45, 1.35, u_)), 30, 5.6); return
        k = ss(t, td - .4, td + .5) * (1 - ss(t, to - .3, to + .3)); [setattr(x, 'default_value', 1 - .86 * k) for x in RG]; a = lerp(-1.12, -.86, ss(t, 0, D)); q = lerp(9.6, 8.6, ss(t, 0, D)) - 2.8 * k; cam((math.sin(a) * q, 1.5 - math.cos(a) * q, 1.30 + .9 * k), (.10 * k, 1.5, lerp(1.75, 1.15, k)), 40, 5.6)
    return st
# ---------- Луна: шутка «там уже и стол накрыли»
def glb(f):
    b = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/luna/{f}.glb'); O = [o for o in bpy.data.objects if o not in b]; e = bpy.data.objects.new(f, None); link(e); [setattr(o, 'parent', e) for o in O if o.parent is None]; bpy.context.view_layer.update(); return e, O
def gabarit(O): P = np.array([o.matrix_world @ Vector(c) for o in O if o.type == 'MESH' and not o.hide_render for c in o.bound_box]); return P.min(0), P.max(0)
def post(e, O, h, p, rz=0):                                                             # поставить модель: высота h, низ на полу
    a, b = gabarit(O); k = h / (b[2] - a[2]); c = bpy.data.objects.new('p', None); link(c); e.parent = c; e.location = (-(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2, -a[2]); c.scale = (k,) * 3; c.location = p; c.rotation_euler = (0, 0, rz); return c
def chernota(): w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; n = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); n.inputs[0].default_value = (.05, .08, .2, 1); n.inputs[1].default_value = .10
def lunadisk(D, M):                                                                        # m1: камера мчит к Луне
    chernota(); e, O = glb('luna'); c = post(e, O, 20, (0, 0, -10)); moon(215, 22, 5.5, (1, .96, .88)); moon(20, 10, .25, (.5, .65, 1))
    def st(t): u = ss(t, 0, D); c.rotation_euler = (0, 0, M.get('rz', .5) + .10 * t); d = 300 * (34 / 300) ** (.25 * u + .75 * u * u); cam((2.5 * u, -d, 1.5 * u), (0, 0, 0), 50)
    return st
def stol(D, M):                                                                            # m2: стол, ёлка, космонавт машет Земле
    chernota(); rl = np.random.RandomState(7); KR = [(rl.uniform(-26, 26), rl.uniform(5, 60), rl.uniform(.8, 4.5)) for _ in range(46)] + [(-2.6, -1.0, .5), (2.9, .6, .7)]
    def hl(x, y):
        z = .10 * noise.noise((x * .35, y * .35, 1)) + .03 * noise.noise((x * 1.7, y * 1.7, 4)) + 5.5 * ss(y, 40, 95) * (.55 + .8 * noise.noise((x * .035, y * .02, 9)))
        for a, b, r in KR:
            d = math.hypot(x - a, y - b) / r
            if d < 1.6: z += r * (.20 * (d * d - 1) if d < 1 else 0) + r * .10 * math.exp(-((d - 1) / .22) ** 2)
        return z * ss(math.hypot(x, y), 1.2, 3.2) if y < 5 else z
    def kus(xs, ys, m): V = [(x, y, hl(x, y)) for y in ys for x in xs]; n = len(xs); mesh('grunt', V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1)], m)
    g = mt('grunt', (.95, .95, 1.), .95, tex='moon_dusted_03', tk=.5); kus(np.linspace(-7, 7, 150), np.linspace(-6, 9, 150), g); kus(np.linspace(-60, 60, 200), np.linspace(9, 100, 160), g)
    balls('kamni', [(x, y, hl(x, y)) for x, y in zip(rl.uniform(-6, 6, 90), rl.uniform(-2, 9, 90)) if math.hypot(x, y) > 1.9], .05, g, 2, .5)
    sk = mt('skat', (.80, .07, .06), .75, var=.1); be = mt('bel', (.93, .93, .92), .35, var=0); st_ = mt('steklo', (.05, .22, .09), .08, var=0); zo = mt('zol', (1, .68, .22), .25, metal=1, var=0)
    Z = .74; box((0, 0, Z - .02), (1.5, .8, .04), sk, bev=.01); box((0, -.405, Z - .15), (1.5, .012, .27), sk, bev=.004); box((-.755, 0, Z - .15), (.012, .8, .27), sk, bev=.004); box((.755, 0, Z - .15), (.012, .8, .27), sk, bev=.004)
    [cyl(.022, 0, Z - .04, mt('nog', (.6, .6, .62), .3, metal=1, var=0)) .__setattr__('location', (x, y, 0)) for x in (-.66, .66) for y in (-.32, .32)]
    def na(o, x, y): o.location = (x, y, Z); return o
    na(lathe('butyl', [(0, 0), (.046, 0), (.046, .17), (.034, .215), (.016, .25), (.016, .30), (0, .30)], st_), .30, .12); na(lathe('folga', [(.0165, .24), (.019, .24), (.019, .315), (0, .318)], zo), .30, .12)
    for x in (-.42, .02, .50): na(lathe('tar', [(0, 0), (.06, 0), (.115, .012), (.115, .018), (.06, .008), (0, .008)], be), x, -.20)
    na(lathe('chasha', [(0, 0), (.07, 0), (.135, .09), (.130, .09), (.066, .01), (0, .01)], be), -.16, .05)
    for n, cz in enumerate([(.95, .85, .55), (.90, .42, .10), (.35, .60, .18), (.95, .62, .58)]): balls(f'ol{n}', [(-.16 + r * math.cos(a), .05 + r * math.sin(a), Z + .085 + .035 * (1 - (r / .12) ** 2) + rl.uniform(-.004, .006)) for r, a in zip(.12 * np.sqrt(rl.uniform(0, 1, 55)), rl.uniform(0, 6.3, 55))], .011, mt(f'olm{n}', cz, .5, var=.1), 1, .3)
    e, O = glb('mandarin'); post(e, O, .07, (.10, -.02, Z)); bpy.context.view_layer.update(); Me = [o for o in O if o.type == 'MESH']
    for x, y, z in ((.17, -.03, 0), (.13, .05, 0), (.14, .01, .058)):
        for o in Me: q = link(bpy.data.objects.new('m', o.data)); q.matrix_world = Matrix.Translation((x - .10, y + .02, z)) @ o.matrix_world
    e, O = glb('elka'); post(e, O, 1.75, (1.12, .80, 0), .4)
    e, O = glb('kosm'); ar = next(o for o in O if o.type == 'ARMATURE'); [setattr(o, 'hide_render', True) for o in O if o.name.startswith('Icosphere')]
    ac = next((a for a in bpy.data.actions if 'wav' in a.name.lower()), None) or next(a for a in bpy.data.actions if a.name.startswith('idle')); print('ДВИЖЕНИЯ', [a.name for a in bpy.data.actions], ac.name)
    if ar.animation_data: [setattr(t, 'mute', True) for t in ar.animation_data.nla_tracks]
    ar.animation_data.action = ac
    try: ar.animation_data.action_slot = ac.slots[0]
    except Exception as x: print(x)
    sc.frame_set(10); kc = post(e, O, 1.85, (-.15, .85, 0), M.get('rz', 0.)); ze = mt('zem', (1, 1, 1), .6, var=0); T = ze.node_tree; i = T.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f'{B}/luna/earth.jpg'); b_ = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED'); T.links.new(i.outputs[0], b_.inputs['Base Color'])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=9, location=(8.5, 90, 25)); zm = bpy.context.object; zm.data.materials.append(ze); bpy.ops.object.shade_smooth(); zm.rotation_euler = (.3, .2, 3.9)
    moon(235, 24, 4.6, (1, .95, .86)); area((2.5, -4, 2.6), (0, .6, 1), 45, (.5, .68, 1), 3); lamp((1.2, .1, 1.1), 9, (1, .62, .28), .2); PT.update(kosm=(-.15, .85, 1.95), stol=(0, 0, Z))
    bpy.context.view_layer.update(); hb = next((b for b in ar.pose.bones if 'head' in b.name.lower()), None); print('ГОЛОВА', hb and hb.name, [b.name for b in ar.pose.bones][:12] if not hb else '')
    kp = group(lambda: (lathe('kolpak', [(0, 0), (.095, 0), (.004, .27), (0, .27)], mt('kol', (.10, .22, .85), .45, var=0)), balls('pom', [(0, 0, .28)], .032, mt('pom', (1, .75, .2), .7, var=0), 3), balls('tochki', [(.0955 * (1 - z / .28) * math.cos(a), .0955 * (1 - z / .28) * math.sin(a), z) for z, a in zip(np.linspace(.02, .22, 26), np.arange(26) * 2.4)], .011, mt('toch', (1, .8, .25), .5, var=0), 2)))
    dg = bpy.context.evaluated_depsgraph_get(); top = max((ev.matrix_world @ v.co for o in O if o.type == 'MESH' and not o.hide_render for ev in [o.evaluated_get(dg)] for v in ev.data.vertices if abs((ev.matrix_world @ v.co).x + .15) < .1), key=lambda v: v.z); print('ТЕМЯ', [round(x, 2) for x in top]); kp.location = (top.x + .02, top.y, top.z - .035); kp.rotation_euler = (.06, .16, 0)
    if hb: W0 = (ar.matrix_world @ hb.matrix).inverted() @ kp.matrix_basis.copy()
    def st(t):
        st0(t); bpy.context.view_layer.update()
        if hb: kp.matrix_world = ar.matrix_world @ hb.matrix @ W0
    def st0(t): sc.frame_set(int(10 + t * 24) % int(ac.frame_range[1])); u = ss(t, 0, D); cam((lerp(.95, .55, u), lerp(-6.6, -5.0, u), lerp(1.9, 1.5, u)), (.28, .5, lerp(1.65, 1.35, u)), 46)
    return st
# ---------- съёмка
T0 = time.time(); M = json.loads(A.m); st = globals()[A.shot](A.dur, M); os.makedirs(A.out, exist_ok=True); r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = A.spp; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 4; c.diffuse_bounces = 2; c.glossy_bounces = 3; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 4; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; r.use_persistent_data = True; c.caustics_reflective = c.caustics_refractive = False
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 1280, A.pct; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; r.image_settings.file_format = 'JPEG'; r.image_settings.quality = 96; r.threads_mode = 'AUTO'
N = math.ceil(A.dur * A.fps) + 1; fr = [(round(float(x) * A.fps), float(x)) for x in A.only.split(',')] if A.only else [(i, i / A.fps) for i in range(N)]
def info(t):
    bpy.context.view_layer.update(); P = {}; 
    for k, v in PT.items(): v = v() if callable(v) else v; q = w2c(sc, CAM, Vector(v)); P[k] = [round(q.x, 4), round(1 - q.y, 4), round(q.z, 3)]
    f = _c.lens / 36 * 1280; return {'t': round(t, 4), 'p': P, 'm': [[round(x, 6) for x in w] for w in CAM.matrix_world.inverted()], 'f': f}
J = [(st(i / 30), info(i / 30))[1] for i in range(math.ceil(A.dur * 30) + 2)]; json.dump({'fps': A.fps, 'D': A.dur, 'M': M, 'cam': J, 'p3': {k: list(map(float, v)) for k, v in PT.items() if not callable(v)}}, open(f'{A.out}/cam.json', 'w')); print('ПОДГОТОВКА', A.shot, round(time.time() - T0, 1), flush=True)
def MASKA(i, n=int(os.environ.get('MSPP', 1))):                                                                              # что заслоняет небо: для слова позади предмета
    r.film_transparent = True; c.samples = n; c.use_denoising = False; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.compression = 15; r.filepath = f'{A.out}/m/{i:04d}.png'; bpy.ops.render.render(write_still=True); r.film_transparent = False; c.samples = A.spp; c.use_denoising = True; r.image_settings.file_format = 'JPEG'; r.image_settings.color_mode = 'RGB'
for i, t in fr:
    f = f'{A.out}/{i:04d}.jpg'
    if A.tolko: st(t); bpy.context.view_layer.update(); st(t); MASKA(i); print('МАСКА', i, flush=True); continue
    if os.path.exists(f) and not A.only: continue
    st(t); bpy.context.view_layer.update(); st(t); r.filepath = f; t1 = time.time(); bpy.ops.render.render(write_still=True); MASKA(i) if A.maska else None; print('КАДР', A.shot, i, round(time.time() - t1, 1), flush=True)

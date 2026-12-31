"""Съёмка ролика: python3 film.py <план> <папка> <кадров> [--only 0,9] [--pct 100] [--spp 10]. Каждый план = функция, возвращает шаг(t), t 0..1."""
import sys, time, argparse
from lib import *
import lib as LB
ap = argparse.ArgumentParser(); ap.add_argument('shot'); ap.add_argument('out'); ap.add_argument('n', type=int); ap.add_argument('--only'); ap.add_argument('--pct', type=int, default=100); ap.add_argument('--spp', type=int, default=10); ap.add_argument('--exp', type=float); A = ap.parse_args()
DUST = (.42, .27, .16); ss = lambda t, a=0., b=1.: (lambda u: u * u * (3 - 2 * u))(min(max((t - a) / (b - a), 0), 1)); mix = lambda a, b, t: tuple(x + (y - x) * t for x, y in zip(a, b)); FR = [0]
_m = {}                                          # материалы один раз на план
def memo(f):
    def g(*a, **k):
        q = (f.__name__, repr(a), repr(k))
        if q not in _m: _m[q] = f(*a, **k)
        return _m[q]
    return g
LB.fabric = fabric = memo(fabric); LB.ornmat = ornmat = memo(ornmat); _mat = LB.mat; LB.woods = woods = memo(woods); _rope = memo(lambda: _mat('rope', .9, (.30, .19, .10))[0])
class Re:                                        # пересобираемая группа
    def __init__(s): s.o = []
    def __call__(s, f):
        for o in s.o:
            d = o.data; bpy.data.objects.remove(o)
            if d and d.users == 0: (bpy.data.meshes if isinstance(d, bpy.types.Mesh) else bpy.data.curves if isinstance(d, bpy.types.Curve) else bpy.data.lights).remove(d)
        b = set(sc.objects); f(); s.o = [o for o in sc.objects if o not in b]; return s.o
def group(f, par=None):
    e = link(bpy.data.objects.new('g', None)); b = set(sc.objects); f()
    for o in set(sc.objects) - b:
        if o.parent is None: o.parent = e
    return e
CAM = [None]
def cam(p, t, lens=30, f=None, dist=None, roll=0):
    o = CAM[0]
    if o is None: d = bpy.data.cameras.new('c'); o = CAM[0] = link(bpy.data.objects.new('c', d)); sc.camera = o; d.sensor_fit = 'VERTICAL'; d.sensor_height = 36; d.clip_end = 6000; d.clip_start = .02
    d = o.data; o.location = p; o.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); o.rotation_euler.rotate_axis('Z', roll); d.lens = lens; d.dof.use_dof = bool(f)
    if f: d.dof.focus_distance = dist or (Vector(t) - Vector(p)).length; d.dof.aperture_fstop = f
hand = lambda t, k=1.: (.012 * k * math.sin(t * 9.1 + 1), .010 * k * math.sin(t * 7.3), .012 * k * math.sin(t * 8.2 + 2))
add = lambda a, b: tuple(x + y for x, y in zip(a, b))
# ---- буря: живая картинка (папка bur/000.png...)
class Storm:
    def __init__(s, y, h, gain=1., shift=0., w=None, k=1., start=0, flip=False):
        shift = ((shift + .5) % 1 - .5) * .3; flip = start % 2 == 1; n = len([f for f in os.listdir(f'{B}/bur') if f.endswith('.png')]); s.n = n; s.start = start; m = bpy.data.materials.new('dust'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; out = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); q = N.new('ShaderNodeTexImage'); s.im = bpy.data.images.load(f'{B}/bur/{min(start, n - 1):03d}.png'); s.im.colorspace_settings.name = 'sRGB'; q.image = s.im; q.extension = 'MIRROR'
        e = N.new('ShaderNodeEmission'); s.e = e; e.inputs[1].default_value = gain; tr = N.new('ShaderNodeBsdfTransparent'); x = N.new('ShaderNodeMixShader'); ka = N.new('ShaderNodeMath'); ka.operation = 'MULTIPLY'; ka.inputs[1].default_value = k; s.k = ka.inputs[1]; tn = N.new('ShaderNodeVectorMath'); tn.operation = 'MULTIPLY'; tn.inputs[1].default_value = (.80, .60, .41); L.new(q.outputs[0], tn.inputs[0]); L.new(tn.outputs[0], e.inputs[0]); L.new(q.outputs[1], ka.inputs[0]); L.new(ka.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs[0])
        w = w or 5.; X = np.linspace(-w, w, 41); V = [(a, .15 * a * a / w, z) for a in X for z in (-.04, 1)]; sg = -1 if flip else 1; s.o = mesh('dust', V, [(2 * j, 2 * j + 2, 2 * j + 3, 2 * j + 1) for j in range(40)], m, False, uv=[(sg * v[0] / 2.9 + .5 + shift, .01 if v[2] < 0 else .985) for v in V]); s.o.visible_shadow = False; s.set(y, h)
    def set(s, y, h, x=0): s.o.location = (x, y, -.3); s.o.scale = (h, h, h)
    def tick(s): s.im.filepath = f'{B}/bur/{(lambda z: min(z, 2 * s.n - 2 - z))((s.start + FR[0]) % (2 * s.n - 2)):03d}.png'; s.im.reload()
STORMS = []
def storm(*a, **k): s = Storm(*a, **k); STORMS.append(s); return s
def puffmat(col=(.62, .44, .29), k=.8):
    m = bpy.data.materials.new('puff'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; out = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); tc = N.new('ShaderNodeTexCoord'); g = N.new('ShaderNodeTexGradient'); g.gradient_type = 'SPHERICAL'; mp = N.new('ShaderNodeMapping'); L.new(tc.outputs['Object'], mp.inputs[0]); n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 7; oi = N.new('ShaderNodeObjectInfo'); ad = N.new('ShaderNodeVectorMath'); L.new(tc.outputs['Object'], ad.inputs[0]); L.new(oi.outputs['Location'], ad.inputs[1]); L.new(ad.outputs[0], n.inputs['Vector']); L.new(mp.outputs[0], g.inputs[0])
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; L.new(n.outputs[0], a.inputs[0]); a.inputs[1].default_value = 1.9; a.inputs[2].default_value = -.62; b = N.new('ShaderNodeMath'); b.operation = 'MULTIPLY'; b.use_clamp = True; L.new(a.outputs[0], b.inputs[0]); L.new(g.outputs[0], b.inputs[1]); c = N.new('ShaderNodeMath'); c.operation = 'MULTIPLY'; L.new(b.outputs[0], c.inputs[0]); L.new(oi.outputs['Alpha'], c.inputs[1]); d = N.new('ShaderNodeMath'); d.operation = 'MULTIPLY'; d.inputs[1].default_value = k * 1.8; d.use_clamp = True; L.new(c.outputs[0], d.inputs[0])
    e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = .8; tr = N.new('ShaderNodeBsdfTransparent'); x = N.new('ShaderNodeMixShader'); L.new(d.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(e.outputs[0], x.inputs[2]); L.new(x.outputs[0], out.inputs[0]); return m
class Puffs:                                     # пыль от удара
    def __init__(s, n=9, col=(.62, .44, .29), k=.8, seed=1):
        m = puffmat(col, k); r = random.Random(seed); s.p = []
        for i in range(n): o = mesh('p', [(-1, -1, 0), (1, -1, 0), (1, 1, 0), (-1, 1, 0)], [(0, 1, 2, 3)], m, False); o.visible_shadow = False; s.p.append((o, r.uniform(0, 6.28), r.uniform(.5, 1.2), r.uniform(.6, 1.3)))
    def at(s, c, u, size=1., spread=1.):         # u 0..1 жизнь
        for o, a, v, z in s.p: u = min(1, max(0, u)); q = 1 - (1 - u) ** 2; o.hide_render = u <= 0 or u >= 1; o.location = (c[0] + math.cos(a) * v * spread * q, c[1] + math.sin(a) * v * spread * q * .6, c[2] + .10 * size + .35 * size * q * z); k = size * (.25 + .75 * q) * z; o.scale = (k, k, k); o.rotation_euler = CAM[0].rotation_euler; o.color = (1, 1, 1, max(0, 1 - max(0, u)) ** 1.3)
# ---- окружение
def mountains(y=900, sc_=1.35, hz=.80, col=(.52, .62, .80), rot=0, zk=1., x0=0):
    a = np.load(f'{B}/khan.npy')[200:1100:5, 100:1200:5]; a = (a - a.min()) / 4500.; h, w = a.shape; V = [((i - w / 2) * 9 * sc_ + x0, y + j * 7 * sc_, -30 + a[j, i] * 330 * sc_ * zk * min(j / 25, 1)) for j in range(h) for i in range(w)]; m, T, b = mat('mt', .9); g = T.nodes.new('ShaderNodeNewGeometry'); s = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['Position'], s.inputs[0]); s2 = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['Normal'], s2.inputs[0]); n = T.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .02; n.inputs['Detail'].default_value = 8; T.links.new(g.outputs['Position'], n.inputs['Vector'])
    q = T.nodes.new('ShaderNodeMath'); q.operation = 'MULTIPLY_ADD'; q.inputs[1].default_value = 1 / (190 * sc_ * zk); T.links.new(s.outputs[2], q.inputs[0]); q2 = T.nodes.new('ShaderNodeMath'); q2.operation = 'MULTIPLY_ADD'; q2.inputs[1].default_value = .5; q2.inputs[2].default_value = -.55; T.links.new(s2.outputs[2], q2.inputs[0]); T.links.new(q2.outputs[0], q.inputs[2]); q3 = T.nodes.new('ShaderNodeMath'); T.links.new(q.outputs[0], q3.inputs[0]); T.links.new(n.outputs[0], q3.inputs[1]); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position = .72; r.color_ramp.elements[0].color = (.12, .11, .085, 1); r.color_ramp.elements[1].position = .90; r.color_ramp.elements[1].color = (.88, .90, .95, 1); T.links.new(q3.outputs[0], r.inputs[0]); T.links.new(r.outputs[0], b.inputs['Base Color'])
    hazy(m, col, 60, 2200, hz); mesh('mt', V, [(j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i) for j in range(h - 1) for i in range(w - 1)], m)
GR = []; CLR = []
def grass2(n, c, look, clear=3.3, spread=.62, far=30, seed=5):       # трава двух видов + ковыль, цветы, камни
    random.seed(seed); D = ((6.6, 4.6, 1.7), (4.2, 3.7, 1.3)); G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, D) + lib_('grass_medium_02', lambda n: n[-2:] in ('_a', '_b', '_c', '_d', '_e'), D); a = math.atan2(look[1] - c[1], look[0] - c[0]); wd = lib_('weed_plant_02', lambda n: 'LOD' not in n or n.endswith('LOD0')); fm = mat('kov', .7, (.60, .47, .27))[0]
    def feather():                               # ковыль: пучок тонких дуг
        V, F = [], []
        for _ in range(46):
            p = random.uniform(0, 6.28); l = random.uniform(.28, .56); b = random.uniform(.08, .30)
            for q in range(7): u = q / 6; w = .0011 * (1 + 4.5 * max(0, u - .6)) * (1 - max(0, u - .9) * 8); r = b * u * u; x, y, z = math.cos(p) * r, math.sin(p) * r, l * u * (1 - .18 * u); k = len(V); V += [(x - w * math.sin(p), y + w * math.cos(p), z), (x + w * math.sin(p), y - w * math.cos(p), z)]; q and F.append((k - 2, k - 1, k + 1, k))
        o = mesh('kov', V, F, fm); C.objects.unlink(o); return o.data
    K = [feather() for _ in range(5)]
    for _ in range(n):
        d = 1.0 + far * random.random() ** 1.7; t = a + random.uniform(-spread, spread); x, y = c[0] + d * math.cos(t), c[1] + d * math.sin(t); r = math.hypot(x, y)
        if any(math.hypot(x - p, y - q) < k for p, q, k in CLR): continue
        if r < clear or random.random() > min((r - clear) / 1.6, 1) * (.35 + .9 * (noise.noise(Vector((x / 2.4, y / 2.4, 8))) + .5)): continue
        z = random.random(); o = put(random.choice(K), x, y, random.uniform(.7, 1.3)) if z < .07 else put(random.choice(wd), x, y, random.uniform(.5, .9)) if z < .09 and wd else put(random.choice(G), x, y, random.uniform(.6, 1.35) * (1 + d / 60)); GR.append((o, o.rotation_euler.copy(), x * .35 + y * .2, 1.5 if z < .07 else 1))
_lib = {}
def lib_(a, pick, tint=None):
    if a not in _lib: _lib[a] = lib(a, pick, tint)
    return _lib[a]
def wind(k, sp=5.):                              # наклон травы: k — сила, волны
    T = FR[0] / 10
    for o, e, ph, m in GR: g = k * m * (.65 + .35 * math.sin(T * sp - ph * 2.2) + .15 * math.sin(T * sp * 2.3 + ph * 5)); o.rotation_euler = (e.x + .25 * g * math.sin(ph * 9), e.y + g, e.z * (1 - min(k, 1) * .85) if k > .3 else e.z)
def rocks(L, seed=2):
    random.seed(seed); R_ = lib_('rock_moss_set_01', lambda n: 'LOD' not in n or n.endswith('LOD0')); BB = lib_('namaqualand_boulder_02', lambda n: 'LOD' not in n or n.endswith('LOD0'))
    for x, y, s in L: me = random.choice(BB if s > .5 else R_); d = max(v for v in (Vector(me.vertices[i].co).length for i in range(0, len(me.vertices), max(1, len(me.vertices) // 200)))); put(me, x, y, s / d, s * .15)
    for _ in range(70): x, y = random.uniform(-9, 9), random.uniform(-9, 9); me = random.choice(R_); d = max(Vector(me.vertices[i].co).length for i in range(0, len(me.vertices), max(1, len(me.vertices) // 200))); (abs(math.hypot(x, y) - 2.6) > .4 and math.hypot(x, y) > 2) and put(me, x, y, random.uniform(.03, .10) / d, .01)
def env(kind, c=(0, -6, 1), look=(0, 0), n=7000, clear=3.3, mt=True, far=30):
    if kind == 'storm': sky('scythian_tombs_2', .36, 150, 3, (1, .85, .68)); sun(-140, 15, 4.4, (1, .70, .43)); ground(DUST, .8)
    if kind == 'dark': sky('scythian_tombs_2', .22, 150, 2, (1, .70, .47)); sun(-140, 24, 2.6, (1, .62, .36), .15); ground(DUST, 1)
    if kind == 'day': sky('kloofendal_48d_partly_cloudy_puresky', .75, 75, 5); sun(-128, 27, 4.8, (1, .82, .60)); ground(); mt and mountains(700, 1.0)
    if kind == 'eve': sky('belfast_sunset_puresky', .9, 128, 12, (1, .84, .70)); ground((.75, .50, .38), .8)
    if kind == 'storm' and mt: mountains(700, 1.0, .9, (.50, .48, .52))
    n and grass2(n, c, look, clear, far=far)
def full(cover=1., dd=True): w, d, g = woods(); dd and door(w, d, g); shanyrak(w); felt(cover)
def yard():                                       # вещи у дома
    sandyk(-3.3, -1.3, .55, .5, None, 0); prop('wicker_basket_01', -2.75, -2.2, .34, .2); prop('wooden_bucket_01', 1.7, -3.1, .36, 1); prop('metal_jug', 2.05, -3.0, .30, .3); prop('wooden_stool_01', 1.25, -3.35, .36, .7); rocks([(3.9, -2.2, .55), (-4.6, -1.5, .7), (4.6, -.6, .35), (-1.9, -4.4, .2)])
KINO = os.environ.get('KINO')
import numpy as np
if KINO: exec(open(os.path.dirname(os.path.abspath(__file__)) + '/kino3d.py').read())
exec(open(os.environ.get('SHOTS') or os.path.dirname(os.path.abspath(__file__)) + '/shots3d.py').read())
r = sc.render; r.engine = 'CYCLES'; c = sc.cycles; c.samples = A.spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .05; c.use_denoising = True; os.environ.get('SHUM') and (setattr(c, 'denoising_quality', os.environ['SHUM']), setattr(c, 'denoising_prefilter', 'FAST')); c.max_bounces = 5; c.diffuse_bounces = 3; c.transparent_max_bounces = 26; c.sample_clamp_indirect = 5; (setattr(c, 'max_bounces', 4), setattr(c, 'diffuse_bounces', 2), setattr(c, 'transparent_max_bounces', 12)) if os.environ.get('LITE') else 0; c.caustics_reflective = c.caustics_refractive = False; r.use_persistent_data = True
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 1280, A.pct; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; r.image_settings.file_format = 'PNG'; r.image_settings.compression = 15
step, ex = SH[rakurs(A.shot) if KINO else A.shot](); sc.view_settings.exposure = ex if A.exp is None else A.exp; os.makedirs(A.out, exist_ok=True)
import os as _os
if _os.environ.get('GLUB'):                                                        # карта глубины: яркость = расстояние / 400 м, небо прозрачное; для надписей ВНУТРИ сцены
    m = bpy.data.materials.new('glub'); m.cycles.emission_sampling = 'NONE'; m.use_nodes = True; t = m.node_tree; t.nodes.clear(); d = t.nodes.new('ShaderNodeCameraData'); k = t.nodes.new('ShaderNodeMath'); k.operation = 'DIVIDE'; k.inputs[1].default_value = 400; e = t.nodes.new('ShaderNodeEmission'); o = t.nodes.new('ShaderNodeOutputMaterial')
    t.links.new(d.outputs['View Distance'], k.inputs[0]); t.links.new(k.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0]); sc.view_layers[0].material_override = m
    r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'; c.samples = 4; c.use_denoising = False; c.use_adaptive_sampling = False; c.max_bounces = 0; sc.view_settings.view_transform = 'Raw'; sc.view_settings.look = 'None'; r.use_motion_blur = False
if KINO: kino_mat()
if KINO and os.environ.get('SVET'):                                                # автосвет: средняя яркость кадра не ниже видимой (отзыв №47 «картинки не видно, нет света вообще»)
    _f = f'{os.path.abspath(A.out)}/../_svet_{A.shot}.png'; _pc, _sp = r.resolution_percentage, c.samples; r.resolution_percentage, c.samples = 16, 6; _u = NOW[2] + (NOW[3] - NOW[2]) * .5; NOW[0] = _u; e0 = sc.view_settings.exposure
    for _k in range(3):
        FR[0] = A.n // 2; step(_u); r.filepath = _f; bpy.ops.render.render(write_still=True); q_ = bpy.data.images.load(_f); q_.reload(); a_ = np.array(q_.pixels[:], np.float32).reshape(q_.size[1], q_.size[0], -1)[..., :3].max(2) * 255; bpy.data.images.remove(q_); h_ = a_.shape[0]; md = float(np.median(a_[int(h_ * .2):int(h_ * .9)])); wn = 88 if md < 88 else 138 if md > 138 else md
        if _k == 2 or abs(wn - md) < 6: break
        sc.view_settings.exposure = max(e0 - 1.0, min(e0 + 3.0, sc.view_settings.exposure + 1.25 * math.log2(wn / max(md, 6))))
    sc.view_settings.exposure += dict((q.split(':')[0], float(q.split(':')[1])) for q in os.environ.get('SVP', '').split(',') if q).get(A.shot.split('@')[0], 0)
    os.remove(_f); r.resolution_percentage, c.samples = _pc, _sp; print('СВЕТ', A.shot, round(md), round(e0, 2), '→', round(sc.view_settings.exposure, 2), flush=True)
for i in ([int(x) for x in A.only.split(',')] if A.only else range(A.n)):
    f = f'{os.path.abspath(A.out)}/{i:04d}.png'
    if os.path.exists(f) and not A.only: continue
    FR[0] = i; [s.tick() for s in STORMS]; t0 = time.time(); u_ = i / max(A.n - 1, 1); u_ = NOW[2] + (NOW[3] - NOW[2]) * u_ if KINO else u_; KINO and NOW.__setitem__(0, u_); step(u_); r.filepath = f; bpy.ops.render.render(write_still=True); KINO and cvet_kino(f, i); print('КАДР', A.shot, i, round(time.time() - t0, 1), flush=True)

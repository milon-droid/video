"""Манул в степи: сцена, поза и камера на кадр, рендер Cycles (CPU).
python3 scene.py --frames 0-9 [--step 1] [--scale 1] [--spp 12] [--out dir]"""
import sys, os, time, argparse, warnings
warnings.filterwarnings('ignore')
import numpy as np, bpy
from mathutils import Vector, Matrix, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cat as C
from cat import sm, rot, K
from timing import FPS, SHOTS, TOTAL, shot_at

ap = argparse.ArgumentParser()
ap.add_argument('--frames', default='0-0'); ap.add_argument('--step', type=int, default=1)
ap.add_argument('--scale', type=float, default=1); ap.add_argument('--spp', type=int, default=12)
ap.add_argument('--hair', type=float, default=1); ap.add_argument('--out', default='/tmp/manul')
A = ap.parse_args()

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
rng = np.random.default_rng(3)


# ---------- материалы ----------
HAZE = (.36, .55, .72)
def mat(name, col=None, attr=None, rough=.8, spec=.2, haze=None, sss=0, emit=None, bump=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']; L = nt.links
    if attr:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = attr; L.new(a.outputs['Color'], b.inputs['Base Color'])
    else:
        b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = spec
    if sss:
        b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.03, .04, .06)
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump; n.inputs['Detail'].default_value = 3
        co = nt.nodes.new('ShaderNodeTexCoord'); L.new(co.outputs['Object'], n.inputs['Vector'])
        bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .02
        L.new(n.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    if haze:                                         # воздушная дымка по расстоянию
        out = nt.nodes['Material Output']; cam = nt.nodes.new('ShaderNodeCameraData')
        r = nt.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value, r.inputs[2].default_value = haze[0], haze[1]; r.inputs[4].default_value = haze[2]
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*HAZE, 1); e.inputs[1].default_value = .62
        mx = nt.nodes.new('ShaderNodeMixShader')
        L.new(cam.outputs['View Distance'], r.inputs[0]); L.new(r.outputs[0], mx.inputs[0]); L.new(b.outputs[0], mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out.inputs[0])
    return m


def hair_mat():
    m = bpy.data.materials.new('hair'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); L = nt.links
    a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'col'
    n = nt.nodes.new('ShaderNodeAttribute'); n.attribute_name = 'nrm'
    d = nt.nodes.new('ShaderNodeBsdfDiffuse'); t = nt.nodes.new('ShaderNodeBsdfTranslucent'); h = nt.nodes.new('ShaderNodeBsdfHair')
    h.inputs['Color'].default_value = (.55, .5, .42, 1); h.inputs['RoughnessU'].default_value = .35; h.inputs['RoughnessV'].default_value = .6
    m1, m2 = nt.nodes.new('ShaderNodeMixShader'), nt.nodes.new('ShaderNodeMixShader'); o = nt.nodes.new('ShaderNodeOutputMaterial')
    m1.inputs[0].default_value = .22; m2.inputs[0].default_value = .13
    L.new(a.outputs['Color'], d.inputs[0]); L.new(a.outputs['Color'], t.inputs[0]); L.new(n.outputs['Vector'], d.inputs['Normal'])
    L.new(d.outputs[0], m1.inputs[1]); L.new(t.outputs[0], m1.inputs[2]); L.new(m1.outputs[0], m2.inputs[1]); L.new(h.outputs[0], m2.inputs[2]); L.new(m2.outputs[0], o.inputs[0])
    return m


def add_mesh(name, v, f, m, smooth=True, col=None):
    me = bpy.data.meshes.new(name); me.from_pydata(v.tolist(), [], f.tolist()); me.update()
    if smooth: me.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
    if col is not None:
        a = me.attributes.new('col', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[col, np.ones(len(col))].astype('f').ravel())
    if m: me.materials.append(m)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o


def add_hair(name, P, col, m, rad, N=None, taper=.85):
    n, k = P.shape[:2]
    h = bpy.data.hair_curves.new(name); h.add_curves([k] * n)
    h.attributes['position'].data.foreach_set('vector', P.astype('f').ravel())
    t = np.linspace(0, 1, k); r = np.broadcast_to(np.asarray(rad, 'f8').reshape(-1, 1) * (1 - taper * t ** 1.5), (n, k))
    h.attributes.new('radius', 'FLOAT', 'POINT').data.foreach_set('value', r.astype('f').ravel()) if 'radius' not in h.attributes else h.attributes['radius'].data.foreach_set('value', r.astype('f').ravel())
    h.attributes.new('col', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.concatenate([col, np.ones((n, k, 1))], -1).astype('f').ravel())
    h.attributes.new('nrm', 'FLOAT_VECTOR', 'CURVE').data.foreach_set('vector', (N if N is not None else np.tile([0, 0, 1.], (n, 1))).astype('f').ravel())
    h.materials.append(m); o = bpy.data.objects.new(name, h); sc.collection.objects.link(o); return o


def upd(o, P, N=None):
    o.data.attributes['position'].data.foreach_set('vector', P.astype('f').ravel())
    if N is not None: o.data.attributes['nrm'].data.foreach_set('vector', N.astype('f').ravel())
    o.data.update_tag()


HM = hair_mat()
SKIN = mat('skin', (.10, .075, .06), rough=.9)
H = lambda n: int(n * A.hair)

# ---------- кот ----------
parts = {}
def part(name, f, lo, hi, h, fur, n, rad):
    v, t = C.mesh(f, lo, hi, h); p, N, P, col = fur(v, t, H(n))
    ln = np.linalg.norm(P[:, -1] - P[:, 0], axis=1)
    parts[name] = dict(v=v, t=t, P=P, N=N, col=col, rad=rad * (.75 + .5 * np.clip(ln / .1, 0, 1)) / np.sqrt(A.hair))
    return parts[name]
part('head', C.head, (-.45, -.42, -.32), (.45, .38, .34), .011, C.fur_head, 170000, .00105)
part('ear', C.ear, (-.11, -.06, -.06), (.11, .06, .15), .006, C.fur_ear, 9000, .0012)
part('body', C.body, (-.55, -.42, -.05), (.55, .7, 1.05), .02, C.fur_body, 230000, .00155)
part('leg', C.leg, (-.12, -.2, -.02), (.12, .3, .58), .009, C.fur_leg, 42000, .0011)
objs = {}
def inst(name, src):
    p = parts[src]; objs[name] = (add_mesh('s_' + name, p['v'], p['t'], SKIN), add_hair('h_' + name, p['P'], p['col'], HM, p['rad'], p['N']), p)
for nm, s in (('head', 'head'), ('earL', 'ear'), ('earR', 'ear'), ('body', 'body'), ('legL', 'leg'), ('legR', 'leg')): inst(nm, s)
TD = C.fur_tail(H(110000)); TF = C.tail_faces()
SK2 = mat('tailskin', (.09, .075, .065), rough=.9)
tail_o = None; tail_s = None

# глаза, веки, нос, усы
def sphere(r, nu=64, nv=48, a0=0, a1=np.pi):          # полюс смотрит в -Y
    u = np.linspace(0, 2 * np.pi, nu, endpoint=False); w = np.linspace(a0, a1, nv)
    W, U = np.meshgrid(w, u, indexing='ij')
    v = np.stack([np.sin(W) * np.cos(U), -np.cos(W), np.sin(W) * np.sin(U)], -1).reshape(-1, 3) * r
    i, j = np.meshgrid(np.arange(nv - 1), np.arange(nu), indexing='ij'); i, j = i.ravel(), j.ravel(); q = (j + 1) % nu
    return v, np.c_[i * nu + j, i * nu + q, (i + 1) * nu + q, (i + 1) * nu + j], W.ravel(), U.ravel()
v, f, W, U = sphere(C.ER, 96, 120)
fib = .5 + .5 * np.sin(U * 23 + 2 * np.sin(U * 7)); g = sm(.30, .78, W)
ic = C.mix(np.broadcast_to([.62, .50, .10], (len(W), 3)), np.array([.42, .52, .16]), g) * (.75 + .4 * fib)[:, None]
ic = C.mix(ic, np.array([.004, .004, .005]), 1 - sm(.30, .335, W))
ic = C.mix(ic, np.array([.02, .017, .01]), sm(.76, .86, W))
eyem = mat('eye', attr='col', rough=.04, spec=.8)
lidm = mat('lid', attr='col', rough=.6)
eyes = {}
lv, lf, *_ = sphere(C.ER * 1.07, 48, 32); lidk = lv[:, 2] >= -1e-6
keep = np.all(lidk[lf], axis=1); lf = lf[keep]
def lidfur(up):                                      # короткая шерсть на веке, тёмный край
    n = H(9000); a = rng.uniform(0, np.pi, n); w = np.arccos(rng.uniform(-.2, 1, n)); N = np.stack([np.sin(w) * np.cos(a), -np.cos(w), np.sin(w) * np.sin(a)], -1)
    p = N * C.ER * 1.07; P, inv = C.grow(p, N, np.stack([N[:, 0] * .6, 0 * a + .1, 0 * a + 1.], -1), np.full(n, .017), np.full(n, .12), 0, .2, .012, .12)
    c = C.mix(np.broadcast_to(C.WHITE * .82 if not up else C.SAND * 1.15, (n, 3)), C.DARK, 1 - sm(.13, .24, N[:, 2])); return P, N, C.shade(c, inv, .7, .08)
lc = C.mix(np.broadcast_to([.13, .10, .075], (len(lv), 3)), np.array([.012, .009, .008]), 1 - sm(.1, .2, lv[:, 2] / C.ER))
LF = {}
for s in (-1, 1):
    for j in (1, 2):
        P_, N_, c_ = lidfur(j == 1); LF[s, j] = add_hair('lidh', P_, c_, HM, .0009 / np.sqrt(A.hair), N_)
    eyes[s] = (add_mesh('eye', v, f, eyem, col=ic), add_mesh('lidu', lv, lf, lidm, col=lc), add_mesh('lidd', lv, lf, lidm, col=lc))
GL = {s: add_mesh('glint', sphere(.0085, 16, 12)[0] * [1, .35, 1], sphere(.0085, 16, 12)[1], mat('glint', (1, 1, 1))) for s in (-1, 1)}
for o in GL.values():
    b = o.data.materials[0].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .97, .9, 1); b.inputs['Emission Strength'].default_value = 3
def nose_f(p):
    q = p.copy(); q[..., 0] = np.abs(q[..., 0])
    d = C.su(.02, C.ell(q, (0, 0, .006), (.036, .022, .017)), C.ell(q, (0, .002, -.012), (.016, .02, .018)))
    n = C.ell(q, (.02, -.017, -.003), (.0085, .012, .006)); return np.maximum(d, -n)
nv_, nt_ = C.mesh(nose_f, (-.05, -.035, -.045), (.05, .035, .035), .0025)
nose = add_mesh('nose', nv_, nt_, mat('nose', (.20, .085, .07), rough=.32, spec=.6, bump=160))
WHP = []
for s in (-1, 1):
    for i in range(9):
        z0 = -.075 - .017 * (i % 3); x0 = .055 + .017 * (i // 3) + .004 * (i % 2)
        a = .35 - .28 * (i % 3) + rng.normal(0, .08); l = rng.uniform(.26, .38); t = np.linspace(0, 1, 8)
        WHP.append(np.stack([s * (x0 + l * t * np.cos(a)), -.325 + .06 * t + .1 * t ** 2, z0 + l * t * np.sin(a) * .7 - .10 * t ** 2], -1))
WHP = np.array(WHP); wh = add_hair('wh', WHP, np.full((len(WHP), 8, 3), .85), HM, .0016)
SNM = mat('snow', (.62, .68, .76), rough=.55, spec=.25, sss=.35, bump=9)
SNF = mat('snowfar', (.72, .78, .88), rough=.8, haze=(6, 60, .62))
# снег на голове и спине
def blob(name, m, r, seed, amp=.25, fl=.55, n=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=1); o = bpy.context.object; o.name = name
    c = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
    c *= (1 + amp * np.array([noise.noise(Vector(p * 1.3 + seed)) + .4 * noise.noise(Vector(p * 3.1 + seed)) for p in c]))[:, None]
    c *= np.array([r, r, r * fl]); o.data.vertices.foreach_set('co', c.ravel())
    o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool)); o.data.materials.append(m); return o
clumps = []
for i in range(46):
    a = rng.uniform(0, 2 * np.pi); r = .17 * np.sqrt(rng.random()); q = np.array([np.cos(a) * r * 1.2, np.sin(a) * r * .8 + .05, 0])
    q[2] = .02 + .205 * np.sqrt(max(0, 1 - (q[0] / .345) ** 2 - ((q[1] - .04) / .27) ** 2)) + .017
    o = blob('cl', SNM, rng.uniform(.010, .030), i * 7.3, .3, .62, 2); clumps.append((o, q))

# ---------- степь ----------
def gz(x, y):
    p = np.stack([x, y], -1); o = np.zeros(x.shape)
    for (cx, cy, rx, ry, h) in ((-2.2, 2.0, 1.5, 1., .34), (2.6, 3.2, 2., 1.2, .5), (0, 7, 6, 1.6, .55), (-5, 9, 4, 2, .9), (6, 11, 5, 2, 1.2)):
        o += h * np.exp(-((x - cx) / rx) ** 2 - ((y - cy) / ry) ** 2)
    flat = 1 - np.exp(-(x ** 2 + (y - .0) ** 2) / 1.1)
    return (o + .035 * np.sin(x * 2.1 + .7 * np.sin(y * 1.7)) + .02 * np.sin(y * 4.3 + x * 1.3)) * flat
g = np.concatenate([np.linspace(-14, -2.5, 60), np.linspace(-2.5, 2.5, 260)[1:-1], np.linspace(2.5, 14, 60)])
gy = np.concatenate([np.linspace(-4, -1.6, 20), np.linspace(-1.6, 2, 190)[1:-1], np.linspace(2, 22, 110)])
X, Y = np.meshgrid(g, gy, indexing='ij'); Z = gz(X, Y)
micro = np.array([noise.noise(Vector((a * 5, b * 5, 0))) + .5 * noise.noise(Vector((a * 14, b * 14, 3))) for a, b in zip(X.ravel(), Y.ravel())]).reshape(X.shape)
Z += .016 * micro * (np.hypot(X, Y) < 5)
Z += .035 * np.exp(-((Y + 1.05 + .18 * np.sin(X * 2.2)) / .16) ** 2) + .03 * np.exp(-((Y + 1.75 + .2 * np.sin(X * 1.7 + 2)) / .2) ** 2)
for i in range(9):                                   # следы: пришёл слева спереди
    fx, fy = -.62 - .17 * i + .05 * (-1) ** i, -.45 - .19 * i + .05 * (-1) ** i; d_ = np.hypot((X - fx) / .055, (Y - fy) / .07); Z += -.045 * np.exp(-d_ ** 4) + .012 * np.exp(-((d_ - 1.35) / .3) ** 2)
r_ = np.hypot(X / .62, (Y - .1) / .62); Z += -.03 * np.exp(-r_ ** 6) + .03 * np.exp(-((r_ - 1.12) / .13) ** 2)   # примятый снег
n0, n1 = X.shape; i, j = np.meshgrid(np.arange(n0 - 1), np.arange(n1 - 1), indexing='ij'); q = (i * n1 + j).ravel()
add_mesh('ground', np.stack([X, Y, Z], -1).reshape(-1, 3), np.c_[q, q + n1, q + n1 + 1, q + 1], mat('snowg', (.50, .565, .66), rough=.6, spec=.2, bump=16, haze=(5, 40, .5)))
ROCK = mat('rock', (.30, .235, .20), rough=.9, bump=7, haze=(4, 40, .5))
_n = ROCK.node_tree; _b = _n.nodes['Principled BSDF']; _t = _n.nodes.new('ShaderNodeTexNoise'); _t.inputs['Scale'].default_value = 5; _t.inputs['Detail'].default_value = 6
_r = _n.nodes.new('ShaderNodeValToRGB'); _c = _n.nodes.new('ShaderNodeTexCoord'); _e = _r.color_ramp.elements; _e[0].position = .32; _e[0].color = (.07, .055, .055, 1); _e[1].position = .66; _e[1].color = (.42, .30, .22, 1)
_n.links.new(_c.outputs['Object'], _t.inputs['Vector']); _n.links.new(_t.outputs[0], _r.inputs[0]); _n.links.new(_r.outputs[0], _b.inputs['Base Color'])
_b2 = [x for x in _n.nodes if x.type == 'BUMP'][0]; _b2.inputs['Strength'].default_value = .9; _b2.inputs['Distance'].default_value = .06
def crag(o, s):                                      # сколы: ступенчатый шум
    c = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', c); c = c.reshape(-1, 3); r = np.abs(c).max()
    d = np.array([noise.voronoi(Vector(p / r * 2.0 + s))[0][0] for p in c]); c *= (1.12 - .42 * d)[:, None]; o.data.vertices.foreach_set('co', c.ravel())
def rock(x, y, r, s):
    z = float(gz(np.array(x), np.array(y))); o = blob('rock', ROCK, r, s, .5, .72, 5); crag(o, s); o.location = (x, y, z + r * .25); o.rotation_euler = (0, 0, s)
    c = blob('cap', SNM, r * .86, s, .42, .30, 4); c.location = (x, y, z + r * .78); c.rotation_euler = (0, 0, s)
for x, y, r, s in ((-1.25, 1.35, .55, 1.), (-1.95, 1.7, .8, 2.), (1.35, 1.9, .5, 3.), (1.95, 2.3, .85, 4.), (-.75, 1.75, .3, 5.), (.95, .95, .14, 6.), (-.9, .35, .10, 8.), (3.2, 3.2, 1.1, 7.), (-3.3, 3, 1.2, 9.)): rock(x, y, r, s)
# сопки-слои
for k, (d, h, sd) in enumerate(((24, 3.2, 1), (36, 6.2, 2), (52, 10.5, 3))):
    x = np.linspace(-45, 45, 260)
    z = np.array([abs(noise.noise(Vector((a * .07 * (1 - k * .15), sd * 9, 0)))) * 1.25 + .28 * noise.noise(Vector((a * .33, sd * 5, 0))) + .10 * noise.noise(Vector((a * 1.1, sd, 0))) for a in x]) * h + h * .35
    rows = 14; ys = np.linspace(0, 1, rows)
    vv = np.stack([np.stack([x, np.full_like(x, d + 7 * q - 7), z * q ** .8 + .25 * h * q * np.array([noise.noise(Vector((a * .5, q * 3, sd))) for a in x]) - .3], -1) for q in ys], 0)
    i, j = np.meshgrid(np.arange(rows - 1), np.arange(259), indexing='ij'); q = (i * 260 + j).ravel()
    t = np.clip(vv[..., 2] / h, 0, 1).reshape(-1); st = np.array([noise.noise(Vector((p[0] * .8, p[2] * 1.6, sd))) for p in vv.reshape(-1, 3)])
    col = C.mix(np.broadcast_to([.66, .74, .86], (t.size, 3)), np.array([.16, .15, .19]), sm(-.08, .16, st))
    add_mesh('hill', vv.reshape(-1, 3), np.c_[q, q + 1, q + 261, q + 260], mat(f'hill{k}', attr='col', rough=1, spec=0, haze=(0, 1, (.30, .52, .70)[k])), col=col)
# сухой ковыль
def tuft(cx, cy, n, h, spread=.07):
    b = np.stack([cx + rng.normal(0, spread, n), cy + rng.normal(0, spread, n)], -1); z = gz(b[:, 0], b[:, 1])
    a = rng.uniform(0, 2 * np.pi, n); l = h * rng.uniform(.5, 1.1, n); ln = rng.uniform(.1, .5, n); t = np.linspace(0, 1, 7)[None]
    P = np.stack([b[:, :1] + (np.cos(a) * l * ln)[:, None] * t ** 1.8 + .22 * l[:, None] * t ** 2, b[:, 1:] + (np.sin(a) * l * ln)[:, None] * t ** 1.8, z[:, None] - .02 + l[:, None] * (t - .22 * t ** 2.5)], -1)
    c = np.array([.58, .40, .17]) * rng.uniform(.55, 1.25, (n, 1)); return P, np.repeat(c[:, None], 7, 1) * (.55 + .6 * t[..., None])
T_ = [tuft(*a) for a in ((.60, -1.15, 34, .20, .04), (-.78, -1.45, 40, .24, .05), (.22, -1.75, 16, .13, .03), (-.62, .55, 130, .5), (1.0, .95, 150, .55), (-1.0, .9, 120, .5), (1.25, 1.2, 160, .6), (.45, 1.5, 120, .5), (-.35, 1.9, 110, .5), (-.72, -.25, 60, .24), (1.7, 1.5, 130, .6), (-1.6, .95, 130, .55), (-2.4, 1.4, 130, .6), (2.4, 1.9, 130, .6))]
for _ in range(60):
    x, y = rng.uniform(-6, 6), rng.uniform(2.4, 9); T_.append(tuft(x, y, 45, rng.uniform(.35, .7), .12))
GP = np.concatenate([a for a, _ in T_]); GC = np.concatenate([c for _, c in T_]); grass = add_hair('grass', GP, GC, HM, .0042, taper=.7)
# снегопад
NF = 420; FL = np.stack([rng.uniform(-2.2, 2.2, NF), rng.uniform(-2.3, 4.5, NF), rng.uniform(0, 3, NF)], -1); FV = rng.uniform(.35, .65, NF); FPh = rng.uniform(0, 6.28, NF)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); fb = bpy.context.object; fv = np.empty(len(fb.data.vertices) * 3); fb.data.vertices.foreach_get('co', fv); fv = fv.reshape(-1, 3)
ff = np.array([list(p.vertices) for p in fb.data.polygons]); bpy.data.objects.remove(fb)
FR = rng.uniform(.0035, .009, NF); FM = mat('flake', (.95, .97, 1), rough=.8); nfv = len(fv)
fall = add_mesh('fall', np.zeros((NF * nfv, 3)), np.concatenate([ff + i * nfv for i in range(NF)]), FM)

# ---------- свет, небо ----------
sun = bpy.data.lights.new('sun', 'SUN'); sun.energy = 5.8; sun.angle = .035; sun.color = (1., .77, .50)
so = bpy.data.objects.new('sun', sun); so.rotation_euler = Vector((-1., -.50, .50)).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(so)
rim = bpy.data.lights.new('rim', 'SUN'); rim.energy = 2.6; rim.angle = .2; rim.color = (.72, .86, 1.)
ro = bpy.data.objects.new('rim', rim); ro.rotation_euler = Vector((.8, 1., .55)).to_track_quat('Z', 'Y').to_euler(); sc.collection.objects.link(ro)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; L = nt.links; bg = nt.nodes['Background']
tc = nt.nodes.new('ShaderNodeTexCoord'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); rp = nt.nodes.new('ShaderNodeValToRGB'); L.new(tc.outputs['Generated'], sx.inputs[0]); L.new(sx.outputs[2], rp.inputs[0])
e = rp.color_ramp.elements; e[0].position = .0; e[0].color = (.62, .74, .84, 1); e[1].position = .75; e[1].color = (.05, .17, .46, 1); x_ = rp.color_ramp.elements.new(.22); x_.color = (.20, .43, .74, 1)
mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1.6, 1.6, 5.5); mp.inputs['Location'].default_value = (.3, 0, .2); L.new(tc.outputs['Generated'], mp.inputs[0])
nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.7; nz.inputs['Detail'].default_value = 5; L.new(mp.outputs[0], nz.inputs['Vector'])
cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .50; cr.color_ramp.elements[1].position = .68; L.new(nz.outputs[0], cr.inputs[0])
mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L.new(cr.outputs[0], mx.inputs[0]); L.new(rp.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.98, .90, .82, 1); L.new(mx.outputs[2], bg.inputs[0]); bg.inputs[1].default_value = .62

cam = bpy.data.cameras.new('cam'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
cam.sensor_fit = 'VERTICAL'; cam.sensor_height = 36; cam.dof.use_dof = True

r = sc.render; r.engine = 'CYCLES'; r.resolution_x, r.resolution_y = 720, 1280; r.resolution_percentage = int(100 * A.scale)
cy = sc.cycles; cy.samples = A.spp; cy.use_adaptive_sampling = False; cy.use_denoising = True; cy.denoising_prefilter = "FAST"; cy.use_light_tree = False; cy.max_bounces = 2; cy.diffuse_bounces = 1; cy.glossy_bounces = 1; cy.transparent_max_bounces = 4
cy.caustics_reflective = cy.caustics_refractive = False; cy.sample_clamp_indirect = 3
sc.cycles_curves.shape = 'RIBBONS'; sc.cycles_curves.subdivisions = 2; r.use_persistent_data = True
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .25
r.image_settings.file_format = 'PNG'

# ---------- поза ----------
import pose
def mw(M, T): return Matrix([[*map(float, M[i]), float(T[i])] for i in range(3)] + [[0, 0, 0, 1]])
def place(name, M, T, wind=None):
    s, h, p = objs[name]
    s.matrix_world = mw(M, T)
    P = p['P'] @ M.T + T
    if wind is not None: P = P + wind(P)
    upd(h, P, p['N'] @ np.linalg.inv(M))


def frame(n):
    global tail_o, tail_s
    t = n / FPS; k, u, lt = shot_at(t); q = pose.pose(k, u, lt, t)
    tw = np.linspace(0, 1, K)[None, :, None] ** 2
    def wind(P):
        a = P[:, 0, 0] * 5 + P[:, 0, 2] * 4 - t * 5.5
        g = (.0055 * np.sin(a) + .0045 * np.sin(a * 2.3 + 1) + .004)[:, None]
        return tw * np.stack([g, g * .3, g * 0], -1)
    br = 1 + .012 * np.sin(t * 2.6)
    place('body', np.diag([br, br, 1 + .004 * np.sin(t * 2.6)]) @ rot(0, q['lean'], 0), np.array([0, .0, q['sit']]), wind)
    HM_ = rot(*q['head']); HT = np.array(q['hpos'])
    place('head', HM_, HT, wind)
    for s, nm in ((-1, 'earL'), (1, 'earR')):
        M = HM_ @ rot(-.12, s * (.80 + q['ear'][(s + 1) // 2]), -s * .35); place(nm, M, HM_ @ np.array([s * .262, .03, .125]) + HT, None)
    for s, nm in ((-1, 'legL'), (1, 'legR')):
        d = q['paw'][(s + 1) // 2]; o, h, p = objs[nm]; D = np.diag([s, 1, 1]); R = rot(d[3], 0, -s * .06)
        def bend(V):
            z = V[..., 2:3]; k = 1 - sm(.10, .40, z); f = sm(.13, .05, z)
            Q = V @ D.T; Q = Q * (1 - f) + (Q @ R.T) * f
            return Q + np.array([d[0], d[1], d[2]]) * k + np.array([s * .112, -.33, 0])
        o.data.vertices.foreach_set('co', bend(p['v']).astype('f').ravel()); o.data.update()
        Pn = p['P'][:, :1]; upd(h, bend(Pn) + (p['P'] - Pn) @ D.T, p['N'] @ D)
    for s in (-1, 1):
        E = np.array([s * C.EYE[0], C.EYE[1], C.EYE[2]]); g = q['gaze']
        for j, (o, M) in enumerate(zip(eyes[s], (rot(g[0], 0, g[1]), rot(q['lid'][0], s * q['frown'], 0), rot(q['lid'][1], s * .10, 0) @ np.diag([1, 1, -1])))):
            M = HM_ @ M; T = HM_ @ E + HT; o.matrix_world = mw(M, T)
            if j == 0: GL[s].matrix_world = mw(HM_, HM_ @ (E + C.norm(np.array([-.24, -1, .13])) * (C.ER + .001)) + HT)
            if j: LF[s, j].matrix_world = mw(M, T)
    T = HM_ @ np.array([0, -.338, -.04]) + HT; nose.matrix_world = mw(HM_, T)
    upd(wh, WHP @ HM_.T + HT)
    for o, c in clumps:
        T = HM_ @ c + HT; o.matrix_world = mw(HM_, T)
    fr = C.tail_frame(np.array(q['tail'])); P, N = C.tail_hair(TD, fr, q.get('squash')); v = C.tail_mesh(fr)
    if q.get('squash') is not None: v = q['squash'](v)
    if tail_o is None:
        tail_o = add_hair('tail', P, TD['C'], HM, .0014, N); tail_s = add_mesh('tails', v, TF, SK2)
    else:
        upd(tail_o, P, N); tail_s.data.vertices.foreach_set('co', v.astype('f').ravel()); tail_s.data.update()
    tt = np.linspace(0, 1, 7)[None] ** 2; a = GP[:, 0, 0] * 1.3 - t * 3; gg = (.03 * np.sin(a) + .015 * np.sin(a * 3.1))[:, None] * tt; G = GP.copy(); G[..., 0] += gg; G[..., 1] += .3 * gg; upd(grass, G)
    F = FL.copy(); F[:, 2] = (F[:, 2] - FV * t) % 3; F[:, 0] += .10 * np.sin(t * 1.3 + FPh) + .16 * t; F[:, 0] = (F[:, 0] + 2.2) % 4.4 - 2.2
    cp, tg, lens, fs, foc = q['cam']
    F[np.linalg.norm(F - np.array(cp), axis=1) < .55, 2] = -5
    fall.data.vertices.foreach_set('co', (F[:, None] + fv[None] * FR[:, None, None]).astype('f').ravel()); fall.data.update()
    co.location = cp; co.rotation_euler = (Vector(tg) - Vector(cp)).to_track_quat('-Z', 'Y').to_euler(); co.rotation_euler.rotate_axis('Z', q.get('roll', 0))
    cam.lens = lens; cam.dof.aperture_fstop = fs; cam.dof.focus_distance = np.linalg.norm(np.array(foc) - np.array(cp))


os.makedirs(A.out, exist_ok=True)
fr_ = [int(x) for x in A.frames.split(',')] if ',' in A.frames else range(int(A.frames.split('-')[0]), int(A.frames.split('-')[-1]) + 1, A.step)
for n in fr_:
    fn = f'{A.out}/{n:04d}.png'
    if os.path.exists(fn) and '--force' not in sys.argv and A.scale == 1: continue
    t0 = time.time(); frame(n); cy.seed = n; r.filepath = fn; bpy.ops.render.render(write_still=True); print('KADR', n, round(time.time() - t0, 1), flush=True)

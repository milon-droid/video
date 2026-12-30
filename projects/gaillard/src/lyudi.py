"""Люди: готовые модели (Sketchfab, CC BY) на своём простом скелете. Лицом к −y, рост 1.8 м. Man(kind, x, y, z, rz, tint).pose(**углы); kind: robe — крестьянин, archer — парень в капюшоне, guard — рыцарь (шаг из готовой анимации).
Углы в радианах, вперёд — плюс: sh=(л,п) плечо, ab=(л,п) в сторону, el=(л,п) локоть, hip, knee, lean — наклон спины, head, turn, dz."""
from mathutils import Euler
JT = dict(robe=dict(sh=(.25, 1.42), el=(.44, 1.18), wr=(.57, 1.01), hd=(.63, .86)), archer=dict(sh=(.21, 1.42), el=(.27, 1.16), wr=(.28, .86), hd=(.27, .66)), muzh=dict(sh=(.20, 1.42), el=(.45, 1.42), wr=(.68, 1.42), hd=(.80, 1.42)), zhilet=dict(sh=(.235, 1.44), el=(.54, 1.44), wr=(.84, 1.44), hd=(.92, 1.43)), star=dict(sh=(.19, 1.44), el=(.44, 1.43), wr=(.69, 1.42), hd=(.80, 1.41)), peas=dict(sh=(.18, 1.48), el=(.20, 1.25), wr=(.22, 1.0), hd=(.23, .88)))
_MB = {}
def _seg(P, a, b): a, b = np.array(a), np.array(b); d = b - a; t = np.clip(((P - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(P - a - t[:, None] * d, axis=1)
def _man(kind):
    if kind in _MB: return _MB[kind]
    with bpy.data.libraries.load(f'{B}/glb/man_{kind}.blend') as (q, t): t.objects = [kind]
    me = t.objects[0].data; n = len(me.vertices); P = np.empty(n * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3)
    if kind == 'guard':
        z = np.load(f'{B}/glb/man_guard.npz'); B_ = ['root', 'sp', 'hd', 'shl', 'ell', 'hipl', 'knl', 'shr', 'elr', 'hipr', 'knr']; JT['guard'] = dict(hd=(abs(z['hand'][0][0]), z['hand'][0][2] - .07)); _MB[kind] = (me, P, z['W'], (B_, dict(zip(B_, z['J'])))); return _MB[kind]
    j = JT[kind]; J = {'root': (0, 0, .92), 'sp': (0, 0, 1.05), 'hd': (0, 0, 1.52)}
    for s, k in ((1, 'l'), (-1, 'r')): J['sh' + k] = (s * j['sh'][0], 0, j['sh'][1]); J['el' + k] = (s * j['el'][0], 0, j['el'][1]); J['hip' + k] = (s * .10, 0, .92); J['kn' + k] = (s * .10, 0, .50)
    B_ = ['root', 'sp', 'hd'] + [a + k for k in 'lr' for a in ('sh', 'el', 'hip', 'kn')]; D = [_seg(P, (0, 0, .92), (0, 0, 1.0)) * .8, _seg(P, (0, 0, 1.05), (0, 0, 1.42)) * .62, _seg(P, (0, 0, 1.62), (0, 0, 1.75)) * .8]
    for s in (1, -1):
        q = lambda a: (s * j[a][0], 0, j[a][1]); D += [_seg(P, q('sh'), q('el')), _seg(P, q('el'), q('hd')) * .92, _seg(P, (s * .10, 0, .85), (s * .10, 0, .52)), _seg(P, (s * .10, 0, .48), (s * .11, 0, .04))]
        for i in (-4, -3): D[i] = np.where(P[:, 0] * s < j['sh'][0] * .62, 9, D[i])
        for i in (-2, -1): D[i] = np.where(P[:, 0] * s < -.02, 9, D[i])
    D = np.array(D)
    if kind == 'peas':                                                               # тело из отдельных частей: каждая — на своей кости
        a_ = np.empty(n, np.int32); me.attributes['part'].data.foreach_get('value', a_); W = np.zeros((n, len(B_))); W[np.arange(n), a_] = 1; _MB[kind] = (me, P, W, (B_, J)); return _MB[kind]
    if kind in ('star', 'peas', 'muzh', 'zhilet'): lo_ = P[:, 2] < .74; D[5:7] = np.where(lo_ & (P[:, 0] < 0), 9, D[5:7]); D[9:11] = np.where(lo_ & (P[:, 0] > 0), 9, D[9:11])
    W = 1 / (D.T + .015) ** 7
    if kind == 'robe':                                                               # плащ и подол висят от пояса, ноги тянут их чуть-чуть
        ids = np.zeros(n, int); [ids.__setitem__(list(p.vertices), p.material_index) for p in me.polygons]; mn = [m.name if m else '' for m in me.materials]; sk = np.array(['boot' not in x for x in mn])[ids] & (P[:, 2] > .52) & (P[:, 2] < 1.0) & (np.abs(P[:, 0]) < .33); W[sk][:, [6, 10]] *= .2
        cl = (P[:, 1] > .10) & (P[:, 2] < 1.25) & (P[:, 2] > .55); W[cl] = 0; W[cl, 1] = .6; W[cl, 0] = .4
    W /= W.sum(1, keepdims=True); _MB[kind] = (me, P, W, (B_, J)); return _MB[kind]
def _rot(rx=0, ry=0, rz=0): return np.array(Euler((rx, ry, rz), 'XYZ').to_matrix())
def lbs(kind, lean=0, head=0, turn=0, side=0, sh=(0, 0), ab=(0, 0), el=(.15, .15), hip=(0, 0), knee=(0, 0), dz=0, **k):
    me, P, W, (B_, J) = _man(kind); G = {}; R0 = {'robe': .72, 'archer': .10, 'guard': 1.38, 'muzh': 1.5, 'zhilet': 1.5, 'star': 1.5, 'peas': .09}[kind]
    def put(b, par, R): p = np.array(J[b]); A, t = G[par] if par else (np.eye(3), np.zeros(3)); G[b] = (A @ R, t + A @ (p - R @ p))
    put('root', None, np.eye(3)); put('sp', 'root', _rot(lean, side, turn)); put('hd', 'sp', _rot(head, 0, 0))
    for i, (c, s) in enumerate((('l', 1), ('r', -1))):                                # сперва опустить руку вдоль тела, потом поднять вперёд
        put('sh' + c, 'sp', _rot(-sh[i]) @ _rot(0, s * (R0 - ab[i]), 0)); a = _rot(0, s * R0 * .92, 0) if kind != 'guard' else _rot(0, s * 1.5, 0); put('el' + c, 'sh' + c, a.T @ _rot(-el[i]) @ a); put('hip' + c, 'root', _rot(-hip[i])); put('kn' + c, 'hip' + c, _rot(knee[i]))
    V = sum(W[:, i:i + 1] * (P @ G[b][0].T + G[b][1]) for i, b in enumerate(B_)); V[:, 2] += dz
    H = [G['el' + c][0] @ np.array((s * JT[kind]['hd'][0] * .97, 0, JT[kind]['hd'][1] + .07)) + G['el' + c][1] + (0, 0, dz) for c, s in (('l', 1), ('r', -1))]; return V, H
_TN = {}
def tint_(me, kind, c):
    for i, m in enumerate(list(me.materials)):
        if not m: continue
        key = (kind, i, c)
        if key not in _TN:
            m2 = m.copy(); T = m2.node_tree; b = next((x for x in T.nodes if x.type == 'BSDF_PRINCIPLED'), None); cl = (kind == 'muzh' and m.name.startswith('Material.001')) or kind not in ('robe', 'muzh') or kind == 'robe' and any(q in m.name for q in ('Material', 'coat', 'None'))
            if b:
                b.inputs['Roughness'].default_value = max(b.inputs['Roughness'].default_value, .6) if kind != 'guard' else b.inputs['Roughness'].default_value; s = b.inputs['Base Color']; g = 1.1 if kind in ('muzh', 'star', 'peas', 'zhilet') else 2.1 if 'body' in m.name else 1.45; k = tuple((x if cl else 1) * g for x in c); mu = T.nodes.new('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = k
                if s.is_linked: L_ = s.links[0].from_socket; T.links.new(L_, mu.inputs[0])
                else: mu.inputs[0].default_value = tuple(s.default_value)[:3]
                T.links.new(mu.outputs[0], s)
            _TN[key] = m2
        me.materials[i] = _TN[key]
LYU = [('muzh', (1, 1, 1)), ('robe', (1, 1, 1)), ('star', (.20, .13, .075)), ('peas', (1, 1, 1)), ('muzh', (.55, .62, .80)), ('star', (.075, .085, .11)), ('peas', (1.25, .72, .55)), ('robe', (.75, .95, 1.5))]                                # разные люди: Man(*LYU[i][:1], tint=LYU[i][1])
SMU = [(1, 1, 1), (.75, .95, 1.5), (1.35, 1.1, .85), (.8, 1.05, .8), (1.3, .8, .7), (1.15, 1.2, 1.3), (.7, .7, .8)]
class Man:
    def __init__(s, kind='robe', x=0, y=0, z=0, rz=0, tint=0, sc_=1., **p):
        src = _man(kind)[0]; s.kind = kind; s.me = src.copy(); tint_(s.me, kind, SMU[tint % len(SMU)] if isinstance(tint, int) else tint); s.o = link(bpy.data.objects.new('man', s.me)); s.o.location = (x, y, z); s.o.rotation_euler = (0, 0, rz); s.o.scale = (sc_,) * 3; s.it = []; s.pose(**p)
    def pose(s, **p):
        V, s.h = lbs(s.kind, **p); s.me.vertices.foreach_set('co', V.ravel()); s.me.update(); M_ = s.o.matrix_basis
        for o, i, off in s.it: o.location = Vector(s.h[i]) + Vector(off)
        return s
    def hold(s, o, i=1, off=(0, 0, 0)): o.parent = s.o; s.it.append((o, i, off)); o.location = Vector(s.h[i]) + Vector(off); return o
    def at(s, x, y, z): s.o.location = (x, y, z)
def walkp(u, a=.55, arms=1.):                                                        # шаг: u — фаза в циклах
    q = 2 * pi * u; f = math.sin(q); return dict(hip=(a * f, -a * f), knee=(max(0, -math.sin(q - .9)) * a * 1.5, max(0, math.sin(q - .9)) * a * 1.5), sh=(-.5 * a * f * arms, .5 * a * f * arms), el=(.35, .35), lean=.06, dz=-.025 * abs(f))
def digp(u):                                                                         # кирка: замах — удар
    v = u % 1; k = ss(v / .55) if v < .55 else 1 - ss((v - .55) / .16) if v < .71 else 0; return dict(lean=.62 - .55 * k, sh=(.75 + 1.75 * k, .85 + 1.75 * k), ab=(-.18, -.18), el=(.45 + .5 * k, .35 + .5 * k), hip=(.42, -.28), knee=(.42, .30), head=.10 - .25 * k, dz=-.055)
def pick(): d = img('pickw', 'medieval_wood', 1.5, (.9, .7, .5), .1, obj=True) if 'pickw' not in MT else MT['pickw']; MT['pickw'] = d; e = link(bpy.data.objects.new('pk', None)); b = set(sc.objects); rod((0, .35, -.05), (0, -.62, .12), .02, d); ir = _mat('ir', .45, (.16, .16, .17), 1)[0]; rod((0, -.60, .11), (0, -.72, -.20), .022, ir); rod((0, -.60, .11), (0, -.50, .40), .022, ir); [setattr(o, 'parent', e) for o in set(sc.objects) - b]; return e
_KN = []
def knights(n=10):                                                                    # фазы шага рыцаря — запечённые сетки, общие на всю армию
    if not _KN:
        for i in range(n): me = _man('guard')[0].copy(); tint_(me, 'guard', (1, 1, 1)); me.vertices.foreach_set('co', lbs('guard', **{**walkp(i / n, .5, .8), 'ab': (.16, .16)})[0].ravel()); me.update(); _KN.append(me)
    return _KN
class Army:                                                                          # колонна рыцарей; step(t, путь)
    def __init__(s, P, rz=0, seed=2):
        K = knights(); R = random.Random(seed); s.E = [(link(bpy.data.objects.new('kn', K[0])), x, y, R.random(), R.uniform(.96, 1.05)) for x, y in P]; s.rz = rz
        for o, x, y, p, k in s.E: o.scale = (k,) * 3; o.rotation_euler = (0, 0, rz + R.uniform(-.08, .08))
    def step(s, d, z=lambda x, y: H(x, y)):
        for o, x, y, p, k in s.E: X, Y = x + d * math.sin(s.rz), y - d * math.cos(s.rz); o.location = (X, Y, z(X, Y)); o.data = _KN[int((d / 1.35 + p) * len(_KN)) % len(_KN)]

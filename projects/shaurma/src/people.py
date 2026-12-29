from mathutils import Vector
"""Человек в пуховике: person(p, i, kind). kind: 'real' | 'toon'. Лицо к -Y, низ куртки z=0, рост куртки .72."""
from lib import *
import lib as L
SK = [(.62, .37, .27), (.70, .45, .34), (.50, .28, .18), (.74, .50, .39), (.42, .23, .14), (.66, .41, .29)]
CO = [(.62, .03, .03), (.02, .10, .42), (.75, .42, .02), (.03, .24, .12), (.015, .015, .02), (.55, .08, .30), (.03, .33, .42), (.40, .40, .42), (.62, .17, .02), (.20, .05, .33), (.55, .50, .40), (.10, .13, .16)]
CH = {}
def skin(c, k):
    key = ('sk', c, k)
    if key in CH: return CH[key]
    m = L.mat('skin', c, .42, sss=.18); n = m.node_tree; B = n.nodes['Principled BSDF']; tc = n.nodes.new('ShaderNodeTexCoord'); out = None
    # нос и щёки краснее: расстояние до точек в координатах головы
    pts = [((0, -.165, .255), .035, .9), ((.062, -.115, .235), .045, .6), ((-.062, -.115, .235), .045, .6)] if k == 'real' else [((0, -.18, .12), .045, .9), ((.08, -.13, .11), .05, .6), ((-.08, -.13, .11), .05, .6)]
    add = None
    for p, r, w in pts:
        d = n.nodes.new('ShaderNodeVectorMath'); d.operation = 'DISTANCE'; d.inputs[1].default_value = p; n.links.new(tc.outputs['Object'], d.inputs[0]); mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = 0; mr.inputs[2].default_value = r; mr.inputs[3].default_value = w; mr.inputs[4].default_value = 0; mr.interpolation_type = 'SMOOTHSTEP'; n.links.new(d.outputs['Value'], mr.inputs[0])
        if add: a = n.nodes.new('ShaderNodeMath'); a.use_clamp = True; n.links.new(add, a.inputs[0]); n.links.new(mr.outputs[0], a.inputs[1]); add = a.outputs[0]
        else: add = mr.outputs[0]
    x = n.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.inputs[6].default_value = (*c, 1); x.inputs[7].default_value = (min(c[0] * 1.15, .85), c[1] * .45, c[2] * .42, 1); n.links.new(add, x.inputs[0]); n.links.new(x.outputs[2], B.inputs['Base Color'])
    t = n.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 220; n.links.new(tc.outputs['Object'], t.inputs['Vector']); b = n.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .18; b.inputs['Distance'].default_value = .002; n.links.new(t.outputs[0], b.inputs['Height']); n.links.new(b.outputs[0], B.inputs['Normal']); CH[key] = m; return m
def mm(k, *a, **q):
    if k not in CH: CH[k] = L.mat(k, *a, **q)
    return CH[k]
def head(p, i, kind, rnd, look=(0, 0), lid=None, mouth=0):
    n = 'GEO-head_animation_realistic' if kind == 'real' else 'GEO-head_stylized'; R = L.base(n); H = R[n]; sk = skin(SK[rnd.randrange(len(SK))], kind); h = obj(H.data.copy(), p); h.data.materials.clear(); h.data.materials.append(sk); h.data.polygons.foreach_set('use_smooth', [True] * len(h.data.polygons)); s = h.modifiers.new('s', 'SUBSURF'); s.render_levels = 1; s.levels = 0
    r = .0185 if kind == 'real' else .037; hair = mm(f'hair{i % 3}', [(.03, .018, .01), (.10, .05, .02), (.22, .21, .20)][i % 3], .75)
    for sd in 'RL':
        e = next(o for k, o in R.items() if ('sclera.' if kind == 'real' else 'eye.') + sd in k); c = e.location - H.location; q = Vector((-look[0] * .5, -1, look[1] * .5)).normalized(); rot = q.to_track_quat('-Y', 'Z').to_euler()
        E_ = empty(h, c, rot); me('uv_sphere', mm('sclera', (.82, .78, .74), .12, coat=.6), E_, s=(r,) * 3, segments=24, ring_count=16)
        ir = [(.10, .05, .02), (.10, .20, .30), (.12, .16, .06)][i % 3]
        for a, col, z in ((.50, ir, .012), (.24, (.004, .004, .004), .022)): me('uv_sphere', mm(f'ir{col}', col, .08, coat=1), E_, (0, -r * (cos(a * 1.05) - .10 + z * 2), 0), s=(r * sin(a), r * .13, r * sin(a)), segments=20, ring_count=10)
        l = rnd.uniform(.12, .5) if lid is None else lid           # веко: 0 — закрыт, 1 — открыт
        d = me('uv_sphere', sk, h, c, (.42 - l * 1.15, 0, 0), (r * 1.09,) * 3, segments=24, ring_count=16); bm = __import__('bmesh').new(); bm.from_mesh(d.data); [bm.verts.remove(v) for v in list(bm.verts) if v.co.z < -.01]; bm.to_mesh(d.data); bm.free()
        x = 1 if sd == 'L' else -1; k = 1 if kind == 'real' else 1.5; tl = rnd.uniform(-.006, .006)
        tube([(c.x + x * a * k, c.y - b_ * k, c.z + (.030 if kind == 'real' else .052) + z_ + tl * j) for j, (a, b_, z_) in enumerate(((-.018, .026, 0), (-.004, .028, .004), (.012, .024, .004), (.026, .010, -.003)))], .0052 * k, hair, h, lambda t: .55 + .6 * sin(pi * min(1, t + .15)))
    if rnd.random() < .45:
        y, z = (-.147, .222) if kind == 'real' else (-.165, .075); k = 1 if kind == 'real' else 1.5
        for x in (-1, 1): tube([(x * a * k, y + b_ * k, z + c * k) for a, b_, c in ((.002, -.004, .002), (.014, -.004, .001), (.028, .008, -.006), (.036, .020, -.016))], .0085 * k, hair, h, lambda t: 1.1 - .85 * t)
    return h
HATS = [('hat7', 1.), ('hat2', .86), ('hat5', .72), ('hat3', 1.), ('hat9', 1.45), ('hat4c', .8)]
def hat(h, i, kind, k=None):
    k = (0, 1, 3, 5, 0, 3, 1)[i % 7] if k is None else k
    if k == 5: return
    f, hh = HATS[k]; d = glb(f'{LIB}/m/{f}.glb'); w = max(v.co.x for v in d.vertices) - min(v.co.x for v in d.vertices); W, z, y = (.215, .318, -.022) if kind == 'real' else (.285, .215, -.03)
    s = W / w * (1.0 if f != 'hat9' else 1.06); o = obj(d, h, (0, y, z - (.12 if f == 'hat9' else .0)), (.10 * (-1 if f == 'hat5' else 1), 0, pi if f == 'hat5' else 0), (s, s * 1.16, s)); return o
def person(p, i, kind='real', look=(0, 0), lid=None, tilt=0, turn=0, hk=None, col=None, jk=None):
    rnd = random.Random(i * 7 + 3); j = jk or ('jk2' if i % 5 else 'jk4x'); q = empty(p); c = col if col else CO[i % len(CO)]
    key = ('jk2', c)
    if key not in CH: CH[key] = recolor(glb(f'{LIB}/m/jk2.glb'), c, rnd.uniform(.28, .45))
    o = obj(CH[key], q, (0, 0, 0), (0, 0, 0), (.80, .98, .74)); o.name = 'jacket'; b = o.modifiers.new('puff', 'DISPLACE'); b.strength = .035; b.mid_level = 0
    s = 1.12 if kind == 'real' else 1.0; H = head(q, i, kind, rnd, look, lid); H.scale = (s,) * 3; H.location = (0, -.01, .60 if kind == 'real' else .67); H.rotation_euler = (tilt, rnd.uniform(-.1, .1), turn); hat(H, i, kind, hk); return q
# --- готовые головы из библиотек (heads/*.blend): CAST = список (имя, шапка|None); STYLE = None | 'clay' | 'knit'
CAST = []; STYLE = None; LH = {}
def load_head(n):
    if n in LH: return LH[n]
    with bpy.data.libraries.load(f'{LIB}/heads/{n}.blend') as (s, d): d.collections = list(s.collections)
    O = [o for o in d.collections[0].objects if o.type == 'MESH' and len(o.data.polygons)]; V = [o.matrix_world @ v.co for o in O for v in o.data.vertices]; lo = [min(v[k] for v in V) for k in range(3)]; hi = [max(v[k] for v in V) for k in range(3)]; LH[n] = (O, lo, hi)
    if n == 'rex':                                           # широкий рваный раструб шеи -> узкая шея под воротник
        import bmesh
        for o in O:
            if 'head' not in o.name and 'body' not in o.name: continue
            b = bmesh.new(); b.from_mesh(o.data); V_ = [v for v in b.verts if v.co.z < .14]; yc = sum(v.co.y for v in V_) / max(1, len(V_)); 
            for v in V_:
                k = min(1, (.14 - v.co.z) / .05); r = math.hypot(v.co.x, v.co.y - yc); R = .10 - .035 * k
                if r > R:
                    f = R / r; d = Vector((v.co.x * (f - 1), (v.co.y - yc) * (f - 1), -.03 * k)); v.co += d
                    for l in b.verts.layers.shape.values(): v[l] = v[l] + d
            b.to_mesh(o.data); b.free()
    if n in ('rex', 'snow'):                                 # снимок кожи не переехал в отдельный файл — своя кожа
        m = bump(L.mat('sk_' + n, {'rex': (.72, .30, .17), 'snow': (.20, .085, .045)}[n], .42, sss=.2), 60, .08, .004); [o.data.materials.__setitem__(j, m) for o in O if 'head' in o.name or 'body' in o.name for j in range(len(o.data.materials))]
    return LH[n]
SZ = {}
def lib_head(p, n, h=.46, turn=0, tilt=0):
    O, lo, hi = load_head(n); s = h * SZ.get(n, 1) / (hi[2] - lo[2]); r = empty(p, (0, 0, 0), (tilt, 0, turn), s); f = pi if n.startswith('av_') else 0; m = empty(r, (0, 0, 0), (0, 0, f)); cx, cy = (lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2
    for o in O: q = obj(o.data, m, (-cx, -cy, -lo[2])); q.name = o.name; q.data.polygons.foreach_set('use_smooth', [True] * len(q.data.polygons));
    return r
_old = person
def person(p, i, kind='toon', **k):
    if not CAST: print('ЛЕПНАЯ ГОЛОВА: автору не нравится, задай people.CAST (готовые лица)'); return _old(p, i, kind, **k)
    k.pop('hk', 0); q = _old(p, i, 'toon', hk=5, **k); H = next(c for c in q.children if c.name[:6] != 'jacket'); QQ.append((q, H.rotation_euler[2], H.rotation_euler[0]))
    for c in list(H.children_recursive) + [H]: bpy.data.objects.remove(c)
    e = empty(q, (0, 0, .60)); e.name = 'neck'; return q
QQ = []
def heads_on():                                              # рассадить головы: ближние к камере — без повторов подряд
    L.sc.view_layers[0].update(); c = L.sc.camera.matrix_world.translation if L.sc.camera else Vector((0, -4, 1.6)); QQ.sort(key=lambda x: (x[0].matrix_world.translation - c).length)
    for j, (q, t, tl) in enumerate(QQ):
        ea = q.name[:5] == 'eater'; h = lib_head(next(o for o in q.children if o.name[:4] == 'neck'), 'phil' if ea else CAST[j % len(CAST)][0], turn=0 if ea else t, tilt=0 if ea else tl); h.location.z = -.07 if CAST[j % len(CAST)][0][:3] == 'mh_' else -.10 if CAST[j % len(CAST)][0] == 'rex' and SZ else 0          # у рекса рваный край шеи: прячем в воротник
    QQ.clear()

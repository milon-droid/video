"""Настоящий центр Алматы: дома, улицы, газоны, деревья — OpenStreetMap (ODbL), горы — рельеф AWS Terrain Tiles.
Начало — центр площади Республики, +x на запад, +y на юг (к горам), метры. SHOTS=… python3 film.py … gorod_blend собирает $B/gorod/gorod.blend один раз."""
import json
from PIL import Image as _I
GD = f'{B}/gorod'; LA, LO = 43.23891, 76.94525; KX, KY = 111320 * math.cos(math.radians(LA)), 111132
geo = lambda p: (-(p['lon'] - LO) * KX, -(p['lat'] - LA) * KY)
CEN = (-13, 41); RZ = .087; KOP = (-228.5, -289)                       # монумент = центр башни; настоящая копия
def meshnp(n, V, F, mats_, mi=None, uv=None, smooth=False):
    V, F = np.asarray(V, 'f4'), np.asarray(F, 'i4'); me = bpy.data.meshes.new(n); k = F.shape[1]; me.vertices.add(len(V)); me.vertices.foreach_set('co', V.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index', F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start', np.arange(len(F)) * k)
    [me.materials.append(m) for m in mats_]
    if mi is not None: me.polygons.foreach_set('material_index', np.asarray(mi, 'i4'))
    if uv is not None: l = me.uv_layers.new(); l.data.foreach_set('uv', np.asarray(uv, 'f4')[F.ravel()].ravel())
    me.polygons.foreach_set('use_smooth', np.full(len(F), smooth)); me.update(calc_edges=True); return link(bpy.data.objects.new(n, me))
class Korob:                                                          # много коробок вдоль стен: (начало, направление, u0,u1, v0,v1, z0,z1, материал); v — наружу
    def __init__(s): s.b = []
    def add(s, o, d, u0, u1, v0, v1, z0, z1, m): s.b.append((*o, *d, u0, u1, v0, v1, z0, z1, m))
    def mesh(s, n, mats_):
        A_ = np.array(s.b, 'f8'); o, d = A_[:, :2], A_[:, 2:4]; nr = np.stack([d[:, 1], -d[:, 0]], 1); V = []
        for z in (8, 9):
            for u, v in ((4, 6), (5, 6), (5, 7), (4, 7)): V.append(np.concatenate([o + d * A_[:, [u]] + nr * A_[:, [v]], A_[:, [z]]], 1))
        V = np.stack(V, 1).reshape(-1, 3); q = np.arange(len(A_))[:, None] * 8; F = np.concatenate([q + np.array(f) for f in ((3, 2, 6, 7), (2, 1, 5, 6), (0, 3, 7, 4), (4, 7, 6, 5), (1, 0, 4, 5), (0, 1, 2, 3))]); return meshnp(n, V, F, mats_, np.tile(A_[:, 10], 6))
def _ar(q): a = np.array(q); return .5 * float(np.sum(a[:-1, 0] * a[1:, 1] - a[1:, 0] * a[:-1, 1]))
def ploskie(polys, z, m, n):                                         # плоские участки любой формы
    from mathutils.geometry import tessellate_polygon as tp; V, F = [], []
    for q in polys:
        q = q[:-1] if q[0] == q[-1] else q
        if len(q) < 3: continue
        for t in tp([[Vector((*p, 0)) for p in q]]): a = [len(V) + i for i in t]; F.append(a if (Vector((*q[t[1]], 0)) - Vector((*q[t[0]], 0))).cross(Vector((*q[t[2]], 0)) - Vector((*q[t[0]], 0))).z > 0 else a[::-1])
        V += [(*p, z) for p in q]
    return meshnp(n, V, F, [m])
def lenta(L, w, z, V, F, off=0.):                                     # полоса дороги вдоль ломаной
    P = [np.array(p, float) for i, p in enumerate(L) if i == 0 or math.dist(p, L[i - 1]) > .3]
    if len(P) < 2: return
    k = len(V)
    for i, p in enumerate(P):
        a = P[max(i - 1, 0)]; b = P[min(i + 1, len(P) - 1)]; d1 = (p - a) if i else (b - p); d2 = (b - p) if i < len(P) - 1 else (p - a); d1 = d1 / np.linalg.norm(d1); d2 = d2 / np.linalg.norm(d2); t = d1 + d2; t = t / max(np.linalg.norm(t), .2); n_ = np.array([-t[1], t[0]]); c = 1 / max(float(n_ @ np.array([-d1[1], d1[0]])), .6)
        V += [(*(p + n_ * (off - w / 2) * c), z), (*(p + n_ * (off + w / 2) * c), z)]
        if i: F.append((k + 2 * i - 2, k + 2 * i, k + 2 * i + 1, k + 2 * i - 1)[::-1])
def fas_uv(n, wall, glass, pu, pz, x, z):                             # дальние дома: сетка окон по развёртке стены
    m = fasad(n, wall, glass, pu, pz, x, z); T = m.node_tree; N, L = T.nodes, T.links; s = next(q for q in N if q.type == 'SEPXYZ' and q.inputs[0].links[0].from_socket.name == 'Position'); uv = N.new('ShaderNodeUVMap'); L.new(uv.outputs[0], s.inputs[0]); a = next(q for q in N if q.type == 'MATH' and q.operation == 'ADD'); L.remove(a.inputs[1].links[0]); a.inputs[1].default_value = 0; L.new(s.outputs[1], next(q for q in N if q.type == 'MATH' and q.operation == 'DIVIDE' and abs(q.inputs[1].default_value - pz) < 1e-4).inputs[0]); return m
def mat_doma():
    k = lambda n, c, r=.85, me=0, b=.25: dal(mt(n, c, r, 0, me, b, .7, .03), a=300, b=9000, k=.8)
    return [k('st_belaya', (.66, .63, .56)), k('st_bezh', (.60, .50, .36)), k('st_kirp', (.38, .20, .13)), k('st_seraya', (.47, .47, .45)), k('st_zhelt', (.66, .53, .29)), k('steklo_', (.045, .07, .095), .08, .35, 0), k('rama', (.80, .79, .75), .5, 0, 0), k('krysha', (.24, .23, .22), .95), k('balkon', (.50, .42, .30)), k('biruza', (.06, .36, .40), .4), k('kond', (.72, .72, .70), .5), k('cokol_', (.30, .28, .26)), k('lenta_', (.02, .19, .50), .5), k('zhest', (.33, .12, .08), .6)]
def dom_panel(K, R, q, h, lv, wall):                                  # панельная пятиэтажка: окна с рамами, балконы, кондиционеры, козырьки
    n = len(q) - 1; fh = (h - 1.2) / lv; bal = R.choice((3, 4, 5)); gl = R.random() < .6
    for i in range(n):
        a, b = np.array(q[i]), np.array(q[i + 1]); L_ = float(np.linalg.norm(b - a))
        if L_ < .5: continue
        d = (b - a) / L_; o = tuple(a); d = tuple(d); K.add(o, d, 0, L_, -.35, 0, 0, h, wall); K.add(o, d, 0, L_, -.3, .07, 0, .9, 11); K.add(o, d, -.1, L_ + .1, -.35, .22, h - .28, h + .35, 6 if wall else 3)
        if L_ < 4: continue
        c = max(1, round(L_ / 3.1)); w = L_ / c
        for j in range(c):
            pod = L_ > 25 and j % 8 == 3
            for f in range(lv):
                z = 1.15 + f * fh; u = (j + .5) * w; W_ = 1.55 if j % 2 else 1.25
                if f == 0 and pod: K.add(o, d, u - .8, u + .8, -.05, .03, .2, 2.4, 11); K.add(o, d, u - 1.4, u + 1.4, 0, 1.5, 2.6, 2.8, 3); continue
                z0 = z + .75 + (fh / 2 if pod else 0); z1 = min(z0 + 1.45, h - .5); K.add(o, d, u - W_ / 2, u + W_ / 2, -.05, .012, z0, z1, 5)
                for s0, s1, y0, y1 in ((-W_ / 2 - .06, -W_ / 2 + .05, z0, z1), (W_ / 2 - .05, W_ / 2 + .06, z0, z1), (-W_ / 2, W_ / 2, z1 - .07, z1 + .05), (-.03 + W_ * .16, .04 + W_ * .16, z0, z1)): K.add(o, d, u + s0, u + s1, 0, .06, y0, y1, 6)
                K.add(o, d, u - W_ / 2 - .1, u + W_ / 2 + .1, 0, .16, z0 - .08, z0, 10)
                if f and L_ > 14 and j % bal == 1 and not pod:
                    p = R.random(); K.add(o, d, u - w * .48, u + w * .48, 0, 1.15, z - .15, z, 3); K.add(o, d, u - w * .48, u + w * .48, 1.08, 1.16, z, z + 1.05, R.choice((8, 8, 0, 9, 4)) if p < .5 else 8); [K.add(o, d, u + s * w * .48 - .04, u + s * w * .48 + .04, 0, 1.12, z, z + 1.05, 8) for s in (-1, 1)]
                    if gl and p < .72: K.add(o, d, u - w * .47, u + w * .47, .1, 1.1, z + 1.08, z + fh - .35, 5); [K.add(o, d, u + s * w * .47 - .04, u + s * w * .47 + .04, .1, 1.15, z + 1.05, z + fh - .3, 6) for s in (-1, -.33, .33, 1)]; K.add(o, d, u - w * .5, u + w * .5, 0, 1.2, z + fh - .35, z + fh - .28, 6)
                elif R.random() < .13: K.add(o, d, u + W_ / 2 + .12, u + W_ / 2 + .8, 0, .32, z0 - .1, z0 + .45, 10)
def dom_plosh(K, q, h):                                               # белые здания площади: рёбра, тёмные полосы окон, арки внизу, глухой верх с синей лентой
    for i in range(len(q) - 1):
        a, b = np.array(q[i]), np.array(q[i + 1]); L_ = float(np.linalg.norm(b - a))
        if L_ < .5: continue
        d = tuple((b - a) / L_); o = tuple(a); K.add(o, d, 0, L_, -1.4, -.9, 0, h, 0); K.add(o, d, 0, L_, -.9, .5, h - 5.6, h - 3.0, 0); K.add(o, d, 0, L_, -.9, .1, h - 3.0, h + .6, 0); K.add(o, d, 0, L_, -.9, .55, 6.2, 7.0, 0)
        if L_ < 5: K.add(o, d, 0, L_, -.9, .0, 0, h, 0); continue
        if L_ > 60: K.add(o, d, 2, L_ - 2, .5, .56, h - 5.4, h - 3.3, 12)
        c = round(L_ / 3.0); w = L_ / c
        for j in range(c + 1): K.add(o, d, j * w - .28, j * w + .28, -.9, .45, 7, h - 5.6, 0)
        lv = round((h - 12.6) / 3.3); fh = (h - 12.6) / lv
        for j in range(c):
            K.add(o, d, j * w + .28, (j + 1) * w - .28, -.9, -.55, 7, h - 5.6, 5); K.add(o, d, j * w + w / 2 - .05, j * w + w / 2 + .05, -.6, -.45, 7, h - 5.6, 6)
            for f in range(lv): K.add(o, d, j * w + .28, (j + 1) * w - .28, -.6, -.3, 7 + f * fh, 7 + f * fh + .95, 9 if (j * 7 + f * 3) % 5 == 0 else 0)
            if (j * 13) % 7 == 0: K.add(o, d, j * w + .6, j * w + 1.4, -.5, .1, 7.3, 7.9, 10)
        g = max(1, round(L_ / 6)); w = L_ / g
        for j in range(g):                                             # арки
            K.add(o, d, j * w, j * w + .9, -.9, .35, 0, 6.2, 0); K.add(o, d, (j + 1) * w - .9, (j + 1) * w, -.9, .35, 0, 6.2, 0); K.add(o, d, j * w + .9, (j + 1) * w - .9, -.95, -.8, 0, 6.2, 5); r = w / 2 - .9; u = (j + .5) * w
            for e in range(8): x0, x1 = -r + 2 * r * e / 8, -r + 2 * r * (e + 1) / 8; xm = max(abs(x0), abs(x1)); K.add(o, d, u + x0, u + x1, -.8, .3, 3.0 + math.sqrt(max(r * r - xm * xm, 0)) * 1.1, 6.2, 0)
def dom_steklo(K, q, h, m=5):
    for i in range(len(q) - 1):
        a, b = np.array(q[i]), np.array(q[i + 1]); L_ = float(np.linalg.norm(b - a))
        if L_ < .5: continue
        d = tuple((b - a) / L_); o = tuple(a); K.add(o, d, 0, L_, -.35, 0, 0, h, 5); K.add(o, d, 0, L_, 0, .3, h - .8, h + .4, 0); c = max(1, round(L_ / 1.8)); [K.add(o, d, j * L_ / c - .05, j * L_ / c + .05, 0, .13, 0, h, 6 if j % 4 else 0) for j in range(c + 1)]; [K.add(o, d, 0, L_, 0, .08 if f % 1 else .1, f * 3.4 - .35, f * 3.4, 0) for f in range(1, int(h / 3.4) + 1)]
SIDE = []                                                             # места деревьев и фонарей
def gorod_blend():
    R = random.Random(7); E = json.load(open(f'{GD}/osm.json'))['elements']; big()
    for m in TR['far'][0].materials:
        if 'leaves' in m.name:
            T = m.node_tree
            for b in [n for n in T.nodes if n.type == 'BSDF_PRINCIPLED' and n.inputs['Base Color'].links]: q = b.inputs['Base Color'].links[0].from_socket; g = T.nodes.new('ShaderNodeVectorMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = (.95, 1.75, .95); T.links.new(q, g.inputs[0]); T.links.new(g.outputs[0], b.inputs['Base Color'])
    K = Korob(); M_ = mat_doma(); KR = []; DV, DF, DU, DM = [], [], [], []; b0 = set(sc.objects)
    FF = [dal(fas_uv(f'du{i}', *p), a=300, b=9000, k=.8) for i, p in enumerate((((.62, .58, .50), (.05, .07, .09), 3.1, 3.0, (.26, .74), (.30, .80)), ((.60, .50, .36), (.05, .07, .09), 3.2, 3.0, (.24, .72), (.30, .78)), ((.40, .24, .17), (.05, .06, .08), 3.0, 3.1, (.28, .74), (.28, .80)), ((.50, .52, .53), (.05, .09, .13), 2.4, 3.4, (.06, .94), (.16, .92))))]
    def dom(q, t, big_=False):
        q = [tuple(p) for p in q]; q = q if q[0] == q[-1] else q + [q[0]]; q = q if _ar(q) > 0 else q[::-1]; q = [p for i, p in enumerate(q) if i == 0 or math.dist(p, q[i - 1]) > .4]
        if len(q) < 4: return
        ar = abs(_ar(q)); cx, cy = np.mean(q[:-1], 0); r = math.hypot(cx, cy)
        if ar < 25 or (math.hypot(cx - CEN[0], cy - CEN[1]) < 95 and ar < 1300 and cy < 140 and ar < 2000 and not (abs(cx) > 100)) : return
        w, d = np.ptp(np.array(q), axis=0); pl = ar > 2500 and abs(cx) > 90 and abs(cx) < 170 and -60 < cy < 20; tw = abs(cx) < 70 and -95 < cy < -55
        lv = int(float(t.get('building:levels') or 0)) or (12 if tw else 5 if ar > 1500 else R.choice((3, 4, 5)) if ar > 350 else R.choice((1, 2))); h = float((t.get('height') or '0').split()[0] or 0) or lv * 3.05 + 1.2; KR.append((q, h))
        if r < 520 or math.hypot(cx - KOP[0], cy - KOP[1]) < 260:
            if pl: KR.pop(); KR.append((q, 27.)); dom_plosh(K, q, 27.)
            elif lv >= 2 and h / lv > 2.4: (dom_steklo if 'Бизнес' in t.get('name', '') or 'Nur' in t.get('name', '') else lambda K, q, h: dom_panel(K, R, q, h, lv, 0 if tw else R.choice((0, 1, 1, 2, 3, 4))))(K, q, h)
            else: dom_panel(K, R, q, max(h, 3.4), 1, R.choice((0, 1, 3)))
            for _ in range(int(ar / 260) + 1): p = q[R.randrange(len(q) - 1)]; u = R.uniform(.3, .8); x, y = p[0] + (cx - p[0]) * u, p[1] + (cy - p[1]) * u; hh = KR[-1][1]; K.add((x, y), (math.cos(RZ), math.sin(RZ)), -1.2, 1.2, -.9, .9, hh, hh + R.uniform(1, 2.6), R.choice((3, 2, 10)))
        else:
            s = 0.; m = R.randrange(4)
            for i in range(len(q) - 1): a, b = q[i], q[i + 1]; L_ = math.dist(a, b); k = len(DV); DV.extend([(*a, 0), (*b, 0), (*b, h), (*a, h)]); DU.extend([(s, 0), (s + L_, 0), (s + L_, h), (s, h)]); s += round(L_ / 3.1) * 3.1; DF.append((k, k + 1, k + 2, k + 3)); DM.append(m)
    ROAD = {'primary': 22, 'secondary': 11, 'tertiary': 9, 'residential': 7, 'service': 4.2, 'secondary_link': 7, 'tertiary_link': 6, 'primary_link': 7, 'pedestrian': 6}; RV, RF, SV, SF, PV, PF, MV, MF = [[] for _ in range(8)]; GRS = []; tr = []; OB = []; WAYS = []
    for e in E:
        t = e.get('tags', {}); g = e.get('geometry')
        if e['type'] == 'node' and t.get('natural') == 'tree': tr.append(geo(e)); continue
        if 'building' in t:
            if g: dom([geo(p) for p in g], t)
            for m in e.get('members', []):
                if m.get('role') == 'outer' and m.get('geometry') and m['geometry'][0] == m['geometry'][-1]: dom([geo(p) for p in m['geometry']], t)
            continue
        if not g: continue
        L = [geo(p) for p in g]; k = t.get('highway')
        if k in ROAD and t.get('area') != 'yes':
            w = ROAD[k]; w = max(w, float(t.get('lanes', 0) or 0) * 3.4) if k[0] in 'pst' and k != 'service' and k != 'pedestrian' else w
            if k == 'pedestrian': lenta(L, w, .031 + (len(PV) % 41) * .0003, PV, PF); continue
            zi = (len(WAYS) * 7 + len(RV)) % 37 * .0006; lenta(L, w, .06 + zi, RV, RF); lenta(L, w + .9, .036 + zi * .3, SV, SF)
            if w >= 9: lenta(L, w + 8, .0292 + (len(PV) % 5) * .0002, PV, PF); WAYS.append((L, w, t.get('oneway') == 'yes')); nl = max(2, round(w / 3.4)); [razm(L, (i - nl / 2) * w / nl, MV, MF, solid=(i in (0, nl))) for i in range(nl + 1)]
        elif k in ('footway', 'path', 'cycleway', 'steps'): lenta(L, 2.4, .031 + (len(PV) % 41) * .0003, PV, PF)
        elif t.get('place') == 'square' and 'спублик' in t.get('name', ''): PL = L
        elif ('landuse' in t or t.get('leisure') == 'park') and L[0] == L[-1]: GRS.append(L)
    asfalt = dal(mt('asfalt', (.060, .061, .065), .88, 0, 0, .35, 9, .02), a=300, b=9000, k=.8); bord = dal(mt('bordur', (.42, .40, .37), .9), a=300, b=9000, k=.8); plit = dal(plitka(), a=300, b=9000, k=.8); bel = dal(mt('razmetka', (.78, .78, .74), .7), a=300, b=9000, k=.8)
    meshnp('dor', RV, RF, [asfalt]); meshnp('bor', SV, SF, [bord]); meshnp('tro', PV, PF, [plit]); meshnp('raz', MV, MF, [bel]); gz = dal(gmat('gazon', 'leafy_grass', (.040, .072, .018), (.085, .115, .030), .25), a=300, b=9000, k=.8); ploskie(GRS, .03, gz, 'gaz'); ploskie([[(p[0], p[1]) for p in PL]], .028, plit, 'plosh')
    zm = dal(gmat('dvor', 'leafy_grass', (.045, .072, .020), (.085, .105, .040), .12), a=300, b=9000, k=.8); mesh('zem', [(-3000, -2500, 0), (3000, -2500, 0), (3000, 5200, 0), (-3000, 5200, 0)], [(0, 1, 2, 3)], zm, False)
    K.mesh('doma', M_); meshnp('dal', DV, DF, FF, DM, DU); by = {}
    for q, h in KR: by.setdefault(round(h, 2), []).append(q)
    KM = [dal(mt(f'kry{i}', c, .85, 0, 0, .3, .5, .03), a=300, b=9000, k=.8) for i, c in enumerate(((.15, .15, .15), (.26, .10, .06), (.20, .18, .16), (.09, .13, .12)))]
    for h, qs in by.items(): [ploskie(qs[i::4], h - .02, KM[i], 'kr') for i in range(4) if qs[i::4]]
    # деревья: по карте, вдоль улиц и на газонах; не на дорогах и не под башней
    from mathutils.kdtree import KDTree as KD
    rd = [(x, y, w / 2) for L, w, _ in WAYS for a, b in zip(L[:-1], L[1:]) for u in np.linspace(0, 1, max(2, int(math.dist(a, b) / 4))) for x, y in [(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u)]]; kd = KD(len(rd)); [kd.insert((x, y, 0), i) for i, (x, y, w) in enumerate(rd)]; kd.balance(); bx = [(*np.min(q, 0), *np.max(q, 0)) for q, h in KR]; bxa = np.array(bx)
    def ok(x, y, gap=1.5):
        c, i, d = kd.find((x, y, 0)); u, v = x - CEN[0], y - CEN[1]
        return d > rd[i][2] + gap and not (abs(u) < 82 and abs(v) < 82) and not (abs(x) < 95 and -45 < y < 60) and not np.any((bxa[:, 0] - 1.5 < x) & (bxa[:, 2] + 1.5 > x) & (bxa[:, 1] - 1.5 < y) & (bxa[:, 3] + 1.5 > y))
    for L, w, _ in WAYS:
        for a, b in zip(L[:-1], L[1:]):
            l = math.dist(a, b); d = ((b[0] - a[0]) / max(l, .1), (b[1] - a[1]) / max(l, .1))
            for i in range(int(l / 8)):
                for s in (-1, 1): u = (i + R.random() * .6) * 8; tr.append((a[0] + d[0] * u - d[1] * s * (w / 2 + 3.2), a[1] + d[1] * u + d[0] * s * (w / 2 + 3.2)))
    for L in GRS:
        a = np.array(L); lo, hi = a.min(0), a.max(0); n = min(int(np.prod(hi - lo) / 110), 700); tr += [(R.uniform(lo[0], hi[0]), R.uniform(lo[1], hi[1])) for _ in range(n)]
    for q, h in KR:                                                    # дворы
        for _ in range(7): p = q[R.randrange(len(q) - 1)]; w_ = q[R.randrange(len(q) - 1)]; u = R.random(); tr.append((p[0] + (w_[0] - p[0]) * u + R.uniform(-15, 15), p[1] + (w_[1] - p[1]) * u + R.uniform(-15, 15)))
    T_ = [p for p in tr if ok(*p)]; R.shuffle(T_); sp = elka(); cell = set(); nT = 0; KU = [[], []]
    for x, y in T_:
        c = (round(x / 5), round(y / 5))
        if c in cell: continue
        cell.add(c); r = math.hypot(x, y); nT += 1
        if y > 95 and R.random() < .45: KU[1].append((x, y, R.uniform(.7, 1.25), R.uniform(0, 6.28)))
        else: KU[0].append((x, y, R.uniform(8, 15) / TR['far'][1], R.uniform(0, 6.28)))
    # южнее карты город продолжается до предгорий: простые дома и деревья
    Q_ = R.uniform; FV, FF2, FU, FM = [], [], [], []
    for _ in range(3400):
        x, y = Q_(-5200, 5200), Q_(1380, 4100) if R.random() < .72 else Q_(-300, 1400)
        if y < 1400 and -1290 < x < 1190: continue
        w, d, h = Q_(12, 60), Q_(10, 16), R.choice((4, 6, 6, 9, 15, 15, 27, 30)); w, d = (w, d) if R.random() < .5 else (d, w); c_, s_ = math.cos(RZ), math.sin(RZ); q = [(x + u * w * c_ - v * d * s_, y + u * w * s_ + v * d * c_) for u, v in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]; m = R.randrange(4)
        for i in range(4): p, z = q[i], q[(i + 1) % 4]; l = math.dist(p, z); k = len(FV); FV += [(*p, 0), (*z, 0), (*z, h), (*p, h)]; FU += [(0, 0), (l, 0), (l, h), (0, h)]; FF2.append((k, k + 1, k + 2, k + 3)); FM.append(m)
        k = len(FV); FV += [(*p, h) for p in q]; FU += [(0, 0)] * 4; FF2.append((k, k + 1, k + 2, k + 3)); FM.append(4)
    meshnp('yug', FV, FF2, FF + [M_[7]], FM, FU)
    for _ in range(16000):
        x, y = Q_(-5200, 5200), 1380 + 3000 * R.random() ** 1.3 if R.random() < .8 else Q_(-300, 1400)
        if y < 1400 and -1290 < x < 1190: continue
        KU[0].append((x, y, Q_(9, 17) / TR['far'][1], Q_(0, 6.28)))
    for n_, me, L in (('t0', TR['far'][0], KU[0]), ('t1', sp, KU[1])):            # одно дерево на точку: размножение по граням
        V = []
        for x, y, s, r in L: c_, s_ = math.cos(r) * s / 2, math.sin(r) * s / 2; V += [(x + u * c_ - v * s_, y + u * s_ + v * c_, 0) for u, v in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
        o = meshnp(n_, V, np.arange(len(V)).reshape(-1, 4), [zm]); o.instance_type = 'FACES'; o.use_instance_faces_scale = True; o.show_instancer_for_render = False; q = link(bpy.data.objects.new(n_ + 'd', me)); q.parent = o
    json.dump(dict(ways=[(L, w, o) for L, w, o in WAYS]), open(f'{GD}/ways.json', 'w'))
    N_ = [o for o in sc.objects if o not in b0]; bpy.data.libraries.write(f'{GD}/gorod.blend', set(N_), fake_user=True); print('ГОРОД', len(N_), 'коробок', len(K.b), 'домов', len(KR), 'деревьев', nT, flush=True)
def razm(L, off, V, F, solid=False):
    P = [np.array(p, float) for p in L]
    if solid: lenta(L, .14, .095, V, F, off * .97); return
    c = 0.
    for a, b in zip(P[:-1], P[1:]):
        l = float(np.linalg.norm(b - a))
        if l < .5: continue
        d = (b - a) / l; n = np.array([-d[1], d[0]]); u = -c
        while u < l:
            u0, u1 = max(u, 0), min(u + 3, l)
            if u1 > u0: k = len(V); V.extend([(*(a + d * u_ + n * (off + s * .07)), .095) for u_, s in ((u0, -1), (u1, -1), (u1, 1), (u0, 1))]); F.append((k, k + 1, k + 2, k + 3))
            u += 9
        c = (c + l) % 9
def plitka():                                                        # гранитные плиты со швами
    m, T, b = _mat('plitka', .8); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, -RZ); L.new(g.outputs['Position'], mp.inputs[0]); q = N.new('ShaderNodeTexBrick'); q.offset = .5; q.inputs['Color1'].default_value = (.40, .37, .34, 1); q.inputs['Color2'].default_value = (.32, .30, .285, 1); q.inputs['Mortar'].default_value = (.14, .13, .12, 1); q.inputs['Scale'].default_value = 1.; q.inputs['Mortar Size'].default_value = .012; q.inputs['Brick Width'].default_value = 1.2; q.inputs['Row Height'].default_value = .6; L.new(mp.outputs[0], q.inputs['Vector']); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .15; ns.inputs['Detail'].default_value = 9; L.new(g.outputs['Position'], ns.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = .72; r.inputs[4].default_value = 1.15; L.new(ns.outputs[0], r.inputs[0]); s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; L.new(q.outputs[0], s.inputs[0]); L.new(r.outputs[0], s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color']); return m
def elka():                                                           # тянь-шаньская ель: узкая, ветви ярусами
    R = random.Random(3); V, F, mi = [], [], []; H_ = 14.
    for j in range(46):
        z = .8 + (H_ - 1.) * j / 46; r = 2.1 * (1 - j / 46) ** .8 + .15
        for i in range(max(5, int(13 * (1 - j / 60)))):
            a = R.uniform(0, 6.283); l = r * R.uniform(.75, 1.12); w = .30 + .16 * l; c, s = math.cos(a), math.sin(a); k = len(V)
            for u, ww, dz in ((.05, .5, .15), (.55, 1, -.12), (1., .12, -.45)): V += [(c * l * u - s * w * ww, s * l * u + c * w * ww, z + dz * (1 + l * .3) - .12), (c * l * u, s * l * u, z + dz * (1 + l * .3)), (c * l * u + s * w * ww, s * l * u - c * w * ww, z + dz * (1 + l * .3) - .12)]
            for q in (0, 3): F += [(k + q, k + q + 1, k + q + 4, k + q + 3), (k + q + 1, k + q + 2, k + q + 5, k + q + 4)]
    m = dal(mt('hvoya', (.022, .050, .028), .9, 0, 0, 0), a=300, b=9000, k=.8); o = meshnp('elka', V, F, [m]); C.objects.unlink(o); return o.data
def dem(hz=.62, zk=1.3):                                              # настоящие горы: высоты по плиткам, снег выше 3000 м, ельник на склонах
    f = f'{GD}/dem.npy'
    if not os.path.exists(f):
        A_ = np.concatenate([np.concatenate([(lambda q: q[..., 0] * 256. + q[..., 1] + q[..., 2] / 256. - 32768)(np.asarray(_I.open(f'{GD}/t_{x}_{y}.png').convert('RGB'), float)) for y in range(1500, 1506)], 0) for x in range(2921, 2926)], 1); np.save(f, A_[::3, ::3].astype('f4'))
    A_ = np.load(f); h, w = A_.shape; n = 4096 * 256 / 3; X = (np.arange(w) + 2921 * 256 / 3) / n; Y = (np.arange(h) + 1500 * 256 / 3) / n; lon = X * 360 - 180; lat = np.degrees(np.arctan(np.sinh(np.pi * (1 - 2 * Y)))); x = -(lon - LO) * KX; y = -(lat - LA) * KY; j0 = int(np.argmax(y > 1500)); y, A_ = y[j0:], A_[j0:]; h = len(y); gx, gy = np.meshgrid(x, y); k = np.clip((gy - 3300) / 3200, 0, 1); z = (A_ - 850) * zk * k - 6 * (1 - k) - 1; V = np.stack([gx, gy, z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(w - 1), np.arange(h - 1)); q = (j * w + i).ravel()
    m, T, b = _mat('gory', .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], s.inputs[0]); s2 = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], s2.inputs[0]); ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = .0022; ns.inputs['Detail'].default_value = 10; L.new(g.outputs['Position'], ns.inputs['Vector'])
    a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 1 / (3700 * zk); L.new(s.outputs[2], a.inputs[0]); c = N.new('ShaderNodeMath'); c.operation = 'MULTIPLY_ADD'; c.inputs[1].default_value = .42; c.inputs[2].default_value = -.21; L.new(ns.outputs[0], c.inputs[0]); d = N.new('ShaderNodeMath'); d.operation = 'MULTIPLY_ADD'; d.inputs[1].default_value = .22; d.inputs[2].default_value = -.17; L.new(s2.outputs[2], d.inputs[0]); e = N.new('ShaderNodeMath'); L.new(c.outputs[0], e.inputs[0]); L.new(d.outputs[0], e.inputs[1]); L.new(e.outputs[0], a.inputs[2])
    r = N.new('ShaderNodeValToRGB'); el = r.color_ramp.elements; el[0].position, el[0].color = .03, (.10, .11, .04, 1); el[1].position, el[1].color = .66, (.90, .92, .96, 1)
    for p, col in ((.16, (.05, .075, .03, 1)), (.34, (.025, .045, .025, 1)), (.44, (.12, .115, .085, 1)), (.55, (.20, .185, .165, 1))): z_ = el.new(p); z_.color = col
    L.new(a.outputs[0], r.inputs[0]); L.new(r.outputs[0], b.inputs['Base Color']); hazy(m, (.48, .63, .88), 1500, 30000, hz); return meshnp('gory', V, np.stack([q, q + 1, q + w + 1, q + w], 1), [m], smooth=True)
@shot
def gorod_sbor(): gorod_blend(); sys.stdout.flush(); os._exit(0)
def city(hz=.62, traffic=True):                                       # поставить готовый город
    with bpy.data.libraries.load(f'{GD}/gorod.blend') as (f, t): t.objects = f.objects
    [link(o) for o in t.objects if o]; dem(hz)
    for o in t.objects:                                               # дорожки лежали точно друг на друге → чёрные пятна на пересечениях: развести по высоте на доли миллиметра
        if o and o.type == 'MESH' and o.name.split('.')[0] in ('tro', 'dor', 'bor') and not o.data.get('razved'):
            me = o.data; n = len(me.vertices); z = np.empty(n * 3, 'f4'); me.vertices.foreach_get('co', z); li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); lt = np.empty(len(me.polygons), 'i4'); me.polygons.foreach_get('loop_total', lt); q = np.repeat(np.arange(len(lt)), lt); d_ = np.zeros(n); d_[li] = (q * 7919 % 97) * .00006; z[2::3] += d_; me.vertices.foreach_set('co', z); me.update(); me['razved'] = 1

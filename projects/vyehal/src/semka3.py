"""Съёмка v3: python3 semka3.py <план> --f 0-30[:шаг] [--w 576 --spp 6 --th 2] --out папка. Ключевые 12 к/с; сцены и герои из kadr3, движение из kesh3; одинаковые кадры копируются."""
import sys, os, argparse, time, shutil; import kadr3 as K, kadr4; from kadr3 import *; from vremya3 import *
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a)))); bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x)); mix = lambda a, b, k: a + (b - a) * k
KADR = dict(hrap='s1', kap='s23', glaz='s4', kom='s5', pol='s6', shch='v1', dush='v2', kart='k1', got='d1', dver='d2p', lico='d3', rkom='rkom', ptica='ptica', tv='tv'); DUR = DUR | dict(ptica=1.5, tv=2.); N = N | dict(ptica=18, tv=24); GEN = {}
def lovi(n):                                                     # запоминаем, что создали помощники сцены, чтобы двигать это вместе с героем
    f = getattr(K, n)
    def g(*a, **k): b = set(L.sc.objects); r = f(*a, **k); GEN.setdefault(n, []).append((r, a, [o for o in L.sc.objects if o not in b])); return r
    setattr(K, n, g)
[lovi(n) for n in ('geroi', 'ruka_tel', 'tube', 'pena', 'kaplya', 'slyuna', 'na_polu', 'cam', 'shapka', 'spit', 'podushka_f')]; [setattr(kadr4, n, getattr(K, n)) for n in ('geroi', 'ruka_tel', 'tube', 'kaplya', 'na_polu', 'cam', 'spit', 'podushka_f')]
class Kto:                                                       # герой из кэша вершин: поза, телефон у уха, волосы под телефоном
    def __init__(s, p, who, g):
        z = np.load(f'{LIB}/kesh3/{p}_{who}.npz'); s.v, s.ix = z['v'], z['ix']; s.pt = [eval(x) for x in z['pt']]; s.e = g[0][0]; s.pt0 = g[0][1]; O = {o.name.split('.0')[0]: o for o in g[0][4]}; s.o = []; i = 0; s.tel = None; s.E0 = s.e.matrix_world.copy()
        for q in z['nm']:
            n, k = q.split('|'); k = int(k); o = next(o for m, o in O.items() if m == f'{who}_{n}' or o.name == f'{who}_{n}'); assert len(o.data.vertices) == k, (n, k, len(o.data.vertices)); s.o.append((o, i, i + k)); i += k
        for r, a, _ in GEN.get('ruka_tel', []):
            if a[0] == s.e: s.tel, s.sd = r, a[2]
    def HM(s, pt): return Matrix(pt['hm'])
    def at(s, i, z0=None):
        j = int(s.ix[min(i, len(s.ix) - 1)]); V = s.v[j]; s.p = p = s.pt[j]; T = None
        if s.tel: f, n = (Vector(v) for v in p['kist' + s.sd]); y = -n; R = Matrix((y.cross(f), y, f)).transposed(); s.tel.location = Vector(p['hand' + s.sd]) + f * .115 + n * .052; s.tel.rotation_euler = R.to_euler(); T = Matrix.Translation(s.tel.location) @ R.to_4x4()
        for o, a, b in s.o: v = V[a:b]; v = prizhat(v, T) if T and 'hair' in o.name else v; o.data.vertices.foreach_set('co', np.ascontiguousarray(v, 'f').ravel()); o.data.update()
        if z0 is not None: L.sc.view_layers[0].update(); myatye([o for o, _, _ in s.o if '_head' in o.name or 'hair' in o.name], z0)
        return j
    def golova(s): E = s.e.matrix_world; return E @ s.HM(s.p) @ s.HM(s.pt0).inverted() @ s.E0.inverted()           # сдвиг всего, что держится на голове
    def ruka(s, sd): E = s.e.matrix_world.to_3x3(); return Matrix.Translation(E @ (Vector(s.p['hand' + sd]) - Vector(s.pt0['hand' + sd])))
def smotri(c, a, b, l=None, d=None, roll=0): c.location = a; q = (Vector(b) - Vector(a)).to_track_quat('-Z', 'Y'); c.rotation_euler = (q.to_matrix() @ Matrix.Rotation(roll, 3, 'Z')).to_euler(); l and setattr(c.data, 'lens', l); d and setattr(c.data.dof, 'focus_distance', (Vector(d) - Vector(a)).length)
def ekran_smena(a, b):
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.node_tree else []):
            if n.type == 'TEX_IMAGE' and n.image and f'ui_{a}' in n.image.filepath: n.image = bpy.data.images.load(A + f'ui_{b}.png', check_existing=True)
class Struya:                                                    # слюна одним цельным телом: из уголка рта по щеке и подушке, на конце капля
    def __init__(s, M, head, pod, mat):
        from mathutils.bvhtree import BVHTree
        s.B = BVHTree; s.M, s.h = M, head; s.hf = [tuple(q.vertices) for q in head.data.polygons]; s.n, s.m = 60, 18; g = lambda i, j: i * s.m + j % s.m; F = [(g(i, j), g(i, j + 1), g(i + 1, j + 1), g(i + 1, j)) for i in range(s.n - 1) for j in range(s.m)] + [tuple(range(s.m))[::-1], tuple(range((s.n - 1) * s.m, s.n * s.m))]
        d = bpy.data.meshes.new('struya'); d.from_pydata([(0, 0, 0)] * (s.n * s.m), [], F); d.polygons.foreach_set('use_smooth', [True] * len(F)); d.materials.append(mat); s.o = bpy.data.objects.new('struya', d); L.sc.collection.objects.link(s.o); v = K.mir(pod); e = pod.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); s.pt = BVHTree.FromPolygons([tuple(q) for q in v], [tuple(q.vertices) for q in e.polygons])
    def at(s, dl, t, tl=1.):
        M = s.M; T = s.B.FromPolygons([tuple(q) for q in K.mir(s.h)], s.hf); Y = Vector((0, 1, 0)); hit = lambda B, x, z: (lambda q: q[0].y if q[0] else 9)(B.ray_cast(Vector((x, M.y - .5, z)), Y)); best = None
        for x in np.arange(M.x - .014, M.x + .015, .004):       # нижний край открытого рта: взгляд проваливается вглубь
            y0 = None
            for z in np.arange(M.z - .012, M.z + .07, .002):
                y = hit(T, x, z)
                if y0 is not None and y0 < 8 and y > y0 + .008: best = min(best or (9, 0, 0), (z, x, y0)); break
                y0 = y if y < 8 else y0
        z0, x0, y0 = best or (M.z + .02, M.x, M.y); s.top = best is not None; z0 += .003; P = []; yp = y0
        for i in range(s.n): u = i / (s.n - 1); z = z0 - dl * u; x = x0 + .0025 * sin(u * 5 + t * .8) * u; y = min(hit(T, x, z), hit(s.pt, x, z)); y = min(y, yp + .0015) if y < 8 else yp; yp = y; P.append((x, y, z))
        P = np.array(P); k = np.ones(9) / 9; P[:, 1] = np.minimum(P[:, 1], np.convolve(np.pad(P[:, 1], 4, 'edge'), k, 'valid')); P[:, 1] = np.convolve(np.pad(P[:, 1], 4, 'edge'), k, 'valid'); V = np.empty((s.n, s.m, 3)); a = np.arange(s.m) / s.m * 2 * pi
        for i in range(s.n):
            l = dl * (1 - i / (s.n - 1)); R = .0078 * tl; q = .0026 * tl + .0032 * tl * math.exp(-(dl - l) / .008); c = R * math.sqrt(max(0, 1 - ((l - R) / R) ** 2)) if l < R else R * (.5 + .5 * cos(min(1, (l - R) / (2.2 * R)) * pi)); w = max(q * min(1, l / .002 + .02), c); V[i, :, 0] = P[i, 0] + np.cos(a) * w; V[i, :, 1] = P[i, 1] - w * .55 + np.sin(a) * w * .8; V[i, :, 2] = P[i, 2]
        s.o.data.vertices.foreach_set('co', V.astype('f').ravel()); s.o.data.update()
class Plan:
    def __init__(s, p):
        s.p = p; os.environ['PLAN'] = p; getattr(K, KADR[p])(); L.sc.view_layers[0].update(); s.G = GEN; s.c = L.sc.camera; s.a = GEN['cam'][-1][1]; g = [x for x in GEN.get('geroi', [])]; s.H = {}
        for x in g:
            who = 'rex' if any(o.name.startswith('rex') for o in x[0][4]) else 'phil'
            if os.path.exists(f'{LIB}/kesh3/{p}_{who}.npz'): s.H[who] = Kto(p, who, x)
        s.g = g; s.z0 = None
        if p in ('hrap', 'glaz', 'kom', 'rkom'): s.z0 = K.CTX['z0']; s.M = K.CTX['M']
        vd = [o for o in L.sc.objects if o.type in ('MESH', 'CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('voda')]; s.vd = [(o, o.matrix_world.copy()) for o in vd]; s.lt = [(o, o.data.energy, o.location.copy()) for o in L.sc.objects if o.type == 'LIGHT']; s.T0 = GEN['na_polu'][0][0].location.copy() if 'na_polu' in GEN else None
        if p in ('hrap', 'son'): o = next(o for x in g for o in x[0][4] if 'shirt' in o.name); s.sh = o; hd = next(o for x in g for o in x[0][4] if '_head' in o.name); [setattr(q, 'hide_render', True) for n in ('kaplya', 'tube') for q in GEN[n][-1][2]]; s.st = Struya(s.M, hd, GEN['podushka_f'][-1][0], K.voda()); v = np.empty(len(o.data.vertices) * 3, 'f'); o.data.vertices.foreach_get('co', v); s.sv = v.reshape(-1, 3)
        if p == 'dush':
            i = next(i for i in bpy.data.images if 'par.png' in i.filepath); s.im = i; w, h = i.size; q = np.empty(w * h * 4, 'f'); i.pixels.foreach_get(q); s.px = q.reshape(h, w, 4); s.xx = (np.linspace(0, 1, w)[None, :, None] - .5) * .625; s.yy = np.linspace(0, 1, h)[:, None, None]; i.colorspace_settings.name = 'Non-Color'; from dvizh3 import ruka_x; s.rx = ruka_x
            s.dz = [o for r, a, q in GEN['tube'] for o in q if isinstance(a[1], float) and abs(a[1] - .0022) < 1e-6]
        if p == 'shch': s.pn = [(o, o.matrix_world.copy()) for x in GEN['pena'] for o in x[2]]; s.br = [(o, o.matrix_world.copy()) for x in GEN['tube'][-2:] for o in x[2]]
        if p == 'dush': s.shp = [(o, o.matrix_world.copy()) for x in GEN['shapka'] for o in x[2]]
        if p == 'kart': s.P = [Vector(q) for q in GEN['tube'][-1][1][0]]; s.P = [Vector((q.x, q.y, 0)) for q in s.P]; s.ln = [x[0] for x in GEN['tube'][-2:]]; c = [0]; [c.append(c[-1] + (b - a).length) for a, b in zip(s.P, s.P[1:])]; s.cl = c
    def put(s, O, M): [setattr(o, 'matrix_world', M @ m) for o, m in O]
    def at(s, i):
        t = i / KEY; p = s.p; T = DUR[p]; c = s.c; F = s.H.get('phil'); R = s.H.get('rex'); key = [i]; a0, a1 = Vector(s.a[0]), Vector(s.a[1]); l = s.a[2]; fo = s.a[4] if len(s.a) > 4 else None
        if F and not (p in ('dver', 'zakr') and i): F.at(i, s.z0)
        if R:
            R.at(i)
            if p in ('dver', 'zakr'): R.e.location.y = R.E0.translation.y + .30             # стаканы не должны доставать до закрытой двери
        L.sc.view_layers[0].update()
        zv = .75 + .45 * max(0, sin(t * 2 * pi * .9)); dr = .0016 * sin(t * 61) * (sin(t * 2 * pi * .9) > 0)      # телефон звонит: свет дышит, корпус дрожит
        if p in ('kap', 'hrap'):
            if p == 'hrap' and t < 1.5: zv, dr = .75, 0
            if p == 'kap': zv = .75 + .45 * max(0, sin(t * 2 * pi * .3)); dr = .0016 * sin(t * 15) if t < KP else 0      # слоу-мо: телефон дрожит медленно
            if s.T0: GEN['na_polu'][0][0].location = s.T0 + Vector((dr, dr * .6, 0)); [setattr(o.data, 'energy', e * zv) for o, e, q in s.lt if q.z < .12]
        if p == 'hrap':                                          # крупно лицо: храпит, слюна вытекает; плавный отъезд ровно в первый кадр плана son
            s.st.at(.022 + .150 * sm(.05, T, t) ** 1.1, t, 1.9 - .45 * sm(1., T, t))
            b = 1 + .016 * sin((t - T) * 2 * pi / 3.0); v = s.sv.copy(); m = np.median(v, 0); w8 = np.clip((v[:, 2] - .55) / .2, 0, 1) * np.clip((1.02 - v[:, 2]) / .2, 0, 1); v[:, :2] = m[:2] + (v[:, :2] - m[:2]) * (1 + (b - 1) * w8)[:, None]; s.sh.data.vertices.foreach_set('co', v.ravel()); s.sh.data.update()
            k = sm(.75, T - .1, t); C0 = s.M + Vector((-.105, -.70, .03)); A0 = s.M + Vector((-.105, 0, .02)); g = (a0 - a1).length / (C0 - A0).length; e = (g ** k - 1) / (g - 1); smotri(c, C0.lerp(a0, e), A0.lerp(a1, e), 40 + (l - 40) * k, s.M)
        if p == 'son':
            M = s.M; s.st.at(.090 + .100 * sm(.2, T, t), t, 1.35); b = 1 + .016 * sin(t * 2 * pi / 3.0); v = s.sv.copy(); m = np.median(v, 0); w8 = np.clip((v[:, 2] - .55) / .2, 0, 1) * np.clip((1.02 - v[:, 2]) / .2, 0, 1); v[:, :2] = m[:2] + (v[:, :2] - m[:2]) * (1 + (b - 1) * w8)[:, None]; s.sh.data.vertices.foreach_set('co', v.ravel()); s.sh.data.update()
            k = sm(0, T, t); smotri(c, a0 + Vector((-.03, .34, .06)) * k, a1 + Vector((-.03, 0, .05)) * k, l + 4 * k, M)
        if p == 'kap':                                           # один план: летим за каплей вниз, удар в кнопку, корона, звонок принят
            g = K.CTX['g']; K0, C = g['K'], g['C']; u = min(1, t / KP); z = .34 - .10 * u - .2105 * u ** 2.6; q = 1 + .10 * sin(t * 11) * (1 - .5 * u); Z_ = Vector((0, 0, z)); Kp = Vector((K0.x, K0.y, .30)); D_ = Matrix.Translation(Z_ - Vector((0, 0, .30))) @ Matrix.Translation(Kp) @ Matrix.Diagonal((1 / q ** .5, 1 / q ** .5, q, 1)) @ Matrix.Translation(-Kp); s.put(g['kap'], D_); [setattr(o, 'hide_render', t >= KP) for o, _ in g['kap']]; [setattr(o, 'location', m + Z_ - Vector((0, 0, .30))) for o, m in g['sv']]
            w = max(0, min(1, (t - KP) / (T - KP))); r_ = .35 + 1.15 * w ** .45; h = max(.06, 1.25 * sin(pi * min(1, w * 1.02 + .06) ** .62)); s.put(g['kor'], Matrix.Translation(C) @ Matrix.Diagonal((r_, r_, h, 1)) @ Matrix.Translation(-C)); [setattr(o, 'hide_render', t < KP) for o, _ in g['kor']]
            (t > KP + .28 and not getattr(s, 'sw', 0)) and (ekran_smena('zvonok', 'razgovor'), setattr(s, 'sw', 1)); P = Vector((K0.x, K0.y, z)); r0 = Matrix.Rotation(-.95 + .55 * u, 3, 'Z') @ (a0 - K0) * (1.05 - .15 * u); r0.z *= 1 - .20 * u; k = sm(.70, KP + .15, t); A = (P + r0).lerp(C + Vector((.34, -.10, .30)), k); B = (P + Vector((0, 0, -.03))).lerp(C + Vector((-.055, -.018, 0)), k); A = A.lerp(C + (A - C) * .90, sm(KP, T, t)); smotri(c, A, B, mix(l, 47, k), P if t < KP else C)
        if p == 'glaz': k = sm(.9, 1.15, t); smotri(c, a0 + (a1 - a0) * (.05 * t / T + .13 * k), a1, l, fo, .02 * k)
        if p == 'kom':
            j = sm(T - .42, T, t); E = F.E0; Pv = Vector((0, -.75, .45)); F.e.matrix_world = Matrix.Translation(Vector((0, -.42, -.30)) * j ** 1.6) @ Matrix.Translation(Pv) @ Matrix.Rotation(1.15 * j ** 1.4, 4, 'X') @ Matrix.Translation(-Pv) @ E; k = t / T; smotri(c, a0 + Vector((-.10 * k, .30 * k, -.06 * k)), a1, l + 1.5 * k, s.M, s.a[5])
        if p == 'pol':
            b = max(0, 1 - t / .55); F.e.matrix_world = Matrix.Translation((0, 0, .26 * abs(cos(t * 9)) * b ** 2.2 * (t < .6))) @ F.E0; sh = Vector((sin(t * 70), sin(t * 55 + 1), cos(t * 63))) * .018 * b ** 1.5; k = sm(.5, T, t); smotri(c, a0 + sh + (a1 - a0) * .16 * k, a1 + sh * .5, l, fo, .05 * b * sin(t * 40) + .03 * k)
        if p == 'shch': G = F.golova(); s.put(s.pn, G); s.put(s.br, F.ruka('R')); k = t / T; smotri(c, a0 + Vector((.07 * k - .03, .16 * k, 0)), a1, l, fo)
        if p == 'dush':
            s.put(s.shp, F.golova()); x = s.rx(t) if t else s.rx(0); s.fr = max(getattr(s, 'fr', -.9), 0); W = max(s.rx(j / KEY) for j in range(i + 1)); m = np.clip((s.xx - W - .20 - .012 * np.sin(s.yy * 60)) / .02, 0, 1); fog = .22 * sm(a4 + 1.0, a5 + 1.2, t); q = s.px.copy(); q[..., :3] = np.maximum(q[..., :3], np.maximum(m * (s.xx < .27), fog)); s.im.pixels.foreach_set(q.ravel().astype('f')); s.im.update()
            for j, o in enumerate(s.dz): z = o.data.splines[0].points[0].co[2]; o.location.z = (z - .75 - t * (2.3 + .02 * j) - j * .37) % 1.45 + .75 - z
            k = sm(a5 - .1, a5 + 1.3, t); smotri(c, a0 + Vector((.03 * sin(t * .7), .10 * t / T + .14 * k, 0)), a1 + Vector((0, 0, .03 * k)), l, None)
        if p == 'kart':
            Ls = s.cl[-1]; u = min(.985, .03 + .955 * t / T); x = u * Ls; j = max(n for n, q in enumerate(s.cl) if q <= x); j = min(j, len(s.P) - 2); w = (x - s.cl[j]) / (s.cl[j + 1] - s.cl[j]); cr = lambda q: s.P[max(0, min(len(s.P) - 1, q))]; f = lambda w: .5 * (2 * cr(j) + (cr(j + 1) - cr(j - 1)) * w + (2 * cr(j - 1) - 5 * cr(j) + 4 * cr(j + 1) - cr(j + 2)) * w * w + (3 * cr(j) - cr(j - 1) - 3 * cr(j + 1) + cr(j + 2)) * w ** 3); q = f(w); g = f(min(1, w + .02)) - f(max(0, w - .02)); an = math.atan2(g.y, g.x) + pi / 2; F.e.location = (q.x, q.y, .10 * abs(sin(t * 2 * pi * 2.3)) * .5); F.e.rotation_euler = (0, 0, an)
            for o in s.ln: o.data.bevel_factor_mapping_start = 'SPLINE'; o.data.bevel_factor_start = u
            k = sm(.25, 1.5, t); A0, L0 = q + Vector((.35, -2.6, 5.2)), q + Vector((0, .15, .3)); smotri(c, A0.lerp(a0, k), L0.lerp(a1, k), mix(50, l, k), None, .10 * (1 - k)); s.c.data.dof.use_dof = False
        if p == 'got': j = sm(T - .28, T, t); k = t / T; H = F.W((0, -.1, 1.2)) if hasattr(F, 'W') else None; smotri(c, a0 + Vector((.08 - .16 * k, -.03 * k, 0)) + Vector((-.06, 0, 0)) * j, a1 + Vector((0, .14 * j, 0)), l, fo, -.03 * j)
        if p == 'dver': o = sm(.02, .42, t); K.CTX['dver'].rotation_euler[2] = 1.75 * o + .07 * bell(.52, .14, t); k = sm(.5, T, t); smotri(c, a0 + (a1 - a0) * .16 * k, a1, l, fo); key += []
        if p == 'lico': k = sm(0, T, t); smotri(c, a0 + (a1 - a0) * .20 * k, a1, l, fo)
        if p in ('ptica', 'tv'): kadr4.ptica_at(i); k = t / T; p == 'ptica' and smotri(c, a0 + Vector((-.10 * k, .38 * k, .06 * k)), a1 + Vector((0, 0, .06 * k)), l, fo)
        if p == 'rkom':                                          # с экрана телевизора — назад, через кровать: Рекс лежит
            K.CTX['tvn'].image.filepath = f'{LIB}/tv/tv_{i % 24:04d}.png'; K.CTX['tvn'].image.reload(); K.CTX['tvl'].data.energy = 26 * (1 + .10 * sin(t * 13)); k = sm(.10, 1.75, t); X_ = K.CTX['tvx']; A = Vector((X_, 2.233 - .72, 1.62)); g = 5.2; e = (g ** k - 1) / (g - 1); m = sm(1.7, T, t); P_ = A.lerp(a0, e); smotri(c, P_ + Vector((-.16, .70, -.12)) * m, Vector((X_, 2.2, 1.62)).lerp(a1, k) + Vector((-.16, 0, -.16)) * m, l, None); c.data.dof.focus_distance = mix(.72, (s.M - P_).length, sm(.5, 1.6, t)); c.data.dof.aperture_fstop = 5.6
        L.sc.view_layers[0].update(); return tuple(key)
if __name__ == '__main__':
    P = argparse.ArgumentParser(); P.add_argument('p'); P.add_argument('--f', default=''); P.add_argument('--w', type=int, default=576); P.add_argument('--spp', type=int, default=6); P.add_argument('--th', type=int, default=2); P.add_argument('--out', default=LIB + '/ka3'); q = P.parse_args(); os.makedirs(q.out, exist_ok=True); f, st = (q.f.split(':') + ['1'])[:2]; f = f or f'0-{N[q.p] - 1}'; g = f.split('-'); R_ = range(int(g[0]), min(int(g[-1]), N[q.p] - 1) + 1, int(st)); s = Plan(q.p); L.sc.render.use_persistent_data = True; L.sc.cycles.adaptive_threshold = .08; L.sc.cycles.adaptive_min_samples = 4
    for i in R_:
        o = f'{q.out}/{q.p}_{i:04d}.png'
        if os.path.exists(o): continue
        t0 = time.time(); s.at(i); L.render(o[:-4] + '_.png', q.w, q.w * 9 // 16 if q.p == 'tv' else q.w * 16 // 9, q.spp, exp=.35, th=q.th); os.rename(o[:-4] + '_.png', o); print(q.p, i, round(time.time() - t0, 1), 'с', flush=True)

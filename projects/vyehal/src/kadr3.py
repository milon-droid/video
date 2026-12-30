"""Кадры v3: python3 kadr3.py <кадр> [ширина spp потоки папка]. Наборы: спальня, ванная, прихожая, квартира сверху."""
import sys, room; from room import *; import numpy as np; from detali import pena, veshi, tapok, ramka
A = os.path.dirname(os.path.abspath(__file__)) + '/../assets/'
def cam(p, t, l, f=2.8, d=None, roll=0): return L.camera(p, t, l, f, (Vector(d) - Vector(p)).length if d is not None else None, roll)
def korob(w, h, d, r, m, p=None, n=8):                             # скруглённая плита (корпус телефона) в плоскости XZ, лицом к -Y
    b = bmesh.new(); P = [(sx * (w / 2 - r) + r * cos(a), sz * (h / 2 - r) + r * sin(a)) for sx, sz, a0 in ((1, 1, 0), (-1, 1, pi / 2), (-1, -1, pi), (1, -1, 1.5 * pi)) for a in [a0 + pi / 2 * i / n for i in range(n + 1)]]; f = b.faces.new([b.verts.new((x, -d / 2, z)) for x, z in P]); g = bmesh.ops.extrude_face_region(b, geom=[f]); [setattr(v.co, 'y', d / 2) for v in g['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.recalc_face_normals(b, faces=b.faces); q = bpy.data.meshes.new('k'); b.to_mesh(q); q.materials.append(m); return obj(q, p)
def ekran(w, h, r, f, k, p, y):                                    # экран: скруглённая плоскость со снимком интерфейса
    o = korob(w, h, .0004, r, pic(f, k), p); o.location.y = y; q = o.data; u = q.uv_layers.new(name='u')
    for l in q.loops: c = q.vertices[l.vertex_index].co; u.data[l.index].uv = (c.x / w + .5, c.z / h + .5)
    return o
def tel(p, loc, rot, scr='zvonok', k=1.6, col=(.55, .30, .16)):     # телефон: корпус 20 мм, рамка металл, камеры сзади
    e = empty(p, loc, rot); fr = korob(.150, .312, .021, .026, mat('ram', col, .28, 1), e); fr.modifiers.new('b', 'BEVEL').width = .004; fr.modifiers['b'].segments = 3; st = korob(.144, .306, .0216, .023, mat('stk', (.01, .01, .012), .08, coat=1), e); st.location.y = -.0004; ekran(.136, .292, .019, A + f'ui_{scr}.png', k, e, -.0116); z = korob(.143, .304, .003, .023, mat('zad', (.80, .36, .20), .35, coat=.6), e); z.location.y = .0105
    bl = korob(.062, .062, .007, .018, mat('blk', (.62, .27, .15), .25, coat=1), e); bl.location = (-.035, .0135, .112); o = mat('obj', (.01, .01, .02), .05, coat=1)
    for x, z in ((-.049, .126), (-.049, .098), (-.021, .112)): me('cylinder', o, e, (x, .0185, z), (pi / 2, 0, 0), radius=.0115, depth=.006, bev=.001)
    return e
def prizhat(v, T, gx=.080, gz=.160, mg=.035):                          # волосы под телефоном: всё, что вылезает сквозь корпус или за него, прижато к голове
    I = np.array(T.inverted()); q = v @ I[:3, :3].T + I[:3, 3]; w = np.clip(1 - np.maximum(abs(q[:, 0]) - gx, 0) / mg, 0, 1) * np.clip(1 - np.maximum(abs(q[:, 2]) - gz, 0) / mg, 0, 1); y = np.minimum(q[:, 1], -.0135 - .004 * np.sin(q[:, 0] * 90) ** 2); q[:, 1] = q[:, 1] * (1 - w) + y * w; M = np.array(T); return q @ M[:3, :3].T + M[:3, 3]
def ruka_tel(p, pt, sd, **k):                                       # телефон прижат ладонью: корпус лежит НА ладони, не внутри неё
    f, n = (Vector(v) for v in pt['kist' + sd]); y = -n; R = Matrix((y.cross(f), y, f)).transposed(); t = tel(p, Vector(pt['hand' + sd]) + f * .115 + n * .052, R.to_euler(), **k); T = Matrix.Translation(t.location) @ R.to_4x4()
    for o in p.children:
        if o.type == 'MESH' and 'hair' in o.name: v = np.empty(len(o.data.vertices) * 3, 'f'); o.data.vertices.foreach_get('co', v); o.data.vertices.foreach_set('co', prizhat(v.reshape(-1, 3), T).astype('f').ravel()); o.data.update()
    return t
def geroi(name, loc, rot=(0, 0, 0), s=1, p=None):                   # фигура + точка рта в мире
    e = empty(p, loc, rot, s); a = set(L.sc.objects); pt = akt(name, e); bpy.context.view_layer.update(); O = [o for o in L.sc.objects if o not in a]; t = next(o for o in O if 'tongue' in o.name); v = np.empty(len(t.data.vertices) * 3, 'f'); t.data.vertices.foreach_get('co', v); rt = Vector(v.reshape(-1, 3).mean(0)); W = lambda q: e.matrix_world @ Vector(q); return e, pt, W, rt, O
def tkan(name, O, x, y, z, w, h, m, n=54, fr=46, th=.03):            # ткань падает на фигуру; кэш $LIB/act/_t_<имя>.npz
    f = f'{LIB}/act/_t_{name}.npz'
    if not os.path.exists(f):
        H = []
        for o in O: dc = o.modifiers.new('dc', 'DECIMATE') if len(o.data.vertices) > 3000 else None; dc and setattr(dc, 'ratio', 2500 / len(o.data.vertices)); q = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .02; o.collision.cloth_friction = 25; H.append(o)
        ny = int(n * h / w); g = me('grid', None, None, (x, y, z), s=(w, h, 1), x_subdivisions=n, y_subdivisions=ny, size=1); bpy.context.view_layer.update(); g.data.transform(g.matrix_world); g.matrix_world = Matrix(); r = random.Random(4)
        for v in g.data.vertices: v.co.z += .025 * sin(v.co.x * 9 + 2 * sin(v.co.y * 6)) + r.uniform(-.003, .003)
        c = g.modifiers.new('cl', 'CLOTH'); s = c.settings; s.quality = 4; s.mass = .5; s.tension_stiffness = 12; s.compression_stiffness = 12; s.shear_stiffness = 6; s.bending_stiffness = 6; s.air_damping = 2; c.collision_settings.distance_min = .012; L.sc.frame_start = 1; L.sc.frame_end = fr; c.point_cache.frame_end = fr
        for i in range(1, fr + 1): L.sc.frame_set(i)
        e = g.evaluated_get(bpy.context.evaluated_depsgraph_get()); v = np.empty(len(e.data.vertices) * 3, 'f'); e.data.vertices.foreach_get('co', v); np.savez(f, v=v, f=np.array([list(q.vertices) for q in g.data.polygons])); bpy.data.objects.remove(g); L.sc.frame_set(1); [(o.modifiers.remove(o.modifiers['c']), 'dc' in o.modifiers and o.modifiers.remove(o.modifiers['dc'])) for o in H]
    q = np.load(f); d = bpy.data.meshes.new('t'); d.from_pydata(q['v'].reshape(-1, 3).tolist(), [], q['f'].tolist()); d.materials.append(m); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); o = obj(d); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = th; s.offset = 0; u = o.modifiers.new('u', 'SUBSURF'); u.levels = 0; u.render_levels = 2; return o
def voda(): L.sc.cycles.transmission_bounces = 8; m = mat('voda', (1, 1, 1), .0); I = m.node_tree.nodes['Principled BSDF'].inputs; I['Transmission Weight'].default_value = 1; I['IOR'].default_value = 1.36; return m
def kaplya(p, r, m, dl=1.6): # капля: шар с вытянутым хвостиком вверх
    o = me('uv_sphere', m, None, p, segments=48, ring_count=32); o.data.transform(Matrix.Scale(r, 4))
    for v in o.data.vertices:
        if v.co.z > 0: k = v.co.z / r; v.co.x *= (1 - k) ** .55 if k < 1 else 0; v.co.y *= (1 - k) ** .55 if k < 1 else 0; v.co.z *= dl
    return o
# ---------------- спальня
BL = lambda: bump(mat('od', (.018, .11, .42), .85, sheen=.4), 260, .25, .003)
def spalnya(blinds=.5, on=1, a=0, hall=0):
    room.odeyalo = lambda *q, **k: None; room.kartina = lambda o, i: [bpy.data.objects.remove(q) for q in list(o.children_recursive) + [o]]; P0 = room.podushka; room.podushka = lambda p, loc, *q: None if loc[0] < -.9 else P0(p, loc, *q); 
    try: komnata(a, hall, blinds=blinds, on=on)
    finally: room.podushka = P0
    veshi(on)
    bpy.context.view_layer.update()
GOL = dict(loc=(.46, -.50, .795), rot=(0, -pi / 2, 0)); GB = Vector((.0376, -.0988))      # GB — зелёная кнопка на экране
def lech(e, O, rt, W):                                               # уложить: чуть на живот, наискосок; тело на матрас, угол губ — на прежнее место над телефоном
    e.rotation_euler = (Matrix.Rotation(D(13), 3, 'Z') @ Matrix.Rotation(D(15), 3, 'X') @ Matrix.Rotation(-pi / 2, 3, 'Y')).to_euler(); bpy.context.view_layer.update(); T = [o for o in O if 'body' in o.name or 'shirt' in o.name]; z = min(np.percentile(mir(o)[:, 2], 1) for o in T); e.location.z += .525 - z; bpy.context.view_layer.update(); M = ugol(W, rt); e.location.x += -.786 - M.x; e.location.y += -.674 - M.y; bpy.context.view_layer.update()
def myatye(H, z0, k=.30):                                             # щека и волосы прижаты: всё ниже плоскости подушки сплющено и чуть раздалось в стороны
    for o in H:
        v = mir(o); d = np.clip(z0 - v[:, 2], 0, None); c = np.median(v, 0); n = v.copy(); n[:, 2] = np.where(d > 0, z0 - d * k, v[:, 2]); g = np.clip(d / .08, 0, 1)[:, None] * np.exp(-np.clip(d / .20, 0, 9))[:, None]; n[:, :2] += (v[:, :2] - c[:2]) * .10 * g; Mi = np.array(o.matrix_world.inverted()); o.data.vertices.foreach_set('co', (n @ Mi[:3, :3].T + Mi[:3, 3]).astype('f').ravel()); o.data.update()
def podushka_f(name, G, x, y, rz, w, h, m, z=.52, tol=.26, fr=40):    # пуховая подушка: ткань с давлением внутри, голова опускается в неё; кэш
    f = f'{LIB}/act/_p_{name}.npz'
    if not os.path.exists(f):
        nx, ny = 46, 60; V, F = [], []
        for s in (1, -1):
            for a in range(nx + 1):
                for b in range(ny + 1): u, t = 2 * a / nx - 1, 2 * b / ny - 1; q = (max(0, 1 - abs(u) ** 3.5) * max(0, 1 - abs(t) ** 3.5)) ** .5; V.append((u * w / 2 * (1 - .05 * t * t), t * h / 2 * (1 - .05 * u * u), s * (tol / 2 * q + .001)))
        k = (nx + 1) * (ny + 1); N = lambda s, a, b: s * k + a * (ny + 1) + b; F = [[N(0, a, b), N(0, a + 1, b), N(0, a + 1, b + 1), N(0, a, b + 1)] for a in range(nx) for b in range(ny)] + [[N(1, a, b), N(1, a, b + 1), N(1, a + 1, b + 1), N(1, a + 1, b)] for a in range(nx) for b in range(ny)]
        d = bpy.data.meshes.new('p'); d.from_pydata(V, [], F); b = bmesh.new(); b.from_mesh(d); bmesh.ops.remove_doubles(b, verts=b.verts, dist=.0025); b.to_mesh(d); b.free(); o = obj(d); o.location = (x, y, z + tol / 2 + .004); o.rotation_euler = (0, 0, rz); PR = []
        A_ = np.concatenate([mir(q) for q in G]); b = bmesh.new(); [b.verts.new(q) for q in A_[::max(1, len(A_) // 2500)]]; bmesh.ops.convex_hull(b, input=b.verts); [b.verts.remove(q) for q in [q for q in b.verts if not q.link_faces]]; bmesh.ops.recalc_face_normals(b, faces=b.faces); d = bpy.data.meshes.new('h'); b.to_mesh(d); g = obj(d); PR.append(g); pol = me('cube', None, None, (x, y, z - .10), s=(1.6, 1.6, .2)); PR.append(pol)
        for q in PR: q.modifiers.new('c', 'COLLISION'); q.collision.thickness_outer = .006; q.collision.cloth_friction = 12
        for t, dz in ((1, .30), (26, 0), (fr, 0)): g.location.z = dz; g.keyframe_insert('location', frame=t)
        c = o.modifiers.new('cl', 'CLOTH'); s = c.settings; s.quality = 6; s.mass = .02; s.tension_stiffness = 18; s.compression_stiffness = 14; s.shear_stiffness = 8; s.bending_stiffness = .3; s.air_damping = 2; s.use_pressure = True; s.uniform_pressure_force = 5; c.collision_settings.distance_min = .005; c.collision_settings.use_self_collision = False; L.sc.frame_start = 1; L.sc.frame_end = fr; c.point_cache.frame_end = fr
        for i in range(1, fr + 1): L.sc.frame_set(i)
        q = mir(o); np.savez(f, v=q, f=np.array([list(p.vertices) for p in o.data.polygons if len(p.vertices) == 4])); [bpy.data.objects.remove(r) for r in PR + [o]]; L.sc.frame_set(1)
    z = np.load(f); d = bpy.data.meshes.new('pd'); d.from_pydata(z['v'].tolist(), [], z['f'].tolist()); d.materials.append(m); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); o = obj(d); u = o.modifiers.new('u', 'SUBSURF'); u.levels = u.render_levels = 1; return o
def prilech(p, H, gx=.045):                                            # подушка поднимается вплотную к щеке и волосам: ни щели, ни тени между ними
    from mathutils.kdtree import KDTree
    q = np.concatenate([mir(o) for o in H]); lo = q[:, 2].min(); q = q[q[:, 2] < lo + .16]; c = .012; G = {}
    for x, y, z in q: k = (int(x // c), int(y // c)); G[k] = min(G.get(k, 9), z)
    T = KDTree(len(G)); K_ = list(G); [T.insert((k[0] * c + c / 2, k[1] * c + c / 2, 0), i) for i, k in enumerate(K_)]; T.balance(); v = np.array([x.co for x in p.data.vertices]); mid = np.median(v[:, 2])
    for i, (x, y, z) in enumerate(v):
        if z < mid: continue
        _, j, d = T.find((x, y, 0)); w = max(0, 1 - max(0, d - c) / gx); w = w * w * (3 - 2 * w); t = G[K_[j]] + .004
        if abs(t - z) < .09: p.data.vertices[i].co.z = z + (t - z) * w
    p.data.update(); m = p.modifiers.new('sm', 'SMOOTH'); m.iterations = 2; m.factor = .4; p.modifiers.move(len(p.modifiers) - 1, 0)
def spit(name='son', od=1):
    pl = tex('cotton_jersey', 2.2, (1, .93, .84), .9); g = geroi(name, **GOL); e, pt, W, rt, O = g; lech(e, O, rt, W); H = [o for o in O if '_head' in o.name or 'hair' in o.name]; h = np.concatenate([mir(o) for o in H if '_head' in o.name]); lo = h[:, 2].min(); print('ЩЕКА над матрасом', round(lo - .52, 3)); myatye(H, lo + .045); CTX['z0'] = lo + .045; CTX['M'] = ugol(W, rt); G = H; lw = min(mir(o)[:, 2].min() for o in H)
    p = podushka_f(name, G, -.93, -.20, .10, .56, .92, pl); prilech(p, H); bpy.context.view_layer.update(); v = mir(p); q = np.concatenate([mir(o) for o in H]); near = [abs(v[(abs(v[:, 0] - a[0]) < .02) & (abs(v[:, 1] - a[1]) < .02), 2] - a[2]).min() if ((abs(v[:, 0] - a[0]) < .02) & (abs(v[:, 1] - a[1]) < .02)).any() else 9 for a in q[q[:, 2] < np.percentile(q[:, 2], 6)][::15]]; s = np.mean(np.array(near) < .02); print(('ВИСИТ ' if s < .35 else 'лежит ') + 'голова на подушке: касание', round(float(s), 2))
    if od: b = [o for o in L.sc.objects if o.type == 'MESH' and o.data and abs(o.location.z - .39) < .01]; kasanie([o for o in O if 'body' in o.name or 'shirt' in o.name], .52, 'тело на матрасе'); tkan(name, [o for o in O if not re_(o.name)] + b, .42, .02, 1.55, 1.85, 1.75, BL())
    return g
def mir(o): m = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); v = np.empty(len(m.vertices) * 3, 'f'); m.vertices.foreach_get('co', v); M = np.array(o.matrix_world); return v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
def vmyatina(q, G, gl=.055):                                         # голова утоплена в подушку: ткань проминается по форме головы; иначе «парит»
    q.modifiers['d'].strength = .05; bpy.context.view_layer.update(); h = np.concatenate([mir(o) for o in G]); lo = h[:, 2].min(); top = mir(q)[:, 2].max(); q.location.z += lo + gl - top; bpy.context.view_layer.update(); d = bpy.data.meshes.new_from_object(q.evaluated_get(bpy.context.evaluated_depsgraph_get())); v = np.empty(len(d.vertices) * 3, 'f'); d.vertices.foreach_get('co', v); M = np.array(q.matrix_world); v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]; c = (h.min(0) + h.max(0)) / 2; R = (h.max(0) - h.min(0)) / 2 * [1.0, 1.0, 1.0]
    k = np.sqrt((((v - c) / R)[:, :2] ** 2).sum(1)); dz = c[2] - R[2] * np.sqrt(np.clip(1 - np.clip(k, 0, 1) ** 2, 0, 1)); w = np.exp(-np.clip(k - .85, 0, 9) ** 2 / .05); up = v[:, 2] > v[:, 2].mean() - .02; t = np.minimum(v[:, 2], np.maximum(dz, lo) + .004); v[:, 2] = np.where(up, v[:, 2] * (1 - w) + t * w, v[:, 2])
    d.vertices.foreach_set('co', v.astype('f').ravel()); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); bpy.data.objects.remove(q); print('ПОДУШКА', 'утоплено', round(gl, 3)); return obj(d)
def kasanie(G, z, chto):                                             # проверка опоры: ничего не висит в воздухе
    lo = min(mir(o)[:, 2].min() for o in G); print(('ВИСИТ ' if lo > z + .005 else 'лежит ') + chto, round(lo - z, 3))
def re_(n): return any(k in n for k in ('eye', 'teeth', 'tongue', 'hair', 'head', 'brow'))
def na_polu(M, scr='zvonok', k=1.6, tilt=.0):                       # телефон на полу: зелёная кнопка ровно под каплей M
    r = Matrix(((0, 0, -1), (1, 0, 0), (0, -1, 0))).to_euler(); p = Vector((M.x + GB.y, M.y - GB.x, .014)); CTX['tel'] = e = tel(None, p, r, scr, k); l = area(p + Vector((0, 0, .05)), p + Vector((0, 0, 1)), 5 * k, .2, (1, .62, .45)); return e
def ogni():                                                         # гирлянда на боковой стене — мягкие круги за каплей
    r = random.Random(9); C = [(1, .45, .10), (1, .30, .05), (.15, .9, .35), (1, .62, .25), (.25, .45, 1)]; M = [mat('og', c, .4, emit=26) for c in C]
    for i in range(44): me('uv_sphere', M[i % 5], None, (-2.62, -2.6 + (i % 15) * .19 + r.uniform(-.05, .05), .35 + (i // 15) * .55 + r.uniform(-.08, .08)), s=(.016,) * 3, segments=12, ring_count=8)
def slyuna(M, dl, r=.011):    # нитка от губы и капля
    v = voda(); P = [M + Vector((.004 * sin(i * .5), 0, -dl * i / 14)) for i in range(15)]; tube(P, .0066, v, taper=lambda t: 1.5 - 1.0 * sin(t * pi * .75)); return kaplya(M + Vector((0, 0, -dl - r * .6)), r, v, 2.0)
def ugol(W, rt): return W(rt + Vector((-.068, -.100, .022)))                                        # нижний уголок губ (он лежит на правом боку)
def s1():                                                           # спит: камера с пола, телефон светит снизу, нитка слюны
    spalnya(1.1); e, pt, W, rt, O = spit(); M = ugol(W, rt); print('РОТ', M[:]); na_polu(M); slyuna(M, .16, .013); area(M + Vector((-.5, -1.3, .9)), M, 14, .7, (.45, .62, 1)); area(M + Vector((.5, -.7, -.45)), M + Vector((0, .1, .1)), 7, .3, (1, .55, .38)); cam((M.x + .16, M.y - 1.62, .66), (M.x + .10, M.y, .47), 31, 2.8, M)
def s2():                                                           # капля в полёте: макро, в расфокусе лицо и экран
    spalnya(.55); e, pt, W, rt, O = spit(); [setattr(o, 'hide_render', True) for o in O]; M = ugol(W, rt); na_polu(M, k=2.2); K = Vector((M.x, M.y, .30)); kaplya(K, .013, voda(), 1.5); v = voda(); [me('uv_sphere', v, None, K + Vector((q[0], 0, q[1])), s=(q[2],) * 3) for q in ((.002, .052, .0035), (-.001, .072, .002))]; area(K + Vector((-.25, -.05, .12)), K, 1.2, .10, (.6, .75, 1)); area(K + Vector((.2, .15, .05)), K, 1.4, .08, (1, .6, .4)); ogni(); cam(K + Vector((.36, .035, .16)), K + Vector((0, 0, -.052)), 50, 1.6, K)
def s3():                                                           # шлёп: корона брызг на зелёной кнопке
    spalnya(.55); e, pt, W, rt, O = spit(od=0); [setattr(o, 'hide_render', True) for o in O]; M = ugol(W, rt); t = na_polu(M, k=1.5); v = voda(); C = Vector((M.x, M.y, .0265)); r = random.Random(5); me('torus', v, None, C + Vector((0, 0, .002)), major_radius=.0185, minor_radius=.0042); me('uv_sphere', v, None, C, s=(.018, .018, .004))
    for i in range(13): a = i / 13 * 2 * pi + r.uniform(-.1, .1); h = r.uniform(.016, .032); d = Vector((cos(a), sin(a), 0)); tube([C + d * .018, C + d * .022 + Vector((0, 0, h * .5)), C + d * .028 + Vector((0, 0, h))], .0030, v, taper=lambda t: 1 - .55 * t); me('uv_sphere', v, None, C + d * (.030 + r.uniform(0, .014)) + Vector((0, 0, h + r.uniform(.002, .016))), s=(r.uniform(.0022, .0044),) * 3)
    area(C + Vector((-.3, .2, .35)), C, 2.2, .2, (.75, .85, 1)); area(C + Vector((.3, -.2, .2)), C, 1.0, .1, (1, .7, .5)); ogni(); cam(C + Vector((.34, -.10, .30)), C + Vector((-.075, -.022, 0)), 47, 3.2, C)
def s7():                                                           # глазами телефона: капля летит прямо в камеру, над ней спящее лицо
    spalnya(1.1); e, pt, W, rt, O = spit(); M = ugol(W, rt); c = Vector((M.x + .13, M.y - .34, .06)); K = c.lerp(M, .36) + Vector((.012, 0, .02)); kaplya(K, .013, voda(), 1.5); slyuna(M, .07, .009); area(M + Vector((.5, -.9, -.3)), M, 18, .4, (1, .60, .42)); area(M + Vector((-.3, -.7, .5)), M, 16, .5, (.45, .62, 1)); cam(c, M + Vector((.05, 0, .02)), 27, 2.4, K.lerp(M, .25))
def s4():                                                           # глаз распахнулся: макро
    spalnya(.55); e, pt, W, rt, O = spit('glaz'); E = next(o for o in O if o.name.split('_')[-1].startswith('eye.R')); v = np.empty(len(E.data.vertices) * 3, 'f'); E.data.vertices.foreach_get('co', v); C = W(v.reshape(-1, 3).mean(0)); area(C + Vector((-.2, -1.0, .6)), C, 7, .5, (.5, .66, 1)); area(C + Vector((.35, -.5, -.5)), C, 5, .2, (1, .55, .35)); cam(C + Vector((.10, -.62, -.10)), C + Vector((.03, 0, .045)), 58, 2.4, C + Vector((0, -.05, 0)), pi * .06)
def s5():                                                           # отлёт: кровать целиком, хаос комнаты, полосы солнца
    spalnya(1.); e, pt, W, rt, O = spit('glaz'); M = ugol(W, rt); na_polu(M, 'razgovor', 2.); area((1.2, -2.6, 2.3), M, 130, 1.4, (.5, .68, 1)); area((-.8, -2.6, 1.6), M, 40, .8, (1, .7, .45)); cam((.10, -4.45, 1.50), (-.12, .0, .74), 31, 5, M, -.05)
def s6():                                                           # упал: лежачий полицейский
    spalnya(1.); g = geroi('pol', (-.30, -1.95, .33), (-pi / 2, 0, pi + .25)); e, pt, W, rt, O = g; ruka_tel(e, pt, 'L', scr='razgovor'); H = W((0, -.1, 1.2)); tkan('pol', [], .1, -.4, .9, .1, .1, BL()) if 0 else None; area(H + Vector((-.8, -.9, .9)), H, 30, .6, (1, .72, .48)); area(H + Vector((1.2, -.2, 1.0)), H, 26, .6, (.45, .62, 1)); print('ГОЛОВА', H[:]); cam(H + Vector((.30, -1.10, .30)), H + Vector((-.02, .35, .13)), 30, 3.2, H)
# ---------------- ванная
def vanna():
    L.reset(bg=(.05, .07, .09)); t = tex('blue_floor_tiles_01', .9, (.75, .95, .95), .25); w = tex('plastered_wall_04', .5, (.95, .72, .55), .8); me('cube', t, None, (0, 1.55, .85), s=(4, .1, 1.7)); me('cube', w, None, (0, 1.56, 2.1), s=(4, .1, .9)); me('cube', mat('br', (.95, .90, .80), .3, coat=.5), None, (0, 1.49, 1.71), s=(4, .05, .05), bev=.01); me('cube', t, None, (-1.5, 0, 1.3), s=(.1, 4, 2.6)); me('plane', tex('brown_floor_tiles', .8, None, .3), None, s=(6, 6, 1), size=1)
    c = tex('waffle_pique_cotton', 1.6, (.98, .55, .30), .9); n = 90; V = [(.55 + .95 * i / n, 1.15 + .045 * sin(i * .55), 2.25 - 1.9 * j) for i in range(n + 1) for j in (0, 1)]; d = bpy.data.meshes.new('z'); d.from_pydata(V, [], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(n)]); d.materials.append(c); d.polygons.foreach_set('use_smooth', [True] * n); obj(d); me('cylinder', mat('hr', (.8, .8, .82), .15, 1), None, (.7, 1.15, 2.28), (0, pi / 2, 0), radius=.014, depth=2.4)
    wd = tex('white_planks_clean', .9, (.62, .34, .18), .5); me('cube', wd, None, (-.75, 1.38, 1.42), s=(.95, .22, .035), bev=.006); r = random.Random(2); B = [(.85, .25, .15), (.95, .75, .2), (.2, .55, .5), (.9, .85, .8), (.35, .25, .6)]
    for i in range(6): h = r.uniform(.12, .24); x = -1.14 + i * .135; m = mat('fl', B[i % 5], .25, coat=.6); me('cylinder', m, None, (x, 1.36, 1.44 + h / 2), radius=.036, depth=h, bev=.012); me('cylinder', mat('kr', (.95, .93, .9), .4), None, (x, 1.36, 1.45 + h + .012), radius=.018, depth=.03, bev=.004)
    ph('rubber_duck_toy', .15, (-.36, 1.34, 1.44), -.5); ph('potted_plant_02', .42, (-1.15, 1.2, 0)); tw = tex('waffle_pique_cotton', 2.5, (.20, .50, .62), .9); me('cube', tw, None, (.12, 1.44, 1.12), s=(.42, .05, .62), bev=.02); me('cylinder', mat('hr', (.8, .8, .82), .15, 1), None, (.12, 1.42, 1.44), (0, pi / 2, 0), radius=.012, depth=.56)
def v1():                                                           # щётка: вид «из зеркала»
    vanna(); g = geroi('shchetka', (0, 0, 0), (0, 0, .10)); e, pt, W, rt, O = g; ruka_tel(e, pt, 'L', scr='razgovor'); pena(W, rt, next(o for o in O if '_head' in o.name)); R = W(rt + Vector((-.03, -.15, .0))); h = W(Vector(pt['handR']) + Vector((.085, -.012, .055))); q = (R - h).normalized(); m = mat('shch', (.10, .55, .62), .3, coat=.6); tube([h - q * .13, h, h + (R - h) * .55], .021, m, taper=lambda t: 1.15 - .25 * t); tube([h + (R - h) * .5, R], .009, mat('shb', (.95, .95, .95), .3), taper=lambda t: 1)
    H = W((0, -.1, 1.2)); area(H + Vector((-.9, -1.0, .7)), H, 34, .6, (1, .80, .60)); area(H + Vector((1.0, -.3, .4)), H, 20, .4, (.4, .75, 1)); area((0, 1.0, 2.4), (0, 1.4, 1), 26, .8, (1, .85, .65))
    cam(H + Vector((-.05, -1.55, .03)), H + Vector((.0, 0, -.06)), 50, 2.4, H + Vector((0, -.12, 0)))
def shapka(W): # шапочка для душа
    m = mat('shp', (.98, .72, .10), .25, coat=.8); I = m.node_tree.nodes['Principled BSDF'].inputs; o = me('uv_sphere', bump(m, 14, .5, .02), None, W((0, .07, 1.54)), s=(.200, .215, .135)); q = me('torus', m, None, W((0, .055, 1.495)), (-.22, 0, 0), major_radius=.200, minor_radius=.022, major_segments=60)
    for v in q.data.vertices: a = math.atan2(v.co.y, v.co.x); v.co.z += .010 * sin(a * 22); v.co *= 1 + .02 * sin(a * 22)
def v2():                                                           # душ через запотевшее стекло; ладонь — дворник
    vanna(); g = geroi('dush', (0, .25, 0), (0, 0, 0)); e, pt, W, rt, O = g; ruka_tel(e, pt, 'L', scr='razgovor'); shapka(W); H = W((0, -.1, 1.2)); yg = W((0, -.565, 0)).y; c = cam((0, yg - 1.25, 1.20), (0, 0, 1.20), 44, 5.6, (0, yg + .10, 1.2))
    m = mat('steklo', (1, 1, 1), .5); n = m.node_tree; B = n.nodes['Principled BSDF']; B.inputs['Transmission Weight'].default_value = 1; B.inputs['IOR'].default_value = 1.02; i = n.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(A + 'par.png'); i.image.colorspace_settings.name = 'Non-Color'; tr = n.nodes.new('ShaderNodeBsdfTransparent'); df = n.nodes.new('ShaderNodeBsdfTranslucent'); df.inputs[0].default_value = (.80, .90, .95, 1); m1 = n.nodes.new('ShaderNodeMixShader'); m1.inputs[0].default_value = .30; n.links.new(B.outputs[0], m1.inputs[1]); n.links.new(df.outputs[0], m1.inputs[2]); m2 = n.nodes.new('ShaderNodeMixShader'); n.links.new(i.outputs[0], m2.inputs[0]); n.links.new(tr.outputs[0], m2.inputs[1]); n.links.new(m1.outputs[0], m2.inputs[2]); n.links.new(m2.outputs[0], n.nodes['Material Output'].inputs[0]); B.inputs['Roughness'].default_value = .42
    w = 1.25 * 36 / 44 * 9 / 16 * 1.0; hh = w * 16 / 9; me('plane', m, None, (0, yg, 1.20), (pi / 2, 0, 0), (w * .52, hh * .52, 1)); v = voda(); r = random.Random(4)
    for k in range(170): s = r.uniform(.0015, .0052); me('uv_sphere', v, None, (r.uniform(-w / 2, w / 2), yg - .001, 1.2 + r.uniform(-hh / 2, hh / 2)), s=(s, s * .5, s * r.uniform(1, 1.5)), segments=14, ring_count=8)
    for k in range(60): x, y, z = r.uniform(-.6, .6), r.uniform(-.2, .8), r.uniform(.9, 2.1); tube([(x, y, z), (x + .004, y, z - r.uniform(.08, .2))], .0022, v)
    area(H + Vector((-.9, -.4, .9)), H, 40, .7, (1, .84, .66)); area(H + Vector((.9, .5, .8)), H, 40, .5, (.45, .8, 1)); area((0, yg - 1.1, 2.1), (0, yg, 1.2), 5, .8, (.8, .9, 1))
# ---------------- прихожая и подъезд
def prihozh(a=0): # дверь в стене y=1.2; за ней подъезд; a — угол
    L.reset(bg=(.03, .035, .05)); w = tex('plastered_wall_04', .5, (.92, .62, .32), .8); y = 1.2; me('plane', tex('herringbone_parquet', .55, (.75, .55, .42), .42), None, (0, -1.5, 0), s=(6, 5.4, 1), size=1); me('plane', tex('brown_floor_tiles', .7, (.8, .8, .75), .5), None, (0, y + 2, -.002), s=(6, 4, 1), size=1); me('cube', mat('pot', (.6, .56, .5), .9), None, (0, 0, 2.72), s=(8, 9, .1))
    for c, s in (((-1.75, y, 1.35), (2.5, .16, 2.7)), ((1.75, y, 1.35), (2.5, .16, 2.7)), ((0, y, 2.42), (1.0, .16, .6))): me('cube', w, None, c, s=s)
    for s in (-1, 1): me('cube', w, None, (s * 1.75, -1, 1.35), s=(.1, 4.4, 2.7))
    n = mat('nal', (.30, .16, .08), .4, coat=.4); [me('cube', n, None, c, s=s, bev=.01) for c, s in (((-.53, y - .06, 1.07), (.09, .10, 2.14)), ((.53, y - .06, 1.07), (.09, .10, 2.14)), ((0, y - .06, 2.16), (1.15, .10, .09)))]
    h = CTX['dver'] = empty(None, (.48, y - .02, 0), (0, 0, a)); m = bump(mat('dv', (.36, .05, .06), .45, coat=.3), 90, .15, .003); me('cube', m, h, (-.48, 0, 1.06), s=(.955, .055, 2.11), bev=.008); br = mat('ruch', (.80, .60, .25), .22, 1)
    for i in range(4):
        for j in range(8): me('uv_sphere', br, h, (-.14 - i * .227, -.032, .18 + j * .252), s=(.013, .008, .013), segments=16, ring_count=8)
    me('uv_sphere', br, h, (-.87, -.085, 1.0), s=(.036, .036, .036)); me('cylinder', br, h, (-.87, -.05, 1.0), (pi / 2, 0, 0), radius=.012, depth=.07); me('cylinder', br, h, (-.48, -.03, 1.52), (pi / 2, 0, 0), radius=.020, depth=.012)
    g = tex('plastered_wall_04', .6, (.38, .62, .48), .7); b = tex('yellow_plaster', .5, (1, .96, .86), .8); me('cube', g, None, (0, y + 2.6, .75), s=(6, .1, 1.5)); me('cube', b, None, (0, y + 2.6, 2.1), s=(6, .1, 1.2)); [me('cube', g, None, (s * 1.5, y + 1.4, 1.3), s=(.1, 2.4, 2.6)) for s in (-1, 1)]; lf = mat('lift', (.55, .57, .60), .3, 1); me('cube', lf, None, (0, y + 2.53, 1.05), s=(1.0, .06, 2.1), bev=.01); me('cube', mat('sh', (.02, .02, .02), .5), None, (0, y + 2.497, 1.05), s=(.012, .01, 2.08)); me('cube', mat('ntx', (1, .25, .10), emit=5), None, (0, y + 2.5, 2.25), s=(.16, .02, .07))
    me('cylinder', tex('knitted_fleece', 1.2, (.25, .42, .40), .95), None, (0, .25, .008), s=(1, .62, 1), radius=.70, depth=.014, vertices=96)
    ph('painted_wooden_cabinet', .72, (1.22, y - .32, 0), 0); ph('potted_plant_01', .34, (1.40, y - .32, .72)); ph('hanging_picture_frame_01', .5, (1.15, y - .10, 1.65)); kartina(L.sc.objects[-1], 0); [ph('football', .2, (-.85, .85, 0)), ph('cardboard_box_01', .34, (-1.35, .55, 0), .3)]
    return h
def stakany(e, pt): # картонная подставка с двумя стаканами на ладони Рекса
    f, n = (Vector(v) for v in pt['kistL']); c = Vector(pt['handL']) + f * .14 + Vector((0, 0, .055)); k = bump(mat('krt', (.52, .36, .22), .9), 60, .2, .003); me('cube', k, e, c, s=(.27, .15, .04), bev=.012); 
    for s in (-1, 1): q = c + Vector((s * .068, 0, .085)); me('cone', mat('stk', (.93, .90, .84), .6), e, q, radius1=.042, radius2=.056, depth=.16); me('cone', mat('mnj', (.45, .25, .13), .9), e, q, radius1=.0475, radius2=.0545, depth=.07); me('cylinder', mat('krs', (.06, .05, .05), .35, coat=.4), e, q + Vector((0, 0, .086)), radius=.058, depth=.018, bev=.005)
def rexk(loc, rz): e, pt, W, rt, O = g = geroi('kofe', loc, (0, 0, rz), 1.12); sk = kozha; ruka_tel(e, pt, 'R', scr='razgovor', col=(.3, .32, .36)); stakany(e, pt); return g
def pod_svet(k=1.): area((0, 2.6, 2.55), (0, 2.4, 0), 60 * k, .9, (.95, 1, .92)); area((-1.1, 2.1, 2.2), (0, 2.2, 1.3), 45 * k, .5, (1, .86, .62))
def d1():                                                           # «паркуюсь»: гордый, рука на ручке двери
    prihozh(0); fon(); e, pt, W, rt, O = geroi('gotov', (-.48, .42, 0), (0, 0, pi)); ruka_tel(e, pt, 'R', scr='razgovor'); H = W((0, -.1, 1.2)); area(H + Vector((1.0, .5, .7)), H, 34, .5, (1, .78, .52)); area(H + Vector((.9, -.9, .7)), H, 26, .5, (.42, .62, 1)); cam((.62, 1.02, 1.05), (-.60, .52, 1.10), 24, 3.2, H)
    for y, z, w, k, c in ((-.72, 1.60, .50, 28560, (.55, .33, .10)), (.02, 1.46, .30, 24645, (.05, .045, .045)), (1.00, 1.60, .28, 14598, (.80, .74, .62))): ramka((-1.69, y, z), pi / 2, w, k, c)
    P = [(-1.66, -1.4 + i * .1, 2.12 - .09 * abs(sin(i * .42))) for i in range(27)]; tube(P, .004, mat('pr', (.03, .06, .03), .6)); [me('uv_sphere', mat('og', ((1, .45, .10), (1, .30, .05), (.15, .9, .35), (.25, .45, 1))[i % 4], .4, emit=18), None, Vector(p) + Vector((.012, 0, -.02)), s=(.014, .014, .02), segments=12, ring_count=8) for i, p in enumerate(P) if i % 2 == 0]
def fon():                                                          # задняя стена прихожей
    me('cube', tex('plastered_wall_04', .5, (.34, .62, .70), .8), None, (0, -3.2, 1.3), s=(6, .1, 2.8)); ph('mid_century_lounge_chair', .85, (-.9, -2.6, 0), .5); ph('desk_lamp_arm_01', .6, (.8, -2.7, .5)); area((0, -2.2, 2.4), (0, -3, 1), 40, .8, (1, .7, .4)); ph('wooden_bookshelf_worn', 1.5, (-1.5, -1.9, 0), pi / 2)
def d2():                                                           # дверь открыта: Рекс ровно в центре проёма
    prihozh(1.75); pod_svet(1.3); rexk((.0, 1.72, 0), 0); e, pt, W, rt, O = geroi('shok', (-.46, -.35, 0), (0, 0, pi - .25)); ruka_tel(e, pt, 'L', scr='razgovor'); area((0, -.6, 2.5), (0, .6, 1), 26, .8, (1, .72, .44)); area((0, 1.3, 2.3), (0, 1.75, 1.4), 12, .5, (1, .92, .8)); cam((.06, -2.35, 1.22), (0, 1.6, 1.15), 37, 4.5, (0, 1.6, 1.3))
def d3():                                                           # лицо: всё понял
    prihozh(1.75); pod_svet(1.); e, pt, W, rt, O = geroi('shok', (0, .30, 0), (0, 0, pi)); ruka_tel(e, pt, 'L', scr='razgovor'); me('cube', tex('plastered_wall_04', .5, (.34, .62, .70), .8), None, (0, -3.2, 1.3), s=(6, .1, 2.8)); ph('mid_century_lounge_chair', .85, (-.9, -2.6, 0), .5); ph('desk_lamp_arm_01', .6, (.8, -2.7, .5)); H = W((0, -.1, 1.2)); area(H + Vector((.2, 1.3, .8)), H, 34, .7, (1, .93, .82)); area(H + Vector((-.9, -.5, .5)), H, 30, .4, (1, .55, .25)); area((0, -2.2, 2.4), (0, -3, 1), 40, .8, (1, .7, .4)); cam(H + Vector((.06, 1.50, .02)), H + Vector((0, 0, -.04)), 50, 2.2, H + Vector((0, .15, 0)))
def d4():                                                           # глазок: рыбий глаз
    prihozh(1.75); pod_svet(1.4); rexk((.0, 1.86, 0), 0); area((0, 1.25, 1.9), (0, 1.86, 1.4), 9, .3, (1, .93, .8)); c = cam((.02, 1.22, 1.44), (0, 1.9, 1.40), 30); c.data.type = 'PANO'; c.data.panorama_type = 'FISHEYE_EQUISOLID'; c.data.fisheye_fov = pi; c.data.fisheye_lens = 7.2; c.data.sensor_width = 20
# ---------------- квартира сверху: карта навигатора
def k1():
    L.reset(bg=(.10, .12, .17)); wl = mat('wl', (.93, .90, .84), .8); wp = [tex('plastered_wall_04', .5, c, .8) for c in ((.34, .62, .70), (.92, .62, .32), (.62, .78, .62))]; W2 = 2.25; HH = 4.05; T = .12
    par = tex('herringbone_parquet', .55, (.85, .62, .46), .5); me('plane', par, None, (0, -1.9, 0), s=(4.5, 4.4, 1), size=1); me('plane', tex('brown_floor_tiles', .7, (.95, .85, .7), .4), None, (-.95, 2.2, 0), s=(2.6, 3.8, 1), size=1); me('plane', tex('blue_floor_tiles_01', .9, (.75, .95, .95), .3), None, (1.3, 2.2, 0), s=(1.9, 3.8, 1), size=1)
    def st(x, y, w, h): me('cube', wl, None, (x, y, .45), s=(w, h, .9), bev=.01)
    st(-W2, 0, T, 2 * HH); st(W2, 0, T, 2 * HH); st(0, -HH, 2 * W2, T); st(-1.75, HH, 1.1, T); st(.95, HH, 2.7, T); st(-1.55, .30, 1.3, T); st(1.05, .30, 2.5, T); st(.38, 1.05, T, 1.5); st(.38, 3.35, T, 1.5)
    B = empty(None, (.95, -1.35, 0), (0, 0, pi / 2)); wd = tex('white_planks_clean', .9, (.62, .34, .18), .5); me('cube', wd, B, (0, 0, .25), s=(2.3, 1.3, .34), bev=.02); me('cube', tex('cotton_jersey', 2, (.95, .90, .82), .9), B, (0, 0, .46), s=(2.2, 1.2, .2), bev=.06); pl = tex('cotton_jersey', 2.2, (1, .93, .84), .9); podushka(B, (.80, -.25, .62), (0, .1, .2), (.42, .60, .16), pl); podushka(B, (.86, .30, .60), (0, .1, -.3), (.42, .60, .16), pl); g = tkan('karta', [o for o in B.children], .80, -1.75, 1.0, 1.55, 1.5, BL(), 50, 46)
    me('cylinder', tex('knitted_fleece', 1.2, (.85, .35, .18), .95), None, (-.75, -2.1, .008), s=(1, 1, 1), radius=.95, depth=.014, vertices=96); r = random.Random(6); CL = [(.75, .12, .10), (.90, .62, .12), (.16, .45, .30), (.85, .80, .72), (.12, .14, .30)]
    ph('mid_century_lounge_chair', .85, (-1.55, -3.2, 0), .7); ph('painted_wooden_nightstand', .55, (1.85, -.05, 0), -pi / 2); ph('metal_office_desk', .75, (.95, -3.55, 0), pi); ph('gamepad', .07, (.45, -3.45, .75), .4); ph('Ukulele_01', .7, (-.3, -3.8, .05), .3); ph('football', .2, (-1.9, -.4, 0)); ph('potted_plant_04', .8, (-1.9, -1.4, 0)); ph('wooden_bookshelf_worn', 1.0, (-2.0, -2.2, 0), pi / 2)
    for i in range(10): x, y = r.uniform(-1.6, .2), r.uniform(-3.4, -.3); o = podushka(None, (x, y, .05), (0, 0, r.uniform(0, 3)), (.42, .30, .07), tex('denim_fabric' if i % 3 == 0 else 'cotton_jersey', 2, CL[i % 5], .9)); o.modifiers['d'].strength = .2
    ph('vintage_cabinet_01', .9, (-1.9, 2.2, 0), pi / 2); ph('metal_stool_01', .5, (-.4, 1.0, 0)); me('cylinder', wd, None, (-.75, 1.75, .72), radius=.45, depth=.05, bev=.01); me('cylinder', wd, None, (-.75, 1.75, .36), radius=.05, depth=.72); ph('pot_enamel_01', .18, (-.65, 1.85, .745)); me('cylinder', mat('trl', (.95, .93, .88), .2, coat=.6), None, (-.92, 1.62, .752), radius=.13, depth=.018, bev=.006); ph('WoodenChair_01', .85, (-1.45, 1.5, 0), 1.2); ph('cardboard_box_01', .32, (.0, 3.6, 0), .4)
    w = mat('fay', (.95, .95, .93), .15, coat=.8); o = me('cube', w, None, (1.72, 2.6, .28), s=(.78, 1.7, .56), bev=.10); me('cube', mat('vd', (.35, .75, .85), .05, coat=1), None, (1.72, 2.6, .555), s=(.60, 1.5, .02), bev=.05); ph('rubber_duck_toy', .20, (1.68, 2.35, .565), .8); me('cube', w, None, (.72, 1.0, .55), s=(.5, .42, .16), bev=.05); me('cube', tex('waffle_pique_cotton', 2.5, (.98, .55, .30), .9), None, (1.0, 1.85, .012), s=(.62, .42, .02), bev=.01)
    P = [Vector(q) for q in ((.10, -1.35, .035), (-.35, -1.2, .035), (-.85, -1.7, .035), (-1.25, -2.6, .035), (-.6, -3.0, .035), (.05, -2.3, .035), (-.15, -1.0, .035), (-.52, -.2, .035), (-.50, .45, .035), (-.05, 1.05, .035), (.10, 1.9, .035), (.75, 2.15, .035), (.95, 1.5, .035), (.80, 2.2, .035), (.0, 2.35, .035), (-.6, 2.7, .035), (-.85, 3.2, .035), (-.82, 3.95, .035))]; ln = mat('put', (.01, .13, .95), .5, emit=.55); t = tube(P, .052, ln); u = tube([p - Vector((0, 0, .055)) for p in P], .075, mat('put2', (.9, .95, 1), .6))
    e, pt, W, rt, O = geroi('beg', (-.5, .10, 0), (0, 0, pi + .1)); ruka_tel(e, pt, 'L', scr='razgovor'); area((-3.5, -5, 7), (0, 0, 0), 900, 2.0, (1, .80, .55)); area((3, 4, 7), (0, 0, 0), 420, 4, (.55, .72, 1)); area((1.4, 2.4, 2.8), (1.4, 2.4, 0), 40, .8, (.8, .95, 1)); cam((0, -5.2, 14.0), (0, -.10, 0), 62)
if __name__ == '__main__':
    a = sys.argv; w = int(a[2]) if len(a) > 2 else 270; globals()[a[1]](); L.render(f'{a[5] if len(a) > 5 else LIB + "/v3"}/{a[1]}.png', w, w * 16 // 9, int(a[3]) if len(a) > 3 else 12, exp=.35, th=int(a[4]) if len(a) > 4 else 2); print('КАДР', a[1])

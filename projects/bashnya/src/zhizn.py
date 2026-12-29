# Жизнь города: машины, фонари, монумент, люди; башня по частям; студия для схемы
def slit(objs, mw=None, name='slit'):                                 # слить сетки в одну (в местных координатах mw)
    Q = []
    for o in objs: me = o.data.copy(); me.transform((mw.inverted() if mw else Matrix()) @ o.matrix_world); Q.append(link(bpy.data.objects.new('q', me)))
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in Q]; bpy.context.view_layer.objects.active = Q[0]; len(Q) > 1 and bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; me = o.data; me.use_fake_user = True; bpy.data.objects.remove(o); return me
def _imp(n):
    b0 = set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'{B}/glb/{n}.glb'); bpy.context.view_layer.update(); return [o for o in sc.objects if o not in b0]
_CAR = []
def mash():                                                           # машины и автобус из готового файла
    f = f'{GD}/cars.blend'
    if not os.path.exists(f): c = cars(); b = avtobus(); [setattr(m, 'name', f'M_{i}') for i, m in enumerate(c)]; b.name = 'M_bus'; bpy.data.libraries.write(f, set(c) | {b}, fake_user=True); return c, b
    with bpy.data.libraries.load(f) as (a, t): t.meshes = a.meshes
    L = {m.name.split('.')[0]: m for m in t.meshes}; return [L[k] for k in sorted(L) if k != 'M_bus'], L['M_bus']
def cars():
    if _CAR: return _CAR
    N_ = _imp('cars'); M = [o for o in N_ if o.type == 'MESH']; cen = lambda o: sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector()) / 8; W_ = [o for o in M if 'heel' in o.name]
    for p in sorted({o.parent.name for o in M if 'ody' in o.name}):
        L = [o for o in M if o.parent.name == p]; c = cen(L[0]); L += [w for w in W_ if (cen(w) - c).length < 2.3]; me = slit(L); P = np.array([v.co for v in me.vertices]); P[:, :2] -= P[:, :2].mean(0); u, s, vt = np.linalg.svd(P[::7, :2], full_matrices=False); a = math.atan2(vt[0][1], vt[0][0]); R_ = np.array(Matrix.Rotation(pi / 2 - a, 3, 'Z')); P = P @ R_.T; P[:, :2] -= (P[:, :2].max(0) + P[:, :2].min(0)) / 2
        g = [i for i, m in enumerate(me.materials) if 'Glass' in m.name]; ii = np.array([q.material_index for q in me.polygons]); y = np.mean([P[me.polygons[k].vertices[0]][1] for k in np.where(np.isin(ii, g))[0]])
        if y > 0: P[:, :2] *= -1                                       # салон сдвинут назад: перёд машины смотрит в +y
        me.vertices.foreach_set('co', P.astype('f4').ravel()); me.update(); np.ptp(P[:, 1]) > 3 and len(P) > 3000 and _CAR.append(me)
        for m in me.materials:
            if m.name.startswith('Body') and not m.get('pk'):
                m['pk'] = 1; T = m.node_tree; b = next(q for q in T.nodes if q.type == 'BSDF_PRINCIPLED'); oi = T.nodes.new('ShaderNodeObjectInfo'); x = T.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MIX'; x.inputs[0].default_value = .72; k = b.inputs['Base Color']
                if k.links: T.links.new(k.links[0].from_socket, x.inputs[6])
                else: x.inputs[6].default_value = k.default_value
                T.links.new(oi.outputs['Color'], x.inputs[7]); T.links.new(x.outputs[2], k); b.inputs['Roughness'].default_value = .28
    [bpy.data.objects.remove(o) for o in N_]; return _CAR
def avtobus():
    N_ = _imp('bus'); L = [o for o in N_ if o.type == 'MESH']; me = slit(L); [bpy.data.objects.remove(o) for o in N_]; P = np.array([v.co for v in me.vertices]); s = 11.5 / np.ptp(P, 0).max(); P *= s; P -= np.array([*((P.max(0) + P.min(0)) / 2)[:2], P[:, 2].min()]); 
    if np.ptp(P[:, 0]) > np.ptp(P[:, 1]): P = P @ np.array(Matrix.Rotation(pi / 2, 3, 'Z')).T
    me.vertices.foreach_set('co', P.astype('f4').ravel()); me.update(); return me
CC = [(.75, .75, .74), (.75, .75, .74), (.04, .04, .045), (.04, .04, .045), (.30, .31, .32), (.45, .46, .48), (.22, .02, .025), (.03, .06, .16), (.34, .29, .20), (.10, .12, .10)]
class Potok:                                                          # поток по настоящим полосам
    def __init__(s, c, r=430, gap=(9, 30), v=9., seed=3, bus=True):
        R = random.Random(seed); s.c = []; Mc, mb = mash(); mb = mb if bus else None; s.v = v
        for L, w, one in json.load(open(f'{GD}/ways.json'))['ways']:
            P = [np.array(p) for p in L]; D = [0.]; [D.append(D[-1] + float(np.linalg.norm(b - a))) for a, b in zip(P[:-1], P[1:])]
            if D[-1] < 14 or min(math.dist(p, c) for p in L) > r: continue
            n = max(1, round(w / 3.4)); lanes = [((i + .5 - n / 2) * w / n, 1) for i in range(n)] if one else [((i + .5) * w / 2 / max(1, n // 2), d) for i in range(max(1, n // 2)) for d in (1, -1)]
            for off, d in lanes:
                u = R.uniform(0, 12)
                while u < D[-1] - 3:
                    b = mb and R.random() < .035; o = link(bpy.data.objects.new('car', mb if b else R.choice(Mc))); o.color = (*R.choice(CC), 1); s.c.append((o, P, D, u, off, d, R.uniform(.85, 1.1))); u += R.uniform(*gap) + (8 if b else 0)
        s.at(0)
    def at(s, T):
        for o, P, D, u, off, d, k in s.c:
            x = (u + s.v * T * k) % D[-1]; x = x if d > 0 else D[-1] - x; i = min(int(np.searchsorted(D, x, 'right')) - 1, len(P) - 2); a, b = P[i], P[i + 1]; t = (b - a) / max(np.linalg.norm(b - a), .01) * d; p = a + (b - a) * ((x - D[i]) / max(D[i + 1] - D[i], .01)); q = p + np.array([t[1], -t[0]]) * off; o.location = (q[0], q[1], .07); o.rotation_euler = (0, 0, math.atan2(-t[0], t[1]))
def fonari(c, r=430):                                                 # двойные фонари вдоль улиц, как на фото площади
    m = dal(mt('stolb', (.33, .35, .36), .5, 0, .4)); b = Bars(); b.add((0, 0, 0), (0, 0, 10.5), .16); b.add((0, 0, 0), (0, 0, 1.2), .3); [b.add((0, 0, 10.2), (s * 1.5, 0, 11.2), .1) for s in (-1, 1)]; [b.add((s * 1.3, 0, 11.15), (s * 2.4, 0, 11.45), .42, .14) for s in (-1, 1)]; o = b.mesh('fon', m); me = o.data; bpy.data.objects.remove(o); seen = set()
    for L, w, _ in json.load(open(f'{GD}/ways.json'))['ways']:
        for a, b_ in zip(L[:-1], L[1:]):
            l = math.dist(a, b_)
            for u in np.arange(6, l, 32):
                x, y = a[0] + (b_[0] - a[0]) * u / l, a[1] + (b_[1] - a[1]) * u / l; d = ((b_[0] - a[0]) / l, (b_[1] - a[1]) / l)
                if w < 10 or math.dist((x, y), c) > r: continue
                for s in (-1, 1):
                    X, Y = x - d[1] * s * (w / 2 + 1), y + d[0] * s * (w / 2 + 1); k = (round(X / 14), round(Y / 14))
                    if k not in seen: seen.add(k); o = link(bpy.data.objects.new('fon', me)); o.location = (X, Y, 0); o.rotation_euler = (0, 0, math.atan2(d[1], d[0]) + pi / 2)
def monument():                                                       # стела 28 м с золотой фигурой на крылатом барсе; упрощённо
    st = dal(mt('granit', (.50, .40, .32), .6, 0, 0, .3, 2, .03)); g = mt('zoloto', (.72, .46, .10), .28, 0, .9); x, y = CEN; b0 = set(sc.objects); [cu((0, 0, .15 + i * .28), (13 - i * 1.7, 13 - i * 1.7, .3), st) for i in range(4)]; V = []
    for z, r in ((1.2, 1.7), (3.4, 1.55), (3.41, 1.25), (24.0, .92), (24.01, 1.25), (24.8, 1.35), (24.81, .9), (25.4, .85)): V += [(r * math.cos(a), r * math.sin(a), z) for a in np.linspace(0, 2 * pi, 17)[:-1]]
    poly(V, [(k * 16 + i, k * 16 + (i + 1) % 16, k * 16 + 16 + (i + 1) % 16, k * 16 + 16 + i) for k in range(7) for i in range(16)], st); [tube([(1.17 * math.cos(a), 1.17 * math.sin(a), z) for a in np.linspace(0, 2 * pi, 30)], .07, g) for z in (4.5, 9, 13.5, 18, 22.5)]
    ball((0, 0, 26.1), (.42, .95, .42), g); ball((0, -1.0, 26.5), .36, g); [bar((s * .22, u, 25.4), (s * .22, u, 26), .18, .18, g) for s in (-1, 1) for u in (-.6, .6)]; [poly([(s * .3, -.4, 26.2), (s * 1.7, .3, 27.6), (s * 1.3, .9, 27.1), (s * .3, .7, 26.3)], [(0, 1, 2, 3)], g) for s in (-1, 1)]; bar((0, .1, 26.4), (0, .1, 27.6), .42, .34, g); ball((0, .1, 27.85), .24, g); bar((0, .1, 28), (0, .1, 28.5), .16, .16, g); bar((.2, .1, 27.3), (.75, -.4, 27.9), .13, .13, g)
    for j in range(-5, 6): a = pi / 2 + j * .17; cu((17 * math.cos(a), -17 * math.sin(a), 1.4), (2.7, .5, 2.8), st, 0, 0, -a + pi / 2)
    e = empt(set(sc.objects) - b0, 'MON'); e.location = (x, y, 0); e.rotation_euler = (0, 0, RZ); return e
class Bsh:                                                            # башня по частям: показать, опустить сверху, качнуть
    def __init__(s, m, loc=(*CEN, 0), rz=RZ, ck=True):
        s.e = link(bpy.data.objects.new('BSH', None)); s.p = []; s.m = m; st = dal(mt('kamen', (.46, .41, .33), .85, 0, 0, .5, 3, .05)); b0 = set(sc.objects)
        if ck: [s.p.append((-1, 'c', q, cokol(q, st))) for q in range(4)]
        for f, Z in ((1, Z1), (2, Z2), (3, Z3), (4, Z4)):
            for i in range(len(Z) - 1): [s.p.append((Z[i], (f, i), q, [seg((f, i, q), m)])) for q in (range(4) if f < 4 else (0,))]
        for n, z in ((1, 57.6), (2, 115.7), (3, 276.1)): b1 = set(sc.objects); etazh(n, m); s.p.append((z - 1, 'e%d' % n, 0, list(set(sc.objects) - b1)))
        for j in range(4): s.p.append((50, 'a', j, arka(m, j)))
        for o in set(sc.objects) - b0:
            if o.parent is None and o != s.e: o.parent = s.e
        s.b = {o: o.location.copy() for _, _, _, L in s.p for o in L}; s.e.location = loc; s.e.rotation_euler = (0, 0, rz)
    def vid(s, top, fly=0., step=7., q_=None, net=(), up=60.):         # видно всё ниже top; последние части ещё спускаются с крана
        for z, k, q, L in s.p:
            on = z + (q * step * .25 if isinstance(k, tuple) and k[0] < 4 else 0) < top and k not in net and (k[0] if isinstance(k, tuple) else k) not in net and (q_ is None or q in q_ or not isinstance(k, tuple)); d = max(0, 1 - (top - z) / max(fly, .01)) if fly and z > 0 else 0
            for o in L: o.hide_render = not on; b = s.b[o]; o.location = (b.x, b.y, b.z + up * d * d)
    def krasit(s, f, m):                                              # f(z, вид, нога) → перекрасить часть
        for z, k, q, L in s.p:
            if f(z, k, q):
                for o in L:
                    if o.type == 'MESH' and o.material_slots: o.material_slots[0].link = 'OBJECT'; o.material_slots[0].material = m
    def kach(s, A):                                                   # качнуть: сдвиг растёт с высотой
        for z, k, q, L in s.p:
            for o in L: b = s.b[o]; o.location = (b.x + A * (max(z, 0) / 276) ** 1.7, b.y, b.z)
def kran_u(x, y, h, rz, d=(330, -40)): return bolshoy_kran(x, y, h, rz)
def pered(x, y, z=0):                                                 # точка из осей башни в город
    c, s = math.cos(RZ), math.sin(RZ); return (CEN[0] + x * c - y * s, CEN[1] + x * s + y * c, z)
def studia():                                                         # тёмно-синяя студия с сеткой для объяснений
    w = bpy.data.worlds.new('st'); sc.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; bg = next(n for n in N if n.type == 'BACKGROUND'); tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.045, .13, .26, 1); r.color_ramp.elements[1].color = (.006, .022, .065, 1); r.color_ramp.elements[1].position = .55; L.new(s.outputs[2], r.inputs[0]); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.
    sun(-118, 42, 5.2, (1, .90, .76), .03); sun(40, 25, 2.2, (.45, .68, 1), .05)
    m, T, b = _mat('pol', .75, (.018, .055, .12)); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); q = N.new('ShaderNodeTexBrick'); q.offset = 0; q.inputs['Scale'].default_value = 1; q.inputs['Brick Width'].default_value = 10; q.inputs['Row Height'].default_value = 10; q.inputs['Mortar Size'].default_value = .10; q.inputs['Color1'].default_value = q.inputs['Color2'].default_value = (.018, .055, .12, 1); q.inputs['Mortar'].default_value = (.10, .26, .42, 1); L.new(g.outputs['Position'], q.inputs['Vector']); L.new(q.outputs[0], b.inputs['Base Color']); hazy(m, (.07, .20, .40), 250, 1100, 1.); mesh('pol', [(-2500, -2500, 0), (2500, -2500, 0), (2500, 2500, 0), (-2500, 2500, 0)], [(0, 1, 2, 3)], m, False)
def svet_al(el=33, az=-142): vecher(el, .85); [bpy.data.objects.remove(o) for o in list(sc.objects) if o.type == 'LIGHT']; sun(az, el, 5.2, (1, .84, .64), .010)
def almata(c=CEN, r=430, gap=(9, 30), v=9., mon=True, el=33, az=-142): svet_al(el, az); city(); fonari(c, r); mon and monument(); return Potok(c, r, gap, v)



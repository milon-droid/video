# Планы ролика (подключается из film.py). Каждый: возвращает (шаг(t), экспозиция).
SH = {}
def shot(f): SH[f.__name__] = f; return f
tie = lambda: _mat('tie', .8, (.5, .33, .16))[0]
def rolls():
    f = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5); rp = _rope()
    for j, (x, y, rz, z) in enumerate(((-1.75, 1.0, .1, 0), (-1.55, 1.62, -.12, 0), (-1.65, 1.3, .02, .47))):
        n = 60; V = [(q * .55, (.27 - .0040 * i) * math.cos(i * .5), .27 + (.27 - .0040 * i) * math.sin(i * .5)) for i in range(n) for q in (-1, 1)]; o = mesh('roll', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n - 1)], f, uv=[(v[0], i // 2 * .1) for i, v in enumerate(V)]); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .028; o.location = (x, y, z + .02); o.rotation_euler = (0, 0, rz)
        for q in (-.3, .3): c = tube([(q, .30 * math.cos(a), .27 + .30 * math.sin(a)) for a in np.linspace(0, 6.4, 30)], .012, rp); c.location = o.location; c.rotation_euler = o.rotation_euler
def parts(ring=True):
    w, d, g = woods(); random.seed(3)
    for i in range(30): rod((-1.0 + random.uniform(-.1, .1), -.3 + i * .03, .06 + .05 * (i % 4)), (1.7 + random.uniform(-.1, .1), -.25 + i * .03 + random.uniform(-.08, .08), .07 + .05 * (i % 4)), .019, w)
    rolls()
    for i in range(16): x = .55 + i * .05; rod((x, 1.0, .05), (x + .30, 2.6, .10 + .03 * (i % 4)), .017, w); rod((x + .30, 1.0, .12), (x, 2.6, .17 + .03 * (i % 4)), .017, w)
    if ring: e = group(lambda: shanyrak(w)); e.rotation_euler = (1.15, 0, .35); e.location = Vector((.3, -.75, .60)) - (e.rotation_euler.to_matrix() @ Vector((0, 0, Ht + .08)))
def tumble(m=None):                               # перекати-поле
    m = _mat('tw', .9, (.42, .27, .12))[0]; r = random.Random(4)
    def f():
        for _ in range(150):
            v = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized(); a = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).cross(v).normalized(); tube([v * .30 * u + a * .16 * math.sin(u * 2.6) for u in np.linspace(.1, 1, 8)], .0035, m, 0)
    return group(f)
def ringat(par): w, d, g = woods(); e = group(lambda: shanyrak(w)); return e
# --- начало
@shot
def a1():                                         # юрта, буря встаёт стеной
    c0 = (-2.6, -9.4, .75); env('dark', c0, (0, 0), 7500, 3.5); full(); yard(); s = storm(38, 27, 1., .1); tw = tumble()
    def st(t): u = ss(t); s.set(mix((38,), (17,), t)[0], 27 + 3 * t); cam(add(mix(c0, (-1.7, -7.6, .95), u), hand(t)), (.1, 0, 2.5 + .5 * u), 24, 8, roll=.015 * math.sin(t * 5)); wind(.35 + .3 * t); x = -5 + 7.5 * t; tw.location = (x, -4.6, .30 + .22 * abs(math.sin(t * 9))); tw.rotation_euler = (.5, x / .3, 0)
    return st, .55
@shot
def a2():                                         # буря несётся на камеру
    c0 = (0, -7, .32); env('dark', c0, (0, 5), 6500, 0); s = storm(60, 30, 1.05, .32, start=14); tw = tumble(); s2 = storm(20, 7, .8, .7, k=.0, start=5); rocks([(-1.1, -4.6, .3), (1.3, -3.6, .45)])
    def st(t): u = t * t; y = 60 - 50 * u; s.set(y, 32 + 2 * u); s2.k.default_value = .9 * ss(t, .6, 1); s2.set(4 - 7 * ss(t, .6, 1), 6); cam(add(c0, hand(t, 1 + 3 * t)), (0, 10, 4.2 + 1.2 * t), 20, None, roll=.03 * math.sin(t * 11) * t); wind(.3 + .9 * t, 8); x = -2.6 + 5 * t; tw.location = (x, -4.9 - t, .30 + .3 * abs(math.sin(t * 7))); tw.rotation_euler = (.6, x / .3, .3)
    return st, .5
def build(p, w, d, g, R_):                        # сборка целиком: p 0..1
    def f():
        if p > .04: door(w, d, g)
        if p > .10: kerege(w, tie(), 0, 2 * pi * min((p - .10) / .22, 1))
        if p > .34: k = ss(p, .34, .44); shanyrak(w, -2.6 * (1 - k))
        if p > .44: uyk(w, 64, int(64 * min((p - .44) / .22, 1)), .6, 4)
        if p > .68: felt(min((p - .68) / .30, .995) if p < .98 else 1.)
    R_(f)
@shot
def a3():                                         # вся сборка одним планом (для перемотки назад)
    c0 = (-3.6, -8.6, 2.6); env('storm', c0, (0, 0), 7000, 3.4); yard(); s = storm(44, 20, 1.); w, d, g = woods(); G = Re()
    def st(t): build(t, w, d, g, G); s.set(54 - 14 * t, 16 + 7 * t); cam(mix(c0, (-2.2, -9.0, 1.7), t), (0, 0, 1.75), 27, 8); wind(.12)
    return st, .45
# --- дано
@shot
def d1():
    c0 = (-2.3, -5.6, 1.9); env('storm', c0, (0, 6), 7000, 2.2); parts(); s = storm(52, 25, 1., .2); ca = glb('z_camel', 2.3, 5.4, 2.35, 2.4); sandyk(-2.9, .2, .5, .4, None, 0); prop('metal_jug', -2.35, -.2, .3, 1); prop('wicker_basket_01', 2.6, .4, .34, .3); prop('wooden_bucket_01', 2.3, -.35, .34, 0)
    def st(t): u = ss(t); s.set(52 - 5 * t, 25); cam(mix(c0, (.5, -5.2, 1.0), u), mix((.1, 1, .7), (.35, 3, 1.75), u), 26, 5); wind(.12); ca.rotation_euler.z = 2.4 + .05 * math.sin(t * 3)
    return st, .45
@shot
def d2():                                         # облёт груды деталей крупно
    c0 = (-2.9, -1.3, .55); env('storm', c0, (0, 1), 5000, 2.2); parts(); s = storm(40, 22, 1., .5)
    def st(t): cam(mix(c0, (-1.5, -2.3, .75), t), mix((-1.0, .8, .35), (.4, -.2, .5), t), 34, 2.8); wind(.12)
    return st, .5
# --- дверь и кереге
def door2(w, d, g, op):                           # дверь с открывающимися створками
    rz = DOOR + pi / 2; u = Vector((math.cos(rz), math.sin(rz), 0)); f = Vector((math.cos(DOOR), math.sin(DOOR), 0)); D0 = f * (R + .02)
    for sx in (-1, 1): box(D0 + u * sx * .50 + Vector((0, 0, .80)), (.10, .20, 1.62), w, rz)
    box(D0 + Vector((0, 0, 1.60)), (1.16, .24, .13), w, rz); box(D0 + Vector((0, 0, .06)), (1.12, .24, .12), d, rz); L = []
    for sx in (-1, 1):
        def leaf():
            box((-sx * .22, 0, .82), (.44, .06, 1.40), d)
            for zz, hh in ((-.40, .46), (.12, .46), (.52, .22)): box((-sx * .22, -.035, .82 + zz), (.34, .03, hh), w, 0, .02); plate((-sx * .22, -.0535, .82 + zz), (1, 0, 0), .318, hh - .022, imat('door' if hh > .3 else 'baskur', .5, .5), 0 if hh > .3 else .21, 1 if hh > .3 else .79)
        e = group(leaf); plate(D0 + f * .1215 + Vector((0, 0, 1.60)), u, 1.13, .11, imat('baskur', .5, .5), 0, 4) if sx > 0 else None; e.location = D0 + u * sx * .445; e.rotation_euler = (0, 0, rz); L.append((e, sx, rz))
    return L
@shot
def k1():                                         # одна дверь посреди степи
    CLR[:] = [(-.42, -3.2, 1.5)]; c0 = (-2.5, -7.4, 1.0); env('storm', c0, (0, 0), 7500, 1.6); s = storm(46, 24, 1., .4); w, d, g = woods(); L = door2(w, d, g, 0); rocks([(1.9, -1.6, .4), (-2.3, -1.2, .3)])
    def st(t):
        u = ss(t); s.set(46 - 3 * t, 24); cam(mix(c0, (1.1, -6.6, .95), u), (-.4, -2.6, 1.0), 33, 3.2); wind(.12)
        for e, sx, rz in L: e.rotation_euler.z = rz + sx * -1.25 * ss(t, .35, .8)
    return st, .5
@shot
def k2():                                         # хлопок дверью
    CLR[:] = [(-.6, -3.4, 1.6)]; c0 = (-1.15, -4.65, 1.05); env('storm', c0, (0, 0), 4500, 1.6); s = storm(40, 24, 1., .4); w, d, g = woods(); L = door2(w, d, g, 0); P = Puffs(9)
    def st(t):
        q = ss(t, .1, .38) ** 2; sh = max(0, 1 - abs(t - .42) * 9) * .03; cam(add(c0, (sh * math.sin(t * 90), 0, sh * math.cos(t * 70))), (-.42, -2.6, .92), 27, 4); wind(.12)
        for e, sx, rz in L: e.rotation_euler.z = rz + sx * -1.25 * (1 - q) + (sx * -.10 * math.sin((t - .38) * 40) * math.exp(-(t - .38) * 14) if t > .38 else 0)
        P.at((-.45, -2.85, .1), (t - .36) / .64, .55, .8)
    return st, .5
@shot
def k3():                                         # кереге раскрывается
    CLR[:] = [(0, -1.6, 1.5), (1.4, -1.2, 1.3), (-1.4, -1.2, 1.3)]; c0 = (-.5, -2.9, .8); env('storm', c0, (0, 6), 6500, .5); s = storm(44, 23, 1.); w, d, g = woods(); G = Re(); tm = tie(); bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.027, location=(0, 0, -50)); bm_ = bpy.context.object; bm_.data.materials.append(tm); bm_ = bm_.data
    def st(t):
        o = ss(t, .08, .85)
        def f():
            x = -1.7
            for j in range(26):
                stp = .045 + .185 * o; h = 1.86 - .44 * o; sl = stp * 5
                for sg in (-1, 1): y = .02 * sg; rod((x if sg > 0 else x + sl, y, 0), (x + sl if sg > 0 else x, y, h), .02, w)
                for z in range(1, 5): q = link(bpy.data.objects.new('t', bm_)); q.location = (x + sl * z / 5, -.03, h * z / 5)
                x += stp
        G(f); cam(mix(c0, (.35, -2.6, .95), ss(t)), (mix((-.9,), (.45,), ss(t))[0], 0, .92), 26, 3.2); wind(.14)
    return st, .5
@shot
def k4():                                         # стены замыкают круг, вид сверху
    env('storm', (0, 0, 9), (0, 1), 0, mt=False); GR.clear(); random.seed(1); grass2(5000, (0, -9), (0, 0), 3.2, 1.0, 20); w, d, g = woods(); door(w, d, g); G = Re(); yard()
    def st(t): G(lambda: kerege(w, tie(), 0, 2 * pi * ss(t, .05, .9))); a = .5 * t; cam((1.6 * math.sin(a), -3.4 * math.cos(a), 8.6 - .8 * t), (0, 0, .3), 26); wind(.15)
    return st, .5
@shot
def b1():                                         # буря прибавляет
    c0 = (-1.2, -5.8, .45); env('dark', c0, (0, 4), 6500, 3.2); w, d, g = woods(); door(w, d, g); kerege(w, tie()); s = storm(44, 26, 1.05, .62, start=20); tw = tumble()
    def st(t): u = ss(t); s.set(44 - 24 * u, 26 + 2 * u); cam(add(c0, hand(t, 2)), (.3, 0, 2.3 + .5 * u), 26 + 5 * u, 5, roll=.02 * math.sin(t * 8)); wind(.35 + .6 * t, 7); x = -3.4 + 7 * t; tw.location = (x, -3.6, .3 + .3 * abs(math.sin(t * 8))); tw.rotation_euler = (.4, x / .3, 0)
    return st, .5
# --- шаңырақ
def bakan(d, top=2.96): e = group(lambda: (rod((0, 0, 0), (0, 0, top - .12), .034, d), rod((0, 0, top - .14), (.13, 0, top + .06), .026, d), rod((0, 0, top - .14), (-.13, 0, top + .06), .026, d))); return e
@shot
def s1():
    env('storm', (.7, -2, .5), (0, 6), 0); s = storm(46, 26, 1., .2); w, d, g = woods(); kerege(w, tie()); door(w, d, g); r_ = ringat(0); b = bakan(d); cam((.75, -2.05, .55), (0, 0, 2), 20)
    def st(t): u = ss(t, 0, .8); dz = -1.9 * (1 - u); wb = .05 * math.sin(t * 13) * (1 - .4 * t); r_.location = (.25 * wb, 0, dz); r_.rotation_euler = (wb * .5, wb, 0); b.location = (0, 0, dz); cam(mix((.95, -2.05, .7), (.65, -1.95, .4), u), (0, .1, 1.35 + 1.55 * u), 20, 5.6)
    return st, .4
@shot
def s2():                                         # чих: круг кренится и падает
    c0 = (-1.3, -2.2, .9); env('storm', c0, (0, 6), 3500, 3.2); s = storm(46, 26, 1., .7); w, d, g = woods(); kerege(w, tie(), .6, 5.7); r_ = ringat(0); b = bakan(d); P = Puffs(11); cam(c0, (0, 0, 2))
    def st(t):
        k = ss(t, .10, .34) * .35; f = min(max((t - .34) / .26, 0), 1) ** 2; an = k + f * 1.15; bo = .10 * math.sin(max(t - .60, 0) * 30) * math.exp(-max(t - .60, 0) * 12) if t > .60 else 0; b.rotation_euler = (0, an, 0); L_ = Ht + .08; tp = Vector((math.sin(an) * 2.96, 0, math.cos(an) * 2.96)); z = max(tp.z + .02, .60 - .52 * ss(t, .60, .80) + abs(bo)); ra = an * 1.05 if t < .60 else 1.5 - 1.45 * ss(t, .60, .80); M_ = __import__('mathutils').Euler((0, ra, 0)).to_matrix(); r_.rotation_euler = (0, ra, 0); r_.location = Vector((tp.x + (.35 * ss(t, .60, .80)), 0, z)) - M_ @ Vector((0, 0, L_))
        P.at((1.9, 0, .05), (t - .58) / .5, .9, 1.2); sh = .035 * math.exp(-abs(t - .62) * 12) if t > .58 else 0; cam(add(c0, (sh * math.sin(t * 100), 0, sh * math.cos(t * 83))), mix((.1, 0, 2.2), (1.3, 0, .75), ss(t, .25, .62)), 22, 6)
    return st, .5
# --- уық
def one_uyk(a, k, m): q = [(R - .04, Hw), (R * .72, Hw + .52), (R * .36, Hw + 1.12), (Rt, Ht + .07)]; tube([P3(a, r + k, z + k * .45) for r, z in q], .019, m, 2)
@shot
def u1():                                         # с земли вверх: жерди влетают
    env('day', (0, 0, 0), (0, 1), 0, mt=False); w, d, g = woods(); kerege(w, tie()); shanyrak(w); b = bakan(d); G = Re(); n = 64
    def st(t):
        def f():
            for j in range(n):
                q = (t * 1.12 - (j * 29 % n) / n * .92) / .14
                if q > 0: one_uyk(.6 + j / n * 2 * pi, 2.6 * (1 - min(q, 1)) ** 2, w)
        G(f); cam((.35, -.45, .3), (0, 0, 3.2), 15, None, roll=.2 + .5 * t)
    return st, .35
@shot
def u2():                                         # каркас снаружи, медленный облёт
    c0 = (-4.4, -6.6, 3.6); env('storm', c0, (0, 0), 6000, 3.3); s = storm(40, 24, 1., .15); w, d, g = woods(); kerege(w, tie()); door(w, d, g); shanyrak(w); uyk(w); yard()
    def st(t): a = -2.2 + .5 * t; cam((7.6 * math.cos(a), 7.6 * math.sin(a), 3.5 - .5 * t), (0, 0, 1.75), 28, 8); wind(.14)
    return st, .45
@shot
def u3():                                         # вид сверху на солнце из жердей
    env('day', (0, 0, 0), (0, 1), 0, mt=False); grass2(4500, (0, -9), (0, 0), 3.2, 1.0, 20); w, d, g = woods(); kerege(w, tie()); door(w, d, g); shanyrak(w); uyk(w, 72); yard(); sandyk(.9, .9, .5, .5, None, 0); prop('brass_pot_01', -.7, .4, .25)
    def st(t): a = .35 * t; cam((.6 * math.sin(a), -.9 * math.cos(a), 10.4 - 2.6 * ss(t)), (0, 0, 1), 26, roll=a); wind(.1)
    return st, .3
# --- войлок
def _morda(O, e, lo, hi, r):                       # короткая шерсть на морде и ногах, живые глаза, тёмный нос
    from mathutils import Vector as Ve
    P0, P1, Cl = [], [], []; H_ = [m_ for o in O for m_ in (o.matrix_world @ v.co for v in o.data.vertices) if (m_.y - lo.y) / (hi.y - lo.y) < .16 and (m_.z - lo.z) / (hi.z - lo.z) > .5]
    a, b = min(H_, key=lambda q: q.z).z, max(H_, key=lambda q: q.z).z; y0 = min(q.y for q in H_); nz = min(H_, key=lambda q: q.y).z
    for o in O:
        m = o.matrix_world; N3 = m.to_3x3().inverted().transposed(); me = o.data; F_ = [f for f in me.polygons]; ar = np.array([f.area for f in F_]); cand = []
        for f, a_ in zip(F_, ar):
            q = m @ f.center; u = (q.z - lo.z) / (hi.z - lo.z); v = (q.y - lo.y) / (hi.y - lo.y)
            if u < .40 or (v < .34 and u > .45): cand.append((f, q, u, v, a_))
        if not cand: continue
        w = np.array([c[4] for c in cand]); R_ = np.random.RandomState(4); ix = R_.choice(len(cand), 90000, p=w / w.sum())
        for i in ix:
            f, q, u, v, _ = cand[i]; vs = [m @ me.vertices[j].co for j in f.vertices[:3]]; s1, s2 = R_.rand(2); k = math.sqrt(s1); q = vs[0] * (1 - k) + vs[1] * k * (1 - s2) + vs[2] * k * s2; n = (N3 @ f.normal).normalized(); dn = Ve((0, .55, -.75)) if u > .45 else Ve((0, 0, -1)); d = (n * .55 + (dn - n * dn.dot(n)) * .9 + Ve(R_.normal(0, .16, 3))).normalized(); no = min(1, math.hypot(q.x, (q.z - .572) * 1.15) / .06 if u > .45 else 1.); L_ = (.013 if u > .45 else .010) * (.35 + .65 * no) * R_.uniform(.7, 1.2); P0.append(q - n * .001); P1.append(q + d * L_); Cl.append((.35 + .65 * no) * R_.uniform(.65, 1.25))
    h = bpy.data.hair_curves.new('mh'); K = 3; h.add_curves([K] * len(P0)); P0, P1 = np.array(P0), np.array(P1); h.attributes['position'].data.foreach_set('vector', np.stack([P0, (P0 + P1) / 2 + [0, 0, .0006], P1], 1).astype('f4').ravel()); ra = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT'); ra.data.foreach_set('value', np.tile(np.array([.00075, .0006, .0001], 'f4'), len(P0))); ca = h.attributes.new('tn', 'FLOAT', 'CURVE'); ca.data.foreach_set('value', np.array(Cl, 'f4'))
    m, T, B_ = mat('mhair', .75); at = T.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'tn'; mx = T.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs[6].default_value = (.018, .010, .006, 1); mx.inputs[7].default_value = (.150, .080, .040, 1); T.links.new(at.outputs['Fac'], mx.inputs[0]); T.links.new(mx.outputs[2], B_.inputs['Base Color']); h.materials.append(m)
    ho = link(bpy.data.objects.new('mh', h)); ho.parent = e; ho.matrix_parent_inverse = e.matrix_world.inverted(); print('морда', round(a, 3), round(b, 3), round(y0, 3), round(nz, 3), 'x', round(min(q.x for q in H_), 3), round(max(q.x for q in H_), 3))
    ey, pu = _mat('ovglaz', .06, (.15, .065, .014))[0], _mat('ovzr', .08, (.004, .003, .002))[0]
    for sx in (-1, 1):
        for o in O:
            iv = o.matrix_world.inverted(); q0 = Ve((sx * EYE[0], -3, EYE[1])); ok, l, nn, _ = o.ray_cast(iv @ q0, (iv.to_3x3() @ Ve((0, 1, 0))).normalized())
            if ok:
                q = o.matrix_world @ l; n = (o.matrix_world.to_3x3().inverted().transposed() @ nn).normalized(); d = (n * .5 + Ve((sx * .3, -.8, 0))).normalized()
                for rr_, mm, off, sc in ((.0195, ey, -.005, (1, 1, 1)), (.0108, pu, .0104, (1.25, .55, .62))):
                    bpy.ops.mesh.primitive_uv_sphere_add(radius=rr_, segments=32, ring_count=20, location=q + d * off); g = C.view_layer.objects.active if hasattr(C, 'view_layer') else bpy.context.object; g.scale = sc; g.rotation_euler = d.to_track_quat('-Y', 'Z').to_euler(); [setattr(f, 'use_smooth', True) for f in g.data.polygons]; g.data.materials.append(mm); g.parent = e; g.matrix_parent_inverse = e.matrix_world.inverted()
                break
EYE = (.084, .708)
def sheep():                                      # овца: тело покрыто завитками шерсти, морда и ноги голые
    e = glb('sheep', 0, .1, .95, 0); bpy.context.view_layer.update(); O = [o for o in e.children_recursive if o.type == 'MESH']; lo, hi = bb(O); fc = _mat('morda', .7, (.060, .032, .018))[0]; wl = mat('wl', .95, (.62, .52, .38)); w_ = wl[0]; r = random.Random(3); W_ = []
    for _ in range(5):                            # завиток: спираль
        k = r.uniform(.8, 1.2); o = tube([((.013 * (1 - q * .10)) * k * math.cos(q * 1.5), (.013 * (1 - q * .10)) * k * math.sin(q * 1.5), .004 + .0042 * q) for q in np.linspace(0, 8, 26)], .0052, w_, 1); C.objects.unlink(o); W_.append(o.data)
    for o in O:
        o.data.materials.clear(); o.data.materials.append(fc); m = o.matrix_world; N3 = m.to_3x3(); me = o.data; n = len(me.polygons)
        for j in r.sample(range(n), min(n, 30000)):
            f = me.polygons[j]; q = m @ f.center; u = (q.z - lo.z) / (hi.z - lo.z); v = (q.y - lo.y) / (hi.y - lo.y)
            if u < .36 or (v < .30 and u > .50 and not (u > .93 and v > .16)) or r.random() > .30: continue
            t = link(bpy.data.objects.new('zv', r.choice(W_))); t.location = q; t.rotation_euler = (N3 @ f.normal).to_track_quat('Z', 'Y').to_euler(); t.rotation_euler.rotate_axis('Z', r.uniform(0, 6.28)); t.scale = (r.uniform(1.1, 1.9),) * 3; t.parent = e; t.matrix_parent_inverse = e.matrix_world.inverted()
    _morda(O, e, lo, hi, r)
    print('овца', [tuple(round(x, 2) for x in v) for v in (lo, hi)], len(e.children)); return e
def msheep(px=.046):                              # блочная овца в духе «Майнкрафта»: свои кубики и свои пиксели
    r = random.Random(7); m, T, b = _mat('vox', .92); a = T.nodes.new('ShaderNodeVertexColor'); a.layer_name = 'c'; T.links.new(a.outputs[0], b.inputs['Base Color'])
    WOOL = lambda i, j: (lambda k: (.74 * k, .72 * k, .66 * k))(r.choice((.72, .82, .9, 1, 1))); SKIN = lambda i, j: (lambda k: (.50 * k, .30 * k, .20 * k))(r.choice((.84, .92, 1)))
    def cube_(c, n, f, col, face=None):           # c — центр в пикселях, n — число пикселей по осям, f — раздутие
        V, F, C = [], [], []
        for ax in range(3):
            u, v = [(1, 2), (0, 2), (0, 1)][ax]
            for sg in (-1, 1):
                for i in range(n[u]):
                    for j in range(n[v]):
                        q = []
                        for di, dj in ((0, 0), (1, 0), (1, 1), (0, 1)): z = [0, 0, 0]; z[ax] = sg * (n[ax] / 2 + f); z[u] = ((i + di) / n[u] - .5) * (n[u] + 2 * f); z[v] = ((j + dj) / n[v] - .5) * (n[v] + 2 * f); q.append(tuple((c[k] + z[k]) * px for k in range(3)))
                        F.append(tuple(range(len(V), len(V) + 4))); V += q; C.append(face[j][i] if face and ax == 1 and sg < 0 else col(i, j))
        o = mesh('vx', V, F, m, False); at = o.data.color_attributes.new('c', 'FLOAT_COLOR', 'CORNER'); at.data.foreach_set('color', [x for c_ in C for _ in range(4) for x in (*c_, 1)]); return o
    W_, B_, K_, P_ = (.80, .80, .78), (.015, .012, .012), (.50, .30, .20), (.62, .27, .25); fc = [[K_] * 6 for _ in range(6)]; fc[3][0] = fc[3][5] = W_; fc[3][1] = fc[3][4] = B_; fc[1][2] = fc[1][3] = P_; fc[0][2] = fc[0][3] = (.36, .17, .14)
    e = bpy.data.objects.new('ov', None); link(e); hd = bpy.data.objects.new('hd', None); link(hd); hd.parent = e; hd.location = (0, -7.5 * px, 18.5 * px); wool = []
    def put(o, par=e, w=False): o.parent = par; w and wool.append(o); return o
    put(cube_((0, 0, 15), (8, 16, 6), 0, SKIN)); put(cube_((0, 0, 15), (8, 16, 6), 1.75, WOOL), w=True)
    for x in (-3, 3):
        for y in (-5, 7): put(cube_((x, y, 6), (4, 4, 12), 0, SKIN)); put(cube_((x, y, 9), (4, 4, 6), .5, WOOL), w=True)
    put(cube_((0, -3, 0), (6, 8, 6), 0, SKIN, fc), hd); put(cube_((0, -1.6, .7), (6, 6, 6), .6, WOOL), hd, True); cb = [cube_((0, 0, 0), (5, 5, 5), 0, WOOL) for _ in range(3)]
    return e, hd, wool, cb
SHEAR = .46                                       # когда шерсть «отстригается» (доля плана) — то же число в ui.js
@shot
def w1():                                         # блочная овца в настоящей степи: смотрит в камеру, шерсть слетает кубиками
    c0 = (-1.5, -2.9, .95); env('day', c0, (0, 3), 5500, .8); e, hd, wool, cb = msheep(); e.rotation_euler = (0, 0, .10); rocks([(1.6, 1.6, .5)])
    def st(t):
        cut = t >= SHEAR; q = (t - SHEAR) * 8; hd.rotation_euler = (.55 * ss(t, .10, .18) * (1 - ss(t, .26, .33)) + (.10 * math.sin(q * 9) * max(0, 1 - q) if cut else 0), 0, .30 * math.sin(t * 6) * (0 if cut else 1) + (.42 * ss(t, .60, .66) - .42 * ss(t, .86, .92)))
        for o in wool: o.hide_render = cut
        for i, o in enumerate(cb):
            o.hide_render = not cut; a = -2.75 + i * .52; u = min(q / .55, 1); d = .30 + .62 * u; o.location = (d * math.cos(a), d * math.sin(a) - .05, .72 * (1 - u) + .17 + .9 * u * (1 - u) + .035 * math.sin(t * 22 + i)); o.rotation_euler = (0, 0, t * 9 + i)
        e.location.z = .16 * math.sin(pi * min(max(q / .45, 0), 1)); cam(mix(c0, (-.95, -2.55, .85), ss(t)), (0, -.15, .62), 30, 3.2); wind(.12)
    return st, .4
@shot
def w2():                                         # войлок: полотнища опускают с верха стены одно за другим, потом кроют крышу
    c0 = (-2.4, -8.8, 1.5); env('storm', c0, (0, 0), 6500, 3.4); s = storm(34, 25, 1., -.12); w, d, g = woods(); kerege(w, tie()); door(w, d, g); shanyrak(w); uyk(w); yard(); G = Re(); f1 = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5); f2 = fabric('felt2', 'wool_boucle', (.50, .41, .29), 9, .8, .4)
    p = [(R + .075, Hw - .30 + .30 * i / 8) for i in range(9)] + [(lambda q: (q[0], q[1] + .05 * i / 24))(roof(i / 24 * .985)) for i in range(25)]; s_, L_ = DOOR + DW, (2 * pi - 2 * DW) / 4; O = (0, 3, 1, 2)
    def st(t):
        def f():
            if t >= .985: felt(1., False, False); return
            for k in range(4):
                q = ss(t, .01 + .13 * k, .20 + .13 * k); a = s_ + L_ * O[k]
                if q > .02: surf('wall%d' % k, [(R + .03 + .05 * math.sin(pi * i / 26) * (1 - q), Hw * (1 - q * i / 26)) for i in range(27)][::-1], a - (.03 if O[k] else 0), a + L_ + (.03 if O[k] < 3 else 0), f1, .03, seed=k)
            for k in range(2):
                q = ss(t, .56 + .16 * k, .80 + .17 * k); n = int(3 + q * (len(p) - 3))
                if q > .02: z = .035 * k; surf('r%d' % k, [(r + z, h + z) for r, h in p[:n]], *((DOOR + .30, DOOR + pi + .25) if k == 0 else (DOOR + pi - .1, DOOR + 2 * pi + .42)), f2 if k == 0 else f1, .03, seed=3 + 4 * k)
        G(f); s.set(34 - 5 * t, 25); cam(mix(c0, (1.2, -8.8, 1.25), ss(t)), (0, 0, 1.95), 28, 8); wind(.2)
    return st, .45
@shot
def w3():                                         # порыв рвёт край войлока, потом верёвки
    c0 = (2.6, -5.6, 1.1); env('dark', c0, (0, 0), 6000, 3.2); s = storm(24, 24, 1., .3, start=8); w, d, g = woods(); kerege(w, tie()); door(w, d, g); shanyrak(w); uyk(w); f1 = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5); G = Re(); Ln = lambda a, b, n: [tuple(np.array(a) + (np.array(b) - np.array(a)) * i / n) for i in range(n + 1)]; rp = _rope(); e0 = DOOR + DW + .95; surf('r1', [(R + .075, Hw - .30 + .30 * i / 8) for i in range(9)] + [roof(i / 24 * .96) for i in range(25)], 0, 2 * pi, fabric('felt2', 'wool_boucle', (.50, .41, .29), 9, .8, .4), .03, seed=3); surf('wall', Ln((R + .03, 0), (R, Hw), 26), e0, DOOR + 2 * pi - DW, f1, .03)
    def st(t):
        k = ss(t, .05, .22) * (1 - ss(t, .58, .74))
        def f():
            n, mz = 46, 16; V, UV = [], []
            for i in range(n + 1):
                u = 1 - i / n; a = DOOR + DW + .95 * (i / n)
                for j in range(mz + 1): z = Hw * j / mz; q = k * u ** 1.4 * (1 - .55 * (j / mz) ** 3); wv = math.sin(u * 7 - t * 26 + j * .25) * .16 * k * u; r = R + .03 + 1.25 * q + wv; V.append((r * math.cos(a + .28 * q), r * math.sin(a + .28 * q), z + .55 * q * u + wv * .4)); UV.append((a, z / 2.6))
            o = mesh('fl', V, [(i * (mz + 1) + j, (i + 1) * (mz + 1) + j, (i + 1) * (mz + 1) + j + 1, i * (mz + 1) + j + 1) for i in range(n) for j in range(mz)], f1, uv=UV); md = o.modifiers.new('t', 'SOLIDIFY'); md.thickness = .035
            for q_, z in enumerate((.45, .85, 1.25)):
                p = ss(t, .60 + .09 * q_, .74 + .09 * q_)
                if p > .01: tube([P3(DOOR + DW + (2 * pi - 2 * DW) * p * i / 160, R + .10, z + .02 * math.sin(i)) for i in range(161)], .017, rp)
        G(f); cam(add(c0, hand(t, 2.5)), (.75, -1.6, 1.15), 25, 5, roll=.02 * math.sin(t * 9)); wind(.8 - .2 * t, 8)
    return st, .55
# --- удар
@shot
def z1():
    c0 = (-2.0, -9.6, .8); env('dark', c0, (0, 0), 7500, 3.5); full(); yard(); s = storm(24, 23, 1.05, .1, start=6); s2 = storm(6, 8, .8, .4, k=0, start=22); s3 = storm(-4, 5, .62, .8, k=0, start=3); P = Puffs(12, k=.6)
    def st(t): u = t * t; s.set(24 - 18.5 * ss(t, 0, .45), 23 - 6 * ss(t, 0, .45)); s2.k.default_value = .85 * ss(t, .30, .5); s2.set(3.2 - .6 * t, 7, 3 * t); s3.k.default_value = .74 * ss(t, .42, .62) * (.7 + .3 * math.sin(t * 17)); s3.set(-3.6 - t, 5.6, 6 * t); sh = .06 * ss(t, .35, .5) * (1.2 - t); cam(add(c0, (sh * math.sin(t * 77), 0, sh * math.cos(t * 91))), (0, 0, 2.3), 27 + 4 * ss(t), 8, roll=.05 * math.sin(t * 6) * ss(t, .3, .6)); wind(.4 + 1.0 * ss(t, .2, .5), 10); P.at((0, 2.4, .3), (t - .34) / .6, 2.6, 3.2)
    return st, .6
@shot
def z2():                                         # из бури через дверь внутрь, одной камерой
    c0 = (-.75, -8.4, 1.25); env('dark', c0, (0, 0), 6000, 3.4); inside(night=True, open_=True); s = storm(9, 14, .9, .3, start=11); s3 = storm(-4.6, 4, .55, .1, k=.4, start=30); G = Re(); dx, dy = R * math.cos(DOOR), R * math.sin(DOOR)
    def st(t):
        fire((0, -.15, .17), G, t); s3.set(-4.8, 3.6, -3 + 7 * t); s3.k.default_value = .40 * (1 - ss(t, .25, .45)); s.set(8, 14, 4 * t)
        for e, sx, rz in DL: e.rotation_euler.z = rz + sx * -1.45 * ss(t, .06, .42)
        P_ = [c0, (dx * 1.75, dy * 1.75, 1.18), (dx * 1.02, dy * 1.02, 1.08), (-.62, -1.75, 1.28)]; q = ss(t, .02, 1.) * 3; k = min(int(q), 2); f = q - k; A = [P_[max(k - 1, 0)], P_[k], P_[k + 1], P_[min(k + 2, 3)]]
        p = tuple(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3) for a, b, c, d in zip(*A)); h = hand(t, 2.5 * (1 - ss(t, .5, .8))); cam(add(p, h), mix((0, 0, 1.55), (0, .95, 1.08), ss(t, .3, .9)), 25 - 7.5 * ss(t, .45, 1), None); wind(1.2, 10)
    return st, .6
# --- внутри
def carpet(img, sx, sy, p, rz=0, name='rug'):
    m, T, b = mat(name, .95); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(f'{B}/{img}.png', True); T.links.new(q.outputs[0], b.inputs['Base Color']); n = 14; V = [((i / n - .5) * sx, (j / n - .5) * sy, .012 * noise.noise(Vector((i * .5, j * .5, sx)))) for j in range(n + 1) for i in range(n + 1)]; al = [(.06 + .88 * (i / n), .03 + .94 * (j / n)) for j in range(n + 1) for i in range(n + 1)]
    if img.startswith('uz_'): al = [(i / n, j / n) for j in range(n + 1) for i in range(n + 1)]
    if img == 'rug_run': al = [(.27 + .46 * u, .02 + .96 * v) for u, v in ((i / n, j / n) for j in range(n + 1) for i in range(n + 1))]
    o = mesh('rug', V, [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)], m, uv=al); o.location = p; o.rotation_euler = (0, 0, rz); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .018; return o
def wallrug(img, a, wd, z0, z1):                  # ковёр по стене
    m, T, b = mat('wr', .95); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(f'{B}/{img}.png', True); T.links.new(q.outputs[0], b.inputs['Base Color']); n = 24; r = R - .13; V, U = [], []
    for i in range(n + 1):
        for j in range(9): x = a + wd * (i / n - .5); w_ = .015 * math.sin(i * 1.3); V.append(((r - w_) * math.cos(x), (r - w_) * math.sin(x), z0 + (z1 - z0) * j / 8)); U.append((1 - i / n, j / 8) if img[:3] == 'uz_' else (.06 + .88 * (1 - i / n), .04 + .92 * j / 8) if img != 'rug_run' else (.27 + .46 * j / 8, .02 + .96 * i / n))
    mesh('wr', V, [(i * 9 + j, i * 9 + j + 1, i * 9 + j + 10, i * 9 + j + 9) for i in range(n) for j in range(8)], m, uv=U)
def dombra(p, rot):                               # по фото настоящих: светлая дека, накладки с узором, 2 струны через тиек, навязные перне, 2 құлақ
    wm = _mat('dw', .30, (.20, .075, .028))[0]; nk = _mat('dn', .32, (.13, .05, .02))[0]; dk = _mat('dk', .45, (.035, .018, .01))[0]; st = _mat('ds', .3, (.92, .86, .70))[0]; dm = imat('dombra', .32, .12)
    W_ = lambda u: .125 * math.sin(pi * min(1, max(0, u)) ** .72) ** .75 + .012; L_ = .40
    def f():
        V, F = [], []; n, k = 30, 22                # долблёный кузов сзади
        for i in range(n + 1):
            u = i / n; w_ = W_(u)
            for j in range(k + 1): a = pi * j / k; V.append((w_ * math.cos(a), -.004 + .080 * math.sin(pi * u ** .8) ** .7 * math.sin(a) ** .8, L_ * u))
        mesh('body', V, [(i * (k + 1) + j, i * (k + 1) + j + 1, (i + 1) * (k + 1) + j + 1, (i + 1) * (k + 1) + j) for i in range(n) for j in range(k)], wm)
        V, U = [], []; m = 10                       # дека: чуть выпуклая, рисунок с накладками
        for i in range(n + 1):
            u = i / n; w_ = W_(u) * .985
            for j in range(m + 1): q = -1 + 2 * j / m; V.append((w_ * q, -.004 - .007 * (1 - q * q) * math.sin(pi * u), L_ * u)); U.append((.5 + w_ * q / .272, u))
        mesh('deck', V, [(i * (m + 1) + j, i * (m + 1) + j + 1, (i + 1) * (m + 1) + j + 1, (i + 1) * (m + 1) + j) for i in range(n) for j in range(m)], dm, uv=U)
        tube([(s * W_(i / n), -.004, L_ * i / n) for s, R_ in ((-1, range(n + 1)), (1, range(n, -1, -1))) for i in R_], .0032, dk)       # кант
        V = [(sx * (.0165 - .0035 * t), y, .375 + .575 * t) for t in (0, 1) for sx, y in ((-1, -.014), (1, -.014), (.85, .010), (-.85, .010))]; mesh('neck', V, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], nk, False)
        z = .945
        for i in range(15): z = .945 - (.945 - .13) * (1 - 2 ** (-(i + 1) / 13.5)); w_ = .0165 - .0035 * (z - .375) / .575 + .0012; tube([(-w_, .008, z), (-w_, -.0152, z), (w_, -.0152, z), (w_, .008, z)], .0011, st) if z > .40 else None      # перне
        box((0, -.0155, .948), (.028, .007, .005), st, 0, .001)                                                               # порожек
        H_ = [(-.013, .945), (-.019, .985), (-.021, 1.03), (-.013, 1.075), (0, 1.088), (.013, 1.075), (.021, 1.03), (.019, .985), (.013, .945)]; V = [(x, y + (z - .945) * .30, z) for y in (-.013, .009) for x, z in H_]; k = len(H_); mesh('head', V, [tuple(range(k)), tuple(range(2 * k - 1, k - 1, -1))] + [(i, k + i, k + (i + 1) % k, (i + 1) % k) for i in range(k)], nk, False)
        for sx, z in ((-1, .992), (1, 1.030)): y = -.002 + (z - .945) * .30; tube([(sx * -.006, y, z), (sx * .040, y, z)], .0042, dk); o = mesh('kul', [(sx * (.040 + .030 * q), y + .0045 * s_, z + (.004 + .013 * math.sin(pi * q ** .7)) * v) for q in np.linspace(0, 1, 9) for s_, v in ((1, 0), (0, 1), (-1, 0), (0, -1))], [(4 * i + j, 4 * i + (j + 1) % 4, 4 * i + 4 + (j + 1) % 4, 4 * i + 4 + j) for i in range(8) for j in range(4)], dk)
        box((0, -.0165, .118), (.052, .011, .0065), dk, 0, .002); box((0, -.004, -.004), (.016, .016, .014), dk, 0, .003)     # тиек и кнопка
        for sx, zk in ((-1, .992), (1, 1.030)): yk = -.018 + (zk - .945) * .30; tube([(sx * .003, -.006, -.004), (sx * .0085, -.0235, .118), (sx * .0062, -.0200, .948), (sx * .006, yk, zk)], .00135, st)
    e = group(f); e.location = p; e.rotation_euler = rot; return e
def sandyk(x, y, h, rz=0, w=None, z=.02):         # расписной сундук с коваными уголками; лицо смотрит на -y
    w = w or h * 1.75; d = h * .95; m = imat('sandyk', .42, .5); wd = _mat('sw', .5, (.17, .025, .014))[0]; go = _mat('sg', .32, (.75, .46, .13), 1)[0]
    def f():
        box((0, 0, h * .47), (w, d, h * .82), wd, 0, .008); box((0, 0, h * .93), (w * 1.03, d * 1.05, h * .12), wd, 0, .018); plate((0, -d / 2 - .002, h * .47), (1, 0, 0), w * .985, h * .80, m)
        for s in (-1, 1): plate((s * (w / 2 + .002), 0, h * .47), (0, s, 0), d * .97, h * .80, m, .16, .84)
        for s in (-1, 1): [box((s * w * .5, t * d * .5, h * .47), (.035, .035, h * .83), go, 0, .004) for t in (-1, 1)]; box((s * w * .42, 0, h * .03), (.07, d * .9, h * .07), wd, 0, .006)
        plate((0, -d * .525 - .002, h * .93), (1, 0, 0), w * 1.0, h * .10, imat('baskur', .5, .4), 0, round(w / (h * .277))); lk = _mat('slk', .62, (.20, .11, .035), 1)[0]; dk = _mat('sdk', .9, (.01, .008, .006))[0]; box((0, -d / 2 - .012, h * .84), (.050, .012, .075), lk, 0, .005); box((0, -d / 2 - .019, h * .815), (.007, .004, .022), dk, 0, .001)
    e = group(f); e.location = (x, y, H(x, y) + z if z == 0 else z); e.rotation_euler = (0, 0, rz); return e
def kurak(sc_=1.5):                               # лоскутное одеяло: узор ложится с трёх сторон
    k = f'kur{sc_}'
    if k not in _m:
        m, T, b = mat(k, .95); q = T.nodes.new('ShaderNodeTexImage'); q.image = tex(f'{B}/uz_kurak.png', True); q.projection = 'BOX'; q.projection_blend = .12; c = T.nodes.new('ShaderNodeTexCoord'); mp = T.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc_,) * 3; T.links.new(c.outputs['Object'], mp.inputs[0]); T.links.new(mp.outputs[0], q.inputs[0]); T.links.new(q.outputs[0], b.inputs['Base Color']); _m[k] = m
    return _m[k]
def korpe(c, s, m, rz=0):                         # мягкое стёганое: округлые края, лёгкие провалы
    o = box(c, s, m, rz, .048); o.modifiers['b'].segments = 6; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def oshak(x, y):                                  # очаг: тёмные речные камни, зола, железный үшаяқ и казан рядом
    r_ = random.Random(4); st = _mat('os', .85, (.10, .085, .075))[0]; ir = _mat('ir', .45, (.035, .032, .03), .8)[0]; ash = _mat('ash', 1, (.05, .042, .038))[0]; mesh('ash', [(x + .30 * math.cos(a), y + .30 * math.sin(a), .024) for a in np.linspace(0, 6.28, 30, False)], [tuple(range(30))], ash)
    for i in range(15):
        a = i / 15 * 2 * pi; bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.068, location=(x + .30 * math.cos(a), y + .30 * math.sin(a), .055)); o = bpy.context.object; o.scale = (r_.uniform(.8, 1.1), r_.uniform(.75, 1.05), r_.uniform(.6, .85)); o.rotation_euler = (0, 0, r_.uniform(0, 6)); o.data.materials.append(st); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
        for v in o.data.vertices: v.co *= 1 + .22 * noise.noise(v.co * 14 + Vector((i, 0, 0)))
    tube([(x + .215 * math.cos(a), y + .215 * math.sin(a), .30) for a in np.linspace(0, 6.2832, 48)], .011, ir); [tube([(x + .215 * math.cos(a), y + .215 * math.sin(a), .30), (x + .25 * math.cos(a), y + .25 * math.sin(a), .16), (x + .245 * math.cos(a), y + .245 * math.sin(a), .025)], .011, ir) for a in (.5, 2.6, 4.7)]
    X, Y = x - .72, y - .30; P_ = [(.04, .03), (.13, .05), (.20, .11), (.235, .19), (.24, .215), (.262, .222), (.262, .232), (.225, .222), (.19, .12), (.12, .065), (0.002, .05)]; n = 40; V = [(X + r * math.cos(b), Y + r * math.sin(b), z) for r, z in P_ for b in np.linspace(0, 2 * pi, n, False)]; mesh('kazan', V, [(n * k + j, n * k + (j + 1) % n, n * k + n + (j + 1) % n, n * k + n + j) for k in range(len(P_) - 1) for j in range(n)], ir); [tube([(X + s * .255, Y - .045, .222), (X + s * .305, Y, .235), (X + s * .255, Y + .045, .222)], .010, ir) for s in (-1, 1)]
def fire(c, G, t):
    fm = _m.setdefault('fire', None)
    if fm is None:
        fm = _m['fire'] = bpy.data.materials.new('fire'); fm.use_nodes = True; T = fm.node_tree; o = next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL'); g = T.nodes.new('ShaderNodeNewGeometry'); s = T.nodes.new('ShaderNodeSeparateXYZ'); T.links.new(g.outputs['Position'], s.inputs[0]); mr = T.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = c[2]; mr.inputs[2].default_value = c[2] + .42; T.links.new(s.outputs[2], mr.inputs[0]); r = T.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (1, .62, .20, 1); r.color_ramp.elements[1].color = (1, .10, .01, 1); T.links.new(mr.outputs[0], r.inputs[0]); e = T.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value = 4.2; T.links.new(r.outputs[0], e.inputs[0]); tr = T.nodes.new('ShaderNodeBsdfTransparent'); lw = T.nodes.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; x = T.nodes.new('ShaderNodeMixShader'); T.links.new(lw.outputs[1], x.inputs[0]); T.links.new(e.outputs[0], x.inputs[1]); T.links.new(tr.outputs[0], x.inputs[2]); T.links.new(x.outputs[0], o.inputs[0])
    T_ = FR[0] / 10; r_ = random.Random(5)
    def f():
        for i in range(17):
            a = i * 2.4; q = .022 * (i % 5); ph = r_.uniform(0, 6); h = r_.uniform(.16, .40) * (.75 + .35 * math.sin(T_ * 11 + ph)); V = [(c[0] + q * math.cos(a) + .034 * math.sin(pi * (u * .75 + .25)) ** 1.2 * math.cos(b) + .045 * math.sin(u * 5 - T_ * 14 + ph) * u, c[1] + q * math.sin(a) + .034 * math.sin(pi * (u * .75 + .25)) ** 1.2 * math.sin(b) + .03 * math.cos(u * 4 - T_ * 12 + ph) * u, c[2] + h * u) for u in np.linspace(0, 1, 11) for b in np.linspace(0, 2 * pi, 7, False)]; mesh('f', V, [(7 * k + j, 7 * k + (j + 1) % 7, 7 * k + 7 + (j + 1) % 7, 7 * k + 7 + j) for k in range(10) for j in range(7)], fm)
        lamp((c[0] + .02 * math.sin(T_ * 13), c[1], c[2] + .38), 62 * (1 + .14 * math.sin(T_ * 17) + .08 * math.sin(T_ * 29)), (1, .50, .20), .12)
    G(f)
DL = []
def inside(sk=.05, night=False, open_=False):
    w, d, g = woods(); kerege(w, tie()); shanyrak(w); uyk(w); felt(1, open_, open_); DL[:] = door2(w, d, g, 0) if open_ else (door(w, d, g), [])[1]
    if not night: sky('scythian_tombs_2', sk, 150, 1, (1, .7, .5))
    fl = fabric('floor', 'wool_boucle', (.46, .30, .17), 6, .7, .4); mesh('fl', [P3(a, 2.7, .01) for a in np.linspace(0, 2 * pi, 64, False)], [tuple(range(64))], fl, uv=[(math.cos(a), math.sin(a)) for a in np.linspace(0, 2 * pi, 64, False)])
    carpet('uz_syrmak', 2.5, 1.46, (0, 1.40, .035), 0, 'r1'); carpet('uz_syrmak2', .95, 1.83, (-1.45, .10, .03), .12, 'r2'); carpet('uz_syrmak2', .95, 1.83, (1.45, .15, .03), -.12, 'r3'); wallrug('rug_kilim', pi / 2 + .62, .62, .42, 1.50); wallrug('uz_tuskiiz', pi / 2 - .02, .74, .46, 1.56); wallrug('rug_run', pi / 2 - .70, .66, .75, 1.40); wallrug('uz_tuskiiz', pi + .12, .72, .45, 1.50); wallrug('rug_kilim', -.12, .8, .45, 1.45)
    n = 160; V, UV = [], []                       # тканые полосы над стенами
    for i in range(n + 1):
        a = DOOR + DW + (2 * pi - 2 * DW) * i / n
        for j in range(2): V.append(P3(a, R - .12, Hw - .10 + j * .20)); UV.append((i / n * 28, j))
    mesh('band', V, [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(n)], ornmat(), uv=UV)
    rd, cr = _mat('tas', .9, (.52, .05, .04))[0], _mat('tas2', .9, (.78, .60, .30))[0]
    for i in range(26):                           # кисточки
        a = i / 26 * 2 * pi; p = P3(a, R * .80, Hw + .40); o = mesh('ts', [(p[0] + .022 * k * math.cos(b), p[1] + .022 * k * math.sin(b), p[2] - z) for z, k in ((0, .35), (.05, 1), (.07, .55), (.20, 1.15)) for b in np.linspace(0, 6.28, 8, False)], [(8 * k + j, 8 * k + (j + 1) % 8, 8 * k + 8 + (j + 1) % 8, 8 * k + 8 + j) for k in range(3) for j in range(8)], rd if i % 2 else cr); tube([p, (p[0], p[1], p[2] + .12)], .004, cr)
    Q = [(.50, .05, .05), (.06, .17, .30), (.62, .38, .08), (.10, .26, .14), (.42, .06, .16), (.70, .52, .30)]
    for i in range(6): korpe((.05 + .02 * (i % 2), 2.06, .60 + .108 * i), (1.45 - .06 * i, .46, .112), kurak(1.5 + .25 * i) if i % 2 else fabric(f'q{i}', 'rough_linen', Q[i], 3, .6, .3), .01 * (i % 3))
    sandyk(0, 2.08, .52, 0, 1.30); sandyk(-1.22, 1.84, .50, .565); sandyk(1.24, 1.84, .42, -.58); prop('wooden_bucket_01', 1.92, .9, .36, 0, z=.03); prop('metal_jug', 1.85, .45, .32, .5, z=.03); prop('wooden_stool_01', -1.95, .75, .34, .9, z=.03)
    dombra((-.86, 2.05, .56), (-.16, .16, 0))
    for sx, c_ in ((-.75, 0), (.75, 1), (0, 2)): korpe((sx, 1.62 if sx else 1.70, .095), (.55, .32, .11), kurak(2.2) if sx == 0 else fabric(f'q{c_}', 'rough_linen', Q[c_], 3, .6, .3), -.3 * sx)
    wt = _mat('tbl', .4, (.33, .13, .05))[0]; tp = lambda z, r: [(r * math.cos(a), 1.0 + r * math.sin(a), z) for a in np.linspace(0, 6.28, 48, False)]; V = tp(.24, .40) + tp(.285, .42); mesh('tb', V, [tuple(range(47, -1, -1)), tuple(range(48, 96))] + [(i, (i + 1) % 48, 48 + (i + 1) % 48, 48 + i) for i in range(48)], wt, False); [rod((.24 * a, 1 + .24 * b, .03), (.24 * a, 1 + .24 * b, .25), .025, wt) for a in (-1, 1) for b in (-1, 1)]
    glb('kumgan', -.16, 1.08, .27, .6, z=.287); [glb('bowl1' if i % 2 else 'bowl2', x, y, .062, z=.287) for i, (x, y) in enumerate(((.18, .80), (-.12, .74), (.27, 1.05)))]
    bk = _mat('baur', .55, (.62, .24, .045))[0]; r_ = random.Random(2)
    glb('bowl2', .05, .97, .085, z=.287)
    for i in range(17):                           # баурсаки
        a = i * 2.4; q = .022 * math.sqrt(i); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=.030, location=(.05 + q * math.cos(a), .97 + q * math.sin(a), .372 + .030 * max(0, 1 - i / 9))); o = bpy.context.object
        for v in o.data.vertices: v.co *= 1 + .16 * noise.noise(v.co * 45 + Vector((i, 0, 0)))
        o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.materials.append(bk); o.scale = (1.1, .95, .8)
    oshak(0, -.15); lg = _mat('log', .95, (.06, .035, .02))[0]; [rod((.20 * math.cos(a), -.15 + .20 * math.sin(a), .13), (-.05 * math.cos(a), -.15 - .05 * math.sin(a), .25), .026, lg) for a in (0.3, 1.5, 2.7, 3.9, 5.2)]
    lamp((0, .2, 2.7), 16, (.55, .62, 1), .4)
@shot
def i1():                                         # продолжает пролёт через дверь
    inside(); G = Re()
    def st(t): fire((0, -.15, .17), G, t); u = ss(t); cam(mix((-.62, -1.75, 1.28), (.35, -1.95, 1.15), u), mix((0, .95, 1.08), (0, 1.1, .98), u), 17.5)
    return st, .6
@shot
def i2():                                         # чай крупно
    inside(); G = Re(); tea = _mat('tea', .1, (.35, .14, .04))[0]; P = Puffs(4, (.9, .8, .7), .22, 3)
    def st(t):
        fire((0, -.15, .17), G, t); cam(mix((-.42, .22, .66), (.30, .25, .60), ss(t)), (.03, .98, .36), 42, 2.2, .85)
        for i, (o, a, v, z) in enumerate(P.p): q = (t * 1.3 + i / 4) % 1; o.location = (-.10 + .03 * math.sin(q * 6 + a), 1.05, .56 + .28 * q); k = .05 + .09 * q; o.scale = (k, k, k); o.rotation_euler = CAM[0].rotation_euler; o.color = (1, 1, 1, math.sin(pi * q))
    return st, .75
@shot
def i3():                                         # сверху через шаңырақ на весь дом
    inside(.05); G = Re(); lamp((0, 0, 2.9), 30, (1, .8, .6), .5)
    def st(t): fire((0, -.15, .17), G, t); cam(mix((.02, -.35, 3.02), (.02, -.12, 2.86), ss(t)), (0, .30, 0), 12.5)
    return st, .7
@shot
def i4():                                         # взгляд вверх: дым и свет
    inside(.5); G = Re(); P = Puffs(9, (.75, .66, .58), .30, 4)
    def st(t):
        fire((0, -.15, .17), G, t); cam(mix((-.7, -1.2, .7), (-.3, -.8, .8), t), (0, .1, 3.1), 17, roll=.12 * t)
        for i, (o, a, v, z) in enumerate(P.p): q = (t * .7 + i / 9) % 1; o.location = (.12 * math.sin(q * 5 + a), -.15 + .1 * math.cos(q * 4 + a) + .15 * q, .5 + 2.9 * q); k = .16 + .34 * q; o.scale = (k, k, k); o.rotation_euler = CAM[0].rotation_euler; o.color = (1, 1, 1, math.sin(pi * q))
    return st, .6
@shot
def i5():                                         # домбра и ковры крупно
    inside(); G = Re()
    def st(t): fire((0, -.15, .17), G, t); cam(mix((-1.15, .55, .95), (-.45, .60, 1.0), ss(t)), mix((-.95, 2.1, 1.0), (-.55, 2.1, .98), t), 34, 3)
    return st, .8
# --- утро, дорога, финал
def etalon():                                     # принятый автором кадр степи с беркутом
    global sc, C; src = open('/home/user/video/projects/manul/tools3d/steppe.py').read().replace('orn.png', 'uz_baskur.png').replace('i / n * 52', 'i / n * 21'); ns = {'__name__': 'x'}; sys.argv = ['steppe.py', B, '/tmp/x.png', '50', '8']; exec(src[:src.index('# ---------- камера')], ns); sc = ns['sc']; C = sc.collection; LB.sc = sc; LB.C = C; CAM[0] = None; _m.clear(); return ns
@shot
def m1():                                         # утро: та же построенная юрта, что и во всём ролике
    c0 = (-2.9, -9.0, 1.0); env('day', c0, (0, 0), 7500, 3.4); full(); yard()
    def st(t): cam(mix(c0, (-1.9, -8.0, 1.25), ss(t)), (.1, 0, 2.35), 25, 8); wind(.15)
    return st, .4
@shot
def m2():                                         # низ войлока приподнят, видно решётку и ковры
    c0 = (2.2, -5.0, .55); env('day', c0, (0, 0), 6000, 3.2); w, d, g = woods(); kerege(w, tie()); door(w, d, g); shanyrak(w); uyk(w); yard(); f1, f2 = fabric('felt', 'wool_boucle', (.66, .56, .42), 9, .7, .5), fabric('felt2', 'wool_boucle', (.50, .41, .29), 9, .8, .4); p = [(R + .075, Hw - .30 + .30 * i / 8) for i in range(9)] + [roof(i / 24 * .96) for i in range(25)]; surf('r1', p, 0, 2 * pi, f2, .03, seed=3); G = Re(); carpet('rug_run', .8, 1.9, (1.42, .15, .06), 0, 'r3'); wallrug('uz_tuskiiz', pi + .12, .72, .45, 1.50); sandyk(0, 1.9, .5)
    rp = _rope()
    def st(t):
        k = .78 * ss(t, .10, .60); s_, e_ = DOOR + DW, DOOR + 2 * pi - DW
        def f(): surf('wall', [(R + .03 + (.05 * math.sin(i * 1.1) * k if i < 6 else 0) + (.10 * k * (1 - i / 6) if i < 6 else 0), k + (Hw - k) * i / 26) for i in range(27)], s_, e_, f1, .03, 160); tube([P3(s_ + (e_ - s_) * i / 160, R + .12, k + .10) for i in range(161)], .016, rp)
        G(f); cam(mix(c0, (1.5, -5.0, .60), ss(t)), (.55, -1.2, .82), 28, 5); wind(.16)
    return st, .35
@shot
def o1():                                         # караван на закате
    c0 = (0, -9.5, .62); env('eve', c0, (0, 6), 9000, 1.6, True, 26); w, d, g = woods(); wh = _mat('fb', .95, (.40, .33, .24))[0]; L = []; src = glb('z_camel', 0, 0, 2.4, 0); bpy.context.view_layer.update(); KD = [o for o in src.children_recursive if o.type == 'MESH']; print('ВЕРБ', [(o.name, len(o.data.vertices), [round(x, 2) for x in o.dimensions]) for o in KD]); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in KD]; bpy.context.view_layer.objects.active = KD[0]; (len(KD) > 1 and bpy.ops.object.join()); ob = KD[0]; M_ = ob.matrix_world.copy(); V0 = np.array([M_ @ v.co for v in ob.data.vertices]); ax = 1 if np.ptp(V0[:, 1]) > np.ptp(V0[:, 0]) else 0
    if ax: V0 = np.stack([V0[:, 1], -V0[:, 0], V0[:, 2]], 1)
    hd = V0[V0[:, 2] > 2.1][:, 0].mean(); V0[:, :2] *= (1 if hd > 0 else -1); V0[:, 0] -= (V0[:, 0].min() + V0[:, 0].max()) / 2; V0[:, 1] -= V0[:, 1].mean(); V0[:, 2] -= V0[:, 2].min(); ob.hide_render = True
    print('ВЕР', [round(float(x), 2) for x in np.percentile(V0[:, 0], [0, 2, 10, 50, 90, 98, 100])], [round(float(x), 2) for x in np.percentile(V0[V0[:, 2] > 1.2][:, 0], [2, 25, 50, 75, 98])], round(float(V0[:, 2].max()), 2), [o.name for o in sc.objects if o.type == 'MESH' and not o.hide_render][:12]); lg = V0[:, 2] < 1.15; fr = V0[lg][:, 0].mean(); hz_ = 1.15
    for k in range(3):
        me = ob.data.copy(); o = link(bpy.data.objects.new('cam', me)); ld = link(bpy.data.objects.new('ld', None)); b = set(sc.objects)
        for s in (-1, 1): [rod((-1.15 + .02 * i, s * (.50 + .03 * (i % 3)), 1.35 + .035 * (i // 3)), (1.0, s * (.48 + .03 * (i % 3)), 1.55 + .035 * (i // 3)), .02, w) for i in range(12)] if k != 1 else [tube([(-.55 + .02 * q, s * .55 + .16 * math.cos(q) * .5, 1.45 + .16 * math.sin(q)) for q in np.linspace(0, 50, 200)], .045, wh)]
        if k == 0: q = group(lambda: shanyrak(w)); q.rotation_euler = (1.45, 0, 0); q.location = Vector((-.1, -.62, 1.85)) - (q.rotation_euler.to_matrix() @ Vector((0, 0, Ht + .08)))
        for x in set(sc.objects) - b:
            if x.parent is None: x.parent = ld
        L.append((o, ld, me, k))
    def st(t):
        T_ = FR[0] / 10
        for o, ld, me, k in L:
            ph = T_ * 4.4 + k * 1.9; V = V0.copy(); z = V[:, 2]; q = np.clip((hz_ - z) / hz_, 0, 1); front = V[:, 0] > fr; side = V[:, 1] > 0; p = ph + np.where(front, 0, .9) + np.where(side, 0, pi); sw = np.sin(p); V[:, 0] += q * .34 * sw; V[:, 2] += (q ** 2) * .13 * np.clip(np.cos(p), 0, 1); V[:, 2] += (1 - q) * .025 * math.sin(2 * ph); V[:, 0] += np.clip(z - 1.8, 0, 1) * .05 * math.sin(2 * ph + 1); me.vertices.foreach_set('co', V.astype('f4').ravel()); me.update(); x = 1.9 - 3.0 * k + 1.05 * T_ - 2.2; o.location = (x, 3, H(x, 3) + .02); o.rotation_euler = (0, 0, 0); ld.location = o.location; ld.rotation_euler = (.02 * math.sin(2 * ph), .02 * math.sin(ph), 0)
        cam(mix(c0, (.9, -9.1, .6), t), (.1 + .9 * t, 3, 2.2), 37, 8); wind(.15)
    return st, -.15
def stars(k=1.):
    w_ = bpy.data.worlds.new('w'); sc.world = w_; w_.use_nodes = True; N, L = w_.node_tree.nodes, w_.node_tree.links; bg = next(n for n in N if n.type == 'BACKGROUND'); tc = N.new('ShaderNodeTexCoord'); out = None
    for sc__, th, br in ((95, .085, 7), (190, .07, 2.6)):
        v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = sc__; L.new(tc.outputs['Generated'], v.inputs['Vector']); r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (br, br * 1.05, br * 1.25, 1); r.color_ramp.elements[1].position = th; r.color_ramp.elements[1].color = (.004, .008, .022, 1); L.new(v.outputs['Distance'], r.inputs[0])
        if out: a = N.new('ShaderNodeVectorMath'); L.new(out, a.inputs[0]); L.new(r.outputs[0], a.inputs[1]); out = a.outputs[0]
        else: out = r.outputs[0]
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 1.7; n.inputs['Detail'].default_value = 10; mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (.5, .7, 0); mp.inputs['Scale'].default_value = (1, 3.2, 1); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); q = N.new('ShaderNodeValToRGB'); q.color_ramp.elements[0].position = .50; q.color_ramp.elements[0].color = (0, 0, 0, 1); q.color_ramp.elements[1].position = .80; q.color_ramp.elements[1].color = (.13, .11, .20, 1); L.new(n.outputs[0], q.inputs[0]); a = N.new('ShaderNodeVectorMath'); L.new(out, a.inputs[0]); L.new(q.outputs[0], a.inputs[1]); L.new(a.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = k
@shot
def e1():
    stars(); inside(night=True); G = Re()
    def st(t): fire((0, -.15, .17), G, t); u = ss(t); cam(mix((-.35, -1.1, .85), (.05, -.05, 1.35), u), mix((0, .55, 2.5), (0, 0, 3.2), u), 21, roll=.35 * u)
    return st, .65
@shot
def e3():                                         # юрта светится под звёздами
    c0 = (-2.4, -9.6, .7); stars(1.); ground((.02, .03, .08), .9); grass2(6500, c0, (0, 0), 3.4); mountains(700, 1.0, .75, (.03, .05, .12)); full(); yard(); s = bpy.data.lights.new('moon', 'SUN'); s.energy = .35; s.color = (.55, .68, 1); s.angle = .02; o = link(bpy.data.objects.new('moon', s)); o.rotation_euler = (.9, .3, .6); lamp((0, 0, 3.45), 70, (1, .55, .22), .3); lamp((-.45, -3.6, .9), 26, (1, .55, .22), .15); prop('stone_fire_pit', 2.6, -3.9, .26); G = Re()
    def st(t): fire((2.6, -3.9, .16), G, t); cam(mix(c0, (-1.6, -10.6, 1.4), ss(t)), (.2, 0, 2.6 + .8 * ss(t)), 26); wind(.1)
    return st, 1.0

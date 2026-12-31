"""Дартмур по настоящим фото (B3212, 31.12): серый асфальт с потёртой разметкой, зелёная обочина, бурый вереск, рыжая осока, жёлтый дрок, гранит, сухая стенка, туман.
pust(XR) строит местность вдоль дороги x = XR(y); hp(x, y) — высота земли; doroga(XR) — полотно; vet(t) — ветер"""
P_ = {}
_rod = rod
def rod(a, b, r, m, par=None):                                                      # у старого rod хозяин (par) не ставился
    o = _rod(a, b, r, m)
    if par: o.parent = par
    return o
def hp(x, y):                                                                      # холмы; у дороги земля подогнана под полотно
    f = P_.get('xr'); d = abs(x - f(y)) if f else 99
    def raw(a, b): return 1.9 * noise.noise(Vector((a * .03, b * .03, 4))) + .8 * noise.noise(Vector((a * .09, b * .09, 7))) + P_.get('gora', 26) * ss(math.hypot(a, b - 10), 70, 300) * (.55 + .6 * noise.noise(Vector((a * .007, b * .007, 2.5)))) + P_.get('val', 0) * ss(abs(a), 14, 60)
    z = raw(x, y) + .13 * noise.noise(Vector((x * .7, y * .7, 1))) + .05 * noise.noise(Vector((x * 2.1, y * 2.1, 3)))
    if f and d < 14: k = ss(d, 3.0, 12); z = z * k + (doz(y) - .05 - .16 * ss(d, 3.0, 4.2) * (1 - ss(d, 4.6, 7))) * (1 - k)     # кювет
    for x0, y0, r0, r1, z0 in P_.get('pol', ()): k = ss(math.hypot((x - x0), (y - y0)), r0, r1); z = z * k + z0 * (1 - k)
    return z
def doz(y): f = P_['xr']; return P_.get('gora', 26) * ss(math.hypot(f(y), y - 10), 70, 300) * (.55 + .6 * noise.noise(Vector((f(y) * .007, y * .007, 2.5)))) + 1.9 * noise.noise(Vector((f(y) * .03, y * .03, 4))) * .8 + .35 * noise.noise(Vector((0, y * .05, 7)))
def zmat():                                                                       # земля: пятна золотой травы, бурого вереска и зелени, вблизи — снимок травы
    m = img('pus', 'leafy_grass', .5, (1, 1, 1), .3, bump=.9); T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); s = b.inputs['Base Color']; f = s.links[0].from_socket
    bw = N.new('ShaderNodeRGBToBW'); L.new(f, bw.inputs[0]); mr = N.new('ShaderNodeMapRange'); L.new(bw.outputs[0], mr.inputs[0]); mr.inputs[1].default_value, mr.inputs[2].default_value, mr.inputs[3].default_value, mr.inputs[4].default_value = .02, .26, .30, 1.8
    g = N.new('ShaderNodeNewGeometry')
    def nz(sc_, d, lo, hi):
        n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = sc_; n.inputs['Detail'].default_value = d; n.inputs['Roughness'].default_value = .62; L.new(g.outputs['Position'], n.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; L.new(n.outputs[0], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value = lo, hi; return r.outputs[0]
    def mx(k, a, c):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(k, x.inputs[0]); q = [i for i in x.inputs if i.type == 'RGBA']
        for i, v in zip(q, (a, c)): L.new(v, i) if hasattr(v, 'links') else setattr(i, 'default_value', (*v, 1))
        return x.outputs[2]
    c = mx(nz(.045, 8, .44, .56), (.200, .135, .052), (.070, .040, .025)); c = mx(nz(.11, 9, .56, .66), c, (.115, .135, .038)); c = mx(nz(.9, 6, .52, .72), c, (.055, .036, .022))
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'zel'; c = mx(at.outputs['Fac'], c, (.058, .088, .022)); v = N.new('ShaderNodeVectorMath'); v.operation = 'SCALE'; L.new(c, v.inputs[0]); L.new(mr.outputs[0], v.inputs['Scale']); L.new(v.outputs[0], s); b.inputs['Roughness'].default_value = 1; return m
def _puk(nm, n, h, spr, w, C, seed, gn=1.0, seg=4, up=None):                       # пучок стеблей одной сеткой: C — цвет низа и верха; up — (цвет, размер) метёлок
    R = random.Random(seed); V, F, K = [], [], []
    for _ in range(n):
        a, l = R.uniform(0, 6.28), h * R.uniform(.55, 1.1); r0 = R.random() ** .5 * spr * .45; b = R.uniform(.15, 1) * spr * gn; ca, sa = math.cos(a), math.sin(a); tn = R.uniform(.72, 1.25)
        for q in range(seg + 1):
            u = q / seg; r = r0 + b * u ** 1.9; ww = w * (1 - .88 * u); k = len(V); x, y, z = ca * r, sa * r, l * u * (1 - .16 * u); V += [(x - ww * sa, y + ww * ca, z), (x + ww * sa, y - ww * ca, z)]; c = [((1 - u) * C[0][i] + u * C[1][i]) * tn for i in range(3)]; K += [c, c]
            if q: F.append((k - 2, k - 1, k + 1, k))
        if up:
            for _ in range(up[2]): u = R.uniform(up[3], 1); r = r0 + b * u ** 1.9; p = Vector((ca * r, sa * r, l * u * (1 - .16 * u))); d = Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(.4, 1))).normalized() * up[1] * R.uniform(.6, 1.3); e = d.cross(Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)))).normalized() * up[1] * .45; k = len(V); V += [tuple(p), tuple(p + d * .5 + e), tuple(p + d), tuple(p + d * .5 - e)]; c = [v * R.uniform(.7, 1.3) for v in up[0]]; K += [c] * 4; F.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new(nm); me.from_pydata(V, [], F); at = me.color_attributes.new('cv', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [q for c in K for q in (*c, 1)]); me.materials.append(mm('puk', _pukm)); return me
def _pukm():
    m, T, b = _mat('puk', .85, (1, 1, 1)); a = T.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'cv'; T.links.new(a.outputs['Color'], b.inputs['Base Color']); b.inputs['Specular IOR Level'].default_value = .2; tr = T.nodes.new('ShaderNodeBsdfTranslucent'); T.links.new(a.outputs['Color'], tr.inputs['Color']); x = T.nodes.new('ShaderNodeMixShader'); x.inputs[0].default_value = .35; o = next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL'); T.links.new(b.outputs[0], x.inputs[1]); T.links.new(tr.outputs[0], x.inputs[2]); T.links.new(x.outputs[0], o.inputs['Surface']); return m
def rast():
    if 'rs' not in P_: P_['rs'] = dict(
        osok=[_puk('osok', 95, .62, .30, .0042, ((.17, .11, .035), (.62, .33, .085)), i, .9) for i in range(4)],                                   # рыжая осока
        trav=[_puk('trav', 130, .27, .24, .0036, ((.10, .10, .025), (.44, .34, .13)), i + 10, 1.) for i in range(5)],                            # сухая трава
        zel=[_puk('zelt', 150, .14, .20, .0036, ((.03, .06, .010), (.13, .20, .040)), i + 20, 1., 3) for i in range(4)],                              # щипаная зелёная у дороги
        ver=[_puk('ver', 100, .36, .36, .0036, ((.035, .022, .014), (.095, .052, .034)), i + 30, .75, 3, ((.17, .075, .070), .020, 9, .35)) for i in range(5)],        # вереск
        drok=[_puk('drok', 100, .85, .60, .006, ((.022, .032, .010), (.055, .085, .020)), i + 40, .7, 3, ((.050, .080, .018), .055, 14, .15)) for i in range(2)] + [_puk('drokz', 100, .80, .60, .006, ((.022, .032, .010), (.055, .085, .020)), i + 50, .7, 3, ((.62, .40, .020), .034, 9, .55)) for i in range(2)])   # дрок: зелёный и в цвету
    return P_['rs']
VT = []
def posad(vid_, x, y, s, R, z=None): o = link(bpy.data.objects.new('kt', R.choice(rast()[vid_]))); o.location = (x, y, (hp(x, y) if z is None else z) - .02); o.scale = (s, s, s * R.uniform(.85, 1.15)); o.rotation_euler = (R.uniform(-.08, .08), R.uniform(-.08, .08), R.uniform(0, 6.3)); VT.append((o, o.rotation_euler.copy(), x * .35 + y * .2, {'osok': 1., 'trav': .8, 'zel': .4, 'ver': .25, 'drok': .15}[vid_])); return o
def vet(t, k=.16, sp=11):
    for o, e, ph, m in VT: o.rotation_euler = (e.x, e.y + k * m * (.6 + .5 * math.sin(t * sp - ph) + .2 * math.sin(t * sp * 2.7 + ph * 3)), e.z)
def valun(x, y, s, R, z=None, bur=.25):                                             # гранитная глыба, вросла в землю
    K = lib_('rock_moss_set_01', lambda s: 'LOD' not in s or s.endswith('LOD0')) if s < .45 else lib_('namaqualand_boulder_02', lambda s: 'LOD' not in s or s.endswith('LOD0')) + lib_('namaqualand_boulder_03', lambda s: 'LOD' not in s or s.endswith('LOD0'))
    me = R.choice(K); d = P_.setdefault('dd', {}); d.setdefault(me.name, max(Vector(v.co).length for v in list(me.vertices)[::9])); o = link(bpy.data.objects.new('kv', me)); o.location = (x, y, (hp(x, y) if z is None else z) - bur * s * .3); o.scale = (s / d[me.name],) * 3; o.rotation_euler = (R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(0, 6.3)); return o
def doroga(XR, y0=-70, y1=90, w=5.4):                                                # полотно: выпуклое, асфальт со щебнем, края рваные, разметка потёртая
    def f():
        m = img('asv', 'asphalt_02', .55, (.62, .66, .72), .18, bump=.7, rough=.62); T = m.node_tree; N, L = T.nodes, T.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); s = b.inputs['Base Color']; c = s.links[0].from_socket; a = N.new('ShaderNodeAttribute'); a.attribute_name = 'rz'; z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 26; z.inputs['Detail'].default_value = 6; g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], z.inputs['Vector'])
        r = N.new('ShaderNodeMapRange'); L.new(z.outputs[0], r.inputs[0]); r.inputs[1].default_value, r.inputs[2].default_value = .36, .50; k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; L.new(a.outputs['Fac'], k.inputs[0]); L.new(r.outputs[0], k.inputs[1]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(k.outputs[0], x.inputs[0]); q = [i for i in x.inputs if i.type == 'RGBA']; L.new(c, q[0]); q[1].default_value = (.62, .62, .56, 1); L.new(x.outputs[2], s)
        n2 = N.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value = .5; n2.inputs['Detail'].default_value = 5; L.new(g.outputs['Position'], n2.inputs['Vector']); r2 = N.new('ShaderNodeMapRange'); L.new(n2.outputs[0], r2.inputs[0]); r2.inputs[1].default_value, r2.inputs[2].default_value, r2.inputs[3].default_value, r2.inputs[4].default_value = .45, .62, .78, P_.get('mokro', .5); L.new(r2.outputs[0], b.inputs['Roughness']); return m
    m = mm('asv', f); J = [-1, -.97, -.8, -.6, -.4, -.2, -.022, -.02, .02, .022, .2, .4, .6, .8, .97, 1]; Y = np.arange(y0, y1, .3); V = []; U = []; A = []; n = len(J)
    for i, y in enumerate(Y):
        a = math.atan((XR(y + .2) - XR(y - .2)) / .4); D = (i * .3) % 6 < 2.1
        for j, u in enumerate(J): e = .10 * noise.noise(Vector((u * 9, y * 1.7, 3))) if abs(u) > .95 else 0; q = u * w / 2 + e; V.append((XR(y) + q * math.cos(a), y - q * math.sin(a), doz(y) + .07 * (1 - u * u) + .012)); U.append((V[-1][0], V[-1][1])); A.append(float(D and abs(u) <= .0205 and Y[0] + 1 < y))
    o = mesh('dorp', V, [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(Y) - 1) for j in range(n - 1)], m, True, uv=U); a = o.data.attributes.new('rz', 'FLOAT', 'POINT'); a.data.foreach_set('value', A); return o
def pust(XR=None, cx=0, cy=0, r=26, gust=1., seed=3, stenka=True, val=70, skip=lambda x, y: False, vdol=None):   # местность и растения вокруг (cx, cy) в радиусе r; vdol=(y0, y1) — полосой вдоль дороги
    P_['xr'] = XR; near = lambda a, b, c, d: np.concatenate([np.arange(a - 330, a - 46, 8.), np.arange(a - 46, c, .5), np.arange(c, c + 330, 8.)]); y0, y1 = vdol or (cy - r, cy + r); X = near(cx, 0, cx + 46, 0); Y = np.concatenate([np.arange(y0 - 330, y0 - 12, 8.), np.arange(y0 - 12, y1 + 16, .5), np.arange(y1 + 16, y1 + 420, 8.)]); n = len(X)
    o = mesh('zem', [(x, y, hp(x, y)) for y in Y for x in X], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(Y) - 1) for i in range(n - 1)], mm('pus', zmat), True)
    a = o.data.attributes.new('zel', 'FLOAT', 'POINT'); a.data.foreach_set('value', [max(0., 1 - ss(abs(x - XR(y)) + 1.6 * noise.noise(Vector((x * .3, y * .3, 9))), 4.6, 8.)) if XR else 0. for y in Y for x in X]); R = random.Random(seed); S_ = (2 * r) * (y1 - y0)
    for _ in range(int(S_ * 11 * gust)):
        x, y = cx + R.uniform(-r, r), R.uniform(y0, y1); d = abs(x - XR(y)) if XR else 99
        if d < 2.62 or skip(x, y): continue
        b = noise.noise(Vector((x * .07, y * .07, 11))) + .35 * noise.noise(Vector((x * .4, y * .4, 5)))
        if d < 4.4 + 1.5 * noise.noise(Vector((x * .3, y * .3, 9))): posad('zel' if R.random() < .82 else 'trav', x, y, R.uniform(.8, 1.4), R)
        elif b > .20: R.random() < .85 and posad('ver', x, y, R.uniform(.7, 1.35), R)
        elif b > .13 and R.random() < .07: posad('drok', x, y, R.uniform(.7, 1.3), R)
        elif b < -.18: R.random() < .5 and posad('osok', x, y, R.uniform(.75, 1.3), R)
        else: posad('trav' if R.random() < .85 else 'zel', x, y, R.uniform(.9, 1.6), R)
    for _ in range(val):
        x, y = cx + R.uniform(-r, r), R.uniform(y0, y1); s = .16 + 1.0 * R.random() ** 3
        if (abs(x - XR(y)) if XR else 9) > 3.3 + s and not skip(x, y): valun(x, y, s, R)
    if stenka and XR:                                                              # сухая гранитная стенка вдоль одной стороны: три ряда, где-то обвалилась
        y = y0
        while y < y1:
            h = 3 if noise.noise(Vector((0, y * .13, 5))) > -.18 else 1
            for q in range(h): o = valun(XR(y) - 7.6 + R.uniform(-.12, .12), y + R.uniform(-.1, .1), R.uniform(.30, .44), R, bur=0); o.location.z += .10 + .27 * q
            y += .42
def tuman(n=26, box=(-60, 60, 25, 120), k=.22, col=(.70, .74, .78), hz=2.5, seed=5):
    P = [voda_puff() for _ in range(n)]; R = random.Random(seed); Q = [(R.uniform(*box[:2]), R.uniform(*box[2:]), R.uniform(10, 24), R.random()) for _ in P]
    def go(t):
        for o, (a, b, s, p) in zip(P, Q): o.location = (a + 5 * t, b, hp(a, b) + hz * (.5 + p)); o.scale = (s, s * .3, s); o.rotation_euler = CAM[0].rotation_euler; o.color = (*col, k * (.5 + p))
    return go

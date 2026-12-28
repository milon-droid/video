"""Дом из «Дневника памяти»: каждая деталь отдельно, чтобы собирать по шагам. Подключается из yurta/src/film.py (SHOTS=.../shots.py). Метры, фасад смотрит на -y, пол z=1."""
BR = dict(pine=(.80, .58, .34), white=(.83, .83, .79), turq=(.018, .34, .36), navy=(.02, .045, .16)); Z1, Z2, ZE, ZR = 1.0, 4.1, 7.0, 10.3; PX, PY = 8.4, 2.6
def pm(name, img, tint, sc_=.5, bump=.4, rnd=.12, rough=None, gain=1.25):       # снимок дерева/кирпича по мировым координатам + разброс от доски к доске
    m, T, b = _mat(name, rough or .7); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (sc_,) * 3; L.new(g.outputs['Position'], mp.inputs[0]); oi = N.new('ShaderNodeObjectInfo')
    if not img[0].startswith('red'): cb = N.new('ShaderNodeCombineXYZ'); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = 7; L.new(oi.outputs['Random'], mu.inputs[0]); [L.new(mu.outputs[0], cb.inputs[i]) for i in range(3)]; L.new(cb.outputs[0], mp.inputs[1])
    def im(k, col): i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/{img[0]}_{k}.jpg', col); i.projection = 'BOX'; i.projection_blend = .15; L.new(mp.outputs[0], i.inputs[0]); return i
    d = im('d', True); bw = N.new('ShaderNodeRGBToBW'); L.new(d.outputs[0], bw.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = img[1]; r.inputs[2].default_value = img[2]; r.inputs[3].default_value = img[3]; r.inputs[4].default_value = 1.; r.clamp = False; L.new(bw.outputs[0], r.inputs[0])
    rr = N.new('ShaderNodeMapRange'); rr.inputs[3].default_value = 1 - rnd; rr.inputs[4].default_value = 1 + rnd; L.new(oi.outputs['Random'], rr.inputs[0]); q = N.new('ShaderNodeMath'); q.operation = 'MULTIPLY'; L.new(r.outputs[0], q.inputs[0]); L.new(rr.outputs[0], q.inputs[1])
    s = N.new('ShaderNodeVectorMath'); s.operation = 'SCALE'; s.inputs[0].default_value = tint; L.new(q.outputs[0], s.inputs['Scale']); L.new(s.outputs[0], b.inputs['Base Color'])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = bump; bp.inputs['Distance'].default_value = .008; L.new(bw.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal']); return m
M = {}
def mats():
    if M: return M
    w = ('wood_planks_grey', .1, .6, .55); M.update(pine=pm('pine', ('oak_veneer_01', .15, .6, .72), (.74, .50, .27), .9, .3, .16), white=pm('white', ('oak_veneer_01', .15, .6, .93), BR['white'], .9, .25, .035, .45), ply=pm('ply', ('plywood', .2, .7, .8), (.55, .38, .21), .4, .2, .08), deck=pm('deck', ('oak_veneer_01', .15, .6, .75), (.40, .37, .33), .9, .35, .12, .55), brick=None)
    m, T, b = _mat('brick', .85); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.7,) * 3; L.new(g.outputs['Position'], mp.inputs[0])
    for k, c in (('d', True), ('n', False)):
        i = N.new('ShaderNodeTexImage'); i.image = tex(f'{B}/ph/red_brick_03_{k}.jpg', c); i.projection = 'BOX'; i.projection_blend = .05; L.new(mp.outputs[0], i.inputs[0])
        if c: L.new(i.outputs[0], b.inputs['Base Color'])
        else: bw = N.new('ShaderNodeRGBToBW'); L.new(i.outputs[0], bw.inputs[0]); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .5; bp.inputs['Distance'].default_value = .01; L.new(bw.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    M['brick'] = m
    m, T, b = _mat('shing', .9); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); oi = N.new('ShaderNodeObjectInfo'); sx = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], sx.inputs[0]); a1 = N.new('ShaderNodeMath'); a1.operation = 'ADD'; L.new(sx.outputs[0], a1.inputs[0]); L.new(sx.outputs[1], a1.inputs[1]); a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; a.inputs[1].default_value = 5.2; L.new(a1.outputs[0], a.inputs[0]); mr = N.new('ShaderNodeMath'); mr.operation = 'MULTIPLY'; mr.inputs[1].default_value = 91; L.new(oi.outputs['Random'], mr.inputs[0]); L.new(mr.outputs[0], a.inputs[2])
    fl = N.new('ShaderNodeMath'); fl.operation = 'FLOOR'; L.new(a.outputs[0], fl.inputs[0]); wn = N.new('ShaderNodeTexWhiteNoise'); wn.noise_dimensions = '1D'; L.new(fl.outputs[0], wn.inputs['W']); rp = N.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].color = (.115, .045, .024, 1); rp.color_ramp.elements[1].color = (.27, .115, .060, 1); L.new(wn.outputs[0], rp.inputs[0])
    fr = N.new('ShaderNodeMath'); fr.operation = 'FRACT'; L.new(a.outputs[0], fr.inputs[0]); lt = N.new('ShaderNodeMath'); lt.operation = 'GREATER_THAN'; lt.inputs[1].default_value = .06; L.new(fr.outputs[0], lt.inputs[0]); mx = N.new('ShaderNodeMapRange'); mx.inputs[3].default_value = .3; L.new(lt.outputs[0], mx.inputs[0]); sc2 = N.new('ShaderNodeVectorMath'); sc2.operation = 'SCALE'; L.new(rp.outputs[0], sc2.inputs[0]); L.new(mx.outputs[0], sc2.inputs['Scale']); L.new(sc2.outputs[0], b.inputs['Base Color']); M['roof'] = m
    m, T, b = _mat('shut', .38, BR['turq']); M['shut'] = m; M['shutb'] = b; M['blue'] = _mat('haint', .6, (.36, .58, .62))[0]; M['iron'] = _mat('iron', .4, (.02, .02, .022), .6)[0]; M['door'] = _mat('doorm', .3, (.10, .035, .014))[0]
    m, T, b = _mat('glass', .04, (.015, .022, .03)); b.inputs['Emission Color'].default_value = (1, .55, .22, 1); b.inputs['Emission Strength'].default_value = 0; b.inputs['Specular IOR Level'].default_value = .9; M['glass'] = m; M['glow'] = b; return M
CU = {}
def cube(m):
    if m not in CU: v = [(x / 2, y / 2, z / 2) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]; me = bpy.data.meshes.new('cube'); me.from_pydata(v, [], [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]); me.materials.append(m); me.use_fake_user = True; CU[m] = me
    return CU[m]
GR_ = {}                                                                        # группа -> [(объект, порядок 0..1, место, откуда прилетает)]
def reg(o, g, u, dr=(0, 0, 1.4)): GR_.setdefault(g, []).append((o, u, o.location.copy(), Vector(dr), tuple(o.scale))); return o
def P(c, s, m, g, u=0, rz=0, rx=0, ry=0, dr=(0, 0, 1.4)): o = link(bpy.data.objects.new('p', cube(M[m]))); o.location = c; o.scale = s; o.rotation_euler = (rx, ry, rz); return reg(o, g, u, dr)
def boxes(L, m):                                                                # один меш из коробок (центр, размер, наклон вокруг x)
    V, F = [], []
    for c, s, *r in L:
        a = r[0] if r else 0; n = len(V)
        for x in (-.5, .5):
            for y in (-.5, .5):
                for z in (-.5, .5): Y, Z = y * s[1], z * s[2]; V.append((c[0] + x * s[0], c[1] + Y * math.cos(a) - Z * math.sin(a), c[2] + Y * math.sin(a) + Z * math.cos(a)))
        F += [tuple(n + i for i in f) for f in ((0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3))]
    me = bpy.data.meshes.new('bx'); me.from_pydata(V, [], F); me.materials.append(M[m]); return me
def grow(g, t, w=.12):                                                          # t: 0 — ничего, 1 — всё на месте
    for o, u, p, d, s in GR_.get(g, []):
        k = (t * (1 + w) - u) / w; hid = k <= 0; o.hide_render = hid
        if hid: continue
        k = min(k, 1); e = (1 - k) ** 2.2; b_ = .05 * math.sin(k * pi) * (k > .55); o.location = p + d * e + Vector((0, 0, b_ * .3)); o.scale = tuple(x * (.35 + .65 * min(1, k * 1.8)) for x in s) if k < .56 else s
W4 = dict(f=((0, 0), 0, 6), r=((6, 3.75), pi / 2, 3.75), l=((-6, 3.75), -pi / 2, 3.75), b=((0, 7.5), pi, 6))
def loc(w, a, d, z): (ox, oy), th, _ = W4[w]; return (ox + a * math.cos(th) - d * math.sin(th), oy + a * math.sin(th) + d * math.cos(th), z)
def holes(w):
    if w == 'f': return [(x, 2.62, .95, 1.75) for x in (-4.6, -2.45, 2.45, 4.6)] + [(0, 2.25, 1.9, 2.5)] + [(x, 5.62, .95, 1.55) for x in (-4.6, -2.3, 0, 2.3, 4.6)]
    return [] if w == 'b' else [(a, z, .95, h) for a in (-1.9, 1.9) for z, h in ((2.62, 1.75), (5.62, 1.55))]
def spans(w, z, h, half):                                                       # отрезки доски без проёмов
    S = [(-half, half)]
    for a, c, ww, hh in holes(w):
        if z + h / 2 > c - hh / 2 and z - h / 2 < c + hh / 2: S = [q for p, r in S for q in ((p, min(r, a - ww / 2)), (max(p, a + ww / 2), r)) if q[1] - q[0] > .03]
    return S
def hw(w, z): return W4[w][2] if z < ZE else W4[w][2] * (ZR - .15 - z) / (ZR - .15 - ZE)
def house(parts=None):
    mats(); R = random.Random(7); R1 = lambda: R.random(); on = lambda g: parts is None or g in parts
    # 1. опоры и пол
    if on('pier'):
        X = [-8.1, -5.4, -2.7, 0, 2.7, 5.4, 8.1]; Y = [-2.3, .2, 3.7, 7.2]; n = 0
        for y in Y:
            for x in X: P((x, y, .36), (.46, .46, .80), 'brick', 'pier', n / 28, dr=(0, 0, 2.6)); n += 1
        for i, y in enumerate(Y): P((0, y, .82), (16.6, .16, .16), 'pine', 'beam', i / 8, dr=(0, 0, 1.6))
        for i in range(42): x = -8.2 + i * .4; P((x, 2.45, .93), (.05, 9.7, .10), 'pine', 'beam', .4 + .5 * i / 42)
    if on('floor'):
        for i in range(119): x = -PX + .07 + i * .1415; f = abs(x) > 6; P((x, -1.3 if not f else 2.45, 1.0), (.134, 2.6 if not f else 10.1, .035), 'deck', 'floor', i / 119, dr=(0, 0, .8))
        P((0, 3.75, .985), (12, 7.5, .05), 'ply', 'floor', .2); [P(c, s, 'white', 'floor', .9) for c, s in (((0, -2.63, .87), (16.9, .04, .22)), ((-8.43, 2.45, .87), (.04, 10.2, .22)), ((8.43, 2.45, .87), (.04, 10.2, .22)))]
    # 2. каркас
    if on('frame'):
        for w, q in (('f', 0), ('r', .12), ('l', .12), ('b', .24)):
            half, th = W4[w][2], W4[w][1]
            for lv, (a, b) in enumerate(((Z1, Z2 - .1), (Z2, ZE))):
                u0 = q + .36 * lv; [P(loc(w, 0, .08, z), (2 * half, .15, .05), 'pine', 'frame', u0 + e, th) for z, e in ((a + .04, 0), (b - .03, .10), (b - .08, .10))]; n = int(2 * half / .4)
                for i in range(n + 1):
                    x = -half + .03 + i * (2 * half - .06) / n; H_ = [h for h in holes(w) if a < h[1] < b and abs(x - h[0]) < h[2] / 2]; u = u0 + .10 * i / n + .02 * R1()
                    for z0, z1 in ([(a, H_[0][1] - H_[0][3] / 2), (H_[0][1] + H_[0][3] / 2, b)] if H_ else [(a, b)]):
                        if z1 - z0 > .08: P(loc(w, x, .08, (z0 + z1) / 2), (.05, .14, z1 - z0), 'pine', 'frame', u, th, dr=(0, 0, 1.1))
                for h in holes(w):
                    if a < h[1] < b: [P(loc(w, h[0], .08, h[1] + s * (h[3] / 2 + .06)), (h[2] + .14, .15, .10), 'pine', 'frame', u0 + .13, th) for s in (-1, 1)]; [P(loc(w, h[0] + s * (h[2] / 2 + .03), .08, (a + b) / 2), (.05, .14, b - a), 'pine', 'frame', u0 + .11, th) for s in (-1, 1)]
        for i in range(30): x = -5.9 + i * 11.8 / 29; P((x, 3.75, Z2 - .02), (.05, 7.4, .2), 'pine', 'frame', .33 + .06 * i / 30)
    ln_ = math.hypot(4.2, ZR - ZE); an = math.atan2(ZR - .1 - ZE, 3.75)
    if on('raft'):
        for i in range(21):
            x = -5.95 + i * 11.9 / 20
            for s in (-1, 1): P((x, 3.75 + s * 2.05, (ZE + ZR - .1) / 2 - .10), (.05, 5.35, .16), 'pine', 'raft', i / 21 + .02 * (s > 0), 0, -s * an, dr=(0, 0, 1.8))
            P((x, 3.75, 8.2), (.045, 4.3, .12), 'pine', 'raft', i / 21 + .04)
        P((0, 3.75, ZR - .12), (12.1, .05, .24), 'pine', 'raft', 0)
    # 3. обшивка: снизу вверх, внахлёст
    for w in 'frlb':
        half, th = W4[w][2], W4[w][1]; q = dict(f=0, r=.02, l=.02, b=0)[w]
        if on('sheath'):
            for i in range(13):
                z = Z1 + .25 + i * .5; hb = hw(w, z + .2) if w in 'rl' else half
                if z > ZE and w in 'fb': break
                for a, b in spans(w, z, .02, hb): P(loc(w, (a + b) / 2, -.01, z), (b - a, .02, .5), 'ply', 'sheath', i / 13, th, dr=(0, 0, .8))
                if i < 12 and w in 'fb' and i * .5 + Z1 + .5 > ZE: break
        if on('siding'):
            N_ = int((ZE - Z1) / .17) if w in 'fb' else int((ZR - .3 - Z1) / .17)
            for i in range(N_):
                z = Z1 + .10 + i * .17; hb = hw(w, z + .08) if w in 'rl' else half
                for a, b in spans(w, z, .10, hb): P(loc(w, (a + b) / 2, -.045, z), (b - a, .018, .195), 'white', 'siding', min(.97, i / N_ + .015 * R1()), th, .10, dr=(0, 0, 1.0))
        if on('trim') and w != 'b':
            for h in holes(w):
                W_, H2, u = h[2], h[3], R1() * .5
                for c, s in (((0, -.075, H2 / 2 + .09), (W_ + .30, .06, .20)), ((0, -.10, H2 / 2 + .20), (W_ + .38, .10, .035)), ((0, -.10, -H2 / 2 - .03), (W_ + .30, .13, .06)), ((0, -.075, -H2 / 2 - .14), (W_ + .22, .05, .17)), ((-W_ / 2 - .05, -.075, 0), (.10, .05, H2)), ((W_ / 2 + .05, -.075, 0), (.10, .05, H2))): P(loc(w, h[0] + c[0], c[1], h[1] + c[2]), s, 'white', 'trim', u, th, dr=(0, 0, .5))
                if W_ > 1.5: continue
                o = link(bpy.data.objects.new('win', boxes([((0, .02, 0), (W_, .05, .05)), ((0, .02, H2 / 2 - .03), (W_, .06, .06)), ((0, .02, -H2 / 2 + .03), (W_, .06, .06))] + [((s * (W_ / 2 - .025), .02, 0), (.05, .06, H2)) for s in (-1, 1)] + [((x, .02, 0), (.022, .035, H2)) for x in (-W_ / 6, W_ / 6)] + [((0, .02, z), (W_, .035, .022)) for z in (-H2 / 4, H2 / 4)], 'white'))); o.location = loc(w, h[0], 0, h[1]); o.rotation_euler = (0, 0, th); reg(o, 'trim', u + .3, (0, 0, .4)); P(loc(w, h[0], .035, h[1]), (W_, .01, H2), 'glass', 'trim', u + .3, th, dr=(0, 0, .4))
            [P(loc(w, s * half, -.05, (Z1 + ZE) / 2), (.16, .09, ZE - Z1), 'white', 'trim', .1, th) for s in (-1, 1)]
    if on('trim'):                                                              # дверь с боковыми окнами, карниз
        P((0, -.02, 2.12), (.95, .05, 2.2), 'door', 'trim', .8); [P((x, -.05, z), (.36, .03, h), 'door', 'trim', .82) for x in (-.22, .22) for z, h in ((1.55, .8), (2.6, 1.0))]; P((.38, -.09, 2.05), (.05, .06, .05), 'iron', 'trim', .85)
        for s in (-1, 1): P((s * .73, .0, 2.35), (.30, .02, 1.75), 'glass', 'trim', .8); P((s * .73, -.02, 1.24), (.36, .05, .45), 'white', 'trim', .8); [P((s * .73, -.02, z), (.32, .03, .025), 'white', 'trim', .82) for z in (1.9, 2.35, 2.8)]; P((s * .53, -.04, 2.2), (.09, .08, 2.4), 'white', 'trim', .8)
        P((0, .0, 3.34), (1.8, .02, .16), 'glass', 'trim', .8); P((0, -.05, 3.24), (1.9, .06, .06), 'white', 'trim', .8)
        P((0, -.25, ZE - .10), (12.9, .5, .10), 'white', 'trim', .9); P((0, -.10, ZE - .28), (12.2, .10, .26), 'white', 'trim', .9); [P((s * (.95 + .36 * i) if i else s * .5, -.2, ZE - .2), (.09, .22, .12), 'white', 'trim', .92) for i in range(15) for s in (-1, 1)]
        for s in (-1, 1): [P((s * 6.16, 3.75 + q * 2.05, (ZE + ZR - .1) / 2 + .02), (.10, 5.45, .24), 'white', 'trim', .95, 0, -q * an) for q in (-1, 1)]
    # 4. кровля, фронтон, мансардные окна, трубы
    if on('roof'):
        N_ = 26
        for s in (-1, 1):
            for i in range(N_): f = (i + .5) / N_; y = 3.75 + s * (4.28 - 4.28 * f); z = ZE - .10 + (ZR + .02 - ZE + .10) * f + .03; P((0, y, z), (12.75, .30, .028), 'roof', 'roof', i / N_ * .7 + .01 * (s > 0), 0, -s * (an - .10), dr=(0, 0, 1.6))
        P((0, 3.75, ZR + .10), (12.8, .26, .05), 'roof', 'roof', .72)
        def gab(x, w, y0, z0, zt, y1, u, m_side='white'):                       # фронтончик: стенка + две плоскости
            h = zt - z0; a = math.atan2(h, w / 2); L_ = math.hypot(h, w / 2) + .22
            V = [(-w / 2, 0, 0), (w / 2, 0, 0), (0, 0, h)]; me = bpy.data.meshes.new('gb'); me.from_pydata(V, [], [(0, 1, 2)]); me.materials.append(M[m_side]); o = link(bpy.data.objects.new('gb', me)); o.location = (x, y0, z0); reg(o, 'roof', u, (0, 0, 1.6))
            for s in (-1, 1): P((x + s * (w / 4 + .05), (y0 + y1) / 2 - .12, z0 + h / 2 - .02), (L_, y1 - y0 + .24, .05), 'roof', 'roof', u, 0, 0, s * a, dr=(0, 0, 1.6)); P((x + s * (w / 4 + .04), y0 - .14, z0 + h / 2 - .06), (L_, .06, .13), 'white', 'roof', u, 0, 0, s * a, dr=(0, 0, 1.6))
        gab(0, 3.4, -.30, ZE, ZE + 1.75, 2.6, .76); P((0, -.32, ZE + .02), (3.6, .12, .14), 'white', 'roof', .76); o = link(bpy.data.objects.new('fan', boxes([((0, 0, 0), (.62, .05, .9)), ((0, -.02, 0), (.05, .06, .9)), ((0, -.02, 0), (.62, .06, .04))], 'white'))); o.location = (0, -.33, ZE + .68); reg(o, 'roof', .78); [P((x, -.37, ZE + .68 + z), (.22, .01, .36), 'glass', 'roof', .78) for x in (-.15, .15) for z in (-.21, .21)]
        for x in (-3.9, 3.9): P((x, 1.75, ZE + 1.12), (1.15, 1.7, 1.45), 'white', 'roof', .82); gab(x, 1.3, .88, ZE + 1.8, ZE + 2.45, 3.3, .85); P((x, .885, ZE + 1.22), (.62, .02, .95), 'glass', 'roof', .84); o = link(bpy.data.objects.new('dw', boxes([((s * .33, 0, 0), (.07, .05, 1.05)) for s in (-1, 1)] + [((0, 0, z), (.7, .05, .06)) for z in (-.5, 0, .5)] + [((0, 0, 0), (.025, .04, 1.))], 'white'))); o.location = (x, .87, ZE + 1.22); reg(o, 'roof', .84)
        for x in (-2.1, 2.1): P((x, 4.7, 10.2), (.8, .95, 2.4), 'brick', 'roof', .9); P((x, 4.7, 11.45), (.95, 1.1, .16), 'brick', 'roof', .92); [P((x + d, 4.7, 11.62), (.24, .3, .25), 'brick', 'roof', .94) for d in (-.2, .2)]
    # веранда вокруг дома
    if on('porch'):
        C_ = [(x, -2.38) for x in (-8.18, -4.95, -1.75, 1.75, 4.95, 8.18)] + [(s * 8.18, y) for y in (.9, 4.1, 7.35) for s in (-1, 1)]
        for i, (x, y) in enumerate(C_): u = .25 * i / 12; P((x, y, 2.42), (.21, .21, 2.75), 'white', 'porch', u, dr=(0, 0, 1.6)); [P((x, y, z), (s, s, h), 'white', 'porch', u + .02) for z, s, h in ((1.12, .32, .22), (1.27, .27, .06), (3.60, .27, .05), (3.72, .33, .12))]
        for c, s in (((0, -2.38, 3.92), (16.75, .26, .30)), ((-8.18, 2.5, 3.92), (.26, 9.9, .30)), ((8.18, 2.5, 3.92), (.26, 9.9, .30))): P(c, s, 'white', 'porch', .32)
        for i in range(40): P((-8.2 + i * .42, -1.2, 3.86), (.40, 2.35, .02), 'blue', 'porch', .34 + .1 * i / 40, dr=(0, 0, .6))
        [P((s * 7.1, 3.8, 3.86), (2.2, 7.5, .02), 'blue', 'porch', .42, dr=(0, 0, .6)) for s in (-1, 1)]
        N_ = 15; al = math.atan2(.72, 2.85)
        for i in range(N_):
            f = (i + .5) / N_; e = 2.85 * (1 - f); z = 4.06 + .72 * f; u = .46 + .25 * f; P((0, -e, z), (2 * (6 + e), .235, .026), 'roof', 'porch', u, 0, al - .10, dr=(0, 0, 1.2))
            for s in (-1, 1): P((s * (6 + e), (7.6 - e) / 2, z), (7.6 + e, .235, .026), 'roof', 'porch', u, s * pi / 2, al - .10, dr=(0, 0, 1.2))
        for c, s in (((0, -2.83, 4.04), (17.75, .05, .13)), ((-8.83, 2.4, 4.04), (.05, 10.4, .13)), ((8.83, 2.4, 4.04), (.05, 10.4, .13))): P(c, s, 'white', 'porch', .47)
        F_ = [((-8.18, -2.38), (-4.95, -2.38)), ((-4.95, -2.38), (-1.75, -2.38)), ((1.75, -2.38), (4.95, -2.38)), ((4.95, -2.38), (8.18, -2.38))] + [((s * 8.18, a), (s * 8.18, b)) for s in (-1, 1) for a, b in ((-2.38, .9), (.9, 4.1), (4.1, 7.35))]
        for i, (a, b) in enumerate(F_):
            u = .72 + .18 * i / 10; d = Vector(b) - Vector(a); L_ = d.length - .22; rz = math.atan2(d.y, d.x); c = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); n = int(L_ / .135); o = link(bpy.data.objects.new('rail', boxes([((0, 0, .92), (L_, .11, .05)), ((0, 0, .87), (L_, .06, .06)), ((0, 0, .14), (L_, .07, .06))] + [(((k + .5) * L_ / n - L_ / 2, 0, .5), (.035, .035, .70)) for k in range(n)], 'white'))); o.location = (*c, Z1); o.rotation_euler = (0, 0, rz); reg(o, 'porch', u, (0, 0, 1))
        for i in range(5): P((0, -2.78 - .32 * i, .90 - .19 * i - .05), (3.3, .36, .19 if i else .16), 'brick', 'porch', .92 + .012 * i); P((0, -2.78 - .32 * i, (.90 - .19 * i) / 2 - .12), (3.2, .32, max(.05, .8 - .19 * i)), 'brick', 'porch', .92)
SHU = []
def shutters():                                                                 # каждая — ровно пол-окна; угол 0 — закрыта, 1 — открыта
    mats()
    for w in 'frl':
        for a, z, ww, hh in holes(w):
            if ww > 1.5: continue
            W_ = ww / 2 - .004; n = int((hh - .28) / .062); L_ = [((W_ / 2, 0, s * (hh / 2 - .05)), (W_, .034, .10)) for s in (-1, 1)] + [((x, 0, 0), (.055, .036, hh)) for x in (.0275, W_ - .0275)] + [((W_ / 2, 0, 0), (W_, .034, .08))] + [((W_ / 2, 0, -hh / 2 + .14 + k * .062), (W_ - .1, .008, .062), -.62) for k in range(n)]; k_ = ('sh', round(hh, 2)); CU[k_] = CU.get(k_) or boxes(L_, 'shut')
            for s in (-1, 1): o = link(bpy.data.objects.new('sh', CU[k_])); o.location = loc(w, a + s * ww / 2, -.115, z); o.scale = (-s, 1, 1); SHU.append((o, s, W4[w][1], a, z, w)); reg(o, 'shut', .1 * abs(a) / 6 + .4 * (z > 4) + .1, (0, -.8 if w == 'f' else 0, 0))
def swing(f):                                                                   # f(s, a, z, w) -> 0..1
    for o, s, th, a, z, w in SHU: k = f(s, a, z, w); o.rotation_euler = (0, 0, th + s * k * pi * .985)

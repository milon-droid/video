"""v4 (отзыв №47): Карта беглецов вместо старой карты: лист раскладывается на столе, вместо шагов едет машина (потом лодка) с именем «Дурсли»."""
import json as _js
_MK = _my + '/../assets/karta/'; MJ = _js.load(open(_MK + 'mar.json'))
def _spr(f, w, h, z=.02):                                                          # чернильный рисунок на листе
    im = bpy.data.images.load(_MK + f, check_existing=True); m = bpy.data.materials.new('spr'); m.use_nodes = True; m['kino'] = 1; T = m.node_tree; b = T.nodes['Principled BSDF']; t = T.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Cubic'; b.inputs['Base Color'].default_value = (.035, .013, .005, 1); b.inputs['Roughness'].default_value = .9; T.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    return mesh('spr', [(-w / 2, -h / 2, z), (w / 2, -h / 2, z), (w / 2, h / 2, z), (-w / 2, h / 2, z)], [(0, 1, 2, 3)], m, False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)])
def mlist(f, W, L, nx, ny, rl=1.):                                                        # лист со сгибами: k = 1 сложен гармошкой, 0 лежит
    im = bpy.data.images.load(_MK + f, check_existing=True); m = bpy.data.materials.new('mar'); m.use_nodes = True; m['kino'] = 1; T = m.node_tree; b = T.nodes['Principled BSDF']; t = T.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Cubic'; T.links.new(t.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .82; sb = 12; N, M = nx * sb, ny * sb
    o = mesh('mar', [(W * (i / N - .5), L * (j / M - .5), .01) for j in range(M + 1) for i in range(N + 1)], [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(M) for i in range(N)], m, True, uv=[(i / N, j / M) for j in range(M + 1) for i in range(N + 1)]); I = np.arange((N + 1) * (M + 1)); u, v = (I % (N + 1)) / N, (I // (N + 1)) / M
    tr = lambda q: 1 - np.abs((q % 2) - 1)
    def go(k):
        pw = W / nx; an = 1.36 * k; x = (u - .5) * W * math.cos(an); z = tr(u * nx) * pw * math.sin(an) * .98; y = (v - .5) * L; z = z + rl * (.010 * W * tr(v * ny) * (1 - k) * .55 + .006 * W * tr(u * nx + 1) * (1 - k) + .0015 * W * np.sin(u * 23 + v * 9)); co = np.stack([x, y, z + .012], 1).astype(np.float32); o.data.vertices.foreach_set('co', co.ravel()); o.data.update()
    go(0); return o, go
def stol_mar(e=1.):                                                                # тёмный стол, свеча, тёплый свет
    globals()['HZ'] = (.05, .035, .02); sky('mud_road_puresky', .10, 60, 5, (.75, .8, 1.1)); md = mat('stl', .5, (.10, .050, .024))[0]
    try: md = img_('stl2', 'dark_wood', .22, (.62, .42, .28))
    except Exception: pass
    mesh('stl', [(-14, -14, -.03), (14, -14, -.03), (14, 14, -.03), (-14, 14, -.03)], [(0, 1, 2, 3)], md, False, uv=[(-14, -14), (14, -14), (14, 14), (-14, 14)]); q = bpy.data.lights.new('ar', 'AREA'); q.energy = 620 * e; q.size = 3.4; q.color = (1, .80, .56); o = link(bpy.data.objects.new('ar', q)); o.location = (-4.6, 3.2, 5.6); o.rotation_euler = (Vector((0, 0, 0)) - o.location).to_track_quat('-Z', 'Y').to_euler(); q2 = bpy.data.lights.new('a2', 'AREA'); q2.energy = 170 * e; q2.size = 5; q2.color = (.62, .74, 1); o2 = link(bpy.data.objects.new('a2', q2)); o2.location = (5, -4, 5); o2.rotation_euler = (Vector((0, 0, 0)) - o2.location).to_track_quat('-Z', 'Y').to_euler()
WA, LA = 6.4, 6.4 * 4400 / 4600
MX = lambda k: ((MJ[k][0] - .5) * WA, (.5 - MJ[k][1]) * LA)
def put_mar(P, n=90):                                                              # гладкая кривая через точки
    P = [np.array(p) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; O = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]): O += [.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for t in np.linspace(0, 1, n, endpoint=False)]
    return O + [P[-2]]
TIS, DAR, KAD, TEV = ((MX(k)[0], MX(k)[1] + dy) for k, dy in (('tis', -.10), ('dar', -.12), ('kad', -.06), ('tev', .02)))
P1 = put_mar([TIS, (TIS[0] - .9, TIS[1] - .42), (TIS[0] - 1.6, TIS[1] - .25), (DAR[0] + .35, DAR[1] - .30), DAR]); P2 = put_mar([DAR, (DAR[0] - .25, DAR[1] - .30), (KAD[0] + .42, KAD[1] + .12), KAD]); P3 = put_mar([KAD, (KAD[0] + .22, KAD[1] - .55), (TEV[0] - .28, TEV[1] + .95), (TEV[0] + .10, TEV[1] + .35), TEV])
def ezda(P, lod=False, dl=.085):                                                   # след колёс проступает за машиной и за ней же бледнеет
    s = [0.]
    for a, b in zip(P, P[1:]): s.append(s[-1] + float(np.hypot(*(b - a))))
    s = np.array(s); P = np.array(P); at = lambda q: (np.array([np.interp(q, s, P[:, 0]), np.interp(q, s, P[:, 1])])); im = mm_('sled', lambda: mat('sled', .9, (.055, .020, .008))[0]); T_ = []; n = int(s[-1] / dl)
    for i in range(n):
        q = (i + .5) * dl; p, d = at(q), at(q + .02) - at(q - .02); a = math.atan2(d[1], d[0])
        for e in (-1, 1):
            if lod and i % 2: continue
            w = .021 if not lod else .010; o = mesh('sl', [(x, y + e * (.062 if not lod else .10), .052) for x, y in ((-dl * .30, -w), (dl * .30, -w), (dl * .30, w), (-dl * .30, w))], [(0, 1, 2, 3)], im, False); o.location = (p[0], p[1], 0); o.rotation_euler = (0, 0, a); T_.append((o, q))
    M_ = _spr('mar_lodka.png' if lod else 'mar_mash.png', .40, .66, .066); N_ = _spr('mar_imya.png', 1.0, .227, .072)
    def go(k): q = max(.001, k) * s[-1]; p, d = at(q), at(min(q + .05, s[-1])) - at(max(q - .05, 0)); M_.location = (p[0], p[1], 0); M_.rotation_euler = (0, 0, math.atan2(d[1], d[0]) - pi / 2 + .05 * math.sin(k * 60)); N_.location = (p[0] + (-.80 if lod else .06), p[1] - (.10 if lod else .52), 0); N_.rotation_euler = (0, 0, .04 * math.sin(k * 30)); [setattr(o, 'hide_render', bool(v > q - .22)) for o, v in T_]; return p
    def bylo(): go(1.); [setattr(o, 'hide_render', False) for o, v in T_]; M_.hide_render = N_.hide_render = True
    go.bylo = bylo; return go
def mm_(n, f): return MT.setdefault(n, None) or MT.__setitem__(n, f()) or MT[n]
@shot
def mar0():                                                                        # карта мира раскладывается, камера падает к Англии
    stol_mar(); W = 9.4; o, go = mlist('mar_mir.jpg', W, W * MJ['mir']['h'] / MJ['mir']['w'], 8, 2); b = MJ['mir']['brit']; B = ((b[0] - .5) * W, (.5 - b[1]) * W * MJ['mir']['h'] / MJ['mir']['w'])
    def step(t): k = 1 - ss(t, .0, .42); go(k * .94); e = ss(t, .34, 1.); cam((-.9 * (1 - e) + B[0] * e, -2.5 * (1 - e) + (B[1] - 1.0) * e, 6.3 * (1 - e) + 2.1 * e), ((B[0] + .3) * e - .3, -.25 * (1 - e) + B[1] * e, 0), 27, f=5.6, roll=.16 * (1 - e))
    return step, .5
@shot
def mar1():                                                                        # Тисовая → Рейлвью: машина убегает, за ней следы колёс
    stol_mar(); mlist('mar_ang.jpg', WA, LA, 6, 4, .22); go = ezda(P1)
    def step(t): p = go(ss(t, .02, .94) * .97); cam((p[0] * .86 + .3 - .3 * t, p[1] - 1.15, 3.15 - .35 * t), (p[0] * .9 - .05, p[1] - .02, 0), 28, f=5., roll=.10 - .16 * t)
    return step, .5
@shot
def mar2():                                                                        # Рейлвью → Кэджвит
    stol_mar(); mlist('mar_ang.jpg', WA, LA, 6, 4, .22); ezda(P1).bylo(); go = ezda(P2, dl=.075)
    def step(t): p = go(ss(t, .02, .92) * .96); cam((p[0] + .75 - .6 * t, p[1] - 1.1, 2.75 - .3 * t), (p[0], p[1] - .02, 0), 28, f=5., roll=-.12 + .16 * t)
    return step, .5
@shot
def mar3():                                                                        # Кэджвит → маяк, уже на лодке
    stol_mar(); mlist('mar_ang.jpg', WA, LA, 6, 4, .22); ezda(P1).bylo(); ezda(P2, dl=.075).bylo(); go = ezda(P3, True)
    def step(t): p = go(ss(t, .02, .95) * .82); cam((p[0] - .85 + .6 * t, p[1] - 1.25, 3.3 - .3 * t), (p[0] - .13, p[1] - .12, 0), 28, f=5., roll=.10 - .14 * t)
    return step, .5

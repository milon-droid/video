"""Детали v3 по правкам 29.12: густая пена, тапки, обжитая комната (пицца, банки, носки, лампа, приставка, дартс, постеры)."""
from room import *; import numpy as np
from mathutils import noise
from mathutils.bvhtree import BVHTree
A = os.path.dirname(os.path.abspath(__file__)) + '/../assets/'
def setka(V, F, m, p=None, sub=0, thick=0):
    d = bpy.data.meshes.new('s'); d.from_pydata([tuple(v) for v in V], [], F); d.materials.append(m); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); o = obj(d, p)
    if thick: k = o.modifiers.new('s', 'SOLIDIFY'); k.thickness = thick; k.offset = -1
    if sub: k = o.modifiers.new('u', 'SUBSURF'); k.levels = k.render_levels = sub
    return o
def pena(W, rt, head):                                            # пена зубной пасты: сплошная густая масса по коже вокруг губ + тысячи мелких пузырьков, а не шары
    bpy.context.view_layer.update(); M = head.matrix_world; Mi = M.inverted(); b = BVHTree.FromObject(head, bpy.context.evaluated_depsgraph_get()); r = random.Random(8); PT = []
    def luch(x, z): p = W(rt + Vector((x, -.6, z))); d = W(rt + Vector((x, 0, z))) - p; h = b.ray_cast(Mi @ p, (Mi.to_3x3() @ d).normalized()); return (M @ h[0], (M.to_3x3() @ h[1]).normalized()) if h[0] else None
    mb = bpy.data.metaballs.new('pena'); mb.resolution = mb.render_resolution = .0030; mb.threshold = .35; ob = link(bpy.data.objects.new('pena', mb), None)
    def kom(q, R): e = mb.elements.new(); e.co = q; e.radius = R; PT.append(q)
    for i in range(230):                                          # валик вокруг губ: снизу толще, края рваные
        a = r.uniform(0, 2 * pi); lo = max(0, -sin(a)); k = r.uniform(.55 - .40 * (lo > .2), 1.02 + .30 * noise.noise(Vector((cos(a) * 2, sin(a) * 2, 3)))); h = luch(.088 * k * cos(a) - .006, .040 * k * sin(a) * (1 + .45 * lo) - .010)
        if h: kom(h[0] + h[1] * r.uniform(-.002, .006 + .008 * lo), r.uniform(.009, .017 + .011 * lo))
    for x0, n, w in ((-.046, 9, .0135), (.030, 7, .0125)):                # потёки по подбородку
        for i in range(n):
            h = luch(x0 + .004 * sin(i * .9), -.062 - i * .0075)
            if h: kom(h[0] + h[1] * -.001, w * (1 - .45 * i / n) + (.0045 if i >= n - 2 else 0))
    bpy.context.view_layer.update(); d = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
    for v in d.vertices: q = v.co; v.co = q + v.normal * (.0030 * noise.noise(q * 60) + .0008 * noise.noise(q * 130))
    m = mat('pena', (.995, .995, .985), .45, sss=.35, coat=.3); n = m.node_tree; B = n.nodes['Principled BSDF']; B.inputs['Subsurface Radius'].default_value = (.012, .014, .015); tc = n.nodes.new('ShaderNodeTexCoord'); pr = None
    for sc, st, ds in ((520, .35, .0009), (1200, .35, .0005)):          # ячейки пузырьков в рельефе
        vo = n.nodes.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = sc; bp = n.nodes.new('ShaderNodeBump'); bp.invert = True; bp.inputs['Strength'].default_value = st; bp.inputs['Distance'].default_value = ds; n.links.new(tc.outputs['Object'], vo.inputs['Vector']); n.links.new(vo.outputs['Distance'], bp.inputs['Height']); pr and n.links.new(pr.outputs[0], bp.inputs['Normal']); pr = bp
    n.links.new(pr.outputs[0], B.inputs['Normal']); d.materials.clear(); d.materials.append(m); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); obj(d, None)
    pz = mat('puz', (1, 1, .99), .16, sss=.6, coat=.8); bs = me('ico_sphere', pz, None, (0, 0, -9), s=(1, 1, 1), subdivisions=3).data; [setattr(p, 'use_smooth', True) for p in bs.polygons]
    if d.vertices:
        fr = W(Vector((0, -1, 0))) - W(Vector((0, 0, 0)))
        d.calc_loop_triangles(); T = [t for t in d.loop_triangles if t.normal.dot(fr) > .05]; ar = [t.area for t in T]
        for t in r.choices(T, ar, k=1500):                         # пузырьки в случайных точках (не в узлах сетки: выходит «вязаный» узор), утоплены в массу
            u, v = sorted((r.random(), r.random())); a, b_, c = (d.vertices[q].co for q in t.vertices); q = a * u + b_ * (v - u) + c * (1 - v); s = .0007 + .0030 * r.random() ** 6; o = link(bpy.data.objects.new('p', bs), None); o.location = q - t.normal * s * .25; o.scale = (s,) * 3
    print('ПЕНА вершин', len(d.vertices))
def tapok(x, y, a, sd=1, lay=0):                                  # домашний тапок: подошва по форме стопы, стелька, верх-шлёпка с мехом внутри и кантом
    e = empty(None, (x, y, 0), (lay, 0, a)); f = [bump(tex('knitted_fleece', 5, (.78, .10, .08), .95), 300, .3, .002), tex('wool_boucle', 6, (1, .93, .80), .95), mat('pdsh', (.10, .09, .09), .7)]; L_ = .29
    def kr(t): return .043 + .015 * sin(pi * min(1, t * 1.15) ** .8) if 0 < t < 1 else .0                       # полуширина по длине: 0 — носок, 1 — пятка
    def pol(t): w = (.054 if t < .4 else .054 - .012 * ((t - .4) / .6) ** 1.0); return w * (1 - abs(2 * t - 1) ** 3.2) ** .5
    os_ = lambda t: sd * .010 * sin(pi * (1 - t)) ** 2                                                       # лёгкий изгиб внутрь
    def plita(z0, z1, k, m):
        n = 48; P = [(t, s) for s, R in ((1, range(n + 1)), (-1, range(n - 1, 0, -1))) for t in [(1 - cos(pi * i / n)) / 2 for i in R]]; V = [(os_(t) + s * pol(t) * k, -L_ / 2 + L_ * (.5 + (t - .5) * k), z) for z in (z0, z1) for t, s in P]; c = len(P); F = [list(range(c))[::-1], list(range(c, 2 * c))] + [[i, (i + 1) % c, c + (i + 1) % c, c + i] for i in range(c)]; o = setka(V, F, m, e); o.modifiers.new('b', 'BEVEL').width = .004; o.modifiers['b'].segments = 3; o.modifiers['b'].limit_method = 'ANGLE'; [setattr(p, 'use_smooth', len(p.vertices) == 4) for p in o.data.polygons]
    plita(0, .016, 1.0, f[2]); plita(.015, .030, .985, f[0]); plita(.027, .036, .90, f[1]); nu, nv = 26, 30; V = []; K = []
    for i in range(nu + 1):
        for j in range(nv + 1):
            g = pi * j / nv; vy = -cos(g); t = .012 + (.50 + .055 * (1 - vy * vy)) * (i / nu) ** 1.25; h = .020 + .050 * min(1, t / .30) ** .55; q = (os_(t) + vy * pol(t) * 1.02, -L_ / 2 + L_ * t, .018 + h * sin(g) ** .75); V.append(q); i == nu and K.append(Vector(q))
    o = setka(V, [[i * (nv + 1) + j, i * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j + 1, (i + 1) * (nv + 1) + j] for i in range(nu) for j in range(nv)], f[0], e, 1, .007); tube(K, .0085, f[1]).parent = e
    r = random.Random(3); [setattr(q, 'parent', e) for q in ()]; return e
def nosok(x, y, a, c):                                           # носок плашмя: плоский силуэт буквой Г, мятый, резинка и мысок светлые
    e = empty(None, (x, y, 0), (0, 0, a)); m = [bump(tex('knitted_fleece', 5, k, .95), 320, .35, .002) for k in (c, (.92, .90, .85))]; C = [Vector(q) for q in ((0, -.135), (0, -.09), (0, -.045), (.002, 0), (.012, .035), (.040, .062), (.080, .070), (.115, .070), (.140, .070))]; Wd = (.036, .035, .034, .036, .043, .042, .036, .034, .018); n = 40; V = []; F = [[], []]; k = 14
    for i in range(n + 1):
        t = i / n * (len(C) - 1); q = min(int(t), len(C) - 2); u = t - q; p = C[q].lerp(C[q + 1], u); w = Wd[q] * (1 - u) + Wd[q + 1] * u; d = (C[min(q + 1, len(C) - 1)] - C[max(q - (u < .5), 0)]).normalized(); no = Vector((-d.y, d.x))
        for g in range(k): h = 2 * pi * g / k; zz = .013 + .009 * noise.noise(Vector((p.x * 38, p.y * 30, a))); pp = p + no * w * cos(h); V.append((pp.x, pp.y, .002 + zz + zz * sin(h) + .004 * sin(p.y * 90) * max(0, sin(h))))
    for i in range(n):
        for g in range(k): F[i < 5 or i > n - 7].append([i * k + g, i * k + (g + 1) % k, (i + 1) * k + (g + 1) % k, (i + 1) * k + g])
    o = setka(V, F[0] + F[1] + [list(range(n * k, n * k + k))], m[0], e, 1); o.data.materials.append(m[1]); [setattr(p, 'material_index', 1) for p in list(o.data.polygons)[len(F[0]):]]
def pizza(x, y, a):                                              # открытая коробка, два куска не доели
    e = empty(None, (x, y, 0), (0, 0, a)); k = tex('cotton_jersey', 1, (.62, .42, .24), .9); [me('cube', k, e, c, s=s) for c, s in (((0, 0, .003), (.36, .36, .005)), ((0, -.18, .02), (.36, .004, .04)), ((-.18, 0, .02), (.004, .36, .04)), ((.18, 0, .02), (.004, .36, .04)))]; q = empty(e, (0, .18, .04), (D(108), 0, 0)); me('cube', k, q, (0, .18, 0), s=(.36, .36, .004)); me('cylinder', mat('pzl', (.70, .07, .05), .6), q, (0, .18, .003), radius=.11, depth=.002, vertices=48); ko = bump(mat('kor', (.72, .36, .12), .7), 60, .5, .004); sy = bump(mat('syr', (.95, .60, .14), .35, sss=.2, coat=.3), 45, .5, .004); pe = mat('pep', (.55, .05, .03), .35, coat=.4)
    for g in (.3, 1.15, 3.4):
        s = empty(e, (.02 * cos(g), .02 * sin(g), .008), (0, 0, g)); n = 12; R = .155; w = .38; V = [(0, 0, .010), (0, 0, 0)] + [(R * cos(w * (2 * i / n - 1)), R * sin(w * (2 * i / n - 1)), z) for i in range(n + 1) for z in (.010, 0)]; setka(V, [[0, 2 + 2 * i, 4 + 2 * i] for i in range(n)] + [[0, 1, 3, 2], [1, 0, 2 + 2 * n, 3 + 2 * n]], sy, s); tube([(R * cos(w * (2 * i / n - 1)), R * sin(w * (2 * i / n - 1)), .012) for i in range(n + 1)], .013, ko).parent = s; [me('cylinder', pe, s, (u, v, .012), radius=.018, depth=.005, bev=.0015) for u, v in ((.07, .0), (.115, .022), (.12, -.025))]
def banka(x, y, c, lay=0, a=0, z=0):                               # банка газировки
    e = empty(None, (x, y, z + (.033 if lay else 0)), (pi / 2 if lay else 0, 0, a)); me('cylinder', mat('bnk', c, .22, .7, coat=.6), e, (0, 0, .060), radius=.033, depth=.105, bev=.004); al = mat('al', (.8, .8, .82), .25, 1); me('cylinder', al, e, (0, 0, .1145), radius=.0285, depth=.008, bev=.002); me('cylinder', mat('bnw', (.95, .93, .9), .3, coat=.6), e, (0, 0, .062), radius=.0334, depth=.030)
def lampa(x, y, k=1):                                            # торшер с тёплым абажуром
    br = mat('ltn', (.70, .48, .20), .3, 1); me('cylinder', br, None, (x, y, .012), radius=.14, depth=.024, bev=.006); me('cylinder', br, None, (x, y, .75), radius=.011, depth=1.5); ab = mat('abj', (1, .74, .42), .9, emit=1.5 * k); n = 48; V = [(x + R * cos(2 * pi * i / n), y + R * sin(2 * pi * i / n), z) for R, z in ((.20, 1.38), (.13, 1.68)) for i in range(n)]; setka(V, [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], ab); q = area((x, y, 1.36), (x, y, 0), 9 * k, .25, (1, .66, .34)); q2 = area((x, y, 1.70), (x, y + .3, 2.6), 7 * k, .2, (1, .66, .34))
def razm(k): i = bpy.data.images.load(A + f'kart_{k}.jpg', check_existing=True); return i.size[1] / i.size[0]
def ramka(loc, rz, w, k, c=(.30, .15, .07), pp=.035, b=.028):      # настоящая картина (музейный архив, CC0) в объёмной раме: багет, паспарту с фаской, полотно в глубине
    h = w * razm(k); e = empty(None, loc, (0, 0, rz)); m = mat('bag', c, .35, coat=.5); ma = mat('pasp', (.90, .87, .80), .9); W2, H2 = w / 2 + pp, h / 2 + pp
    def kant(x, z, d, prof, mt):                                      # профиль багета вокруг прямоугольника
        V = []; F = []; n = len(prof)
        for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1)): V += [(sx * (x + o), y, sz * (z + o)) for o, y in prof]
        for i in range(4):
            for q in range(n - 1): F.append([i * n + q, i * n + q + 1, ((i + 1) % 4) * n + q + 1, ((i + 1) % 4) * n + q])
        o = setka(V, F, mt, e); [setattr(p, 'use_smooth', False) for p in o.data.polygons]
    kant(W2, H2, 0, [(0, -.006), (0, -.020), (.004, -.030), (b * .45, -.036), (b * .75, -.026), (b, -.022), (b, 0)], m); pp and kant(w / 2, h / 2, 0, [(-.001, -.004), (.004, -.010), (pp, -.010)], ma); me('plane', pic(A + f'kart_{k}.jpg', .02), e, (0, -.004, 0), (pi / 2, 0, 0), (w / 2, h / 2, 1)); return e
def afisha(x, z, w, k, a=0):                                      # старая афиша на скотче: бумага чуть волной, нижний угол отогнут
    h = w * razm(k); e = empty(None, (x, 2.246, z), (0, a, 0)); n = 24; V = []; F = []
    for i in range(n + 1):
        for j in range(n + 1): u, t = i / n, j / n; V.append(((u - .5) * w, -.003 - .004 * noise.noise(Vector((u * 4, t * 5, k % 7))) - .045 * max(0, u - t - .55) ** 1.5 - .004, (t - .5) * h))
    F = [[i * (n + 1) + j, (i + 1) * (n + 1) + j, (i + 1) * (n + 1) + j + 1, i * (n + 1) + j + 1] for i in range(n) for j in range(n)]; o = setka(V, F, pic(A + f'kart_{k}.jpg', .02), e); uv = o.data.uv_layers.new(name='u'); [setattr(uv.data[l], 'uv', (o.data.vertices[o.data.loops[l].vertex_index].co.x / w + .5, o.data.vertices[o.data.loops[l].vertex_index].co.z / h + .5)) for l in range(len(o.data.loops))]
    t = mat('skt', (.86, .80, .55), .5); [me('cube', t, e, (sx * w * .46, -.010, sz * h * .47), (0, sx * sz * .8, 0), (.075, .001, .022)) for sx, sz in ((-1, 1), (1, 1), (-1, -1))]
def kabel(P): tube(P, .0045, mat('kab', (.02, .02, .025), .5))
def veshi(k=1.):                                                 # обжитая комната холостяка: каждая вещь лежит на полу, стене или полке
    [bpy.data.objects.remove(o) for o in list(L.sc.objects) if o.type == 'MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in ('tp', 'tpw')]
    tapok(.20, -1.12, .55, 1); tapok(-.10, -1.52, 2.2, -1); pizza(.46, -2.02, -.35); banka(.16, -2.16, (.80, .08, .06)); banka(.82, -1.86, (.08, .38, .72)); banka(-.86, -2.38, (.10, .55, .30), 1, .7); banka(.80, -2.32, (.80, .08, .06), 1, -.5); nosok(-.62, -1.98, .6, (.16, .45, .30)); nosok(-.34, -2.40, 2.2, (.85, .55, .12))
    ph('gaming_console', .055, (-1.52, -1.10, 0), .5); ph('gamepad', .042, (-.92, -1.78, .012), .8); kabel([Vector((-1.50 + .56 * i / 40 + .06 * sin(i * .28), -1.22 - .50 * i / 40, .018)) for i in range(41)]); ph('boombox', .26, (1.02, -.88, 0), -.35); ph('football', .20, (-1.50, -1.02, 0)); ph('wicker_basket_01', .26, (1.62, .35, 0), .3)
    r = random.Random(5); CL = [(.75, .12, .10), (.90, .62, .12), (.16, .45, .30), (.85, .80, .72), (.12, .14, .30)]
    for i in range(5): q = podushka(None, (1.62 + r.uniform(-.10, .10), .35 + r.uniform(-.06, .06), .24 + i * .035), (r.uniform(-.5, .5), r.uniform(-.5, .5), r.uniform(0, 3)), (.34, .26, .09), tex('denim_fabric' if i == 2 else 'cotton_jersey', 2, CL[i], .9)); q.modifiers['d'].strength = .2
    ph('Ukulele_01', .62, (-1.92, 2.12, .01), .15); lampa(-1.98, 1.45, k); ph('dartboard', .44, (1.42, 2.215, 1.42)); ramka((-.52, 2.25, 1.60), 0, .56, 28560, (.55, .33, .10)); ramka((-1.30, 2.25, 1.66), 0, .50, 24645, (.05, .045, .045)); ramka((-.98, 2.25, 1.17), 0, .30, 10926, (.36, .18, .08), .025, .02); ramka((1.42, 2.25, 1.98), 0, .36, 14598, (.80, .74, .62)); afisha(-2.02, 1.52, .44, 218856, -.025); afisha(1.98, 1.66, .46, 218854, .03)
    ph('wall_clock', .26, (.50, 2.21, 2.20)); ph('alarm_clock_01', .13, (-1.08, .94, .55), -.2); banka(-1.16, .86, (.08, .38, .72), 0, 0, .55); ph('wooden_bookshelf_worn', 1.45, (2.62, .75, 0), -pi / 2); ph('modern_ceiling_lamp_01', .34, (.2, -.2, 2.26))
    me('cylinder', tex('wool_boucle', 2.5, (.20, .46, .52), .95), None, (-1.35, -1.55, .007), s=(1, .8, 1), radius=.62, depth=.012, vertices=80)

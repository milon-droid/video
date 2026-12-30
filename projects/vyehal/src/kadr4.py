"""Новые кадры v4: птица на жаре, спальня Рекса с телевизором, капля одним планом до кнопки, пустая площадка."""
import kadr3 as K; from kadr3 import *
from mathutils.bvhtree import BVHTree
PK = 6.0                                                          # птица увеличена: 17 см -> 1 м, чтобы камера и глубина резкости жили в обычных числах
def ptica(tv=0):
    L.reset(hdr='goegap', k=1.15, rot=2.2); L.sc.cycles.transparent_max_bounces = 20; g = tex('cracked_red_ground', .22, (1.0, .74, .46), .9); me('plane', g, None, (0, 0, 0), s=(90, 90, 1), size=1)
    kam = ph('namaqualand_boulder_03', .34, (.0, .05, -.03), .7); [ph('namaqualand_boulder_03', h, p, r) for h, p, r in ((.9, (-3.2, 5.0, -.1), 2.0), (.5, (2.6, 3.6, -.05), 4.1), (1.6, (6.0, 13, -.2), 1.2), (1.3, (-7, 12, -.2), .2))]; tv or ph('dead_quiver_trunk', 2.6, (1.75, 5.2, 0), .4)
    bpy.context.view_layer.update(); v = mir(kam); q = v[(abs(v[:, 0]) < .13) & (abs(v[:, 1] + .02) < .13)]; z = float(np.percentile(q[:, 2], 76)) + .066
    e = empty(None, (0, 0, z), (0, 0, -.55), PK)
    with bpy.data.libraries.load(f'{LIB}/act/ptica.blend') as (a, b): b.collections = ['ACT']
    P = CTX['pt'] = list(b.collections[0].objects)
    for o in P: link(o); o.parent = e; o.hide_render = False
    yz = mat('yaz', (.86, .16, .20), .35, coat=.5); t = me('uv_sphere', yz, e, (0, 0, 0), s=(1, 1, 1), segments=32, ring_count=20); t.name = 'yazyk'; CTX['yaz'] = t; vo = mat('pott', (.86, .96, 1.0), .0, emit=.025); I = vo.node_tree.nodes['Principled BSDF'].inputs; I['Transmission Weight'].default_value = .95; I['IOR'].default_value = 1.33; r = random.Random(2)
    CTX['kap'] = [me('uv_sphere', vo, None, (0, 0, -9), s=(1, 1, 1), segments=24, ring_count=16) for _ in range(46)]; CTX['e'] = e; CTX['zk'] = z
    s = bpy.data.lights.new('solnce', 'SUN'); s.energy = 6.5; s.angle = .02; s.color = (1, .86, .62); o = link(bpy.data.objects.new('solnce', s)); o.rotation_euler = (D(48), D(14), D(24)); area((-1.6, -1.8, 1.6), (0, 0, z + .6), 45, 1.2, (1, .70, .40))
    me('uv_sphere', mat('sol', (1, .80, .42), .5, emit=26), None, (-6.5, 40, 19.5) if not tv else (9.5, 40, 12.0), s=(3.4,) * 3, segments=48, ring_count=24); H = Vector((0, 0, z + .60))
    cam((.45, -2.15, z + .40), (-.02, 0, z + .60), 40, 4.0, (0, -.25, z + .75)) if not tv else cam((.55, -2.7, z + .50), (.10, 0, z + .60), 58, 4.0, (0, -.25, z + .75))
_Z = {}
def ptica_at(i):                                                  # кадр i (12 к/с): герой из кэша, язык, пот бежит по голове и льётся с клюва
    if not _Z: z = np.load(f'{LIB}/kesh3/ptica.npz'); _Z.update(v=z['v'], nm=[(q.split('|')[0], int(q.split('|')[1])) for q in z['nm']], pt=[eval(x) for x in z['pt']])
    j = i % len(_Z['v']); V = _Z['v'][j]; a = 0; E = CTX['e'].matrix_world; O = {o.name: o for o in CTX['pt']}
    for n, k in _Z['nm']: o = O['pt_' + n]; o.data.vertices.foreach_set('co', V[a:a + k].ravel()); o.data.update(); n == 'body' and _Z.__setitem__('b', V[a:a + k].copy()); a += k
    p = _Z['pt'][j]; bk, bt = Vector(p['beak']), Vector(p['beakt']); f = (bt - bk).normalized(); t = i / 12
    y = CTX['yaz']; q = me_yaz(bk, bt, f, t); y.data.clear_geometry(); y.data.from_pydata(*q); y.data.polygons.foreach_set('use_smooth', [True] * len(y.data.polygons)); y.data.update()
    o = O['pt_body']; T = BVHTree.FromPolygons([tuple(x) for x in _Z['b']], [tuple(x.vertices) for x in o.data.polygons]); hd = Vector(p['head']) + Vector((0, -.004, .022)); r = random.Random(7); C = CTX['kap']
    for n in range(26):                                           # бусины пота: по макушке, лбу и груди вниз
        az = r.uniform(-2.9, .9); T0 = r.uniform(1.0, 1.9); u = (t / T0 + r.random()) % 1; d = Vector((sin(az), -cos(az), 0)); z0, z1 = (hd.z + .026, hd.z - .016) if n < 17 else (.092, .045); z = z0 + (z1 - z0) * u ** 1.6; cx = Vector((hd.x, hd.y, z)) if n < 17 else Vector((0, -.012, z)); h = T.ray_cast(cx + d * .2, -d); q = C[n]; s = r.uniform(.0022, .0040) * min(1, u * 5, (1 - u) * 6 + .15)
        q.location = E @ (h[0] + d * .0045 if h[0] else Vector((0, 0, -9))); q.scale = Vector((s * .9, s * .9, s * 1.45)) * PK; q.rotation_euler = (0, 0, 0)
    for n in range(20):                                           # струя капель: с языка, с клюва, с крыльев
        src = [CTX['yk'], CTX['yk'] + Vector((.001, .001, 0)), hd + Vector((-.021, -.012, -.022)), hd + Vector((.020, -.012, -.024))][n % 4]; T0 = .50; u = (t / T0 + n * .2 + (n % 4) * .07) % 1; q = C[26 + n]; z = src.z - .17 * u * u; s = .0030 + .0012 * ((n * 7) % 3) / 2; q.location = E @ Vector((src.x, src.y, z)); q.scale = Vector((s, s, s * (1.2 + .9 * u))) * PK; q.hide_render = q.location.z < CTX['zk'] - .02
    bpy.context.view_layer.update()
def me_yaz(bk, bt, f, t):                                         # язык свисает из клюва набок и покачивается
    P = []; sw = .003 * sin(t * 2 * pi); n, m = 14, 14; a0 = bk + (bt - bk) * .35 + Vector((0, 0, .0015)); a1 = bk + (bt - bk) * .80 + Vector((.004, 0, .0012)); a2 = a1 + Vector((.006 + sw, -.004, -.013)); a3 = a2 + Vector((.001 + sw, .001, -.012)); V, F = [], []
    for i in range(n):
        u = i / (n - 1); c = ((1 - u) ** 3 * a0 + 3 * u * (1 - u) ** 2 * a1 + 3 * u * u * (1 - u) * a2 + u ** 3 * a3); w = .0052 * (.75 + .5 * u) * math.sqrt(max(.0, 1 - max(0, (u - .78) / .22) ** 2)) + .0002; h = w * .30
        V += [tuple(c + Vector((cos(b) * w, sin(b) * h * (1 - u), sin(b) * h)) + Vector((0, -sin(b) * h * u, 0))) for b in (j / m * 2 * pi for j in range(m))]
    F = [(i * m + j, i * m + (j + 1) % m, (i + 1) * m + (j + 1) % m, (i + 1) * m + j) for i in range(n - 1) for j in range(m)] + [tuple(range(m))[::-1], tuple(range((n - 1) * m, n * m))]; CTX['yk'] = a3.copy(); return V, [], F
def s23():                                                         # капля падает и бьёт в кнопку: один план без склейки
    spalnya(.55); e, pt, W, rt, O = spit(); [setattr(o, 'hide_render', True) for o in O]; M = ugol(W, rt); na_polu(M, k=1.7); K_ = Vector((M.x, M.y, .30)); v = voda(); C = Vector((M.x, M.y, .0265)); G = CTX['g'] = dict(kap=[kaplya(K_, .013, v, 1.5)] + [me('uv_sphere', v, None, K_ + Vector((q[0], 0, q[1])), s=(q[2],) * 3) for q in ((.002, .052, .0035), (-.001, .072, .002))], K=K_, C=C)
    a = set(L.sc.objects); r = random.Random(5); me('torus', v, None, C + Vector((0, 0, .002)), major_radius=.0185, minor_radius=.0042); me('uv_sphere', v, None, C, s=(.018, .018, .004))
    for i in range(13): an = i / 13 * 2 * pi + r.uniform(-.1, .1); h = r.uniform(.016, .032); d = Vector((cos(an), sin(an), 0)); tube([C + d * .018, C + d * .022 + Vector((0, 0, h * .5)), C + d * .028 + Vector((0, 0, h))], .0030, v, taper=lambda t: 1 - .55 * t); me('uv_sphere', v, None, C + d * (.030 + r.uniform(0, .014)) + Vector((0, 0, h + r.uniform(.002, .016))), s=(r.uniform(.0022, .0044),) * 3)
    bpy.context.view_layer.update(); G['kor'] = [(o, o.matrix_world.copy()) for o in L.sc.objects if o not in a]; G['kap'] = [(o, o.matrix_world.copy()) for o in G['kap']]; G['sv'] = [(l, l.location.copy()) for l in (area(K_ + Vector((-.25, -.05, .12)), K_, 1.2, .10, (.6, .75, 1)), area(K_ + Vector((.2, .15, .05)), K_, 1.4, .08, (1, .6, .4)))]
    area(C + Vector((-.3, .2, .35)), C, 1.6, .2, (.75, .85, 1)); area(C + Vector((.3, -.2, .2)), C, .7, .1, (1, .7, .5)); ogni(); cam(K_ + Vector((.36, .035, .16)), K_ + Vector((0, 0, -.052)), 50, 1.8, K_)
def d2p():                                                         # дверь открыта, а там никого
    prihozh(1.75); pod_svet(1.3); ph('potted_plant_04', .55, (-.95, 2.55, 0)); e, pt, W, rt, O = geroi('shok', (-.46, -.35, 0), (0, 0, pi - .25)); ruka_tel(e, pt, 'L', scr='razgovor'); area((0, -.6, 2.5), (0, .6, 1), 26, .8, (1, .72, .44)); area((0, 1.3, 2.3), (0, 1.75, 1.4), 12, .5, (1, .92, .8)); cam((.06, -2.35, 1.22), (0, 1.6, 1.15), 37, 4.5, (0, 1.6, 1.3))
def rkom():                                                        # спальня Рекса: спит под телевизором, а в нём та самая птица
    L.reset(bg=(.012, .018, .035)); w = tex('plastered_wall_04', .5, (.42, .34, .62), .8); me('plane', tex('herringbone_parquet', .55, (.45, .30, .24), .45), None, (0, 0, 0), s=(14, 14, 1), size=1); [me('cube', w, None, c, s=s) for c, s in (((0, 2.35, 1.3), (8, .1, 2.8)), ((-2.75, 0, 1.3), (.1, 8, 2.8)), ((3.0, 0, 1.3), (.1, 8, 2.8)))]; me('cube', mat('pot', (.5, .48, .5), .9), None, (0, 0, 2.72), s=(8, 12, .1))
    wd = mat('kr', (.16, .07, .035), .45, coat=.3); me('cube', wd, None, (-1.24, 0, .60), s=(.07, 1.28, 1.0), bev=.03); me('cube', wd, None, (1.12, 0, .36), s=(.06, 1.24, .55), bev=.02); [me('cube', wd, None, (-.05, s * .59, .27), s=(2.3, .05, .17), bev=.01) for s in (-1, 1)]; [me('cube', wd, None, (x, y, .12), s=(.07, .07, .24), bev=.01) for x in (-1.2, 1.1) for y in (-.58, .58)]; me('cube', tex('cotton_jersey', 2, (.86, .90, .95), .9), None, (-.05, 0, .39), s=(2.16, 1.14, .26), bev=.06)
    B0 = K.BL; K.BL = lambda: bump(mat('od2', (.50, .10, .09), .85, sheen=.4), 260, .25, .003); T0 = K.tkan; K.tkan = lambda n, O, x, y, z, w, h, m, *a: T0(n, O, x - .34, y, z, w, h, m, *a)
    L0, P0 = K.lech, K.podushka_f
    def lech_(e, O, rt, W): L0(e, O, rt, W); e.location.y += .17; bpy.context.view_layer.update()
    K.lech = lech_; K.podushka_f = lambda n, G, x, y, rz, w, h, m: P0(n, G, -.90, -.06, .06, .62, .86, m, z=.55); me('cube', tex('cotton_jersey', 2.2, (.62, .70, .86), .9), None, (-.88, -.10, .56), (0, 0, -.04), (.60, .84, .10), bev=.07)      # у Рекса голова длиннее: две подушки
    try: e, pt, W, rt, O = spit('rson')
    finally: K.BL, K.tkan, K.lech, K.podushka_f = B0, T0, L0, P0
    M = ugol(W, rt); tel(None, Vector((M.x + .27, -.49, .536)), Matrix(((0, 0, -1), (1, 0, 0), (0, -1, 0))).to_euler(), 'razgovor', 2.2); area((M.x + .27, -.52, .56), (M.x + .05, -.55, .9), 5, .2, (.75, .70, 1)); X = CTX['tvx'] = M.x + .16; w_, h_ = 1.62, .911
    me('cube', mat('tvk', (.012, .012, .014), .25, coat=.5), None, (X, 2.26, 1.62), s=(w_ + .035, .05, h_ + .035), bev=.008); im = CTX['tv'] = bpy.data.images.load(f'{LIB}/tv/tv_0000.png'); m = bpy.data.materials.new('tv'); m.use_nodes = True; n = m.node_tree; n.nodes.clear(); o_ = n.nodes.new('ShaderNodeOutputMaterial'); E = n.nodes.new('ShaderNodeEmission'); t = n.nodes.new('ShaderNodeTexImage'); t.image = im; CTX['tvn'] = t; n.links.new(t.outputs[0], E.inputs[0]); E.inputs[1].default_value = 1.5; n.links.new(E.outputs[0], o_.inputs[0])
    d = bpy.data.meshes.new('tve'); d.from_pydata([(X - w_ / 2, 2.233, 1.62 - h_ / 2), (X + w_ / 2, 2.233, 1.62 - h_ / 2), (X + w_ / 2, 2.233, 1.62 + h_ / 2), (X - w_ / 2, 2.233, 1.62 + h_ / 2)], [], [(0, 1, 2, 3)]); u = d.uv_layers.new(name='u'); [setattr(u.data[i], 'uv', q) for i, q in enumerate(((0, 0), (1, 0), (1, 1), (0, 1)))]; d.materials.append(m); link(bpy.data.objects.new('tve', d))
    CTX['tvl'] = area((X, 2.05, 1.62), (X, 0, .8), 26, 1.5, (1, .72, .42), .85); ph('vintage_cabinet_01', .72, (X + .1, 2.02, 0), 0); ph('painted_wooden_nightstand', .52, (-1.62, .15, 0), pi / 2); ph('potted_plant_04', .7, (X + 1.55, 1.85, 0)); ph('desk_lamp_arm_01', .42, (-1.62, .15, .52), .6)
    for x, z, k, c in ((X - 1.12, 1.75, 14598, (.80, .74, .62)), (X + 1.16, 1.70, 20684, (.05, .045, .045))): ramka((x, 2.29, z), 0, .34, k, c)
    from detali import banka, tapok as tp; banka(X + .30, 1.95, (.80, .08, .06), 0, 0, .72) ; tp(.0, -1.0, .4, 1); tp(.26, -1.15, 1.0, -1)
    area(M + Vector((-.5, -1.4, 1.1)), M, 26, .7, (.55, .66, 1)); area(M + Vector((.7, -1.0, .1)), M + Vector((0, 0, .15)), 8, .4, (1, .60, .40)); cam((X, -2.45, 1.20), (X, 0, 1.02), 31, 4.0, M)
FN = dict(ptica=ptica, tv=lambda: ptica(1), s23=s23, d2p=d2p, rkom=rkom)
for k, f in FN.items(): setattr(K, k, f)

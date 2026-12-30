"""Планы v2 «Строим крепость, которую не пробьют»: люди — lyudi.py, природа по фото 1856 г. и снимку с дрона (зелёный луг, белый мел, густой лес). SHOTS=shots3.py"""
import json
exec(open(os.path.dirname(os.environ['SHOTS']) + '/shots2.py').read())
_Man = Man
def Man(kind='robe', x=0, y=0, z=0, rz=0, tint=0, *a, **k):                        # v3: у рабочих разные тела и одежда; tuple в tint — король, его не трогаем
    if kind == 'robe' and isinstance(tint, int): kind, tint = LYU[tint % len(LYU)]
    return _Man(kind, x, y, z, rz, tint, *a, **k)
def lopata_():                                                                     # лопата в руках: черенок и железный штык
    if 'lopw' not in MT: MT['lopw'] = img('lopw', 'medieval_wood', 1.5, (.95, .74, .5), .1, obj=True)
    e = link(bpy.data.objects.new('lp', None)); b = set(sc.objects); rod((0, .62, .10), (0, -.62, -.10), .021, MT['lopw']); ir = _mat('ir2', .35, (.42, .42, .44), .9)[0]; o = bxx((0, -.80, -.13), (.25, .36, .022), ir); o.rotation_euler = (.16, 0, 0)
    for o in set(sc.objects) - b: o.parent = e
    return e
def lopp(u):                                                                       # лопата: воткнул — поддел — бросил за спину
    v = u % 1; a = ss(v / .35); b = ss((v - .35) / .30); c = ss((v - .75) / .25); k = b - c; return dict(lean=.55 + .25 * a * (1 - b) - .30 * k, sh=(.95 + .75 * k, 1.05 + .55 * k), ab=(-.12, -.12), el=(.35 + .6 * k, .55 + .3 * k), hip=(.55, -.30), knee=(.55, .30), turn=.9 * k, head=-.05, dz=-.07)
def karp(u):                                                                       # каменщик: молоток — короткий замах
    v = u % 1; k = ss(v / .6) if v < .6 else 1 - ss((v - .6) / .14) if v < .74 else 0; return dict(lean=.30 - .10 * k, sh=(1.0, .85 + 1.15 * k), ab=(0, -.05), el=(.75, .55 + .8 * k), hip=(.22, -.12), knee=(.25, .15), head=.22, turn=-.15 * k)
def molot():
    if 'lopw' not in MT: MT['lopw'] = img('lopw', 'medieval_wood', 1.5, (.95, .74, .5), .1, obj=True)
    e = link(bpy.data.objects.new('ml', None)); b = set(sc.objects); rod((0, .10, 0), (0, -.32, .03), .018, MT['lopw']); bxx((0, -.32, .03), (.09, .11, .20), _mat('ir2', .35, (.42, .42, .44), .9)[0])
    for o in set(sc.objects) - b: o.parent = e
    return e
KEEP = (-8.5, 20); _sky = sky; _hazy = hazy
def hazy(m, c, a, b_, k): _hazy(m, c, a * 1.6, b_ * 1.5, k * .72)
MT['terra'] = None
_z = open(os.path.dirname(os.environ['SHOTS']) + '/zamok.py').read(); exec(_z[_z.index('def terra()'):_z.index('HZ = (')].replace('(.10, .15, .035, 1), (.30, .27, .10, 1)', '(.045, .085, .018, 1), (.17, .21, .06, 1)')); del MT['terra']
def sky(n, k, rot, clamp=6, tint=(1, 1, 1)): _sky(n + '_4k', k, rot, clamp, tint)
def trees_():                                                                      # дубы вместо «саванны»: BB ARTS, CC BY (prep_trees.py → trees.blend, рост 1)
    if 'TR' not in MT:
        with bpy.data.libraries.load(f'{B}/glb/trees.blend') as (q, t): t.meshes = ['tr_oak2', 'tr_oak3']
        for g, c in zip(t.meshes, ((2.6, 3.0, 1.5), (.55, .80, .34))):
            for m in g.materials:
                T = m.node_tree
                for b in [n for n in T.nodes if n.type == 'BSDF_PRINCIPLED']:
                    b.inputs['Roughness'].default_value = .8; s = b.inputs['Base Color']
                    if s.is_linked and 'bark' not in m.name.lower(): u = T.nodes.new('ShaderNodeVectorMath'); u.operation = 'MULTIPLY'; u.inputs[1].default_value = c; f = s.links[0].from_socket; T.links.new(f, u.inputs[0]); T.links.new(u.outputs[0], s)
        MT['TR'] = list(t.meshes)
    return MT['TR']
MT['stone'] = img('stone', 'sandstone_cracks', .5, (1.12, 1.52, 2.15), obj=True, bump=.45); MT['top'] = img('top', 'sandstone_cracks', .3, (1.0, 1.35, 1.9)); MT['rub'] = img('rub', 'sandstone_cracks', .8, (.95, 1.25, 1.7), obj=True, bump=.6)
def day(k=.75, az=-150, el=38): sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5); sun(az, el, 4.4, (1, .92, .80))
def dusk(): globals()['HZ'] = (.46, .34, .34); sky('qwantani_late_afternoon_puresky', .85, 128, 8); sun(-160, 13, 3.6, (1, .60, .32), .02)
def night(k=.30): globals()['HZ'] = (.012, .018, .038); sky('qwantani_night_puresky', k, 128, 8, (.7, .85, 1.25)); sun(-150, 38, .75, (.55, .70, 1), .02)
def grassy(snow=0):                                                                # луг: зелень пятнами, у стройки вытоптано до белого мела
    m, T, b = _mat('grsy', .95); N, L = T.nodes, T.links; g = N.new('ShaderNodeNewGeometry'); L_ = lambda a, q: L.new(a, q)
    def nz(s, d=8): n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = s; n.inputs['Detail'].default_value = d; L_(g.outputs['Position'], n.inputs['Vector']); return n.outputs[0]
    def rp(f, a, b_, p, q): r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[1].position = p, q; e[0].color, e[1].color = (*a, 1), (*b_, 1); L_(f, r.inputs[0]); return r.outputs[0]
    gr = rp(nz(.09), (.055, .11, .02), (.19, .23, .06), .35, .68) if not snow else rp(nz(.3), (.62, .67, .74), (.82, .85, .90), .3, .7); ch = rp(nz(1.7, 12), (.20, .17, .12), (.62, .58, .48), .28, .66) if not snow else rp(nz(1.7, 12), (.40, .40, .40), (.80, .83, .88), .34, .52)
    sb = N.new('ShaderNodeVectorMath'); sb.operation = 'SUBTRACT'; sb.inputs[1].default_value = (0, 3, 0); L_(g.outputs['Position'], sb.inputs[0]); ln = N.new('ShaderNodeVectorMath'); ln.operation = 'LENGTH'; L_(sb.outputs[0], ln.inputs[0]); ad = N.new('ShaderNodeMath'); ad.operation = 'MULTIPLY_ADD'; ad.inputs[1].default_value = 13; L_(nz(.35), ad.inputs[0]); L_(ln.outputs['Value'], ad.inputs[2]); st = N.new('ShaderNodeMapRange'); st.inputs[1].default_value = 12.5; st.inputs[2].default_value = 16.5; L_(ad.outputs[0], st.inputs[0])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; L_(st.outputs[0], mx.inputs['Factor']); q = [s for s in mx.inputs if s.type == 'RGBA']; L_(ch, q[0]); L_(gr, q[1]); d_ = f'{B}/ph/brown_mud_dry/textures/'; im = N.new('ShaderNodeTexImage'); im.image = tex(d_ + next(x for x in os.listdir(d_) if '_diff' in x), True); im.projection = 'BOX'; im.projection_blend = .3; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.42,) * 3; L_(g.outputs['Position'], mp.inputs[0]); L_(mp.outputs[0], im.inputs[0]); bw = N.new('ShaderNodeRGBToBW'); L_(im.outputs[0], bw.inputs[0]); kr = N.new('ShaderNodeMapRange'); kr.inputs[1].default_value = .04; kr.inputs[2].default_value = .36; kr.inputs[3].default_value = .45 if not snow else .85; kr.inputs[4].default_value = 1.45 if not snow else 1.1; L_(bw.outputs[0], kr.inputs[0]); sc_ = N.new('ShaderNodeVectorMath'); sc_.operation = 'SCALE'; L_([o for o in mx.outputs if o.type == 'RGBA'][0], sc_.inputs[0]); L_(kr.outputs[0], sc_.inputs['Scale']); L_(sc_.outputs[0], b.inputs['Base Color']); bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .8; bp.inputs['Distance'].default_value = .12; L_(nz(2.6, 12), bp.inputs['Height']); L_(bp.outputs[0], b.inputs['Normal']); hazy(m, HZ, 120, 1100, .8); return m
def ZL(x, y): d = math.hypot(x, y - 3); return .1 + sm(30, 160, d) * (10 * noise.noise(Vector((x / 90, y / 90, 4))) - 3) + sm(160, 700, y) * (52 + 60 * noise.noise(Vector((x / 260, y / 260, 9)))) + sm(200, 700, abs(x)) * 45
def lug(seed=2, gn=4200, tn=520, snow=0, hole=True, stuff=True, y1=60):            # луг у стройки: трава, рощи, холмы, белые скалы
    LB.H = globals()['H'] = lambda x, y: .1; R = random.Random(seed); m = MT['ground'] = grassy(snow); xs = sorted({*np.linspace(-900, -60, 40), *np.linspace(-50, -9, 16), *np.linspace(9, 50, 16), *np.linspace(60, 900, 40)}); ys = sorted({*np.linspace(-300, -20, 8), *np.linspace(-15, 21, 8), *np.linspace(30, 900, 70)}); n = len(xs)
    mesh('land', [(x, y, ZL(x, y)) for y in ys for x in xs], [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(len(ys) - 1) for i in range(n - 1) if not (xs[i] >= -9.01 and xs[i + 1] <= 9.01 and ys[j + 1] <= 21.01)], m, True, uv=[(x / 5, y / 5) for y in ys for x in xs])
    G = lib_('grass_medium_01', lambda n: n.endswith('LOD0') and 'tiny' not in n, ((5.6, 7.6, 2.0), (4.4, 6.2, 1.6))) if not snow else []; T_ = trees_(); D = [max(max(abs(v) for v in me.vertices[j].co) for j in range(0, len(me.vertices), 40)) for me in T_]
    for i in range(gn if G else 0):
        r, a = 6.5 + 30 * R.random() ** 1.4, R.uniform(-.6, pi + .6); x, y = r * math.cos(a), 3 + r * math.sin(a); o = link(bpy.data.objects.new('g', R.choice(G))); q = R.uniform(.8, 1.8) * (1 + r / 60); o.location = (x, y, ZL(x, y) - .02); o.scale = (q,) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6))
    k = 0
    while k < tn:
        x, y = R.uniform(-230, 230), R.uniform(40, 420)
        if noise.noise(Vector((x / 45, y / 45, 3))) < -.05 + .25 * (y < 70) or abs(x) < 10 + 40 * (y < y1): k += .02; continue
        i = R.randrange(len(T_)); o = link(bpy.data.objects.new('g', T_[i])); q = R.uniform(7, 13) / D[i]; o.location = (x, y, ZL(x, y) - .3); o.scale = (q,) * 3; o.rotation_euler = (0, 0, R.uniform(0, 6)); k += 1
    [stone_((r * math.cos(a), 3 + r * math.sin(a), .13), (q, q * .8, q * .6), a, 'rub') for r, a, q in ((3.2 + 8 * R.random(), R.uniform(0, 6.28), .05 + .16 * R.random() ** 3) for _ in range(260))]
    if stuff:
        for i in range(12): stone_((R.uniform(5.2, 8), R.uniform(0, 14), .32), (R.uniform(.7, 1.1), R.uniform(.5, .7), .45), R.uniform(0, 3))
        for i in range(6): stone_((5.9 + .1 * i, 3 + i * .02, .34 + .46 * (i // 2)), (1, .6, .45), .1 * i)
        for i in range(5): rod((-7.0 - .32 * i, 0, .26), (-6.8 - .32 * i, 7, .26), .15, M('wood'))
_stone = stone_; RB = []
def stone_(c, e, rz=0, m='stone', j=.02, R=random):                                # щебень — неровные куски, не кубики
    if m not in ('rub', 'rock'): return _stone(c, e, rz, m, j, R)
    if not RB:
        Q = random.Random(1)
        for i in range(9):
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=.62); o = bpy.context.object; ds = [(Vector((Q.gauss(0, 1), Q.gauss(0, 1), Q.gauss(0, 1))).normalized(), Q.uniform(.30, .46)) for _ in range(11)]
            for v in o.data.vertices:
                for d, h in ds: q = v.co.dot(d) - h; v.co -= d * max(q, 0)
            RB.append(o.data); bpy.data.objects.remove(o)
    k = (m, R.randrange(9)); 
    if k not in MT: MT[k] = RB[k[1]].copy(); MT[k].materials.append(M(m))
    o = link(bpy.data.objects.new('st', MT[k])); o.location = c; o.scale = [x * 1.15 for x in e]; o.rotation_euler = (R.uniform(0, 6), R.uniform(0, 6), rz); return o
MT['soil'] = img('soil', 'sandstone_cracks', .35, (1.02, 1.36, 1.86), obj=True); MT['rock'] = img('rock', 'sandstone_cracks', .3, (1.2, 1.65, 2.35), obj=True)
def tops(x, y, h, r=3.6): tower(x, y, r, h)                                          # башня вдали: стройка идёт
def hood(x, y, z=0, s=1., rz=0, lean=0, tool=None): m = Man('robe', x, y, z, rz + pi / 2, int(abs(x * 7 + y * 3)) % 7, s, **(digp(.5 if int(x * 10) % 2 else .75) if tool else {})); return m.o
def crown(m, z=1.735):                                                             # корона на капюшоне
    g = _mat('gold', .3, (.95, .62, .14), 1)[0]; V = [(.118 * math.cos(2 * pi * i / 32), -.02 + .135 * math.sin(2 * pi * i / 32), z - .03 + (0 if j == 0 else (.05 + .05 * (i % 4 == 0) + .02 * (i % 4 in (1, 3))))) for j in (0, 1) for i in range(32)]; o = mesh('cr', V, [(i, (i + 1) % 32, 32 + (i + 1) % 32, 32 + i) for i in range(32)], g, False); q = o.modifiers.new('s', 'SOLIDIFY'); q.thickness = .012; o.parent = m.o; return o
def king(x, y, z, rz, **p): m = Man('robe', x, y, z, rz, (1.5, .30, .26), 1.08, **p); crown(m); return m
@shot
def b1():                                                                          # ров: рубим мел кирками
    day(); lug(2); T_ = Re(); E = [Man('robe', x, y, 0, a, i, 1., **digp(.1 * i)) for i, (x, y, a) in enumerate(((.9, 1.9, 2.5), (-1.0, 3.9, 3.6), (.6, 7.2, 2.9)))]; [m.hold(pick() if i != 1 else lopata_(), 1) for i, m in enumerate(E)]; W = [Man('robe', x, y, .1, a, 3 + i) for i, (x, y, a) in enumerate(((4.3, 6.5, 2.2), (-4.2, 9.5, .6)))]; BK = [prop('wicker_basket_01', 0, 0, .30, 0, z=0) for _ in W]; [(setattr(q, 'location', (0, 0, 0)), m.hold(q, 1, (0, -.10, -.02))) for q, m in zip(BK, W)]; H0 = [heap(-4.9, y, 2.2) for y in (3.4, 7, 11)]; tops(26, 62, 12); tops(8, 74, 7); R = random.Random(3); C_ = [(stone_((0, 0, -90), (.05 + .06 * R.random(),) * 3, i, 'rock'), i % 3, R.uniform(-1, 1), R.uniform(-1.2, .3), R.uniform(1.4, 2.6)) for i in range(36)]
    def step(t):
        k = .15 + .85 * ss(t, .0, .85); T_(lambda: trench(k)); T = t * 6.5; z = -3.4 * k
        for i, m in enumerate(E): m.at(m.o.location.x, m.o.location.y, z); m.pose(**(digp if i != 1 else lopp)(T / 1.15 + i * .37))
        for i, m in enumerate(W): u_ = (t * 1.0 + i * .5) % 1; m.at(*((4.6 - .4 * u_, 11 - 9 * u_, .1) if i == 0 else (-4.4, 14 - 9 * u_, .1))); m.o.rotation_euler = (0, 0, 0); m.pose(**{**walkp(T * .85 + i * .4, .5), 'sh': (1.15, 1.15), 'el': (.9, .9), 'ab': (-.1, -.1)})
        for o, i, a, b, c in C_: v = ((T / 1.15 + i * .37) - .71) % 1; q = v * 1.15; m = E[i]; f = m.o.rotation_euler.z; hx, hy = m.o.location.x + .95 * math.sin(f), m.o.location.y - .95 * math.cos(f); h = c * q - 4.9 * q * q; o.location = (hx + a * q, hy + b * q, z + .1 + h) if h > 0 else (0, 0, -90)
        for h in H0: h.scale = (1, 1, .25 + .75 * k)
        cam(add(mix((2.6, -6.4, 4.3), (1.3, -4.6, 2.6), ss(t)), hand(t)), mix((0, 3, .1), (0, 4.4, -2.2), ss(t)), 27)
    return step, .55
@shot
def b2():                                                                          # растёт стена-бутерброд, каменщики кладут
    day(); lug(3); flat(); S_ = sandwich(); E = [Man('robe', x, y, .1, a, i) for i, (x, y, a) in enumerate(((-2.5, 1.2, 1.6), (2.6, 2.4, -1.5), (-2.6, 5.0, 1.7), (3.4, 6.4, -1.2)))]; tops(-24, 60, 9); prop('wooden_bucket_01', 2.3, .6, .42, .3); prop('wooden_bucket_01', -2.2, .2, .42, 1); prop('wine_barrel_01', 4.6, 1.8, .95, 0); [E[i].hold(molot(), 1) for i in (0, 1)]; SB = [_stone((0, 0, 0), (.46, .30, .26), 0, j=.01) for _ in (2, 3)]; [E[i].hold(o, 1, (.0, -.10, .02)) for i, o in zip((2, 3), SB)]; P0 = [tuple(m.o.location) for m in E]
    def step(t):
        lay(S_, .4 + 6.0 * ss(t, 0, .95)); T = t * 6.5
        for i, m in enumerate(E):
            if i < 2: m.pose(**karp(T * 1.25 + i * .45))
            else: u_ = (T / 3.2 + i * .5) % 1; k_ = ss(u_ / .5); s_ = -1 if i == 2 else 1; m.at(P0[i][0] + s_ * 2.6 * (1 - k_), P0[i][1], .1); m.pose(**({**walkp(u_ * 3, .5), 'sh': (1.15, 1.15), 'el': (.85, .85), 'ab': (-.12, -.12)} if u_ < .5 else dict(lean=.45 * math.sin(pi * (u_ - .5) * 2), sh=(1.25, 1.25), el=(.5, .5), ab=(-.12, -.12), hip=(.2, -.1), knee=(.2, .1))))
        cam(add(mix((3.4, -5.8, 3.2), (1.5, -5.4, 4.4), ss(t)), hand(t)), mix((0, 2, .9), (0, 1.6, 1.9), ss(t)), 27)
    return step, .45
exec(_p('@shot\ndef k1()', '    lamp((cx, y0 - 3.5, 2.0)').replace('def k1', 'def b3').replace('site(5)', 'lug(5)') + '''
    lamp((cx, y0 - 3.5, 2.2), 160, (1, .88, .7), .8); A_ = [Man('robe', cx - .25, y0 - .30, cz - 2.02, pi / 2, 2), Man('robe', cx + .55, y0 + .32, cz - 1.98, pi / 2, 1)]; b = stone_((0, 0, 0), (1.0, .7, .62)); RP = Re(); W = Man('robe', 3.4, 6.2, .1 + .52 * 9, 0, 4); tops(-22, 70, 10); tops(20, 80, 6)
    def step(t):
        z = 1.0 + 5.2 * ss(t, .02, .98); wh.rotation_euler.y = -7 * t; b.location = (tip[0] + .05 * math.sin(t * 8), tip[1], z); b.rotation_euler.z = .5 * math.sin(t * 5)
        RP(lambda: [rod((tip[0], tip[1], tip[2]), (b.location.x, tip[1], z + .3), .03, M('rope')), rod((cx, y0 + 1.7, 7.0), tip, .03, M('rope')), rod((cx, y0 + 1.55, cz), (cx, y0 + 1.6, 7.0), .03, M('rope'))])
        for i, m in enumerate(A_): m.pose(**{**walkp(t * 6.5 * .85 + i * .4, .5), 'sh': (1.0 + .15 * math.sin(t * 34), .9), 'el': (.7, .8), 'lean': .16})
        W.pose(sh=(2.2 + .3 * math.sin(t * 20), .6), el=(.4, .5)); cam(add(mix((-1.6, -6.4, 2.6), (-.2, -9.6, 3.2), ss(t, .25, 1)), hand(t)), mix((-1.5, 1.6, 3.4), (.3, 1.6, 4.6), ss(t, .25, 1)), 25)
    return step, .45
''')
@shot
def it():                                                                          # интро формата: каменные буквы «ПОСТРОИМ ЗАНОВО» падают на стройку (2,8 с)
    from mathutils import Matrix
    day(az=-118, el=40); lug(5, 3600, 420, stuff=False); flat(); R = random.Random(4); F_ = bpy.data.fonts.load('/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'); T_ = 2.8
    sv = img('bukv', 'large_sandstone_blocks_01', .45, (2.5, 2.3, 1.9), .12, obj=True); zl = img('bukz', 'large_sandstone_blocks_01', .45, (2.9, 1.55, .22), .12, obj=True); BU = []
    def ryad(slovo, z, m, t0, dt, shir, h):
        L = []; x = 0
        for ch in slovo:
            cu = bpy.data.curves.new('b', 'FONT'); cu.body = ch; cu.font = F_; cu.size = 1; cu.extrude = .24; cu.bevel_depth = .018; cu.bevel_resolution = 2; o = link(bpy.data.objects.new('b', cu)); bpy.context.view_layer.update(); bb_ = [Vector(c) for c in o.bound_box]; a, b = min(c.x for c in bb_), max(c.x for c in bb_); lo, hi = min(c.y for c in bb_), max(c.y for c in bb_)
            me = bpy.data.meshes.new_from_object(o); bpy.data.objects.remove(o); me.transform(Matrix.Translation((-(a + b) / 2, -lo, 0))); me.transform(Matrix.Rotation(pi / 2, 4, 'X')); o = link(bpy.data.objects.new('b', me)); me.materials.clear(); me.materials.append(m); L.append((o, x + (b - a) / 2, hi - lo)); x += b - a + .11
        k = shir / (x - .11)
        for i, (o, c, hh) in enumerate(L): o.scale = (k, 1.25, h / hh); BU.append((o, (c - (x - .11) / 2) * k, z, t0 + i * dt, R.uniform(-.05, .05)))
    ryad('ЗАНОВО', .1, zl, .22, .075, 6.9, 2.55); ryad('ПОСТРОИМ', 2.72, sv, .80, .07, 7.3, 2.25); CH = [(j, stone_((0, 0, -9), (.10 + .10 * R.random(),) * 3, R.random() * 6), R.uniform(-2.2, 2.2), R.uniform(-3.2, -.8), R.uniform(1.8, 4.2)) for j in range(len(BU)) for _ in range(5)]
    E = [Man('robe', x, y, .1, a, i) for i, (x, y, a) in enumerate(((-2.55, -4.6, 1.1), (2.35, -4.2, 2.1)  , (4.6, 1.5, 2.6)))]; [m.hold(molot(), 1) for m in E]; tops(-15, 46, 10); tops(13, 58, 13); prop('wooden_bucket_01', -1.2, -5.0, .42, .3); prop('wine_barrel_01', 2.9, -5.4, .95, 0); [stone_((R.uniform(-3, 3), R.uniform(-8.6, -5.4), .2), (.3 + .35 * R.random(), .3 + .2 * R.random(), .3), R.random() * 6) for _ in range(16)]
    def step(t):
        T = t * T_
        for j, (o, x, z, a, r) in enumerate(BU): u = min(max((T - a + .30) / .30, 0), 1); d = max(T - a, 0); o.location = (x, 0, z + 8.5 * (1 - u * u) + .10 * abs(math.sin(d * 16)) * math.exp(-d * 11) * (u >= 1)); o.rotation_euler = (0, r * (1 - u) * 5 + r * .9 * math.exp(-d * 9) * math.cos(d * 30) * (u >= 1), r * .5)
        for j, o, vx, vy, vz in CH: d = T - BU[j][3]; o.location = (BU[j][1] + vx * d, -.3 + vy * d, max(BU[j][2] + .1 + vz * d - 4.9 * d * d, .16)) if d > 0 else (0, 0, -9)
        for i, m in enumerate(E): m.pose(**karp(T * 1.25 + i * .37))
        q = math.exp(-max(T - 1.30, 0) * 7) * .05 * (T > .2); cam(add(mix((.9, -13.4, 1.05), (-.35, -12.2, 1.35), ss(t)), (q * math.sin(T * 60), 0, q * math.cos(T * 71))), (0, 0, 2.55), 28)
    return step, .45
@shot
def b4():                                                                          # цепочка людей с вёдрами и корзинами наверх по настилу
    day(az=-60); lug(6); flat(); S_ = sandwich(10); lay(S_, 99); [setattr(o, 'location', (o.location.x + 4.2, o.location.y + 3, o.location.z)) for _, o in S_]; P = [(-7.0, -3.4, .1), (-1.6, -.8, .1), (1.7, 3.0, 1.5), (1.9, 15.5, 5.6)]; L_ = [math.dist(a, b) for a, b in zip(P, P[1:])]; ZW = sum(L_); wd = img('wd', 'medieval_wood', .5, (.95, .80, .62), .2, obj=True)
    def at(d):
        d = max(min(d, ZW - .01), 0)
        for a, b, l in zip(P, P[1:], L_):
            if d <= l: u = d / l; return mix(a, b, u), math.atan2(b[1] - a[1], b[0] - a[0]), (b[2] - a[2]) / l
            d -= l
    d = L_[0]
    while d < ZW: (x, y, z), a, s = at(d); o = bxx((x, y, z - .04), (.34, 1.5, .07), wd, a); o.rotation_euler = Euler((0, -math.atan(s), a)); int(d * 3) % 6 == 0 and z > .8 and [rod((x + q * math.sin(a), y - q * math.cos(a), .05), (x + q * math.sin(a), y - q * math.cos(a), z - .05), .06, wd) for q in (-.7, .7)]; d += .37
    N = 13; E = []
    for i in range(N):
        m = Man('robe', 0, 0, 0, 0, i); bk = i % 2; q = prop('wooden_bucket_01' if bk else 'wicker_basket_01', 0, 0, .34 if bk else .24, 0, z=0); q.location = (0, 0, 0)
        if bk: m.hold(q, 1, (0, 0, -.42)); q2 = prop('wooden_bucket_01', 0, 0, .34, 0, z=0); m.hold(q2, 0, (0, 0, -.42))
        else: q.parent = m.o; q.location = (-.24, .02, 1.50)
        E.append((m, i * ZW / N, bk))
    tops(-20, 62, 9); prop('wooden_bucket_01', -3.4, -2.6, .4, 0); heap(-7.6, -1.2, 1.7); W = Man('robe', -6.0, -1.9, .1, 2.6, 6)
    def step(t):
        for m, d0, bk in E: d = (d0 + t * 5.6) % ZW; p, a, s = at(d); m.at(*p); m.o.rotation_euler = (0, 0, a + pi / 2); m.pose(**{**walkp(d / 1.35, .5, .25), **({} if bk else dict(sh=(.1, 2.5), el=(.3, 1.5), ab=(0, .35)))})
        W.pose(**digp(t * 4.5)); cam(add(mix((-5.2, -7.2, 1.7), (-3.4, -7.6, 3.6), ss(t)), hand(t)), mix((-.6, 1.4, 1.2), (.9, 4, 2.6), ss(t)), 26)
    return step, .45

def crowd(n, w, x0, y0, dy=-2.3, seed=3, torch=4):                                  # войско: рыцари строем
    R = random.Random(seed); A_ = Army([(x0 + (j - (w - 1) / 2) * 1.5 + R.uniform(-.2, .2), y0 + i * dy + R.uniform(-.25, .25)) for i in range(n) for j in range(w)], pi)
    ban = img('ban2', 'velour_velvet', 1.2, (.05, .42, 1.5), .1, obj=True); wd = M('wood')
    for q, (o, *_) in enumerate(A_.E):
        b = set(sc.objects)
        if q % 7 == 3: rod((.42, -.2, .4), (.42, -.2, 4.4), .03, wd); mesh('fl', [(.42 + u * 1.25, -.2 + .10 * math.sin(u * 5), z) for u in (0, .25, .5, .75, 1) for z in (4.3, 3.2 + .25 * u)], [(2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1) for i in range(4)], ban, True)
        elif q % 3 == 1: rod((.45, -.25, .1), (.45, -.25, 3.0), .018, wd); rod((.45, -.25, 3.0), (.45, -.25, 3.25), .03, _mat('ir', .45, (.4, .4, .42), 1)[0])
        for x in set(sc.objects) - b: x.parent = o
    A_.step(0); return A_
def walk(E, k): E.step(k)
PL = lambda: ([(OUT, 2.2), (MID, 2.2)], [(scallop(), 1.0)])
def scheme(q, zf, w=.9, cols=((1., .74, .10), (1., .30, .12), (.25, .75, 1.)), k_=6.):       # светящийся чертёж трёх рубежей: q — доля каждого
    for i, (P, c) in enumerate(((OUT, cols[0]), (MID, cols[1]), ([p for p in scallop()][::1], cols[2]))):
        if q[i] <= 0: continue
        n = len(P); Q = [Vector((*P[j % n], 0)) for j in range(n + 1)]; Ls = [(b - a).length for a, b in zip(Q, Q[1:])]; T = sum(Ls); pts = []; m = max(int(T / 1.6), 60)
        for j in range(int(m * min(q[i], 1)) + 1):
            d = T * j / m; e = 0
            while e < n - 1 and d > Ls[e]: d -= Ls[e]; e += 1
            p = Q[e].lerp(Q[e + 1], min(d / Ls[e], 1)); pts.append((p.x, p.y, zf(p.x, p.y)))
        if len(pts) > 1: mt_ = MT.setdefault(('sch', i, k_), emi(f'sch{i}', c, k_)); [setattr(o, 'visible_shadow', False) for o in [tube(pts, w * .5, mt_, 2)]]
def titan_(ks=('head', 'hl', 'hr')):                                                                      # Colossal Titan — Sidaivan (Sketchfab, CC BY); куски из prep_titan.py film
    with bpy.data.libraries.load(f'{B}/glb/ct1-film.blend') as (q, t): t.objects = [n for n in q.objects if n.startswith('tit_') and n.split('_')[1] in ks]
    E = {}
    for o in t.objects:
        n = o.name.split('_')[1]
        if n not in E: E[n] = bpy.data.objects.new('T' + n, None); bpy.context.collection.objects.link(E[n])
        bpy.context.collection.objects.link(o); o.parent = E[n]
    return E
def obych_(n, h):                                                                  # обычный титан ростом h метров (MPFB; prep_obych.py) или готовая модель (Sketchfab CC BY; prep_glav.py)
    e = bpy.data.objects.new('ob', None); bpy.context.collection.objects.link(e)
    with bpy.data.libraries.load(f'{B}/glb/ob_{n}.blend') as (q, t): t.objects = list(q.objects)
    top = max(c[2] for o in t.objects for c in o.bound_box); e.scale = (h / top,) * 3
    for o in t.objects: bpy.context.collection.objects.link(o); o.parent = e
    return e
@shot
def h1():                                                                          # хук: стена 50 м, из неё выбивает кусок (сюда встанет отрывок 1)
    day(.6, -120, 30); lug(4, 3000, 0, stuff=False); flat(); MT['wall50'] = img('wall50', 'medieval_blocks_05', 1 / 6., (1.0, 1.0, 1.0), .35, bump=1.); R = random.Random(8); k = MB(); Y0 = 34
    for x0, x1, z0, z1 in ((-160, -5, 0, 50), (5, 160, 0, 50), (-5, 5, 9, 50)): k.q('wall50', [(x0, Y0, z0), (x1, Y0, z0), (x1, Y0, z1), (x0, Y0, z1)], [(x0, z0), (x1, z0), (x1, z1), (x0, z1)])
    for x0, x1 in ((-5, -5), (5, 5)): k.q('wall50', [(x0, Y0, 0), (x0, Y0 + 9, 0), (x0, Y0 + 9, 9), (x0, Y0, 9)], [(0, 0), (9, 0), (9, 9), (0, 9)])
    k.q('wall50', [(-160, Y0 - .8, 47), (160, Y0 - .8, 47), (160, Y0 - .8, 51.5), (-160, Y0 - .8, 51.5)], [(-160, 0), (160, 0), (160, 4.5), (-160, 4.5)]); k.q('wall50', [(-160, Y0 - .8, 47), (160, Y0 - .8, 47), (160, Y0, 46), (-160, Y0, 46)], [(-160, 0), (160, 0), (160, 1), (-160, 1)])
    for x in range(-150, 151, 25): k.box('wall50', (x, Y0 - .6, 24), (3.2, 2.2, 48))
    for i in range(26): x = (i - 12.5) * 8.5 + R.uniform(-1, 1); abs(x) > 6 and hs(k, x, R.uniform(17, 25), .1, R.uniform(6, 8), R.uniform(5, 6.5), R.uniform(4.5, 6.5), R.choice((0, pi / 2)) + R.uniform(-.1, .1), R)
    k.done(); k = MB(); k.q('wall50', [(-5, Y0, 0), (5, Y0, 0), (5, Y0, 9), (-5, Y0, 9)], [(-5, 0), (5, 0), (5, 9), (-5, 9)]); FC = k.done(); FC = FC if isinstance(FC, (list, tuple)) else [FC]; BL = []; nx, nz = 7, 6
    for i in range(nx):
        for j in range(nz): p = Vector((-5 + 10 * (i + .5) / nx, Y0 + .6, 9 * (j + .5) / nz)); o = _stone(p, (10 / nx - .03, 1.6, 9 / nz - .03), 0, 'wall50', .02, R); BL.append((o, p, Vector((R.uniform(-9, 9) + p.x * .8, R.uniform(-46, -22), R.uniform(2, 20))), Vector((R.uniform(-9, 9), R.uniform(-9, 9), 0))))
    E = [Man('robe', x, y, .1, pi + R.uniform(-.3, .3), i, 1., head=-.35, sh=(R.uniform(0, .2), R.choice((0, 0, 2.4)))) for i, (x, y) in enumerate(((-2.0, 3.2), (-.9, 2.3), (.9, 2.8), (2.1, 3.6), (-3.2, 5.6), (3.4, 6.4), (.2, 7.2), (-1.3, 9.0)))]; DU = [dust_(R.uniform(3, 5)) for _ in range(13)]; dp = [(R.uniform(-7, 7), R.uniform(-5, 1), R.uniform(0, 8)) for _ in DU]; hit = SH3['h1']; lamp((0, Y0 + 8, 5), 9000, (1, .75, .5), 2); TT = titan_(); lamp((-14, Y0 - 16, 74), 60000, (1, .9, .8), 6)
    ST = [dust_(R.uniform(3, 6)) for _ in range(9)]; sp = [(R.uniform(-15, 15), R.uniform(9, 14), R.uniform(-3, 5), R.random()) for _ in ST]
    def step(t):
        g = ss(t, .035, .24); g2 = ss(t, .06, .23); h_, d_ = min(g2 / .6, 1), ss(g2, .6, 1); w_ = math.sin(t * 9); TT['head'].location = (.6 * w_, Y0 + 32, 30 + 60 * g); TT['head'].scale = (16.5,) * 3; TT['head'].rotation_euler = (.50, 0, .10 * w_)
        for n, z in (('hl', 1), ('hr', -1)): TT[n].location = (z * 17, Y0 + 1.8 + 18 * (1 - d_), 53.2 + 26 * (1 - d_) - 70 * (1 - h_)); TT[n].scale = (6.6,) * 3; TT[n].rotation_euler = (.15 - .9 * (1 - d_), 0, 0)
        for o, (x, y, z, h) in zip(ST, sp): u = (t * 2.2 + h) % 1; o.location = (x, Y0 + y, 52 + z + 9 * u) if t > .03 else (0, 0, -190); o.scale = ((.5 + 1.1 * u) * 3.4 * min(1, 5 * (1 - u)) * g + .01,) * 3
        q = max(t - hit, 0) * 6.4; [setattr(o, 'hide_render', q > 0) for o in FC]; [setattr(o, 'hide_render', q <= 0) for o, *_ in BL]
        for o, p, v, w in BL: z = p.z + v.z * q - 9 * q * q; o.location = p + Vector((v.x * q, v.y * q, 0)); o.location.z = max(z, .5); o.rotation_euler = w * min(q, 1.3)
        for o, (x, y, z) in zip(DU, dp): o.location = (x * (1 + q * 1.2), Y0 + y * q * 2.2 - 1, z * (.6 + q * .7) + 1) if q > 0 else (0, 0, -190); o.scale = (2.5 + 5.5 * q ** .6,) * 3
        for i, m in enumerate(E): q > .12 and m.pose(**{**walkp(q * 1.6 + i * .3, .75), 'sh': (2.3, 2.1), 'el': (.7, .6), 'head': .1}); q > .12 and (setattr(m.o.rotation_euler, 'z', (i % 3 - 1) * .4), m.at(m.o.location.x, m.o.location.y - .10, .1))
        s = .10 * math.exp(-q * 2.2) * math.sin(q * 70) if q else 0; u = ss(t, -.05, .16) - ss(t, .40, .50); [setattr(c_, 'hide_render', g <= .02) for c_ in TT['head'].children_recursive]; cam(add(mix((.6, -4.6, 1.5), (.2, -3.4, 1.7), ss(t)), (s, 0, s)), mix((0, Y0, 14), (0, Y0, 39), u) if not q else (0, Y0, 14 - 5 * min(q * 3, 1)), 22 + 7 * (ss(t, .0, .24) - ss(t, .40, .50)))
    return step, .45
@shot
def h2():                                                                          # пустая скала, по ней бежит светящийся чертёж
    day(); DIG[0] = 0; earth(1100); G = Re(); [hood(x, y, Hz(x, y), 1, a) for x, y, a in ((-6, -96, 1.2), (-4.6, -96.6, 1.6), (3, -98, 1.8))]
    def step(t): q = 1.25 * ss(t, .05, .95); G(lambda: scheme((q * 1.3, q * 1.3 - .25, q * 1.3 - .5), lambda x, y: Hz(x, y) + .9)); a = -2.2 + .55 * t; r = 172 - 20 * t; cam((r * math.cos(a), -14 + r * math.sin(a), 92 - 8 * t), (-2, -12, -4), 27)
    return step, .4
@shot
def g0():                                                                          # голая скала с точки, откуда снято фото с дрона
    day(.8, 8, 36); DIG[0] = 0; earth(1500)
    def step(t):
        a = .78 - .10 * t; r = 122 - 8 * t; cam((r * math.cos(a), 10 + r * math.sin(a), 74 - 3 * t), (-24, -4, -6), 36)
    return step, .5
@shot
def m2():                                                                          # Шато-Гайар целиком, река, остров, городок
    day(.8, 8, 36); earth(1500); castle()
    def step(t): a = .95 + .35 * t; r = 118 - 16 * t; cam((r * math.cos(a), 10 + r * math.sin(a), 66 - 8 * t), (-10, 4, 2), 25)
    return step, .5
@shot
def g1():                                                                          # «дано»: король и материалы, падают по одному
    day(); lug(9, stuff=False); flat(); wd = img('wd', 'medieval_wood', .5, (.95, .80, .62), .2, obj=True); K = Man('zhilet', -1.45, -1.5, .1, 1.9, (1.9, 1.7, 1.5)); K.hold(molot(), 1); KP = glb('kap', -.50, 1.0, 1.8, .15, z=.1); tusk(KP, (.50, .46, .38)); mt = Man('robe', -3.2, 1.6, .1, 1.2, 2); N_ = Man('robe', 4, 0, .1, -pi / 2, 3); bs = prop('wicker_basket_01', 0, 0, .34, 0, z=0); bs.location = (0, 0, 0); N_.hold(bs, 1, (0, -.12, 0)); mt.hold(lopata_(), 1); _stone((-.42, -1.80, .24), (.86, .66, .40), .1); chs = _stone((-.42, -1.80, .73), (.72, .52, .54), .22); X_ = []; R = random.Random(5)
    def pal(x, y, w=1.5, d=1.2): [bxx((x, y + (i - 2) * d / 4.4, .10), (w, .16, .04), wd) for i in range(5)]; [bxx((x + s * w * .4, y, .04), (.10, d, .10), wd) for s in (-1, 0, 1)]
    def kam(): pal(0, 0); [_stone(((i - 1) * .47, (j - .5) * .52, .28 + k * .32), (.45, .50, .30), R.uniform(-.03, .03), j=.012, R=R) for k in range(3) for i in range(3) for j in range(2) if not (k == 2 and i == 2)]
    def izv(): [prop('wine_barrel_01', x, y, .85, a, z=0) for x, y, a in ((-.42, 0, 0), (.42, .1, 1), (0, -.62, 2))]; [setattr(ball_((x, y, .82), (.30, .30, .13), 'lime'), 'name', 'lm') for x, y in ((-.42, 0), (.42, .1), (0, -.62))]
    def les(): [rod((-1.3 + R.uniform(-.08, .08), (i - (4 - k) / 2) * .27, .15 + k * .235), (1.3 + R.uniform(-.08, .08), (i - (4 - k) / 2) * .27, .15 + k * .235), .13, M('wood')) for k in range(4) for i in range(5 - k)]
    def ins(): prop('wicker_basket_01', -.35, .1, .30, 0, z=0); prop('wooden_bucket_01', .35, -.1, .42, 1, z=0); prop('wooden_bucket_01', .75, .2, .42, 2, z=0); e = pick(); e.location = (.0, .15, .5); e.rotation_euler = (.9, .2, .8)
    for f, p, u in ((kam, (.55, -.5, .1), -1), (izv, (1.9, 1.3, .1), -1), (les, (-.6, 2.4, .1), -1), (ins, (1.25, -2.0, .1), -1)):    # v5: всё уже лежит на земле, ничего не падает с неба
        X_.append((group(f), Vector(p), u))
    def step(t):
        for e, p, u in X_: k = min(max((t - u) / .07, 0), 1); e.location = p + Vector((0, 0, 5 * (1 - k * k))); [setattr(o, 'hide_render', t < u) for o in e.children_recursive]
        T = t * 6; K.pose(**karp(T * 1.1)); mt.pose(**lopp(T * .8)); u_ = min(t * 1.2, 1); N_.at(2.5 - .5 * u_, 2.9 - 4.7 * u_, .1); N_.o.rotation_euler = (0, 0, -.32); N_.pose(**{**walkp(T * .9 * (u_ < 1), .5 * (u_ < 1)), 'sh': (1.15, 1.15), 'el': (.9, .9), 'ab': (-.1, -.1)}); cam(add(mix((.5, -8.2, 2.5), (.1, -7.3, 2.2), ss(t)), hand(t)), (.1, .2, .95), 29)
    return step, .45
@shot
def b0():                                                                          # с высоты: рвы проседают в мел
    day(); DIG[0] = 0; o = earth(1100); [hood(x, y, 0, 1, a, tool=1) for x, y, a in ((-20, -88, 1), (24, -70, 2), (22, -28, 0), (-12, -27, 1), (6, -26, 2.5), (-36, 4, 0))]; V0 = [v.co.copy() for v in o.data.vertices]; DIG[0] = 1; V1 = [Hz(v.x, v.y) for v in V0]
    def step(t):
        q = ss(t, .0, .85)
        for v, a, z in zip(o.data.vertices, V0, V1): v.co.z = a.z + (z - a.z) * q
        o.data.update(); a = -1.9 + .30 * t; cam((112 * math.cos(a), -14 + 112 * math.sin(a), 82), (0, -14, -2), 27)
    return step, .4
@shot
def d1():                                                                          # три рубежа сверху, загораются по очереди
    day(az=-120, el=46); earth(1200); castle(); G = Re(); zt = lambda x, y: WH + 4.2; T0 = SH3.get('d1', (.3, .42, .54))
    def step(t):
        G(lambda: scheme([ss(t, a, a + .10) * 1.001 for a in T0], zt, .8)); cam((-6 + 12 * t, -112 + 24 * t, 188), (0, 38, 0), 26)
    return step, .35
@shot
def d3():                                                                          # «пробили первый»: 15-метровые титаны смотрят поверх 11-метровой стены, люди бегут во второй двор
    day(.7, 25, 40); earth(900); castle(); g0 = Hz(0, -55); R = random.Random(4)
    TI = [(obych_(n, h), x, y, r, d, z) for n, h, x, y, r, d, z in (('gris', 27, -13, -77, -.25, 0, -5.6), ('molo', 28, 9, -79, -.5, .10, -1), ('eren', 44, 1.0, -99, 0, .16, -1))]; lamp((0, -36, g0 + 9), 5200, (1, .95, .88), 3)
    E = [Man('robe', x, y, g0, pi, i, 1., head=.1, sh=(2.2, 2.0), el=(.7, .6)) for i, (x, y) in enumerate(((-1.6, -50), (.4, -47.5), (2.2, -51), (-3.4, -54), (4.0, -55), (.9, -56), (-.9, -59)))]
    def step(t):
        for e, x, y, r, d, z in TI: q = ss(t, d, d + .34); e.location = (x, y, g0 + z - 14 * (1 - q)); e.rotation_euler = (.10 * q, .05 * math.sin(t * 7 + x), pi + r + .08 * math.sin(t * 5 + x))
        for i, m in enumerate(E): m.pose(**{**walkp(t * 3.2 + i * .3, .8), 'sh': (2.3, 2.1), 'el': (.7, .6), 'head': .1}); setattr(m.o.rotation_euler, 'z', (i % 3 - 1) * .3 + pi); m.at(m.o.location.x, (-50, -47.5, -51, -54, -55, -56, -59)[i] + 6.5 * t, g0)
        cam(add((.6, -40 + 3 * t, g0 + 1.9), hand(t * 3)), (0, -80, g0 + 9.5), 24)
    return step, .5
_T = json.load(open(os.path.dirname(os.environ['SHOTS']) + '/timeline.json')); _q = lambda k, x: (_T['w'][x] - _T['shot'][k][0]) / (_T['shot'][k][1] - _T['shot'][k][0])
SH3 = dict(d1=[_q('d1', x) - .01 for x in ('mar', 'roz', 'sin')], h1=.52)

@shot
def r1():                                                                          # кровавый дождь: косые струи, лужи, всплески, люди закрываются
    sky('wasteland_clouds_puresky', .20, 40, 6, (1.0, .50, .46)); sun(-120, 26, 1.5, (1, .55, .46), .08); globals()['HZ'] = (.12, .045, .045); lug(7, 3200); flat(); S_ = sandwich(6); lay(S_, 99); [setattr(o.location, 'y', o.location.y + 4.6) for _, o in S_]; R = random.Random(2); bl, T_, b_ = _mat('blood', .12, (.11, .003, .003)); MT['blood'] = bl; b_.inputs['Emission Color'].default_value = (.45, .012, .01, 1); b_.inputs['Emission Strength'].default_value = .14
    K = king(-.35, .2, .1, .25); E = [Man('robe', x, y, .1, a, i) for i, (x, y, a) in enumerate(((-2.1, 1.3, .7), (1.7, 1.0, -.6), (2.6, 2.6, -.9), (-3.1, 3.0, .5), (1.0, 3.2, .1)))]
    st_ = mesh('dr', [(.0042 * c * math.cos(a), .0042 * c * math.sin(a), z) for z, c in ((0, 1), (.10, 1), (.55, .15)) for a in (0, 2.1, 4.2)], [(3 * j + i, 3 * j + (i + 1) % 3, 3 * j + 3 + (i + 1) % 3, 3 * j + 3 + i) for j in (0, 1) for i in range(3)], bl); me = st_.data; bpy.data.objects.remove(st_); D_ = []
    for _ in range(0): q = R.random(); y = -3.0 + 13 * q ** 1.4; w = .7 + (y + 6.4) * .34; o = link(bpy.data.objects.new('d', me)); o.rotation_euler = (0, .13, 0); o.visible_shadow = False; D_.append((o, R.uniform(-w, w), y, R.uniform(0, 8), R.uniform(.9, 1.15)))
    for _ in range(30):                                                            # лужи
        a, r = R.uniform(0, 6.28), 7.5 * R.random() ** .6; x, y, s = r * math.cos(a), -1.5 + r * .8 * math.sin(a), R.uniform(.10, .46); ph = R.uniform(0, 9); V = [(x + s * 1.5 * (1 + .35 * noise.noise(Vector((math.cos(b) * 1.4, math.sin(b) * 1.4, ph)))) * math.cos(b), y + s * (1 + .35 * noise.noise(Vector((math.cos(b) * 1.4, math.sin(b) * 1.4, ph)))) * math.sin(b), .112) for b in np.linspace(0, 6.2832, 40, False)]; mesh('pu', V, [tuple(range(40))], bl, False)
    SP = [(ball_((0, 0, -9), (.004, .004, .007), 'blood'), i) for i in range(560)]
    def step(t):
        T = t * 5
        for o, x, y, z, v in D_: h = (z - T * 13 * v) % 8; o.location = (x - .13 * h, y, h)
        Q = random.Random(int(t * 1e4))
        for i in range(0, 560, 5):
            x, y, u = Q.uniform(-4, 4), -5.4 + 9 * Q.random() ** 1.4, Q.random()
            for j in range(5): a = 1.256 * j + x; r = .11 * u; SP[i + j][0].location = (x + r * math.cos(a), y + r * math.sin(a), .12 + .5 * u - .42 * u * u)
        for i, m in enumerate(E): q = math.sin(T * 3 + i); m.pose(lean=.22, sh=(2.5 + .1 * q, 2.35 - .1 * q), ab=(-.12, -.12), el=(1.5, 1.6), head=.3, hip=(.3, .1), knee=(.45, .3), dz=-.05)
        p = ss(t, .55, .68); K.pose(sh=(.2, .25 + 1.3 * p), el=(.5, .5 - .2 * p), ab=(.05, .05), head=-.30 * (1 - p)); cam(add(mix((1.3, -5.9, 1.45), (.35, -3.9, 1.6), ss(t)), hand(t)), mix((-.1, 1.2, 1.9), (-.25, .5, 1.45), ss(t)), 26)
    return step, .85
_d2 = SH['d2']
@shot
def d2():                                                                          # волнистая стена, камень отскакивает
    e0 = earth; globals()['earth'] = lambda n=0: e0(900); s0 = stone_; globals()['stone_'] = lambda c, e, *q, **w_: s0(c, tuple(x * (2.1 if e[0] == .9 else 1.9) for x in e), *q, **w_); r = _d2(); globals()['stone_'] = s0; globals()['earth'] = e0; [Man('archer', IC[0] + 15.6 * math.cos(a), IC[1] + 20.4 * math.sin(a), WH + 2.2, a + pi / 2, i, 1., sh=(1.5, 1.4), el=(.1, 1.3)) for i, a in enumerate((-1.25, -.85, -.5))]; return r
@shot
def b5():                                                                          # два года за две секунды: замок вырастает
    day(); earth(1100); W_ = Re(); last = [-1]
    def step(t):
        q = round(.10 + .91 * ss(t, .0, .9), 3); q = 1. if q > .985 else q
        if q != last[0]: W_(lambda: castle(q)); last[0] = q
        a = -1.1 - .5 * t; r = 150; cam((r * math.cos(a), -12 + r * math.sin(a), 88), (0, -12, 0), 27)
    return step, .4
@shot
def pv():                                                                          # король у окна: вид на Сену
    fw = chamber(); [setattr(o.data, 'energy', o.data.energy * .22) for o in sc.objects if o.type == 'LIGHT' and o.data.type == 'POINT']; LP = [lamp((0, -1.5, 3.2), 90, (1, .90, .78), .8)]; G = Re(); LB.H = lambda x, y: 0.; P_ = lambda a, r: (r * math.cos(a), r * math.sin(a)); wa = .55
    sx, sy = KEEP; LB.H = globals()['H'] = Hz; e = group(lambda: earth(700)); ra = wa - pi + .25; e.rotation_euler = (0, 0, ra); e.location = (-sx * math.cos(ra) + sy * math.sin(ra), -sx * math.sin(ra) - sy * math.cos(ra), -8); LB.H = globals()['H'] = lambda x, y: 0.; day(.9, 30, 40); K = king(*P_(wa + .17, 3.7), 0, wa + pi / 2 + .5); d = Vector((math.cos(wa), math.sin(wa), 0))
    def step(t):
        T = t * 6; K.pose(sh=(.3, 1.0 + .35 * math.sin(T * 1.7)), el=(.8, .9), ab=(.1, .15), head=.04 * math.sin(T * 2), turn=.25 * math.sin(T * .7)); p = d * mix((-.6,), (1.5,), ss(t))[0]; cam(add((p.x, p.y, 2.2 + .25 * t), hand(t, .4)), tuple(d * 9 + Vector((0, 0, 1.2))), 24)
    return step, .75
@shot
def w1():                                                                          # войско идёт к замку
    sky('wasteland_clouds_puresky', .55, 60, 6, (.84, .94, 1.12)); sun(-150, 30, 3.0, (1, .92, .82), .06); earth(900); castle(); A_ = crowd(15, 7, 2.5, -104); lawn((8, -132), pi / 2 + .1, 3200)
    def step(t): A_.step(4.5 * t); z = Hz(7.5, -131); cam(add((7.8 - 1.2 * t, -132 + 5 * ss(t), z + 1.5 + 1.8 * t), hand(t)), (1, -84, 6.5 + 2 * t), 27)
    return step, .75
@shot
def w2():                                                                          # зима: люди между стеной и врагом
    globals()['HZ'] = (.62, .66, .74); sky('kloofendal_overcast_puresky', .75, 200, 6, (.86, .94, 1.12)); sun(-140, 22, .9, (.85, .92, 1), .12); lug(11, 0, 260, snow=1, stuff=False); flat(); R = random.Random(4); k = MB(); run(k, [(-60, 9), (60, 9)], WH, 3, False, z=0.); k.done(); [tower(x, 9.5, 3.8, WH + 4.5) for x in (-13, 8.5)]; E = []; sn = _mat('snw', .8, (.80, .84, .90))[0]
    sit = dict(lean=.42, sh=(.75, .8), ab=(-.15, -.15), el=(1.3, 1.25), hip=(1.75, 1.65), knee=(2.05, 2.0), head=.35, dz=-.62); knl = dict(lean=.25, sh=(1.2, 1.2), ab=(-.1, -.1), el=(.6, .6), hip=(.25, .2), knee=(1.7, 1.7), head=.2, dz=-.42); std = dict(lean=.18, sh=(.6, .65), ab=(-.2, -.2), el=(1.7, 1.7), head=.3); FP = (0., 1.0)
    for i in range(24):
        a = i * 2.4; r = 1.15 + .33 * i ** .72 * 1.15; x, y = FP[0] + r * math.cos(a) * 1.15, FP[1] + r * math.sin(a) * .85
        if y > 6.6 or (y < -1.2 and abs(x) < .8): continue
        p = (sit, knl, sit, std)[i % 4]; E.append((Man('robe', x, y, .1, math.atan2(FP[0] - x, -(FP[1] - y)), (1, 0, 7, 4)[i % 4], (1., .97, .62, .95)[i % 4] if i % 8 == 2 else R.uniform(.92, 1.0), **p), p, R.uniform(0, 6)))
    [ball_((R.uniform(-9, 9), R.uniform(-3, 7.5), .06), (R.uniform(.4, 1.3), R.uniform(.3, .8), R.uniform(.08, .22)), 'snw') for _ in range(44) if MT.setdefault('snw', sn)]; prop('stone_fire_pit', *FP, .34, 0); G = Re(); FL = [(ball_((0, 0, -9), (.008 + .012 * R.random(),) * 3, 'snw'), R.uniform(-1, 1), -6.5 + 14 * R.random() ** 1.3, R.uniform(0, 6), R.uniform(.7, 1.3)) for _ in range(0)]
    for o, *_ in FL: o.visible_shadow = False
    def step(t):
        T = t * 7; fire((*FP, .22), G, t)
        for m, p, h in E: m.pose(**{**p, 'lean': p['lean'] + .03 * math.sin(T * 2 + h), 'head': p['head'] + .05 * math.sin(T * 1.3 + h), 'side': .02 * math.sin(T * 5 + h)})
        for o, u, y, z, v in FL: h = (z - T * 1.1 * v) % 6; o.location = (u * (.6 + (y + 7.5) * .38) + .35 * math.sin(T * v + z * 3) - .1 * T, y, h)
        cam(add(mix((-1.6, -6.2, 2.0), (.8, -5.0, 1.55), ss(t)), hand(t)), mix((0, 1.5, 1.5), (0, 1.2, 1.1), ss(t)), 25)
    return step, .55
@shot
def w3():                                                                          # подкоп: передняя башня падает
    return SH['s1']()
def flames(P):                                                                     # языки огня: P — (x, y, z, размер); step(T)
    if 'flm' not in MT:
        m = bpy.data.materials.new('flm'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; o = next(n for n in N if n.type == 'OUTPUT_MATERIAL'); tc = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].color, e[1].color = (1, .55, .14, 1), (1, .07, .005, 1); L.new(s.outputs[2], r.inputs[0]); em = N.new('ShaderNodeEmission'); em.inputs[1].default_value = 9; L.new(r.outputs[0], em.inputs[0]); tr = N.new('ShaderNodeBsdfTransparent'); x = N.new('ShaderNodeMixShader'); mr = N.new('ShaderNodeMapRange'); mr.inputs[1].default_value = .25; mr.inputs[3].default_value = .85; mr.inputs[4].default_value = .0; L.new(s.outputs[2], mr.inputs[0]); L.new(mr.outputs[0], x.inputs[0]); L.new(tr.outputs[0], x.inputs[1]); L.new(em.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); MT['flm'] = m
    F_ = []; R = random.Random(6)
    for x, y, z, s in P:
        for i in range(9):
            V = [(.20 * math.sin(pi * (u * .75 + .25)) ** 1.2 * math.cos(b), .20 * math.sin(pi * (u * .75 + .25)) ** 1.2 * math.sin(b), u) for u in np.linspace(0, 1, 9) for b in np.linspace(0, 6.2832, 7, False)]; o = mesh('fm', V, [(7 * k + j, 7 * k + (j + 1) % 7, 7 * k + 7 + (j + 1) % 7, 7 * k + 7 + j) for k in range(8) for j in range(7)], MT['flm']); o.location = (x + s * R.uniform(-.55, .55), y + s * R.uniform(-.55, .55), z); o.visible_shadow = False; F_.append((o, s * R.uniform(.7, 1.3), R.uniform(0, 6), np.array(V)))
    def st(T):
        for o, s, h, V in F_:
            W = V.copy(); u = W[:, 2]; W[:, 0] += .16 * np.sin(u * 5 - T * 11 + h) * u; W[:, 1] += .13 * np.cos(u * 4 - T * 9 + h) * u; o.data.vertices.foreach_set('co', W.ravel()); o.data.update(); o.scale = (s, s, s * (1.25 + .45 * math.sin(T * 9 + h)))
    return st
@shot
def w4():                                                                          # Курносый: другу на плечи и в окно
    night(.22); lug(13, 1500, 200, stuff=False); flat(); k = MB(); Y0 = 2.0; ox, w, z0, z1 = .1, .55, 3.05, 4.55
    for x0, x1, a, b in ((-30, ox - w, 0, 11), (ox + w, 30, 0, 11), (ox - w, ox + w, 0, z0), (ox - w, ox + w, z1, 11)): k.q('wall', [(x0, Y0, a), (x1, Y0, a), (x1, Y0, b), (x0, Y0, b)], [(x0, a), (x1, a), (x1, b), (x0, b)])
    for p in ([(ox - w, 0, z0), (ox + w, 0, z0), (ox + w, 1.1, z0), (ox - w, 1.1, z0)], [(ox - w, 0, z1), (ox - w, 1.1, z1), (ox + w, 1.1, z1), (ox + w, 0, z1)], [(ox - w, 0, z0), (ox - w, 1.1, z0), (ox - w, 1.1, z1), (ox - w, 0, z1)], [(ox + w, 0, z0), (ox + w, 0, z1), (ox + w, 1.1, z1), (ox + w, 1.1, z0)]): k.q('wall', [(x, Y0 + y, z) for x, y, z in p], [(0, 0), (1, 0), (1, 1), (0, 1)])
    k.box('wall', (ox, Y0 - .06, z0 - .10), (1.5, .30, .20)); k.box('wall', (ox, Y0 - .04, z1 + .12), (1.5, .24, .26)); k.done(); wr = _mat('wrm', .9, (.55, .40, .26))[0]; mesh('bk', [(-4, Y0 + 4, 1.5), (4, Y0 + 4, 1.5), (4, Y0 + 4, 7), (-4, Y0 + 4, 7)], [(0, 1, 2, 3)], wr, False); lamp((ox + .5, Y0 + 2.4, 4.4), 170, (1, .58, .24), .15)
    gx = 1.95; wd = M('wood'); [_stone((gx + s * .62, Y0 - .45, 5.1 + .42 * j), (.30, .9, .40), 0) for s in (-1, 1) for j in range(5)]; [_stone((gx + u, Y0 - .84, 5.1 + .42 * j), (.52, .26, .40), 0) for u in (-.26, .26) for j in range(5)]; _stone((gx, Y0 - .45, 7.3), (1.7, 1.15, .22), 0); [_stone((gx + s * .5, Y0 - .3, 4.75), (.3, .6, .34), 0) for s in (-1, 1)]; mesh('pt', [(gx - .22, Y0 - .02, 0), (gx + .22, Y0 - .02, 0), (gx + .30, Y0 - .02, 4.8), (gx - .30, Y0 - .02, 4.8)], [(0, 1, 2, 3)], _mat('gryz', .5, (.13, .10, .05))[0], False)
    F = Man('archer', ox, Y0 - .55, .1, pi, 0); K = Man('archer', ox, Y0 - .55, 1.55, pi, 4); [Man('archer', x, y, .1, a, i, 1., **p) for i, (x, y, a, p) in enumerate(((-1.15, .55, 2.6, dict(head=-.4, sh=(.2, .3), el=(.4, .5))), (-1.9, -.1, 2.4, dict(lean=.2, head=-.35, sh=(.8, .5), el=(1.2, .9))), (1.35, .1, 3.7, dict(head=-.4, sh=(1.9, .2), el=(.3, .3)))))]; lamp((-2.6, -2.8, 3.4), 210, (.55, .70, 1), .8); lamp((ox, Y0 - 1.1, 3.9), 26, (1, .62, .3), .3)
    def step(t):
        a, b = ss(t, .0, .30), ss(t, .36, .92); T = t * 6; F.pose(sh=(2.75, 2.7), el=(.35, .4), ab=(.12, .12), hip=(.12, -.10), knee=(.18 * (1 - a) + .06, .14), dz=-.02 - .012 * math.sin(T * 9), head=.15)
        K.at(ox, Y0 - .55 + 1.55 * ss(t, .50, .95), 1.52 + 1.62 * b); K.pose(lean=.12 + .95 * ss(t, .46, .85), sh=(2.7 - 1.0 * b, 2.6 - 1.1 * b), el=(.25 + .7 * b * (1 - b) * 4 * .5, .3), hip=(.9 * (1 - a) + .5 * math.sin(T * 5) * b * (1 - b) * 4 + .75 * ss(t, .6, .9), .8 * (1 - a) - .5 * math.sin(T * 5) * b * (1 - b) * 4 - .15 * b), knee=(1.4 * (1 - a) + .7 * b, 1.3 * (1 - a) + .5 * b), dz=-.28 * (1 - a), head=-.25)
        cam(add(mix((-2.5, -4.6, 1.5), (-1.7, -4.1, 2.7), ss(t)), hand(t)), mix((.35, 2, 2.6), (.5, 2, 3.7), ss(t)), 25)
    return step, 1.15
@shot
def w5():                                                                          # пожар во дворе: свои подожгли
    night(.10); LIT[0] = .4; earth(500); castle(); P = [(x + dx, y + dy, z, s) for x, y, z, s0 in ((-10, -10, 3.6, 3.4), (22, 0, 3.2, 3.0), (-20, -4, 5.5, 3.4), (6, 45, 3, 2.6), (8, -13, .5, 2.4), (-22, 14, .5, 2.4)) for dx, dy, s in ((-2, 0, s0), (2.2, .6, s0 * .85), (0, -1.6, s0 * .7))]; fl_ = flames(P); LS = [lamp((x, y, z + 4), 5200, (1, .42, .12), 1.2) for x, y, z, s in P[::3]]; R = random.Random(3); E = [(Man('guard', 0, 0, 0, 0, 0), R.uniform(0, 1), R.uniform(-24, -4), R.choice((-1, 1))) for _ in range(7)]
    sm_ = [dust_(3) for _ in range(15)]; ds = MT['dust'].copy(); next(n for n in ds.node_tree.nodes if n.type == 'BSDF_DIFFUSE').inputs[0].default_value = (.05, .045, .045, 1); [o.data.materials.clear() or o.data.materials.append(ds) for o in sm_]
    def step(t):
        T = t * 5.5; fl_(T); [setattr(l.data, 'energy', 5200 * (1 + .22 * math.sin(T * 13 + i * 2) + .12 * math.sin(T * 23 + i))) for i, l in enumerate(LS)]
        for i, o in enumerate(sm_): x, y, z, s = P[i % len(P)]; u = (i * .37 + T * .16) % 1; o.location = (x + 9 * u, y + 5 * u, z + 5 + 26 * u); o.scale = (2.5 + 8 * u,) * 3
        for i, (m, h, x0, s) in enumerate(E): m.at(x0 + s * T * 2.6, -15.5 + 1.1 * i % 4, .05); m.o.rotation_euler.z = s * pi / 2; m.pose(**{**walkp(T * 1.7 + h, .7), 'ab': (.2, .2)})
        a = -1.75 + .22 * t; cam((62 * math.cos(a), -2 + 62 * math.sin(a), 60 - 9 * t), (-2, 2, 3), 27)
    return step, 1.0
@shot
def q1():                                                                          # закат над Сеной
    dusk(); LIT[0] = .6; earth(1300); castle()
    def step(t): a = .75 + .32 * t; r = 128 + 16 * t; cam((r * math.cos(a), 8 + r * math.sin(a), 52 + 12 * t), (-8, 2, 1), 26)
    return step, .55

@shot
def t1():                                                                          # подкоп: лопаты под башней, крепь, фонарь
    globals()['HZ'] = (.01, .01, .012); sky('qwantani_night_puresky', .02, 0, 8); R = random.Random(4); V = []; Fc = []; nx, ny = 26, 60
    for j in range(ny):
        y = -7 + j * .28
        for i in range(nx): a = -.35 + (pi + .7) * i / (nx - 1); r = 1.0 + .16 * noise.noise(Vector((math.cos(a) * 2.2, y * 1.3, math.sin(a) * 2.2))) + .05 * noise.noise(Vector((math.cos(a) * 9, y * 6, math.sin(a) * 9))); V.append((1.75 * r * math.cos(a), y, max(-.02, 2.25 * r * max(math.sin(a), 0) ** .8)))
    Fc = [(j * nx + i, (j + 1) * nx + i, (j + 1) * nx + i + 1, j * nx + i + 1) for j in range(ny - 1) for i in range(nx - 1)]; ch = img('tunm', 'brown_mud_dry', .5, (1.5, 1.28, 1.0), obj=True, bump=.8) if os.path.isdir(f'{B}/ph/brown_mud_dry') else M('rock'); mesh('tun', V, Fc, ch, True)
    mesh('pol', [(-2.2, -8, 0), (2.2, -8, 0), (2.2, 12, 0), (-2.2, 12, 0)], [(0, 1, 2, 3)], ch); wd = img('wd', 'medieval_wood', .5, (.95, .80, .62), .2, obj=True)
    [stone_((x, 5.6 + .5 * R.random(), z), (R.uniform(.35, .6), .5, R.uniform(.3, .5)), R.uniform(0, 3), 'rub') for x in np.linspace(-1.7, 1.7, 9) for z in np.linspace(.1, 2.3, 7)]
    for y in (-3.6, -1.2, 1.2, 3.4): [rod((s_ * 1.38, y, 0), (s_ * 1.30, y, 1.98), .085, wd) for s_ in (-1, 1)]; rod((-1.5, y, 2.02), (1.5, y, 2.05), .10, wd)
    [stone_((R.uniform(-1.5, 1.5), R.uniform(-3, 5.4), .05), (q, q * .8, q * .7), 0, 'rub') for q in (R.uniform(.05, .16) for _ in range(90))]; [stone_((R.gauss(1.0, .25), 4.4 + R.gauss(0, .4), R.uniform(0, .35)), (.22, .2, .18), 0, 'rub') for _ in range(40)]
    E = [Man('robe', -.35, 3.6, 0, pi - .25, 0), Man('robe', .75, 2.5, 0, pi + .35, 3), Man('robe', -.75, .1, 0, 0, 2)]; E[0].hold(lopata_(), 1); E[1].hold(lopata_(), 1); bs = prop('wicker_basket_01', 0, 0, .36, 0, z=0); bs.location = (0, 0, 0); E[2].hold(bs, 1, (0, -.12, 0))
    l1 = lamp((1.0, 1.0, 1.62), 120, (1, .62, .28), .12); l2 = lamp((-1.0, 4.7, 1.55), 75, (1, .60, .26), .12); lamp((0, -4.4, 1.7), 22, (.55, .70, 1), .8)
    CL = [(stone_((0, 0, -90), (.05 + .09 * R.random(),) * 3, i, 'rub'), i % 2, R.uniform(-.9, .9), R.uniform(-3.2, -1.4), R.uniform(1.6, 2.9)) for i in range(34)]
    def step(t):
        T = t * 4.2
        for i, m in enumerate(E[:2]): m.pose(**lopp(T / 1.25 + i * .45))
        E[2].at(-.75 + .1 * t, .8 - 3.4 * t, 0); E[2].pose(**{**walkp(T * .85, .5), 'sh': (1.15, 1.15), 'el': (.9, .9), 'ab': (-.1, -.1), 'lean': .22})
        for o, i, a, b, c in CL: v = (T / 1.25 + i * .45 - .60) % 1; q = v * 1.25; m = E[i]; h = 1.0 + c * q - 4.9 * q * q; o.location = (m.o.location.x + a * q, m.o.location.y + b * q, h) if h > .03 else (0, 0, -90)
        l1.data.energy = 120 * (1 + .12 * math.sin(T * 17)); l2.data.energy = 75 * (1 + .12 * math.sin(T * 13 + 1)); cam(add(mix((.35, -2.6, 1.25), (.1, .5, 1.05), ss(t)), hand(t)), mix((0, 3, 1.05), (0, 4.2, .95), ss(t)), 24)
    return step, .8

@shot
def t2():                                                                          # крупно: штык лопаты входит в землю, поддевает, комья летят; сзади копают двое
    st, ex = SH['t1'](); R = random.Random(9); X0, Y0 = .02, 1.05; L = link(bpy.data.objects.new('lb', None)); b0 = set(sc.objects); ir = _mat('ir3', .42, (.30, .30, .32), .85)[0]
    P = [(-.13, -.60), (-.135, -.80), (-.115, -.90), (-.06, -.97), (0, -1.0), (.06, -.97), (.115, -.90), (.135, -.80), (.13, -.60), (.05, -.57), (-.05, -.57)]; bl = mesh('shtyk', [(x, y, -.05 * (x / .13) ** 2 * -1 + z) for z in (0, .012) for x, y in P], [tuple(range(11)), tuple(range(21, 10, -1))] + [(i, (i + 1) % 11, 11 + (i + 1) % 11, 11 + i) for i in range(11)], ir)
    rod((0, 1.3, .02), (0, -.60, .02), .020, img('lopx', 'medieval_wood', 1.5, (.80, .58, .38), .1, obj=True)); rod((0, -.50, .02), (0, -.72, .015), .027, ir)
    for o in set(sc.objects) - b0: o.parent = L
    n = 46; V = []
    for j in range(n):
        for i in range(n): x, y = -1.1 + 2.2 * i / (n - 1), -.75 + 1.5 * j / (n - 1); h = math.exp(-(x * x / .30 + y * y / .16)); V.append((X0 + x, Y0 + y, -.02 + .30 * h + (.07 * noise.noise(Vector((x * 7, y * 7, 1))) + .03 * noise.noise(Vector((x * 19, y * 19, 4)))) * min(1, h * 3)))
    mesh('kucha', V, [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(n - 1) for i in range(n - 1)], bpy.data.objects['tun'].data.materials[0], True)
    for _ in range(46): x, y = R.gauss(0, .42), R.gauss(-.05, .26); q = R.uniform(.018, .055); stone_((X0 + x, Y0 + y, .30 * math.exp(-(x * x / .30 + y * y / .16))), (q, q * .9, q * .75), 0, 'rub')
    C = [(stone_((0, 0, -90), (R.uniform(.018, .060),) * 3, i, 'rub'), R.uniform(-.09, .09), R.uniform(-1.1, .5), R.uniform(-.7, .5), R.uniform(1.5, 2.9), R.uniform(0, .05)) for i in range(46)]
    lamp((-.75, .35, 1.15), 26, (1, .70, .40), .10)
    def poza(u):                                                                   # u 0..1: занёс — воткнул — поддел — выбросил
        k = ss(u / .20) ** 2; r = ss((u - .34) / .16); w = ss((u - .48) / .16)
        th = .5 * 0 + 1.18 - .30 * r - .26 * w; z = mix((.62,), (.10,), k)[0] + .16 * r + .62 * w
        return th, z, -.10 * r - .16 * w
    def step(t):
        st(.50 + t * .4); u = t * 1.55; v = u % 1; th, z, y = poza(v)
        if u > 1: th, z, y = poza(v)
        L.rotation_euler = (th, .05, .10 - .28 * ss((v - .50) / .2)); L.location = (X0, Y0 + y + .96 * math.cos(th), z + .96 * math.sin(th))
        for o, a, b, c, d, dl in C: q = (v - .50 - dl) / 1.55 * 1.9 * 1.0; o.location = (X0 + a + b * q, Y0 - .15 + c * q, .55 + d * q - 4.9 * q * q) if q > 0 and .55 + d * q - 4.9 * q * q > 0 else ((X0 + a, Y0 - .02, z + .12 + .02 * (b + 1)) if .36 < v <= .50 + dl else (0, 0, -90)); o.rotation_euler = (q * 9 * b, q * 7, 0)
        cam(add(mix((.40, -.42, .62), (.16, -.28, .70), ss(t)), hand(t)), mix((0, 1.05, .50), (0, 1.1, .58), ss(t)), 30)
    return step, ex
@shot
def b4v():                                                                         # только нужное начало b4: люди с корзинами на настиле
    st, ex = SH['b4'](); return (lambda t: st(t * .34)), ex

# ---- v5
def tusk(e, c):                                                                    # приглушить цвет готовой модели
    for m in {m for o in e.children_recursive if o.type == 'MESH' for m in o.data.materials if m}:
        T = m.node_tree; b = next((x for x in T.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if not b: continue
        q = b.inputs['Base Color']; mu = T.nodes.new('ShaderNodeVectorMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = c
        if q.is_linked: T.links.new(q.links[0].from_socket, mu.inputs[0])
        else: mu.inputs[0].default_value = tuple(q.default_value)[:3]
        T.links.new(mu.outputs[0], q)
_HM = {}
def homyak_():                                                                     # хомяк (Doghost, CC BY): на четвереньках; poza(u) — фаза бега
    with bpy.data.libraries.load(f'{B}/glb/hamr.blend') as (q, t): t.objects = ['hamr']
    o = link(t.objects[0]); me = o.data; W = np.load(f'{B}/glb/hamr.npz')['W']; P = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', P); P = P.reshape(-1, 3); J = [(0, .04, .30), (.02, -.12, .74), (.13, .02, .22), (-.13, .02, .22), (.24, -.08, .62), (-.24, -.16, .66)]
    def poza(u):
        a = 2 * pi * u; f, g = math.sin(a), math.sin(a + 1.9); R = [_rot(.42 + .05 * math.sin(2 * a)), _rot(-.30 + .05 * f, 0, .06 * g), _rot(-.42 + .8 * f), _rot(-.42 - .8 * f), _rot(-.1 - .6 * f), _rot(.5 + .6 * f)]; G = []
        for i in range(6): j = np.array(J[i]); A, t = (np.eye(3), np.zeros(3)) if i == 0 else G[0]; G.append((A @ R[i], t + A @ (j - R[i] @ j)))
        V = sum(W[:, i:i + 1] * (P @ A.T + t) for i, (A, t) in enumerate(G)); V[:, 2] += .05 * abs(f); me.vertices.foreach_set('co', V.ravel()); me.update()
    return o, poza
exec(_p('@shot\ndef k1()', '    lamp((cx, y0 - 3.5, 2.0)').replace('def k1', 'def hm').replace('site(5)', 'lug(5)') + '''
    lamp((cx, y0 - 3.5, 2.2), 160, (1, .88, .7), .8); lamp((cx + 1, y0 - 4, 1.6), 120, (1, .95, .88), 1.2); O, poza = homyak_(); O.scale = (1.6,) * 3; O.rotation_euler = (0, 0, .50); X_ = link(bpy.data.objects.new('x', None)); C_ = O.copy(); link(C_); C_.parent = X_; tusk(X_, (1.0, .80, .56)); bpy.data.objects.remove(C_); RP = Re()
    def step(t):
        T = t * 2.2; wh.rotation_euler.y = -4.2 * T; O.location = (cx - .32 + .10 * math.sin(T * 5), y0, cz - 2.02); poza(T * 3.0)
        cam(add(mix((cx + 1.0, y0 - 3.9, cz - .7), (cx + .75, y0 - 3.4, cz - .85), ss(t)), hand(t)), (cx + .1, y0, cz - 1.0), 21)
    return step, .45
''')
@shot
def sk():                                                                          # арбалетчик со сковородкой на стене: болт звякнул о сковородку — выглянул — прицелился
    day(.8, -60, 40); lug(7, 0, 400, stuff=False); tower(-7, 15, 3.4, 9); tower(9, 24, 4, 12); wd = M('wood'); Z = 6.0; R = random.Random(3)
    for x in range(-8, 9): [_stone((x * .62 + (.31 if j % 2 else 0), -.62, Z + .12 + .30 * j), (.60, .55, .28), R.uniform(-.02, .02), 'stone', .015, R) for j in range(-6, 3)]
    for c_ in (-2.35, 2.05): [_stone((c_ + (i - .5) * .6, -.62, Z + 1.02 + .30 * j), (.58, .55, .28), 0, 'stone', .015, R) for i in range(2) for j in range(3)]
    K = Man('zhilet', 0, 0, Z, 0, (2.1, 1.8, 1.5)); pan = prop('brass_pan_01', 0, 0, .115, 0, z=0); ar = glb('arbal', 0, 0, .40, 0, z=0); PE = link(bpy.data.objects.new('pe', None)); AE = link(bpy.data.objects.new('ae', None))
    for e, o in ((PE, pan), (AE, ar)): bpy.context.view_layer.update(); lo, hi = bb([c for c in o.children_recursive if c.type == 'MESH']); o.parent = e; print('##', o.name, [round(v, 2) for v in lo], [round(v, 2) for v in hi])
    lamp((1.5, -4, Z + 2.6), 130, (1, .92, .8), 1.); K.hold(PE, 0, (-.05, -.10, .12)); K.hold(AE, 1, (.06, -.24, -.20))
    def step(t):
        a = ss(t, .30, .48); T = t * 4; d = math.exp(-max(t - .16, 0) * 16) * (t > .16); K.pose(sh=(1.45 - .25 * a, .7 + .75 * a), el=(1.0, .9 - .5 * a), ab=(-.25 + .30 * a, -.05 - .38 * a), head=.25 * (1 - a), lean=.12 * (1 - a) + .05, dz=-.30 * (1 - a), hip=(.4, -.2), knee=(.5, .3)); PE.rotation_euler = (SKP[0], SKP[1] + .25 * d * math.sin(t * 90), SKP[2]); AE.rotation_euler = SKA
        cam(add(mix((.5, -3.8, Z + 1.15), (.25, -3.0, Z + 1.45), ss(t)), hand(t)), (0, 0, Z + 1.36), 33)
    return step, .45
SKP = (-pi / 2, 0, 0); SKA = (0, .35, 0)
# ---- черепица (вариант для выбора)
def _gl(): return [_mat(f'gl{i}', .82, c)[0] for i, c in enumerate(((.42, .125, .055), (.36, .10, .045), (.47, .16, .075), (.31, .085, .04)))]
def _plit(L, m, name='pl'):                                                        # много черепиц одной сеткой: L — (центр, вправо, вверх по скату, наружу, ширина, длина)
    V, F = [], []
    for c, u, v, n, w, l in L:
        b = len(V); K_ = 5
        for top in (0, .016):
            for j in (0, 1):
                for i in range(K_ + 1):
                    a = -1 + 2 * i / K_; V.append(tuple(c + u * (a * w / 2) + v * ((j - .5) * l) + n * (.022 * (1 - a * a) + top)))
        q = lambda t, j, i: b + t * 2 * (K_ + 1) + j * (K_ + 1) + i
        for i in range(K_): F += [(q(1, 0, i), q(1, 0, i + 1), q(1, 1, i + 1), q(1, 1, i)), (q(0, 0, i + 1), q(0, 0, i), q(1, 0, i), q(1, 0, i + 1)), (q(0, 1, i), q(0, 1, i + 1), q(1, 1, i + 1), q(1, 1, i))]
        F += [(q(0, 0, 0), q(0, 1, 0), q(1, 1, 0), q(1, 0, 0)), (q(0, 1, K_), q(0, 0, K_), q(1, 0, K_), q(1, 1, K_))]
    return mesh(name, V, F, m, False)
def _stopka(x, y, z, n, rz=0, w=.20, l=.32, mm=None):                                # стопка черепицы
    u, v = Vector((math.cos(rz), math.sin(rz), 0)), Vector((-math.sin(rz), math.cos(rz), 0)); _plit([(Vector((x, y, z + .03 * k)), u, v, Vector((0, 0, 1)), w, l) for k in range(n)], (mm or _gl())[n % 4], 'st')
@shot
def ch1():                                                                         # крыша башни: черепица ложится рядами
    day(); lug(5, stuff=False); flat(); X, Y, r0, z0, z1, re, hc = 0, 1.7, 2.1, .1, 3.1, 2.45, 3.0; n = 64; R = random.Random(4); wd = img('wd', 'medieval_wood', .5, (.95, .80, .62), .2, obj=True)
    mesh('bsh', [(X + r0 * math.cos(2 * pi * i / n), Y + r0 * math.sin(2 * pi * i / n), z) for z in (z0, z1) for i in range(n + 1)], [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)], MT['wall'], True, uv=[(2 * pi * r0 * i / n, z) for z in (z0, z1) for i in range(n + 1)])
    P = lambda a, t, d=0: Vector((X + (re * (1 - t) + d) * math.cos(a), Y + (re * (1 - t) + d) * math.sin(a), z1 - .05 + hc * t + d * .8)); nr = 18
    for i in range(nr): a = 2 * pi * i / nr; rod(P(a, -.03, -.09), P(a, .985, -.05), .05, wd)
    for k in range(17):
        t = k / 17; [rod(P(2 * pi * i / 28, t, -.02), P(2 * pi * (i + 1) / 28, t, -.02), .018, wd) for i in range(28)]
    L = [[] for _ in range(4)]; rows = 17
    for k in range(rows):
        t = k / rows; rr = re * (1 - t); m_ = max(6, int(2 * pi * rr / .215))
        for i in range(m_):
            a = 2 * pi * (i + .5 * (k % 2)) / m_; g = (a + pi / 2 + pi) % (2 * pi) - pi                     # g — угол от камеры
            if k > 9 - 2.2 * (g / pi) * 3 + R.uniform(-.3, .3) and abs(g) < 2.6: continue
            c = P(a, t + .012, .025); up = (P(a, t + .1) - P(a, t)).normalized(); sd = Vector((-math.sin(a), math.cos(a), 0)); nn = sd.cross(up).normalized(); nn = nn if nn.dot(Vector((math.cos(a), math.sin(a), 0))) > 0 else -nn; up2 = (up * .985 - nn * .11).normalized(); L[R.randrange(4)].append((c, sd, up2, nn, 2 * pi * rr / m_ * .97, .33))
    [_plit(q, m, 'cher') for q, m in zip(L, _gl())]
    zp = 2.55; [bxx((-.1, -1.35 + j * .24, zp), (4.4, .22, .05), wd) for j in range(3)]                    # настил у ската
    for x in (-2.1, -.1, 1.9): rod((x, -1.5, .1), (x, -1.5, 3.5), .055, wd); rod((x, -1.5, zp - .07), (x, -.35, zp - .07), .045, wd)
    rod((-2.3, -1.52, 1.35), (2.1, -1.52, 1.35), .04, wd); rod((-2.1, -1.55, .2), (-.1, -1.55, 2.4), .035, wd)
    for x in (1.15, 1.5): rod((x, -2.7, .1), (x, -1.55, 3.3), .035, wd)
    for k in range(9): f = k / 9 + .06; rod((1.15, -2.7 + 1.15 * f, .1 + 3.2 * f), (1.5, -2.7 + 1.15 * f, .1 + 3.2 * f), .02, wd)
    A_ = Man('robe', -.75, -1.05, zp + .03, 2.75, 1); B_ = Man('robe', .75, -1.05, zp + .03, 3.5, 4); C_ = Man('robe', -1.62, -3.05, .1, 1.5, 2); A_.hold(molot(), 1)
    for x, y, k in ((-1.75, -1.12, 9), (-1.48, -1.12, 6), (.05, -1.12, 8)): _stopka(x, y, zp + .04, k)
    for i in range(5): _stopka(-1.0 + i * .26, -3.0, .12, 11 - i % 3, .05 * i)
    bs = prop('wicker_basket_01', 1.7, -3.1, .36, 0, z=.1); _stopka(1.7, -3.1, .32, 4, .3)
    def step(t): A_.pose(**karp(t * 5)); B_.pose(lean=.42 + .06 * math.sin(t * 9), sh=(1.35 + .16 * math.sin(t * 9), 1.2 + .2 * math.sin(t * 9 + .5)), el=(.45, .6), ab=(-.05, -.05), hip=(.2, -.1), knee=(.2, .1), head=.1); C_.pose(lean=.5 + .10 * math.sin(t * 7), sh=(1.0 + .2 * math.sin(t * 7), 1.0 + .2 * math.sin(t * 7)), el=(.5, .5), ab=(-.1, -.1), hip=(.5, -.2), knee=(.5, .3), head=.1); cam(add(mix((1.9, -9.6, 2.2), (1.2, -9.0, 2.7), ss(t)), hand(t)), (-.05, .4, 3.05), 29)
    return step, .45
@shot
def ch2():                                                                         # двор черепичника: 80 штук сохнут, печь горит
    day(); lug(9, stuff=False); flat(); wd = img('wd', 'medieval_wood', .5, (.95, .80, .62), .2, obj=True); R = random.Random(2); sy = [_mat(f'syr{i}', .9, c)[0] for i, c in enumerate(((.50, .33, .22), (.46, .29, .19), (.54, .37, .25)))]; L = [[] for _ in range(3)]
    for i in range(10):
        for j in range(8): a = R.uniform(-.05, .05); L[R.randrange(3)].append((Vector((-1.85 + i * .41, -2.75 + j * .43, .135)), Vector((math.cos(a), math.sin(a), 0)), Vector((-math.sin(a), math.cos(a), 0)), Vector((0, 0, 1)), .25, .34))
    [_plit(q, m, 'syr') for q, m in zip(L, sy)]
    x, y, r, n = 1.9, 3.1, 1.15, 40; pr = [(r, .1), (r, 1.25), (r * .93, 1.65), (r * .72, 2.0), (r * .40, 2.22), (.26, 2.3), (.26, 2.75)]; mesh('pech', [(x + q * math.cos(2 * pi * i / n), y + q * math.sin(2 * pi * i / n), z) for q, z in pr for i in range(n + 1)], [(k * (n + 1) + i, k * (n + 1) + i + 1, (k + 1) * (n + 1) + i + 1, (k + 1) * (n + 1) + i) for k in range(len(pr) - 1) for i in range(n)], MT['wall'], True, uv=[(2 * pi * r * i / n, z) for q, z in pr for i in range(n + 1)])
    bxx((x - .25, y - r - .02, .50), (.78, .30, .82), _mat('dir', .95, (.012, .008, .006))[0]); FL = flames([(x - .25 + d, y - r - .19, .12, s) for d, s in ((-.17, .24), (.02, .33), (.20, .22))]); [_stopka(.35 + i * .27, 2.0, .12, 12 - 2 * (i % 2), .04 * i) for i in range(2)]; [_stopka(-.2 + i * .27, 1.55, .12, 9 + i, .03 * i) for i in range(2)]
    [bxx((-1.55, 1.05 + j * .2, .92), (1.7, .19, .05), wd) for j in range(4)]; [rod((a, b, .1), (a, b, .9), .05, wd) for a in (-2.3, -.8) for b in (1.05, 1.62)]; _stopka(-1.95, 1.3, .96, 5, .1, mm=sy + sy[:1]); _plit([(Vector((-1.35, 1.25, .97)), Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)), .25, .34)], sy[0]); prop('wooden_bucket_01', -.75, .8, .42, 1, z=.1)
    A_ = Man('robe', -1.35, 2.05, .1, .1, 1); B_ = Man('robe', 2.75, -.6, .1, -1.5, 4); C_ = Man('robe', 1.0, 1.25, .1, -2.5, 2)
    def step(t): FL(t * 8); A_.pose(lean=.42, sh=(1.0, .9 + .2 * math.sin(t * 20)), el=(.6, .6), ab=(-.1, -.1), hip=(.1, -.1), knee=(.1, .1), head=.25); B_.pose(lean=.85 + .07 * math.sin(t * 8), sh=(1.0 + .2 * math.sin(t * 8), 1.1 + .15 * math.sin(t * 8 + 1)), el=(.25, .3), ab=(-.1, -.1), hip=(.6, .2), knee=(.7, .4), head=.1); C_.pose(lean=.4 + .08 * math.sin(t * 7), sh=(1.0 + .2 * math.sin(t * 7), .9 + .2 * math.sin(t * 7)), el=(.5, .4), ab=(-.1, -.1), hip=(.3, -.1), knee=(.3, .1), head=.1); cam(add(mix((.3, -8.2, 3.3), (.1, -7.4, 3.0), ss(t)), hand(t)), (.1, .3, .75), 27)
    return step, .45
@shot
def ch3():                                                                         # крупно: кладут черепицу
    st, ex = SH['ch1'](); return (lambda t: (st(t), cam(add(mix((2.9, -4.6, 3.9), (2.5, -4.3, 4.1), ss(t)), hand(t)), (.0, .1, 3.75), 30))), ex
@shot
def d1n():                                                                         # те же три рубежа, но крыш ещё нет
    t_ = tower; globals()['tower'] = lambda x, y, r, h, roof=False, *a: t_(x, y, r, h, False, *a); r = SH['d1'](); globals()['tower'] = t_; return r

"""Планы «Шато-Гайар». Проба: BIG=… bash t.sh <вывод> "план кадр всего" """
SH = {}
def shot(f): SH[f.__name__] = f; return f
exec(open(os.path.dirname(os.environ['SHOTS']) + '/zamok.py').read())
_v = open(os.path.dirname(os.environ['SHOTS']) + '/../../vitok/src/shots.py').read(); _p = lambda a, b: _v[_v.index(a):_v.index(b)]
exec(_p('def trench(k)', '@shot\ndef s1()')); exec(_p('def heap(', '@shot\ndef s2()')); exec(_p('def flat()', '@shot\ndef s3()')); exec(_p('def treadwheel(', '@shot\ndef k1()'))
def day(k=.7, az=-150, el=34): sky('kloofendal_48d_partly_cloudy_puresky', k, 75, 5); sun(az, el, 4.4, (1, .87, .70))
def dusk(): globals()['HZ'] = (.40, .30, .34); sky('belfast_sunset_puresky', .42, 128, 8, (.80, .82, 1.0)); sun(-160, 11, 3.4, (1, .52, .24), .02)
def night(): globals()['HZ'] = (.012, .018, .038); sky('belfast_sunset_puresky', .06, 128, 8, (.45, .6, 1.0)); sun(-150, 38, .55, (.55, .70, 1), .02)
def crowd(n, w, x0, y0, dy=-2.3, seed=3, torch=4):
    R = random.Random(seed); E = []
    for i in range(n):
        for j in range(w):
            x, y = x0 + (j - (w - 1) / 2) * 1.8 + R.uniform(-.3, .3), y0 + i * dy + R.uniform(-.4, .4); e = hood(x, y, Hz(x, y), 1.05, pi / 2); E.append((e, R.uniform(0, 6))); b = set(sc.objects)
            if (i + j) % torch == 0: rod((.3, .3, .8), (.42, .34, 2.35), .03, M('wood')); ball_((.43, .34, 2.5), (.08, .08, .17), 'fire')
            elif (i * 3 + j) % 9 == 0: rod((.25, .3, .1), (.25, .3, 4.2), .035, M('wood')); mesh('fl', [(.25, .3, 4.1), (.25, 1.5, 3.95), (.25, 1.2, 3.5), (.25, 1.5, 3.0), (.25, .3, 2.9)], [(0, 1, 2, 3, 4)], M('ban'), False)
            for o in set(sc.objects) - b: o.parent = e
        if i % 5 == 0: lamp((x0, y0 + i * dy, Hz(x0, y0 + i * dy) + 3.4), 800, (1, .48, .16), .4)
    return E
def walk(E, k):
    for e, ph in E:
        if 'p0' not in e: e['p0'] = tuple(e.location)
        x, y, _ = e['p0']; y += k; e.location = (x, y, Hz(x, y) + .06 * abs(math.sin(k * 3.1 + ph))); e.rotation_euler.x = .05 * math.sin(k * 3.1 + ph)
@shot
def h1():                                                                          # хук: армия с факелами под стеной (место отрывка 1)
    dusk(); LIT[0] = .5; earth(200); castle(); E = crowd(11, 7, 3, -100); lawn((9, -136), pi / 2)
    def step(t): walk(E, 4 * t); z = Hz(9, -134); cam(add((9 - 2 * t, -137 + 9 * ss(t), z + 3.0 + 2.2 * t), hand(t)), (0, -80, 9 + 2 * t), 27)
    return step, .1
@shot
def h2():                                                                          # весь замок над Сеной
    day(); earth(); castle()
    def step(t): a = -2.35 + .5 * t; r = 178 - 26 * t; cam((r * math.cos(a), -14 + r * math.sin(a), 74 - 6 * t), (-4, -10, -6), 28)
    return step, .1
@shot
def i1():                                                                          # подлёт к стене со стороны реки
    day(az=-170, el=30); earth(); castle()
    def step(t): cam(add(mix((-92, -96, 6), (-70, -74, 20), ss(t)), hand(t, 2)), mix((-6, -30, 2), (0, -18, 6), ss(t)), 27)
    return step, .15
@shot
def b0():                                                                          # пустой гребень, рвы проседают в мел
    day(); DIG[0] = 0; o = earth(); [hood(x, y, 0, 1, a, tool=1) for x, y, a in ((-20, -88, 1), (24, -70, 2), (22, -28, 0), (-12, -27, 1), (6, -26, 2.5), (-36, 4, 0))]; V0 = [v.co.copy() for v in o.data.vertices]; DIG[0] = 1; V1 = [Hz(v.x, v.y) for v in V0]
    def step(t):
        q = ss(t, .15, .9)
        for v, a, z in zip(o.data.vertices, V0, V1): v.co.z = a.z + (z - a.z) * q
        o.data.update(); a = -1.9 + .45 * t; cam((118 * math.cos(a), -14 + 118 * math.sin(a), 82), (0, -14, -2), 27)
    return step, .1
exec(_p('@shot\ndef s1()', 'def heap(').replace('def s1', 'def b1')); MT['rock'] = img('rock', 'sandstone_cracks', .3, (1.9, 1.9, 1.8), obj=True); MT['soil'] = img('soil', 'brown_mud_dry', .35, (2.1, 2.0, 1.75), obj=True)
exec(_p('@shot\ndef s2()', 'def flat()').replace('def s2', 'def b3')); exec(_p('@shot\ndef k1()', '@shot\ndef v1()').replace('def k1', 'def b4'))
@shot
def b2():                                                                          # двор мастеров: каменотёсы, бочки, лестницы лесов
    day(); site(12); flat(); S_ = sandwich(5); lay(S_, 99); [setattr(o.location, 'y', o.location.y + 5) for _, o in S_]; R = random.Random(3); E = [hood(x, y, .1, 1, a, tool=t_) for x, y, a, t_ in ((-2.9, 1.0, .4, 1), (2.7, 2.0, 2.6, 1), (.3, 3.4, -1.4, 0), (-3.2, 6.8, .2, 1), (3.0, 7.5, 3.0, 0))]
    [stone_((x, y, .42), (1.0, .7, .62), a) for x, y, a in ((-2.1, 1.3, .2), (2.0, 2.3, -.3), (.5, .2, .5))]; [stone_((R.uniform(-3, 3), R.uniform(-1, 4), .14), (.16, .13, .1), R.uniform(0, 3), 'rub') for _ in range(60)]; prop('stone_fire_pit', -.9, 2.6, .5, 0); lamp((-.9, 2.6, .7), 60, (1, .45, .12), .2); prop('wooden_bucket_01', 1.1, 3.0, .42, 0); prop('wine_barrel_01', 3.9, 4.6, 1.0, 0)
    for y in (4.6, 8, 11.4): [rod((s * 2.3, y, .1), (s * 2.3, y, 5.4), .07, M('wood')) for s in (-1, 1)]; rod((-2.4, y, 2.9), (2.4, y, 2.9), .06, M('wood'))
    def step(t):
        for i, e in enumerate(E): e.rotation_euler.y = .10 + .16 * abs(math.sin(t * 17 + i * 1.7)) if i != 2 else .04 * math.sin(t * 6)
        cam(add(mix((-3.6, -4.4, 1.7), (2.6, -4.8, 2.3), ss(t)), hand(t)), (0, 3.4, 1.5), 25)
    return step, .15
@shot
def b5():                                                                          # замок вырастает за два года
    day(); earth(); W_ = Re(); last = [-1]
    def step(t):
        q = round(.04 + .97 * ss(t, .05, .9), 3); q = 1. if q > .985 else q
        if q != last[0]: W_(lambda: castle(q)); last[0] = q
        a = -1.2 - .75 * t; r = 158; cam((r * math.cos(a), -12 + r * math.sin(a), 92), (0, -12, 0), 27)
    return step, .1
@shot
def b6():                                                                          # «кровавый дождь» над стройкой
    sky('belfast_sunset_puresky', .22, 128, 6, (1.0, .62, .58)); sun(-150, 20, 1.6, (1, .45, .35), .05); site(7); flat(); S_ = sandwich(6); lay(S_, 99); [setattr(o.location, 'y', o.location.y + 3) for _, o in S_]; king = hood(-.4, .6, .1, 1.12, -pi / 2); [hood(x, y, .1, 1, a) for x, y, a in ((-3, 2.2, -1.2), (2.8, 1.6, -2.2), (3.6, 3.0, -2.6))]; R = random.Random(2); MT['blood'] = _mat('blood', .3, (.35, .015, .01))[0]
    mesh('cr', [(-.4 + .15 * math.cos(2 * pi * i / 16), .56 + .15 * math.sin(2 * pi * i / 16), 2.08 + (.0 if j == 0 else (.10 if i % 2 else .2))) for j in (0, 1) for i in range(16)], [(i, (i + 1) % 16, 16 + (i + 1) % 16, 16 + i) for i in range(16)], _mat('gold', .35, (.85, .55, .12), .9)[0], False); D_ = [(rod((0, 0, 0), (.02, 0, .34), .008, M('blood')), R.uniform(-4, 4), R.uniform(-3.5, 7), R.uniform(0, 7)) for _ in range(420)]
    def step(t):
        for o, x, y, z in D_: o.location = (x, y, (z - t * 34) % 7)
        cam(add(mix((1.4, -5.6, 1.5), (.2, -3.9, 1.7), ss(t)), hand(t)), (-.3, 1, 2.0), 25)
    return step, .5
@shot
def d1():                                                                          # три двора сверху
    day(az=-120, el=42); earth(); castle()
    def step(t): cam((-6 + 12 * t, -132 + 26 * t, 150), (0, -10, 0), 27)
    return step, .05
@shot
def d2():                                                                          # волнистая стена, камень отскакивает
    day(az=-48, el=56); earth(0); castle(); b = stone_((0, 0, 0), (.9, .85, .8)); hit = .55; p1 = Vector((IC[0] + 19.4 * math.cos(-1.02), IC[1] + 24.2 * math.sin(-1.02), 6.5)); p0 = p1 + Vector((10, -17, 5)); D_ = [stone_((0, 0, -90), (.2 + .05 * i,) * 3, i, 'rub') for i in range(7)]
    def step(t):
        q = (t - hit) * 5; b.location = p0.lerp(p1, min(max((t - .3) / (hit - .3), 0), 1)) + Vector((0, 0, 3 * math.sin(pi * min(max((t - .3) / (hit - .3), 0), 1)))) if q < 0 else p1 + Vector((8 * q, 1.5 * q, 2 * q - 9 * q * q)); b.rotation_euler = (t * 20, t * 14, 0)
        for i, o in enumerate(D_): o.location = p1 + Vector(((2 + i % 3) * q, -(1 + i % 4) * q, (3 + i % 2 * 2) * q - 9 * q * q)) if q > 0 else (0, 0, -90)
        s = .08 * math.exp(-max(q, 0) * 4) * math.sin(q * 60) if q > 0 else 0; cam(add(mix((18.5, -14.5, 6.0), (17.0, -14.0, 4.6), ss(t)), (0, 0, s)), (8, 1, 7.4), 22)
    return step, .15
@shot
def d3():                                                                          # донжон снизу: навесные бойницы
    day(az=-40, el=40); earth(0); castle(); R = random.Random(1); S1 = [(stone_((0, 0, -90), (.45, .4, .35), i), R.uniform(-.5, .5), .35 + .08 * i) for i in range(7)]; x, y = KEEP
    def step(t):
        for o, a, s in S1: q = (t - s) * 4; g = -.75 + a; o.location = (x + 8.6 * math.cos(g), y + 8.6 * math.sin(g), 21 - 12 * q * q) if q > 0 else (0, 0, -90); o.rotation_euler = (q * 3, q * 2, 0)
        cam(add(mix((x + 10.5, y - 13.5, 2.2), (x + 9, y - 14.5, 3.4), ss(t)), hand(t)), mix((x + 2, y - 2, 13), (x + 1, y - 2, 20), ss(t)), 22)
    return step, .3
@shot
def a1():                                                                          # место отрывка 2: башня крупно, трещина света
    dusk(); LIT[0] = .4; earth(100); castle(); lawn((8, -113), pi / 2, 1800); E = [hood(x, y, Hz(x, y), 1, a, tool=1) for x, y, a in ((-6, -92, .9), (-2, -93, 1.4), (3, -92.5, 1.9), (7, -91, 2.3), (0, -96, 1.5))]; lamp((0, -91, -3), 1500, (1, .45, .14), .5)
    def step(t):
        for i, e in enumerate(E): e.rotation_euler.y = .1 + .2 * abs(math.sin(t * 15 + i))
        cam(add(mix((8, -112, Hz(8, -112) + 3), (5.5, -107, Hz(5.5, -107) + 2.6), ss(t)), hand(t)), (0, -84, 4), 25)
    return step, .3
@shot
def s1():                                                                          # подкоп: крепи горят, передняя башня падает
    day(.6); earth(150); castle(front=False); pt = Vector((0, -80, 0)); R = random.Random(5); T_ = group(lambda: tower(0, 0, 5.4, WH + 4.5)); T_.location = pt; F_ = [ball_((R.uniform(-5, 5), -86 + R.uniform(-1, 2), -5), (.7, .7, 1.1), 'fire') for _ in range(14)]; lamp((0, -87, -3), 3500, (1, .4, .1), 1); DB = [(stone_((0, 0, -90), (R.uniform(.7, 1.7),) * 3, i), R.uniform(-9, 9), R.uniform(-14, 2), R.uniform(2, 13), R.uniform(0, .12)) for i in range(110)]; army_ = crowd(3, 8, -9, -101, torch=99); lawn((20, -119), 2.1, 1800); DU = [dust_(R.uniform(3, 6)) for _ in range(16)]; dp = [(R.uniform(-12, 12), R.uniform(-94, -74)) for _ in DU]
    def step(t):
        k = min(max((t - .34) / .40, 0), 1); T_.location = pt + Vector((0, -2.5 * k, -17 * k ** 2.0)); T_.rotation_euler = (.42 * k ** 1.5, .10 * k, 0)
        for o, x, y, z, d in DB: q = min(max((t - .50 - d) / .34, 0), 1); gz = Hz(x, -84 + y) + .5; o.location = (x * (.4 + .6 * q), -80 + y * q - 4 * q, max(z * (1 - q * q * 1.3) + gz * q, gz)) if q > 0 else (0, 0, -90); o.rotation_euler = (q * 5 + x, q * 4, y)
        for o, (x, y) in zip(DU, dp): q = max(t - .46, 0) * 2.2; o.location = (x * (1 + q * .5), y - 3 * q, -4 + 6 * q) if q > 0 else (0, 0, -190); o.scale = (2 + 5 * q ** .6,) * 3
        for i, o in enumerate(F_): o.scale = (.6 + .2 * math.sin(t * 60 + i * 2), .6, 1.0 + .5 * math.sin(t * 47 + i))
        s = .25 * math.exp(-max(t - .5, 0) * 8) * math.sin(t * 190) if t > .42 else 0; cam(add(mix((20, -119, 12), (17, -113, 10.5), ss(t)), (s * .4, 0, s)), (0, -82, 4.5 - 2 * k), 27)
    return step, .15
def dust_(s):                                                                      # клуб пыли: объём не считаем, мягкий прозрачный шар
    if 'dust' not in MT:
        m = bpy.data.materials.new('dust'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; o = next(x for x in N if x.type == 'OUTPUT_MATERIAL'); lw = N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .35; z = N.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 1.6; z.inputs['Detail'].default_value = 7; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Object'], z.inputs['Vector']); iv = N.new('ShaderNodeMath'); iv.operation = 'SUBTRACT'; iv.inputs[0].default_value = 1; L.new(lw.outputs[1], iv.inputs[1]); pw = N.new('ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 2.2; L.new(iv.outputs[0], pw.inputs[0]); mu = N.new('ShaderNodeMath'); mu.operation = 'MULTIPLY_ADD'; mu.inputs[2].default_value = -.10; mu.use_clamp = True; L.new(pw.outputs[0], mu.inputs[0]); L.new(z.outputs[0], mu.inputs[1]); d = N.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value = (.70, .64, .54, 1); t = N.new('ShaderNodeBsdfTransparent'); x = N.new('ShaderNodeMixShader'); L.new(mu.outputs[0], x.inputs[0]); L.new(t.outputs[0], x.inputs[1]); L.new(d.outputs[0], x.inputs[2]); L.new(x.outputs[0], o.inputs[0]); MT['dust'] = m
    o = ball_((0, 0, -190), (s,) * 3, 'dust'); o.visible_shadow = False; return o
@shot
def s2():                                                                          # ночь: лезут к окну часовни
    night(); LIT[0] = 1.; earth(60); castle(); x, y = -32.3, CH[1]; E = [hood(x - .25 * i, y + .5 * (i % 2) - .2, 0, 1, 0, .1) for i in range(4)]; lamp((-31, y, 9.5), 500, (1, .6, .25), .5); lamp((-38, y - 3, -2), 260, (.5, .65, 1), 1); k = MB(); k.box('win', (-31.6 - 1.35, y, 6.4), (.3, 1.4, 2.4)); k.box('dark', (-33.0, y + 3.2, 5.2), (.4, .9, 1.0)); k.box('wall', (-33.0, y, 7.9), (.6, 2.2, .4)); k.done(); rod((-33.4, y + .1, 6), (-34.9, y + .1, -5), .03, M('rope'))
    def step(t):
        for i, e in enumerate(E): z = -4.2 + 9.4 * ss(t + .24 * (1 - i) - .1, 0, 1.0) - 1.4 * i; e.location = (-34.0 - .13 * (6 - z), y + .1, max(z, Hz(-36 - i, y))); e.rotation_euler = (.06 * math.sin(t * 20 + i), .12, 0)
        cam(add(mix((-50, y - 9, 0), (-46, y - 8, 3.5), ss(t)), hand(t)), mix((-33, y, 3), (-33, y, 5.5), ss(t)), 26)
    return step, 1.1
@shot
def s3():                                                                          # последний рубеж: донжон в кольце факелов
    night(); LIT[0] = 1.; earth(60); castle(); R = random.Random(7)
    for i in range(46): a = R.uniform(-2.9, -.2); r = R.uniform(1.16, 1.36); x, y = IC[0] + IRX * r * 1.25 * math.cos(a), IC[1] + IRY * r * 1.18 * math.sin(a); hood(x, y, max(Hz(x, y), -.2), 1, math.atan2(IC[1] - y, IC[0] - x)); i % 3 == 0 and (rod((x, y, 1), (x, y, 2.5), .03, M('wood')), ball_((x, y, 2.6), (.1, .1, .2), 'fire')); i % 6 == 0 and lamp((x, y, 3), 700, (1, .45, .14), .4)
    def step(t): a = -1.9 + .45 * t; cam((52 * math.cos(a), 14 + 52 * math.sin(a), 30 - 5 * t), (-2, 16, 8), 26)
    return step, 1.0
@shot
def q1():                                                                          # закат над Сеной
    dusk(); LIT[0] = .6; earth(); castle()
    def step(t): a = -2.75 + .4 * t; r = 190 + 16 * t; cam((r * math.cos(a), -10 + r * math.sin(a), 48 + 14 * t), (-4, -8, -4), 28)
    return step, .3

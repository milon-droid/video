"""Планы «Химэдзи». SHOTS=scen.py; берёт людей, небо и помощников из Гайара; замок — tenshu.py, остальное — mesto.py. Проба: t.sh"""
_my = os.path.dirname(os.path.abspath(os.environ['SHOTS'])); _ga = _my + '/../../gaillard/src'; os.environ['SHOTS'] = _ga + '/shots3.py'; exec(open(_ga + '/shots3.py').read()); os.environ['SHOTS'] = _my + '/scen.py'
exec(open(_my + '/tenshu.py').read()); exec(open(_my + '/mesto.py').read()); exec(open(_my + '/lyudi2.py').read()); SH.clear()
polar = lambda a, r, z, c=(0, 0): (c[0] + r * math.cos(a), c[1] + r * math.sin(a), z)
@shot
def h1():                                                                          # Бесконечный замок: летим сквозь комнаты за бегущим героем
    sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True; sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.10, .045, .02, 1); bezkon(); T = model('tan1', 1.7, .1, 8.2, -1.1, pi); b = MB2(); b.box('sved', (0, 13, -1.5), (3.2, 26, .16)); [b.box('krasn', (s * 1.6, 13, -.55), (.1, 26, .1)) for s in (-1, 1)]; [b.box('krasn', (s * 1.6, i * 1.3, -1), (.1, .1, .95)) for s in (-1, 1) for i in range(20)]; b.done('most'); lamp((1.3, 5.6, 1.3), 520, (1, .88, .74), .6)
    def step(t): cam((.9, 2.6 + 1.6 * t, .55), (.1, 20, -.3), 19, roll=.10 + .22 * t)
    return step, -.35
@shot
def h2():                                                                          # Химэдзи весь: террасы, сакура, город
    day(.8, -60, 36); zamok(); mestnost()
    def step(t): cam(polar(-2.0 + .25 * t, 185 - 25 * t, 52), (-22, -8, 6), 30)
    return step, .3
@shot
def e1():                                                                          # готово: башня с южного двора
    day(.8, -60, 40); zamok(); mestnost(500, 60, 0); [derevo(x, y, 0, h, True) for x, y, h in ((-31, -30, 7), (24, -34, 7.5), (30, -20, 7), (-20, -44, 6.5), (3, -47, 5.5))]
    def step(t): cam(polar(-2.0 + .2 * t, 66, 3 + 5 * t), (-4, 0, 23), 26)
    return step, .3
@shot
def b1():                                                                          # каменный веер: самурай у подошвы смотрит вверх
    day(.8, -75, 40); mestnost(300, 0, 0); b = MB2(); osnova(b, 0, 0, 26.2, 20.2, 0, 14.9); b.done('os'); model('sam1', 1.8, -20.6, -17.0, 0, 0)
    def step(t): cam((-29 + t, -21, 1.1), (-14, -12, 7.0), 24)
    return step, .3
@shot
def b2():                                                                          # два столба и скелет
    day(.85, -120, 38); mestnost(300, 0, 0); b = MB2(); osnova(b, 0, 0, 26.2, 20.2, 0, 14.9); b.done('os'); karkas(2, 1).done('ka')
    def step(t): cam(polar(-1.9 + .3 * t, 56, 24), (0, 0, 21), 25)
    return step, .3
@shot
def b3():                                                                          # разрез: семь этажей
    day(.55, -120, 30); mestnost(300, 0, 0); razrez()
    def step(t): cam((-6 + 12 * t, -66, 28), (0, 0, 24.5), 27)
    return step, .4
@shot
def c1():                                                                          # рыба-оберег на коньке, внизу двор
    day(.8, -60, 36); zamok(); mestnost(900, 120, 420)
    def step(t): cam((-15.5 + t, -7.5, 48.4), (-5.5, .5, 45.2), 24)
    return step, .3
@shot
def w1():                                                                          # глазами врага: ворота, над ними башня
    day(.8, -60, 38); mats2(); zamok(z=9); b = ulica([((-9, -62), (-9, -40), 2.2), ((9, -62), (9, -40), 2.2)]); vorota(b, 0, -40, 0); b.q('pes', [(-60, -90, 0), (60, -90, 0), (60, 30, 0), (-60, 30, 0)], [(-60, -90), (60, -90), (60, 30), (-60, 30)]); b.done('ul'); [derevo(x, y, 0, h, True) for x, y, h in ((-13, -46, 7), (14, -50, 8))]
    def step(t): cam((1.6 - t, -66 + 8 * t, 1.7), (-1.0, -20, 11.5), 22)
    return step, .3
@shot
def w2():                                                                          # поворот: коридор уходит вбок, башня позади за стеной
    day(.8, -60, 38); mats2(); zamok(x=-64, y=2, z=4); b = ulica([((-40, -36), (30, -36), 2.6), ((-40, -43), (18, -43), 1.6), ((30, -36), (30, -70), 2.2), ((18, -43), (18, -70), 1.6)]); b.q('pes', [(-90, -120, 0), (90, -120, 0), (90, 60, 0), (-90, 60, 0)], [(-90, -120), (90, -120), (90, 60), (-90, 60)]); b.done('ul'); [derevo(x, y, 0, h, True) for x, y, h in ((-10, -47, 7), (4, -48, 7), (-19, -47, 6))]
    def step(t): cam((24 - 3 * t, -40.6, 1.7), (-20, -27, 9.5), 21)
    return step, .3
@shot
def w5():                                                                          # бойницы крупно
    day(.8, -60, 38); mats2(); b = ulica([((-20, 0), (20, 0), 1.1)]); b.q('pes', [(-60, -60, 0), (60, -60, 0), (60, 130, 0), (-60, 130, 0)], [(-60, -60), (60, -60), (60, 130), (-60, 130)]); b.done('ul'); zamok(x=-14, y=64, z=0); [derevo(x, y, 0, h, True) for x, y, h in ((-9, 7, 7), (7, 9, 8))]
    def step(t): cam((-4.8 + 2 * t, -3.6, 1.6), (.2, 0, 2.25), 24)
    return step, .3
@shot
def q2():                                                                          # 1945: ночь, город горит, замок стоит
    night(.12); sun(-70, 12, .9, (1, .36, .12), .2); zamok(); mestnost(900, 0, 0); R = random.Random(2); D = dom_(); fi = emi('ogon', (1, .30, .05), 14)
    for _ in range(420):
        x, y = round(R.uniform(-420, 420) / 14) * 14, round(R.uniform(-560, -175) / 10) * 10; o = link(bpy.data.objects.new('dm', D)); o.location = (x, y, HG(x, y) - 2 * R.random()); o.rotation_euler = (R.uniform(-.1, .1), 0, R.choice((0, pi / 2))); o.scale = (1, 1, R.uniform(.35, .9))
        if R.random() < .4: q = link(bpy.data.objects.new('f', mesh('fl', [(-3, 0, 0), (3, 0, 0), (1.2, 0, 4), (0, 0, 7), (-1.4, 0, 3.6)], [(0, 1, 2, 3, 4)], fi, False).data)); q.location = (x, y - 3, HG(x, y)); q.scale = (R.uniform(.5, 1.3),) * 3
    [lamp((x, y, 12), 260000, (1, .33, .08), 14) for x, y in ((-160, -240), (-20, -220), (120, -250), (-300, -300), (260, -330))]
    def step(t): cam(polar(1.9 + .2 * t, 150, 62), (0, -70, 0), 27)
    return step, .9
@shot
def k1():                                                                          # колодец Окику ночью
    night(.45); mats2(); zamok(x=-6, y=70); b = MB2(); b.q('pes', [(-60, -60, 0), (60, -60, 0), (60, 130, 0), (-60, 130, 0)], [(-60, -60), (60, -60), (60, 130), (-60, 130)]); b.done('p'); kolodec(); model('ghost', 1.75, 0, .1, -.22, 0); [cyl(-1.5 + i * .37, -1.35, .93, .15, .03, MT['shov']) for i in range(9)]; [derevo(x, y, 0, h, True) for x, y, h in ((-6, 7, 6), (7, 9, 7))]; lamp((2.6, -2.6, 2.2), 60, (.6, .8, 1), .3); model('fonar', 1.0, -3.2, -1, 0); lamp((-3.2, -1.3, .7), 45, (1, .55, .2), .2)
    def step(t): cam((1.3 - .6 * t, -4.4 + .8 * t, 1.35), (-.02, 0, 1.42), 30)
    return step, .15
@shot
def w4():                                                                          # лабиринт сверху: стены, ворота, повороты
    day(.8, -60, 40); zamok(); mestnost(900, 150, 0)
    def step(t): cam((-70 + 10 * t, -150, 150), (-45, -28, -8), 30)
    return step, .3
@shot
def w6():                                                                          # под стеной: люк открыт, летят камни
    day(.8, -75, 46); mats2(); bashnya(); b = MB2(); b.q('pes', [(-90, -90, 0), (90, -90, 0), (90, 60, 0), (-90, 60, 0)], [(-90, -90), (90, -90), (90, 60), (-90, 60)]); Z = 14.9
    for a in (-8, 0, 8): b.box('bel', (a, -10.9, Z + 1.6), (3.2, 1.9, 2.6)); b.box('temno', (a, -11, Z + .28), (2.7, 1.3, .06)); [b.box('derevo', (a, -11.9, Z - .35), (2.7, .1, 1.1))]
    b.done('lk'); R = random.Random(4); K = [(o, R.uniform(-1, 1), R.random(), R.choice((-8, 0, 0, 0, 8)), R.uniform(0, 6)) for o in [stone_((0, 0, 0), (R.uniform(.5, .9),) * 3, 0, 'rub') for _ in range(16)]]
    def step(t):
        for o, x, p, a, q in K: v = (p + t * 1.2) % 1; o.location = (a + x, -11.3 - 3.0 * v, Z - 16 * v * v); o.rotation_euler = (q + 5 * v, q, 3 * v)
        cam((3.2 - t, -17.5, 1.4), (-.6, -11, 13), 20)
    return step, .3
exec(open(_my + '/scen2.py').read())

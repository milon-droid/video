"""Объёмные иконки для окон: python3 ikon.py <папка png> [имена]"""
import bpy, sys, math
from mathutils import Vector
O = sys.argv[1]; pi = math.pi; C, S = math.cos, math.sin
def mat(col, r=.28, m=0, coat=.6):
    k = bpy.data.materials.new('m'); k.use_nodes = True; b = k.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m; b.inputs['Coat Weight'].default_value = coat; return k
def add(o, m, bev=.04, sub=0):
    o.data.materials.append(m)
    if bev: x = o.modifiers.new('b', 'BEVEL'); x.width = bev; x.segments = 5; x.limit_method = 'ANGLE'; x.angle_limit = .6
    if sub: x = o.modifiers.new('s', 'SUBSURF'); x.levels = x.render_levels = sub
    for p in o.data.polygons: p.use_smooth = True
    return o
def cyl(m, r, h, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, n=64, bev=.04): bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); return add(bpy.context.object, m, bev)
def box(m, s, loc=(0, 0, 0), rot=(0, 0, 0), bev=.07): bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False); return add(o, m, bev)
def sph(m, r, loc=(0, 0, 0), sc=(1, 1, 1)): bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=r, location=loc); o = bpy.context.object; o.scale = sc; return add(o, m, 0)
def tor(m, R, r, loc=(0, 0, 0), rot=(0, 0, 0)): bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, location=loc, rotation=rot); return add(bpy.context.object, m, 0)
def pl(m, P, d, y=0, bev=.05, at=(0, 0), rot=0):                                                # вытянутая фигура (вид спереди)
    n = len(P); P = [(x * C(rot) - z * S(rot) + at[0], x * S(rot) + z * C(rot) + at[1]) for x, z in P]; V = [(x, y - d / 2, z) for x, z in P] + [(x, y + d / 2, z) for x, z in P]; F = [tuple(range(n)), tuple(range(2 * n - 1, n - 1, -1))] + [(i, i + n, (i + 1) % n + n, (i + 1) % n) for i in range(n)]
    q = bpy.data.meshes.new('p'); q.from_pydata(V, [], F); o = bpy.data.objects.new('p', q); bpy.context.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); return add(o, m, bev)
GOLD = lambda: mat((1, .56, .10), .2, .9, .3); STEEL = lambda: mat((.55, .60, .68), .24, .9, .3); WOOD = lambda: mat((.36, .15, .05), .45); STONE = lambda c=(.74, .66, .52): mat(c, .6, 0, .15); RED = lambda: mat((.62, .02, .02), .15)
IR = lambda: mat((.05, .055, .07), .3, .6); BEL = lambda: mat((.90, .88, .82), .3); ROZ = lambda: mat((.95, .42, .52), .35); SIN = lambda: mat((.05, .16, .45), .25)
def mechi():                                                                       # две скрещённые катаны
    for s, y in ((-1, 0), (1, -.14)):
        a = s * .72; P = [(-.05, -.35), (.05, -.35), (.055, .6), (.02, 1.25), (-.05, 1.05), (-.055, .4)]; pl(STEEL(), P, .05, y, .015, (0, 0), a); f = lambda r: (r * -S(a), y, r * C(a)); cyl(GOLD(), .17, .06, f(-.38), (0, -a, 0)); cyl(RED(), .075, .62, f(-.74), (0, -a, 0)); [cyl(GOLD(), .082, .04, f(-.55 - .12 * i), (0, -a, 0)) for i in range(4)]
def kabuto():                                                                      # шлем полководца с рогами
    r = RED(); g = GOLD(); sph(IR(), .72, (0, 0, .15), (1, 1, .86)); [tor(IR(), .80 + .09 * i, .10, (0, .06, -.05 - .17 * i)) for i in range(3)]; [cyl(g, .025, .80, (0, 0, 0), (0, 0, 0)) for _ in ()]; pl(r, [(-.62, -.02), (.62, -.02), (.52, .20), (-.52, .20)], .12, -.68, .04); [pl(g, [(s * .10, .22), (s * .55, .55), (s * .78, 1.25), (s * .62, 1.22), (s * .38, .72), (s * .06, .48)], .06, -.70, .02) for s in (-1, 1)]; cyl(g, .17, .10, (0, -.76, .30), (pi / 2, 0, 0)); sph(g, .10, (0, 0, .80))
def veer():                                                                        # раскрытый веер с солнцем
    n = 11
    for i in range(n): a = -1.15 + 2.3 * i / (n - 1); d = .115; pl(BEL() if i % 2 else mat((.96, .80, .55), .4), [(.35 * S(a - d), .35 * C(a - d)), (1.45 * S(a - d), 1.45 * C(a - d)), (1.45 * S(a + d), 1.45 * C(a + d)), (.35 * S(a + d), .35 * C(a + d))], .05, -.02 * (i % 2), .01, (0, -.75)); o = cyl(WOOD(), .025, .6, (.3 * S(a), .03, -.75 + .3 * C(a)), (0, a, 0))
    cyl(RED(), .33, .05, (0, -.08, .22), (pi / 2, 0, 0)); sph(GOLD(), .09, (0, -.06, -.75))
def tori():                                                                        # ворота-тории
    r = mat((.78, .07, .02), .25); k = IR(); [cyl(r, .13, 1.9, (s * .62, 0, -.10)) for s in (-1, 1)]; [cyl(k, .17, .2, (s * .62, 0, -1.0)) for s in (-1, 1)]; box(r, (1.75, .16, .15), (0, 0, .48)); pl(r, [(-1.05, .92), (0, .86), (1.05, .92), (1.10, 1.06), (0, .99), (-1.10, 1.06)], .24, 0, .03); pl(k, [(-1.12, 1.06), (0, .99), (1.12, 1.06), (1.18, 1.20), (0, 1.12), (-1.18, 1.20)], .34, 0, .03); box(GOLD(), (.24, .12, .32), (0, -.05, .70))
def bashnya():                                                                     # старая трёхъярусная башня
    b = BEL(); k = mat((.16, .20, .28), .35); box(STONE(), (1.55, 1.3, .35), (0, 0, -1.0))
    for i, (w, z) in enumerate(((1.25, -.60), (.98, -.02), (.70, .52))): box(b, (w, w * .8, .46), (0, 0, z)); [box(IR(), (.09, .03, .20), (x * w * .3, -w * .4 - .01, z)) for x in (-1, 0, 1)]; bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=(w + .5) * .72, radius2=(w - .1) * .5 if i < 2 else .12, depth=.24 if i < 2 else .42, location=(0, 0, z + (.33 if i < 2 else .42)), rotation=(0, 0, pi / 4)); add(bpy.context.object, k, .02)
    sph(GOLD(), .08, (0, 0, 1.20))
def brevno():                                                                      # два столба-бревна
    for x, z, y in ((-.36, -.05, 0), (.36, .08, .12)): cyl(WOOD(), .30, 2.2, (x, y, z)); cyl(mat((.86, .62, .34), .5), .31, .08, (x, y, z + 1.12)); [tor(mat((.62, .36, .16), .5), r, .015, (x, y, z + 1.165)) for r in (.08, .16, .24)]; [tor(IR(), .31, .035, (x, y, z + q)) for q in (-.6, .5)]
def ryba():                                                                        # сятихоко: хвост вверх
    g = GOLD(); d = mat((.80, .38, .05), .25, .9, .3); n = 15; X = lambda u: (-.55 + 1.0 * S(u * pi * .72) * .9, -.78 + 1.35 * u ** 1.05)
    for i in range(n): u = i / (n - 1); x, z = X(u); sph(g if i % 2 else d, .40 * (1 - u) ** .7 + .08, (x, 0, z), (1, .8, .9))
    x, z = X(1); [pl(g, [(0, 0), (.16, .30), (.10, .72), (-.10, .72), (-.16, .30)], .07, 0, .03, (x, z), a) for a in (-.75, 0, .75)]; [pl(d, [(0, 0), (.5, .16), (.55, -.05), (.1, -.22)], .06, s * .30, .02, (X(.25)[0] + .1, X(.25)[1]), .3) for s in (-1, 1)]; [sph(mat((.95, .95, .9), .1), .10, (-.80, s * .22, -.65)) for s in (-1, 1)]; [sph(mat((.02, .02, .02), .1), .055, (-.88, s * .26 - .03, -.62)) for s in (-1, 1)]; pl(RED(), [(-1.08, -.92), (-.72, -.82), (-.72, -.98)], .3, 0, .02)
def caplya():                                                                      # белая цапля
    b = BEL(); k = IR(); sph(b, .55, (.10, 0, -.10), (1.15, .75, .62)); pl(b, [(.3, .15), (1.15, -.30), (.95, -.42), (.1, -.25)], .3, 0, .06)
    for i in range(12): u = i / 11; sph(b, .20 - .09 * u, (-.38 - .28 * S(u * pi * 1.15), 0, .05 + 1.0 * u))
    sph(b, .19, (-.30, 0, 1.12), (1.15, .9, .9)); pl(mat((.95, .55, .05), .3), [(-.46, 1.17), (-1.05, 1.02), (-.46, 1.04)], .08, 0, .02); sph(k, .04, (-.38, -.16, 1.16)); pl(k, [(-.20, 1.24), (.30, 1.02), (.25, .98), (-.20, 1.14)], .05, 0, .01); [cyl(k, .035, .85, (x, y, -.85)) for x, y in ((0, -.1), (.22, .1))]
def biwa():                                                                        # лютня-бива Накимэ
    w = mat((.50, .16, .04), .2); a = .5; P = [(.62 * S(t) * (1 - .35 * (1 + C(t)) / 2), -.45 + .85 * -C(t) * -1 if 0 else -.45 - .75 * -C(t)) for t in [2 * pi * i / 40 for i in range(40)]]; pl(w, P, .3, 0, .08, (0, 0), a); f = lambda x, z: (x * C(a) - z * S(a), x * S(a) + z * C(a)); q = f(0, .80); box(WOOD(), (.15, .16, 1.2), (q[0], 0, q[1]), (0, -a, 0), .04); q = f(0, -.72); box(IR(), (.5, .1, .08), (q[0], -.17, q[1]), (0, -a, 0), .02); q = f(0, 1.42); box(IR(), (.34, .14, .14), (q[0], .05, q[1]), (0, -a, 0), .04)
    [(lambda q: cyl(BEL(), .012, 2.0, (q[0], -.20, q[1]), (0, -a, 0), bev=0))(f(-.09 + .06 * i, .32)) for i in range(4)]; [(lambda q: cyl(GOLD(), .10, .04, (q[0], -.17, q[1]), (pi / 2, 0, 0)))(f(s * .28, -.25)) for s in (-1, 1)]
def cvetok():                                                                      # цветок сакуры
    for i in range(5): a = 2 * pi * i / 5; pl(ROZ(), [(-.10, .12), (-.46, .62), (-.34, 1.05), (-.10, 1.12), (0, 1.0), (.10, 1.12), (.34, 1.05), (.46, .62), (.10, .12)], .12, .03 * (i % 2), .05, (0, 0), a)
    sph(mat((.98, .75, .82), .4), .20, (0, -.10, 0), (1, .5, 1)); [(cyl(GOLD(), .015, .34, (.24 * S(t), -.12, .24 * C(t)), (0, t, 0), bev=0), sph(GOLD(), .05, (.42 * S(t), -.14, .42 * C(t)))) for t in [2 * pi * i / 10 for i in range(10)]]
def zont():                                                                        # бумажный зонт
    n = 16; r = mat((.80, .06, .05), .4); w = mat((.95, .88, .75), .5)
    for i in range(n): a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; q = bpy.data.meshes.new('q'); q.from_pydata([(0, 0, .85), (1.15 * C(a), 1.15 * S(a), .25), (1.15 * C(b), 1.15 * S(b), .25)], [], [(0, 1, 2)]); o = bpy.data.objects.new('q', q); bpy.context.collection.objects.link(o); o.data.materials.append(w if i % 4 == 0 else r); x = o.modifiers.new('s', 'SOLIDIFY'); x.thickness = .03
    cyl(WOOD(), .045, 1.9, (0, 0, -.12)); sph(IR(), .09, (0, 0, .88)); cyl(IR(), .07, .3, (0, 0, -.98))
def fonar():                                                                       # бумажный фонарь
    b = mat((1, .62, .22), .5); b.node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value = (1, .42, .10, 1); b.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .9; sph(b, .72, (0, 0, 0), (1, 1, 1.12)); [tor(IR(), .72 * (1 - (z / .82) ** 2) ** .5 + .01, .014, (0, 0, z)) for z in (-.6, -.4, -.2, 0, .2, .4, .6)]; [cyl(IR(), .36, .13, (0, 0, s * .80)) for s in (-1, 1)]; tor(GOLD(), .16, .03, (0, 0, 1.0), (pi / 2, 0, 0)); cyl(RED(), .05, .45, (0, 0, -1.08))
def samolet():                                                                     # бомбардировщик сверху-сбоку
    m = mat((.42, .47, .52), .3, .5); sph(m, .30, (0, 0, 0), (4.0, 1, 1)); pl(m, [(-.35, -1.25), (.10, -1.25), (.35, 0), (.10, 1.25), (-.35, 1.25), (-.25, 0)], .08, 0, .03); pl(m, [(-1.1, -.42), (-.85, -.42), (-.72, 0), (-.85, .42), (-1.1, .42)], .07, 0, .02); [cyl(m, .12, .5, (.18, 0, z), (0, pi / 2, 0)) for z in (-.8, -.45, .45, .8)]; [cyl(IR(), .22, .02, (.47, 0, z), (0, pi / 2, 0)) for z in (-.8, -.45, .45, .8)]; sph(mat((.15, .30, .45), .05), .2, (.95, -.1, .05), (1, .9, .8))
def molot(): cyl(WOOD(), .10, 1.9, (-.80, 0, -.20), (0, .55, 0)); box(WOOD(), (1.15, .5, .5), (-.32, 0, .58), (0, .55, 0), .08); [box(IR(), (.10, .54, .54), (-.32 + x * C(.55), 0, .58 - x * S(.55)), (0, .55, 0), .03) for x in (-.42, .42)]
def flag():                                                                        # боевой стяг нобори
    cyl(WOOD(), .05, 2.5, (-.45, 0, 0)); cyl(WOOD(), .04, .95, (0, 0, 1.12), (0, pi / 2, 0)); pl(RED(), [(-.42, 1.08), (.45, 1.08), (.45, -.75), (-.42, -.75)], .05, 0, .01); cyl(BEL(), .30, .05, (.02, -.05, .55), (pi / 2, 0, 0)); [cyl(RED(), .10, .07, (.02 + .14 * S(a), -.06, .55 + .14 * C(a)), (pi / 2, 0, 0)) for a in (0, 2.09, 4.19)]; sph(GOLD(), .09, (-.45, 0, 1.28))
def tadzh():                                                                       # Тадж-Махал
    b = BEL(); k = mat((.45, .42, .46), .5); box(b, (2.5, 2.0, .14), (0, 0, -.78)); box(b, (1.35, 1.2, 1.0), (0, 0, -.2)); box(b, (.52, .1, 1.18), (0, -.62, -.12)); pl(k, [(-.18, -.7), (.18, -.7), (.18, .05), (0, .28), (-.18, .05)], .06, -.68, .02); [pl(k, [(-.09, -.12), (.09, -.12), (.09, .10), (0, .20), (-.09, .10)], .05, -.61, .01, (s * .45, z)) for s in (-1, 1) for z in (-.45, .02)]; cyl(b, .40, .22, (0, 0, .40)); sph(b, .50, (0, 0, .78), (1, 1, 1.05)); bpy.ops.mesh.primitive_cone_add(radius1=.24, radius2=0, depth=.4, location=(0, 0, 1.38)); add(bpy.context.object, b, 0); cyl(GOLD(), .02, .3, (0, 0, 1.6)); [sph(b, .17, (s * .48, y, .48)) for s in (-1, 1) for y in (-.4, .4)]; [(cyl(b, .085, 1.55, (s * 1.12, y, 0), r2=.065), cyl(b, .12, .05, (s * 1.12, y, .45)), sph(b, .10, (s * 1.12, y, .86))) for s in (-1, 1) for y in (-.85, .85)]
def parf():                                                                        # Парфенон
    b = mat((.93, .80, .60), .5); [box(b, (2.5 - .16 * i, 1.6 - .16 * i, .12), (0, 0, -.95 + .12 * i), bev=.02) for i in range(3)]; [cyl(b, .115, 1.05, (-.96 + i * .32, y, -.12), r2=.095, n=20) for i in range(7) for y in (-.58, .58)]; [cyl(b, .115, 1.05, (s * .96, y, -.12), r2=.095, n=20) for s in (-1, 1) for y in (-.2, .2)]; box(b, (2.2, 1.45, .2), (0, 0, .50), bev=.03); box(SIN(), (2.22, 1.47, .06), (0, 0, .50), bev=.01); pl(b, [(-1.18, .60), (1.18, .60), (0, 1.12)], 1.5, 0, .03); pl(mat((.75, .16, .06), .4), [(-.80, .67), (.80, .67), (0, 1.0)], .06, -.76, .01)
def stoun():                                                                       # Стоунхендж
    s = STONE((.55, .56, .56)); import random; R = random.Random(2); cyl(mat((.20, .42, .10), .8, 0, 0), 1.35, .16, (0, 0, -.82), bev=.05); n = 9
    for i in range(n): a = 2 * pi * i / n + .2; box(s, (.34, .22, 1.05 + R.uniform(-.06, .04)), (1.05 * C(a), 1.05 * S(a), -.24), (0, 0, a + pi / 2), .06)
    for i in (1, 2, 3, 5, 6, 7): a = 2 * pi * (i + .5) / n + .2; box(s, (.82, .26, .2), (1.0 * C(a), 1.0 * S(a), .38), (0, 0, a + pi / 2), .05)
    [box(s, (.30, .25, 1.35), (x, .1, -.1), bev=.06) for x in (-.26, .26)]; box(s, (.95, .3, .22), (0, .1, .68), bev=.05)
I = {k: v for k, v in list(globals().items()) if k in 'mechi kabuto veer tori bashnya brevno ryba caplya biwa cvetok zont fonar samolet molot flag tadzh parf stoun'.split()}
def lil(m, k, at, y, d=.10):                                                    # геральдическая лилия
    P = [(0, 1.0), (.20, .62), (.13, .22), (.32, .30), (.42, .52), (.62, .50), (.66, .24), (.46, .02), (.16, -.02), (.16, -.14), (.30, -.42), (0, -.62)]; P = P + [(-x, z) for x, z in P[-2:0:-1]]; pl(m, [(x * k, z * k) for x, z in P], d, y, .02, at); pl(m, [(-.34 * k, .02 * k), (.34 * k, .02 * k), (.34 * k, -.12 * k), (-.34 * k, -.12 * k)], d * 1.5, y, .02, at)
def korona2():                                                                  # французская: синий бархат, лилии, жемчуг
    g = GOLD(); s_ = mat((.015, .06, .50), .55, 0, .2); cyl(g, .86, .36, (0, 0, -.52), bev=.02); tor(g, .86, .07, (0, 0, -.34)); tor(g, .86, .08, (0, 0, -.70)); sph(s_, .80, (0, 0, -.30), (1, 1, 1.12)); w = mat((.96, .95, .90), .12)
    for a in (.62, -.62, 0): o = tor(g, .84, .055, (0, 0, -.28), (pi / 2, 0, a + pi / 2)); o.scale = (1, 1.10, 1)
    for x, y, z, k in ((0, -.92, -.02, .50), (-.68, -.60, -.02, .42), (.68, -.60, -.02, .42)): lil(g, k, (x, z), y)
    lil(g, .46, (0, .92), 0, .14); [sph(w, .075, (.90 * C(a), .90 * S(a), -.52)) for a in [i / 14 * 2 * pi for i in range(14)]]
def luk():                                                                      # лук с натянутой стрелой
    w = mat((.40, .15, .045), .35); r = 1.12; A = [i / 26 * 2.3 - 1.15 for i in range(27)]; q = .62; rt = lambda x, z: (x * C(q) + z * S(q), 0, -x * S(q) + z * C(q)); P = [rt(r * C(a) - .62 + .22 * (abs(a) > .95) * (abs(a) - .95) * 2, r * S(a) * 1.02) for a in A]
    for i, (a, b) in enumerate(zip(P, P[1:])): v = Vector(b) - Vector(a); k = .105 - .055 * abs(A[i]) / 1.15; cyl(w, k, v.length * 1.25, (Vector(a) + Vector(b)) / 2, v.to_track_quat('Z', 'Y').to_euler(), bev=0)
    [sph(w, .10, p) for p in (P[0], P[-1])]; n = Vector(rt(-.86, 0)); t = mat((.95, .90, .78), .5)
    for e in (P[0], P[-1]): v = n - Vector(e); cyl(t, .022, v.length, (n + Vector(e)) / 2, v.to_track_quat('Z', 'Y').to_euler(), bev=0)
    b = Vector(rt(1.05, 0)); v = b - n; cyl(mat((.70, .40, .16), .4), .045, v.length, (n + b) / 2 + Vector((0, -.06, 0)), v.to_track_quat('Z', 'Y').to_euler(), bev=0); cyl(STEEL(), .16, .42, b + Vector((0, -.06, 0)) + v.normalized() * .15, v.to_track_quat('Z', 'Y').to_euler(), .01, 4, .02); m = Vector(rt(.50, 0)); cyl(RED(), .125, .34, m, (0, q, 0))
    d = v.normalized(); u = Vector(rt(0, 1)); [pl(RED(), [(c.x, c.z) for c in (n + d * .06, n + d * .06 + u * s_ * .20, n + d * .36 + u * s_ * .20, n + d * .50)], .05, -.06, .01) for s_ in (-1, 1)]
def foto():                                                                     # старинный фотоаппарат: «это реальное фото»
    d = mat((.30, .11, .035), .35); k = mat((.03, .03, .035), .4); g = GOLD(); box(d, (1.9, .8, 1.25), (0, 0, -.18), bev=.08); box(k, (1.96, .55, .62), (0, 0, -.18), bev=.05); box(d, (.72, .6, .28), (0, 0, .55), bev=.06); cyl(g, .56, .30, (0, -.48, -.18), (pi / 2, 0, 0)); cyl(k, .46, .40, (0, -.56, -.18), (pi / 2, 0, 0)); sph(mat((.05, .20, .55), .03, 0, 1), .37, (0, -.66, -.18), (1, .45, 1)); sph(mat((1, 1, 1), .1), .07, (-.13, -.84, -.02)); cyl(g, .13, .16, (.70, 0, .53)); cyl(mat((.95, .9, .75), .1), .12, .12, (-.68, -.42, .28), (pi / 2, 0, 0)); [sph(g, .06, (x, -.42, z)) for x in (-.84, .84) for z in (-.68, )]
I.update(korona2=korona2, luk=luk, foto=foto)
for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else I):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; I[n](); e = bpy.data.objects.new('e', None); sc.collection.objects.link(e); e.location.x = .35 if n == 'molot' else 0
    for o in list(sc.objects):
        if o is not e: o.parent = e
    e.rotation_euler = (0, 0, -.42)
    TURN = n in ('tadzh', 'parf', 'stoun')
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; g = w.node_tree.nodes['Background']; g.inputs[0].default_value = (.75, .85, 1, 1); g.inputs[1].default_value = .55
    for en, sz, p, c in ((420, 2.5, (-3, -4, 4), (1, .95, .88)), (260, 1.2, (4, 1, 3), (.8, .9, 1)), (120, 4, (2, -5, -1), (1, .9, .8))):
        l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = en; l.data.size = sz; l.data.color = c; l.location = p; l.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
    c = bpy.data.cameras.new('c'); K = bpy.data.objects.new('c', c); sc.collection.objects.link(K); sc.camera = K; c.lens = 70; K.location = (0, -6.2, 1.7); K.rotation_euler = (-Vector(K.location)).to_track_quat('-Z', 'Y').to_euler(); sc.view_settings.view_transform = 'Standard'
    r = sc.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2; sc.cycles.samples = 24; sc.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x = r.resolution_y = 420; r.filepath = f'{O}/{n}.png'; TURN or bpy.ops.render.render(write_still=True)
    if n == 'tadzh': e.scale = (.88,) * 3
    for i in range(13 if TURN else 0): e.rotation_euler = (0, 0, -.75 + .10 * i); r.filepath = f'{O}/{n}/{i:02d}.png'; bpy.ops.render.render(write_still=True)

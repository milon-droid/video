"""Объёмные иконки «Побега» для окон: python3 ikon.py <папка png> [имена]"""
import bpy, sys, math, os
from mathutils import Vector, Matrix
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
def foto():                                                                     # старинный фотоаппарат: «это реальное фото»
    d = mat((.30, .11, .035), .35); k = mat((.03, .03, .035), .4); g = GOLD(); box(d, (1.9, .8, 1.25), (0, 0, -.18), bev=.08); box(k, (1.96, .55, .62), (0, 0, -.18), bev=.05); box(d, (.72, .6, .28), (0, 0, .55), bev=.06); cyl(g, .56, .30, (0, -.48, -.18), (pi / 2, 0, 0)); cyl(k, .46, .40, (0, -.56, -.18), (pi / 2, 0, 0)); sph(mat((.05, .20, .55), .03, 0, 1), .37, (0, -.66, -.18), (1, .45, 1)); sph(mat((1, 1, 1), .1), .07, (-.13, -.84, -.02)); cyl(g, .13, .16, (.70, 0, .53)); cyl(mat((.95, .9, .75), .1), .12, .12, (-.68, -.42, .28), (pi / 2, 0, 0)); [sph(g, .06, (x, -.42, z)) for x in (-.84, .84) for z in (-.68, )]
def molot(): cyl(WOOD(), .10, 1.9, (-.80, 0, -.20), (0, .55, 0)); box(WOOD(), (1.15, .5, .5), (-.32, 0, .58), (0, .55, 0), .08); [box(IR(), (.10, .54, .54), (-.32 + x * C(.55), 0, .58 - x * S(.55)), (0, .55, 0), .03) for x in (-.42, .42)]
PAP = lambda: mat((.93, .84, .64), .5); KZH = lambda: mat((.30, .11, .035), .35); MED = lambda: mat((.72, .30, .10), .22, .9, .3)
def konvert():                                                                     # письмо из Хогвартса с печатью
    p = PAP(); box(p, (1.9, .10, 1.25), (0, 0, 0), bev=.04); d = mat((.80, .69, .48), .5); pl(d, [(-.93, .60), (.93, .60), (0, -.10)], .05, -.07, .02); [box(d, (1.1, .02, .02), (s * .47, -.06, -.30), (0, s * .62, 0), .005) for s in (-1, 1)]; r = RED(); cyl(r, .27, .10, (0, -.12, -.02), (pi / 2, 0, 0)); [sph(r, .09, (.26 * C(i * .7), -.12, -.02 + .26 * S(i * .7)), (1, .5, 1)) for i in range(9)]; pl(GOLD(), [(-.10, -.12), (-.10, .12), (-.04, .12), (-.04, .03), (.04, .03), (.04, .12), (.10, .12), (.10, -.12), (.04, -.12), (.04, -.03), (-.04, -.03), (-.04, -.12)], .05, -.18, .005, (0, -.02))
def kruzhka():                                                                     # кружка эля
    w = WOOD(); n = 12
    for i in range(n): a = 2 * pi * i / n; box(w, (.34, .12, 1.35), (.62 * C(a), .62 * S(a), -.15), (0, 0, a + pi / 2), .04)
    [tor(IR(), .66, .05, (0, 0, z)) for z in (-.6, .25)]; tor(w, .36, .09, (.95, 0, -.15), (pi / 2, 0, 0)); f = mat((1, .97, .88), .6); [sph(f, r, (x, y, z)) for x, y, z, r in ((0, 0, .55, .5), (.35, -.25, .60, .27), (-.35, -.22, .62, .30), (.02, -.45, .58, .26), (-.45, .2, .56, .27), (.4, .25, .6, .26), (-.42, -.48, .38, .15))]
def olovo():                                                                       # тележка с рудой
    k = IR(); pl(k, [(-.95, .35), (.95, .35), (.68, -.55), (-.68, -.55)], 1.0, 0, .06); [cyl(STEEL(), .27, .10, (x, y, -.75), (pi / 2, 0, 0)) for x in (-.42, .42) for y in (-.55, .5)]; m = mat((.62, .68, .76), .15, .85); import random; R = random.Random(3)
    for i in range(16): o = sph(m if i % 2 else STONE((.36, .30, .26)), R.uniform(.18, .30), (R.uniform(-.68, .68), R.uniform(-.32, .30), .42 + R.uniform(0, .22)), (1, .8, .75)); o.rotation_euler = (R.uniform(0, 3), R.uniform(0, 3), 0); o.modifiers.clear(); [setattr(p, 'use_smooth', False) for p in o.data.polygons]; d = o.modifiers.new('d', 'DECIMATE'); d.ratio = .05
def ugli():                                                                        # лопата с горящими углями
    a = -.62; f = lambda x, z: (x * C(a) + z * S(a), 0, -x * S(a) + z * C(a)); cyl(WOOD(), .07, 1.7, f(0, .62), (0, a, 0)); cyl(WOOD(), .07, .5, f(0, 1.46), (0, a + pi / 2, 0)); pl(STEEL(), [(-.42, .0), (.42, .0), (.42, -.75), (0, -.95), (-.42, -.75)], .10, 0, .04, (0, 0), -a); e = mat((1, .25, .03), .5); b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .16, .01, 1); b.inputs['Emission Strength'].default_value = 2.2; import random; R = random.Random(1)
    for i in range(20): q = f(R.uniform(-.34, .34), R.uniform(-.78, -.08)); sph(e if i % 3 else IR(), R.uniform(.09, .17), (q[0], -.15 - R.uniform(0, .14), q[2]), (1, .8, .85))
def koster():                                                                      # очаг: дрова и пламя
    w = WOOD(); [cyl(w, .13, 1.6, (0, .1 * s, -.72 + .06 * i), (pi / 2 * 0, pi / 2, s * .5)) for i, s in enumerate((-1, 1))]
    for k, col, st, y in ((1., (1, .22, .02), 1.0, .05), (.70, (1, .50, .04), 1.5, -.18), (.42, (1, .85, .30), 2.2, -.36)):
        e = mat(col, .5); b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = st * .7; P = [(-.35, 0), (-.62, .35), (-.55, .85), (-.36, 1.15), (-.30, .85), (-.05, 1.35), (.05, 1.80), (.30, 1.25), (.36, .90), (.52, 1.15), (.62, .60), (.40, .05)]; pl(e, [(x * k, z * k - .62) for x, z in P], .24, y, .10)
    [sph(STONE((.42, .42, .44)), .2, (.85 * C(a), .55 * S(a), -.85), (1.2, 1, .8)) for a in [pi + i * pi / 6 for i in range(7)]]
def yakor():
    s = STEEL(); g = GOLD(); cyl(s, .10, 1.7, (0, 0, -.05)); cyl(g, .085, 1.05, (0, 0, .55), (0, pi / 2, 0)); [sph(g, .13, (x, 0, .55)) for x in (-.55, .55)]; tor(g, .22, .065, (0, 0, 1.0), (pi / 2, 0, 0)); n = 18; [sph(s, .115, (.85 * C(a), 0, -.18 + .85 * S(a))) for a in [pi + .28 + (pi - .56) * i / 40 for i in range(41)]]; [pl(s, [(-.24, 0), (.24, 0), (0, .42)], .14, 0, .03, (q * .84, -.42), -q * .25) for q in (-1, 1)]
def parohod():                                                                     # лайнер с трубами
    k = IR(); b = BEL(); pl(k, [(-1.25, .05), (1.32, .12), (1.10, -.48), (-1.05, -.48)], .62, 0, .06); pl(RED(), [(-1.06, -.46), (1.10, -.46), (1.05, -.62), (-1.0, -.62)], .58, 0, .04); box(b, (1.7, .46, .22), (0, 0, .18), bev=.04); box(b, (1.25, .38, .20), (-.02, 0, .38), bev=.04); [sph(GOLD(), .045, (-.72 + .2 * i, -.24, .18)) for i in range(8)]
    for x in (-.32, .30): cyl(mat((.85, .48, .16), .3), .15, .62, (x, 0, .78), (0, -.12, 0)); cyl(k, .155, .16, (x - .04, 0, 1.06), (0, -.12, 0))
    [cyl(WOOD(), .025, 1.2, (x, 0, .7)) for x in (-1.0, 1.0)]
def vesla():                                                                       # спасательный круг и вёсла
    w = mat((.62, .34, .14), .35)
    for s, y in ((-1, .16), (1, .26)): a = s * .72; f = lambda z: (z * S(a), y, z * C(a)); cyl(w, .055, 2.0, f(-.15), (0, a, 0)); pl(BEL(), [(-.16, .72), (.16, .72), (.13, 1.32), (-.13, 1.32)], .07, y, .03, (0, 0), -a)
    n = 24; [(lambda a, c: (sph(c, .205, (.62 * C(a), -.05, .62 * S(a)))))(2 * pi * i / 72, RED() if (i // 9) % 2 else BEL()) for i in range(72)]
def dinamit():
    r = RED(); [cyl(r, .21, 1.35, (x, y, -.15)) for x, y in ((-.42, 0), (0, -.08), (.42, 0), (-.21, .34), (.21, .34))]; [cyl(mat((.85, .72, .5), .5), .15, .03, (x, y, .54)) for x, y in ((-.42, 0), (0, -.08), (.42, 0))]; [tor(IR(), .50, .055, (0, .10, z)) for z in (-.5, .15)]; [sph(PAP(), .04, (.02 + .30 * S(i / 9), -.08, .55 + .062 * i)) for i in range(12)]; e = mat((1, .7, .1), .5); b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .55, .05, 1); b.inputs['Emission Strength'].default_value = 3; q = (.32, -.10, 1.30); [pl(e, [(-.05, 0), (.05, 0), (0, .34)], .05, q[1], .01, (q[0], q[2]), 2 * pi * i / 9) for i in range(9)]
def kompas():
    g = MED(); cyl(g, .95, .28, (0, 0, 0), (pi / 2, 0, 0)); cyl(PAP(), .80, .06, (0, -.14, 0), (pi / 2, 0, 0)); tor(GOLD(), .84, .06, (0, -.15, 0), (pi / 2, 0, 0)); [box(IR(), (.04, .03, .14), (.66 * S(a), -.18, .66 * C(a)), (0, a, 0), .005) for a in [i * pi / 4 for i in range(8)]]; pl(RED(), [(-.11, 0), (.11, 0), (0, .60)], .05, -.21, .01, (0, 0), -.6); pl(IR(), [(-.11, 0), (.11, 0), (0, -.60)], .05, -.21, .01, (0, 0), -.6); sph(GOLD(), .08, (0, -.24, 0)); tor(GOLD(), .17, .05, (0, 0, 1.13), (pi / 2, 0, 0))
def pushka():                                                                      # корабельная пушка
    k = IR(); a = -.12; cyl(k, .30, 1.75, (.10, 0, .20), (0, pi / 2 + a, 0), .20); tor(k, .235, .06, (.95, 0, .30), (0, pi / 2, 0)); sph(k, .30, (-.76, 0, .09)); sph(k, .10, (-1.08, 0, .06)); w = WOOD(); [pl(w, [(-.85, -.72), (.62, -.72), (.62, -.10), (.25, -.05), (-.15, -.28), (-.85, -.35)], .14, y, .03) for y in (-.34, .34)]; [cyl(mat((.45, .20, .08), .4), .22, .16, (x, y, -.76), (pi / 2, 0, 0)) for x in (-.58, .38) for y in (-.50, .50)]; [sph(k, .19, (.95 + x, -.35, -.80 + z)) for x, z in ((0, 0), (.36, 0), (.18, .30))]
def kolokol():                                                                     # судовой колокол
    g = GOLD(); n = 22
    for i in range(n): u = i / (n - 1); r = .26 + .20 * u + .36 * u ** 4; cyl(g, r + .02, .085, (0, 0, .62 - 1.25 * u), (0, 0, 0), r, 48, 0)
    sph(g, .30, (0, 0, .62), (1, 1, .7)); tor(g, .80, .055, (0, 0, -.66)); tor(MED(), .16, .06, (0, 0, .96), (pi / 2, 0, 0)); sph(IR(), .17, (0, 0, -.80)); tor(MED(), .42, .025, (0, 0, .12))
def cherep():
    b = mat((.88, .84, .72), .45); k = mat((.015, .015, .02), .6); sph(b, .82, (0, .05, .28), (1, 1.05, .95)); box(b, (.95, .8, .55), (0, -.15, -.45), bev=.16); [sph(k, .23, (s * .32, -.70, .16), (1, .5, 1.05)) for s in (-1, 1)]; pl(k, [(-.10, -.20), (.10, -.20), (0, .04)], .16, -.76, .02); [box(b, (.15, .12, .24), (-.35 + .175 * i, -.56, -.72), bev=.04) for i in range(5)]; [box(k, (.02, .06, .20), (-.26 + .175 * i, -.60, -.62), bev=.004) for i in range(4)]
def cirkul():                                                                      # чертёж и циркуль
    pl(mat((.10, .30, .62), .5), [(-1.05, -.8), (1.05, -.8), (1.05, .55), (-1.05, .55)], .06, .12, .02); w = mat((.95, .97, 1), .5); [box(w, s, p, bev=.004) for s, p in (((.9, .02, .03), (-.2, .07, -.5)), ((.9, .02, .03), (-.2, .07, -.05)), ((.03, .02, .48), (-.64, .07, -.27)), ((.03, .02, .48), (.24, .07, -.27)), ((.03, .02, .85), (.55, .07, -.1)), ((.03, .02, .85), (.82, .07, -.1)), ((.3, .02, .03), (.68, .07, .32)), ((.3, .02, .03), (.68, .07, -.5)))]; g = GOLD(); [cyl(g, .055, 1.75, (s * .33, -.20, .15), (0, -s * .40, 0), .03) for s in (-1, 1)]; sph(g, .15, (0, -.20, .98)); cyl(g, .05, .3, (0, -.2, 1.2))
def budilnik():                                                                    # часы без смотрителя: маяк сам
    g = GOLD(); cyl(g, .82, .36, (0, 0, -.05), (pi / 2, 0, 0)); cyl(BEL(), .70, .06, (0, -.18, -.05), (pi / 2, 0, 0)); [box(IR(), (.05, .03, .14), (.58 * S(a), -.22, -.05 + .58 * C(a)), (0, a, 0), .005) for a in [i * pi / 6 for i in range(12)]]; box(IR(), (.07, .04, .42), (.10, -.24, .10), (0, .5, 0), .01); box(RED(), (.05, .04, .52), (-.18, -.26, .06), (0, -1.1, 0), .01); [sph(MED(), .30, (s * .48, 0, .82), (1, .9, .75)) for s in (-1, 1)]; [cyl(IR(), .06, .4, (s * .45, 0, -.92), (0, -s * .4, 0)) for s in (-1, 1)]
def botalo():                                                                      # коровий колокольчик
    m = MED(); n = 14
    for i in range(n): u = i / (n - 1); w = .75 + .55 * u; box(m, (w, w * .62, .105), (0, 0, .45 - 1.15 * u), bev=.05)
    pl(KZH(), [(-.62, .45), (-.80, 1.05), (.80, 1.05), (.62, .45), (.45, .45), (.58, .88), (-.58, .88), (-.45, .45)], .22, 0, .03); sph(IR(), .17, (0, 0, -.86)); box(GOLD(), (.24, .10, .24), (.0, -.12, .97), bev=.04)
def rakushka():                                                                    # судовой ревун: гудит, как скала
    g = GOLD(); r = RED(); n = 26
    for i in range(n): u = i / (n - 1); cyl(g if i > 4 else r, .15 + .62 * u ** 2.2, .10, (-.75 + 1.45 * u, 0, -.25 + .55 * u), (0, pi / 2 - .36, 0), .15 + .62 * (u + .035) ** 2.2, 48, 0)
    tor(g, .78, .06, (.74, 0, .31), (0, pi / 2 - .36, 0)); sph(IR(), .5, (.62, 0, .27), (.15, 1, 1)); cyl(r, .26, .5, (-.80, 0, -.62)); cyl(IR(), .42, .14, (-.80, 0, -.90))
def tortik():                                                                      # торт Хагрида
    r = mat((.96, .42, .62), .35); cyl(r, .92, .62, (0, 0, -.35), bev=.12); g = mat((.25, .62, .18), .3); [sph(g, .10, (.88 * C(a), .88 * S(a), -.05)) for a in [2 * pi * i / 20 for i in range(20)]]; [sph(mat((1, .8, .88), .4), .12, (.90 * C(a), .90 * S(a), -.62)) for a in [2 * pi * i / 18 for i in range(18)]]; e = mat((1, .75, .2), .5); b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .55, .08, 1); b.inputs['Emission Strength'].default_value = 2.5
    for i in range(11): a = 2 * pi * i / 11; x, y = .55 * C(a), .55 * S(a); cyl(BEL() if i % 2 else SIN(), .045, .46, (x, y, .18)); sph(e, .075, (x, y, .50), (.7, .7, 1.5))
    cyl(BEL(), 1.12, .08, (0, 0, -.70))
def vyveska():                                                                     # вывеска гостиницы
    w = WOOD(); cyl(IR(), .05, 1.9, (0, 0, .92), (0, pi / 2, 0)); [cyl(IR(), .03, .35, (x, 0, .74)) for x in (-.55, .55)]; box(w, (1.7, .16, 1.15), (0, 0, 0), bev=.08); box(mat((.05, .22, .16), .4), (1.45, .06, .90), (0, -.08, 0), bev=.04); box(GOLD(), (.9, .05, .12), (-.05, -.13, -.18), bev=.03); box(GOLD(), (.12, .05, .30), (-.44, -.13, -.28), bev=.03); box(GOLD(), (.12, .05, .30), (.36, -.13, -.28), bev=.03); box(BEL(), (.30, .06, .14), (-.30, -.13, -.06), bev=.04); box(GOLD(), (.12, .05, .5), (-.46, -.13, -.05), bev=.03); box(e_(), (.24, .05, .24), (.35, -.13, .22), bev=.12)
def e_(): e = mat((1, .85, .4), .5); b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .7, .2, 1); b.inputs['Emission Strength'].default_value = 1.6; return e
def lyustra():                                                                     # огонь маяка: линза
    g = GOLD(); s = mat((.55, .85, .80), .05, 0, 1); [tor(s, .60 * (1 - (z / 1.0) ** 2) ** .5 + .05, .075, (0, 0, z)) for z in [-.72 + .16 * i for i in range(10)]]; sph(e_(), .38, (0, 0, 0), (1, 1, 1.5)); [cyl(g, .62, .12, (0, 0, z)) for z in (-.95, .95)]; [cyl(g, .035, 1.9, (.66 * C(a), .66 * S(a), 0)) for a in [i * pi / 3 + .3 for i in range(6)]]; cyl(g, .5, .3, (0, 0, 1.15), (0, 0, 0), .08)
def glb_(f, k):
    b0 = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{os.environ["BIG"]}/himeji/{f}.glb'); bpy.context.view_layer.update(); N = [o for o in bpy.data.objects if o not in b0]; P = [o.matrix_world @ Vector(c) for o in N if o.type == 'MESH' for c in o.bound_box]; lo = Vector([min(p[i] for p in P) for i in range(3)]); hi = Vector([max(p[i] for p in P) for i in range(3)]); g = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(g)
    for o in N:
        if o.parent is None: o.parent = g
    q = k / max(hi - lo); g.scale = (q,) * 3; g.location = -(lo + hi) / 2 * q
def poezd():                                                                       # свой красный паровоз
    r = RED(); k = IR(); g = GOLD(); s = STEEL(); X = (0, pi / 2, 0); Y = (pi / 2, 0, 0)
    cyl(r, .36, 1.55, (.25, 0, .18), X); [cyl(g, .372, .05, (x, 0, .18), X) for x in (-.25, .30, .85)]; cyl(k, .37, .22, (1.12, 0, .18), X); cyl(g, .13, .08, (1.25, 0, .18), X)
    cyl(k, .13, .42, (.98, 0, .68), r2=.17); cyl(g, .18, .06, (.98, 0, .90)); sph(g, .17, (.48, 0, .53), (1, 1, 1.1)); sph(r, .15, (.02, 0, .52))
    box(r, (.66, .80, .95), (-.82, 0, .34), bev=.05); box(k, (.86, .96, .09), (-.82, 0, .86), bev=.04); [box(g, (.34, .84, .32), (-.82, 0, .50), bev=.03), box(mat((1, .75, .35), .3), (.27, .86, .25), (-.82, 0, .50), bev=.02)]
    box(k, (2.55, .62, .14), (.02, 0, -.24), bev=.03); box(r, (.10, .86, .20), (1.32, 0, -.24), bev=.03); [cyl(g, .08, .12, (1.42, q * .28, -.24), X) for q in (-1, 1)]
    for q in (-1, 1):
        for x in (-.75, -.12, .51): cyl(r, .31, .09, (x, q * .40, -.46), Y); tor(k, .31, .045, (x, q * .40, -.46), Y); cyl(g, .07, .14, (x, q * .42, -.46), Y)
        for x in (.98, 1.22): cyl(k, .16, .09, (x, q * .38, -.61), Y)
        box(s, (1.40, .05, .08), (-.08, q * .50, -.54), bev=.02); cyl(k, .15, .42, (1.0, q * .42, -.30), X)
def zal():                                                                         # Большой зал: готика, стрельчатые окна, шпили
    b = mat((.78, .68, .50), .5); k = mat((.17, .22, .32), .35); e = e_(); box(b, (2.1, .95, .95), (0, 0, -.55), bev=.03); pl(k, [(-.60, 0), (.60, 0), (0, .85)], 2.2, 0, .03, (0, -.07)).rotation_euler = (0, 0, pi / 2)
    for i in range(5): x = -.84 + .42 * i; [pl(e, [(-.10, -.32), (.10, -.32), (.10, .12), (0, .32), (-.10, .12)], .04, s * .49, .005, (x, -.52)) for s in (-1, 1)]
    for i in range(6): x = -1.05 + .42 * i; [(box(b, (.12, .22, 1.15), (x, s * .55, -.50), bev=.02), bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=.11, depth=.36, location=(x, s * .55, .24)), add(bpy.context.object, k, .01)) for s in (-1, 1)]
    [(cyl(b, .20, 1.7, (x, y, -.25)), cyl(k, .27, .75, (x, y, .95), (0, 0, 0), .01), sph(GOLD(), .05, (x, y, 1.36))) for x in (-1.12, 1.12) for y in (-.45, .45)]; pl(e, [(-.26, -.35), (.26, -.35), (.26, .15), (0, .5), (-.26, .15)], .04, -1.07, .005, (0, -.45)).rotation_euler = (0, 0, pi / 2); box(mat((.30, .50, .18), .7), (2.9, 1.6, .10), (0, 0, -1.06), bev=.04)
def bank():                                                                        # Гринготтс: белый покосившийся банк
    b = BEL(); k = mat((.22, .26, .34), .35); box(STONE((.80, .78, .72)), (2.1, 1.3, .16), (0, 0, -1.1))
    for i, (w, z, a) in enumerate(((1.75, -.72, .03), (1.5, -.02, -.06), (1.25, .66, .08))): box(b, (w * .8, .8, .60), (.05 * (-1) ** i, .1, z), (0, a, 0)); [cyl(b, .09, .60, (x * w * .42, -.42, z), (0, a, 0)) for x in (-1, -.5, .5, 1)]; box(b, (w + .15, 1.15, .11), (0, 0, z + .35), (0, a, 0)); [box(k, (.18, .04, .32), (x * w * .22, -.31, z), (0, a, 0)) for x in (-1, 0, 1)]
    pl(GOLD(), [(-.7, 1.05), (.7, 1.05), (.06, 1.45)], .9, 0, .03); [sph(GOLD(), .09, (0, 0, 1.52))]
def _f(): pass
def znak():                                                                       # дорожный указатель английского городка
    w = BEL(); k = IR(); [cyl(k if i % 2 else w, .10, .30, (0, 0, -1.05 + .30 * i)) for i in range(7)]; sph(GOLD(), .15, (0, 0, 1.12)); [pl(w, [(-.95, -.17), (.72, -.17), (1.0, 0), (.72, .17), (-.95, .17)][::1], .10, y, .03, (s * .30, z), 0 if s > 0 else pi) for s, z, y in ((1, .72, -.12), (-1, .26, -.12))]; [box(k, (l, .03, .055), (x, -.19, z), bev=.01) for l, x, z in ((.9, .22, .72), (.75, -.25, .26))]
def shlyapa():                                                                     # ведьминская шляпа
    k = mat((.045, .02, .10), .5); cyl(k, 1.05, .10, (0, 0, -.72), n=80); n = 26
    for i in range(n): u = i / n; sph(k, .62 * (1 - u) ** .9 + .05, (.42 * u ** 2.6, 0, -.60 + 1.55 * u), (1, 1, .55))
    tor(mat((.40, .06, .55), .3), .60, .09, (0, 0, -.55)); g = GOLD(); [box(g, q, p, bev=.02) for q, p in (((.36, .07, .06), (0, -.70, -.43)), ((.36, .07, .06), (0, -.70, -.67)), ((.06, .07, .28), (-.16, -.70, -.55)), ((.06, .07, .28), (.16, -.70, -.55)))]
def truba():                                                                       # фабричный город: корпус, труба, дым
    b = mat((.42, .13, .07), .55); box(b, (1.5, .8, .75), (.25, 0, -.55), bev=.04); [pl(mat((.16, .17, .20), .5), [(-.26, 0), (.26, 0), (.26, .32)], .84, 0, .03, (-.25 + .5 * i, -.18)) for i in range(3)]; e = mat((1, .65, .2), .4); [box(e, (.18, .04, .22), (-.25 + .42 * i, -.41, -.55), bev=.02) for i in range(4)]
    cyl(b, .24, 1.75, (-.80, 0, -.05), r2=.16); tor(IR(), .19, .05, (-.80, 0, .82)); f = mat((.72, .74, .78), .8, 0, 0); [sph(f, r, (x, 0, z)) for x, z, r in ((-.76, 1.02, .16), (-.58, 1.20, .22), (-.28, 1.34, .27), (.10, 1.42, .30), (.46, 1.42, .22))]
def zont():                                                                        # розовый зонт Хагрида
    m = mat((.95, .20, .42), .3); m2 = mat((1, .45, .62), .3); n = 8; V = []; a = .5
    for i in range(n):
        for j in range(9):
            t = 2 * pi * (i + j / 9) / n; sph(m if i % 2 else m2, .05, (0, 0, -9)) if False else None
    for i in range(n):
        q = bpy.data.meshes.new('z'); P = []; F = []; J = 9; L = 8
        for l in range(L + 1):
            ph = pi / 2 * l / L * .92
            for j in range(J): t = 2 * pi * (i + j / (J - 1)) / n; r = S(ph) * (1 - .10 * S(pi * j / (J - 1)) * (l / L)); P.append((r * C(t), r * S(t), C(ph) * .85))
        F = [(l * J + j, l * J + j + 1, (l + 1) * J + j + 1, (l + 1) * J + j) for l in range(L) for j in range(J - 1)]; q.from_pydata(P, [], F); o = bpy.data.objects.new('z', q); bpy.context.collection.objects.link(o); add(o, m if i % 2 else m2, 0); x = o.modifiers.new('t', 'SOLIDIFY'); x.thickness = .05
    cyl(WOOD(), .045, 1.9, (0, 0, -.05)); cyl(GOLD(), .05, .22, (0, 0, .95), r2=.01); [sph(WOOD(), .07, (.20 - .20 * C(u), 0, -1.0 - .20 * S(u))) for u in [pi * i / 16 for i in range(17)]]
    for o in list(bpy.context.scene.objects): o.matrix_world = Matrix.Rotation(.45, 4, 'Y') @ Matrix.Rotation(.30, 4, 'X') @ o.matrix_world
def hizhina():                                                                     # хижина фильма на камне
    s = STONE((.46, .44, .42)); box(s, (.85, .8, 1.25), (0, 0, .02), bev=.05); d = mat((.10, .13, .20), .4); [pl(d, [(0, .0), (.72, -.50), (.72, -.64), (0, -.14)] if q > 0 else [(0, .0), (0, -.14), (-.72, -.64), (-.72, -.50)], 1.05, 0, .02, (0, 1.22)) for q in (-1, 1)]; pl(s, [(-.42, 0), (.42, 0), (0, .36)], .74, 0, .01, (0, .64)); box(WOOD(), (.30, .06, .52), (0, -.41, -.34), bev=.03); e = mat((1, .62, .15), .4); b = e.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .5, .1, 1); b.inputs['Emission Strength'].default_value = 1.6; box(e, (.22, .05, .26), (0, -.41, .28), bev=.03)
    k = STONE((.12, .12, .14)); [sph(k, r, p, (1.2, 1, .7)) for r, p in ((.50, (-.45, .05, -.82)), (.55, (.40, .1, -.84)), (.34, (.0, -.38, -.86)), (.30, (-.85, -.1, -.92)), (.32, (.88, -.05, -.94)))]; w = mat((.75, .88, 1), .3); [sph(w, .10, (1.12 * C(a), .55 * S(a), -1.08), (1.5, 1, .7)) for a in [2 * pi * i / 18 for i in range(18)]]
def snich():                                                                       # золотой снитч
    g = GOLD(); sph(g, .62); tor(mat((.62, .30, .04), .3, .9), .625, .035, rot=(pi / 2 + .25, 0, 0)); tor(mat((.62, .30, .04), .3, .9), .625, .03, rot=(0, .5, 0)); b = mat((.95, .90, .78), .3)
    for q in (-1, 1): [pl(b, [(0, .02), (q * .45, .16), (q * (1.25 - .16 * i), .22), (q * (1.02 - .17 * i), .04), (q * .4, -.10)], .035, .05 * i, .01, (q * .50, .16 - .13 * i), q * (.42 - .26 * i)) for i in range(4)]
def vint():                                                                        # гребной винт лайнера
    m = MED(); cyl(m, .24, .55, (0, 0, 0), (pi / 2, 0, 0), .17); sph(m, .18, (0, -.28, 0))
    for i in range(3): pl(m, [(-.10, .12), (-.44, .55), (-.40, .95), (-.05, 1.12), (.30, .92), (.34, .50), (.10, .12)], .10, 0, .04, (0, 0), 2 * pi * i / 3)
def kalend():                                                                      # листок календаря: 31
    p = BEL(); r = RED(); box(p, (1.55, .16, 1.6), (0, 0, -.08), bev=.05); box(r, (1.57, .20, .40), (0, -.01, .58), bev=.05); [cyl(STEEL(), .05, .34, (x, -.02, .82)) for x in (-.45, .45)]
    k = mat((.06, .05, .06), .5)
    bpy.ops.object.text_add(location=(0, -.10, -.30), rotation=(pi / 2, 0, 0)); o = bpy.context.object; o.data.body = '31'; o.data.align_x = 'CENTER'; o.data.align_y = 'CENTER'; o.data.size = 1.05; o.data.extrude = .03; o.data.offset = .025; o.data.materials.append(k)
def avto():                                                                        # машина Дурслей
    glb_('mashina', 2.35); [setattr(o, 'rotation_euler', (0, 0, -.95)) for o in bpy.data.objects if o.name == 'g']
def lodochka(): glb_('yalik', 2.3); [setattr(o, 'rotation_euler', (0, 0, -1.0)) for o in bpy.data.objects if o.name == 'g']
def blender_():                                                                    # блендер с клочками письма
    k = mat((.05, .05, .06), .3); st = mat((.70, .88, .95), .04, 0, 1); st.node_tree.nodes['Principled BSDF'].inputs['Transmission Weight'].default_value = .92; r = RED()
    cyl(r, .58, .62, (0, 0, -.72), r2=.48, bev=.08); cyl(k, .20, .12, (0, -.50, -.72), (pi / 2, 0, 0)); cyl(st, .42, 1.25, (0, 0, .24), r2=.60, bev=.03); cyl(k, .62, .16, (0, 0, .93), bev=.05); cyl(k, .22, .14, (0, 0, 1.06)); tor(k, .32, .075, (.66, 0, .28), (pi / 2, 0, 0)); p = PAP(); R = __import__('random').Random(3)
    [box(p, (.34, .03, .24), (R.uniform(-.24, .24), R.uniform(-.24, .24), -.2 + i * .085), (R.uniform(0, 3), R.uniform(0, 3), R.uniform(0, 3)), .005) for i in range(11)]
def cep():                                                                         # цепь
    k = mat((.34, .36, .40), .22, .95, .3)
    for i in range(4): bpy.ops.mesh.primitive_torus_add(major_radius=.40, minor_radius=.13, major_segments=48, minor_segments=20, location=(-.87 + .58 * i, 0, .42 - .28 * i), rotation=(pi / 2 * (i % 2) + .25, .45, 0)); o = bpy.context.object; o.scale = (1.25, .85, 1); add(o, k, 0)
def metla():                                                                       # метла
    w = WOOD(); g = GOLD(); cyl(w, .065, 1.9, (.42, 0, .32), (0, 1.0, 0)); d = mat((.62, .40, .14), .7); R = __import__('random').Random(1)
    for i in range(90): a, r = R.uniform(0, 6.3), R.uniform(0, .26); cyl(d, .022, .95, (-.68 + .10 * r * S(a), r * C(a) * 1.0, -.38 + r * S(a)), (R.uniform(-.14, .14), 1.0 + R.uniform(-.16, .16), 0), n=6, bev=0)
    [tor(g, .19, .04, (-.32 - .12 * j, 0, -.16 - .08 * j), (0, 1.0, 0)) for j in (0, 1)]
def kubok():                                                                       # Кубок огня: дерево и синее пламя
    w = mat((.22, .10, .04), .5); g = GOLD(); cyl(w, .52, .20, (0, 0, -1.0), r2=.34); cyl(w, .17, .5, (0, 0, -.68)); cyl(w, .26, .75, (0, 0, -.12), r2=.62, bev=.05); tor(g, .61, .05, (0, 0, .24)); tor(g, .24, .05, (0, 0, -.48)); b = mat((.10, .45, 1), .3); q = b.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (.08, .42, 1, 1); q.inputs['Emission Strength'].default_value = 2.2; l = mat((.7, .92, 1), .3); q = l.node_tree.nodes['Principled BSDF']; q.inputs['Emission Color'].default_value = (.55, .85, 1, 1); q.inputs['Emission Strength'].default_value = 2.5
    for m, x, r, h in ((b, 0, .40, 1.1), (b, -.26, .26, .75), (b, .27, .25, .82), (l, .02, .22, .62)): cyl(m, r, h, (x, -.05 if m is b else -.3, .25 + h / 2), r2=0, bev=.03); sph(m, r, (x, -.05 if m is b else -.3, .28))
I = {n: globals()[n] for n in 'konvert kruzhka olovo ugli koster yakor parohod vesla dinamit kompas pushka kolokol cherep cirkul budilnik botalo rakushka tortik vyveska lyustra poezd zal bank foto molot znak shlyapa truba zont hizhina snich vint kalend avto lodochka blender_ cep metla kubok'.split()}
for n in (sys.argv[2].split(',') if len(sys.argv) > 2 else I):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; I[n](); e = bpy.data.objects.new('e', None); sc.collection.objects.link(e); e.location = (.35 if n == 'molot' else 0, 0, -.30 if n == 'truba' else 0)
    for o in list(sc.objects):
        if o is not e and o.parent is None: o.parent = e
    e.rotation_euler = (0, 0, -.42)
    TURN = n in ('poezd', 'zal', 'bank')
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; g = w.node_tree.nodes['Background']; g.inputs[0].default_value = (.75, .85, 1, 1); g.inputs[1].default_value = .55
    for en, sz, p, c in ((420, 2.5, (-3, -4, 4), (1, .95, .88)), (260, 1.2, (4, 1, 3), (.8, .9, 1)), (120, 4, (2, -5, -1), (1, .9, .8))):
        l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = en; l.data.size = sz; l.data.color = c; l.location = p; l.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
    c = bpy.data.cameras.new('c'); K = bpy.data.objects.new('c', c); sc.collection.objects.link(K); sc.camera = K; c.lens = 70; K.location = (0, -6.2, 1.7); K.rotation_euler = (-Vector(K.location)).to_track_quat('-Z', 'Y').to_euler(); sc.view_settings.view_transform = 'Standard'
    r = sc.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2; sc.cycles.samples = 24; sc.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x = r.resolution_y = 420; r.filepath = f'{O}/{n}.png'; TURN or bpy.ops.render.render(write_still=True)
    for i in range(13 if TURN else 0): e.rotation_euler = (0, 0, -.75 + .10 * i); os.makedirs(f'{O}/{n}', exist_ok=True); r.filepath = f'{O}/{n}/{i:02d}.png'; bpy.ops.render.render(write_still=True)

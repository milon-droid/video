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
def SH(k=1): return [(k * x, k * z) for x, z in [(-.8, .85), (-.4, .80), (0, .95), (.4, .80), (.8, .85)] + [(.8 * C(a) ** .8, -.05 - 1.0 * S(a)) for a in [i / 12 * pi / 2 for i in range(12)]] + [(0, -1.05)] + [(-.8 * C(a) ** .8, -.05 - 1.0 * S(a)) for a in [i / 12 * pi / 2 for i in range(11, -1, -1)]]]
def shield(col): pl(GOLD(), SH(1.08), .2, .04); pl(mat(col, .22), SH(.9), .2, -.07); pl(GOLD(), [(-.09, .62), (.09, .62), (.09, -.6), (-.09, -.6)], .1, -.19, .03); pl(GOLD(), [(-.55, .30), (.55, .30), (.55, .12), (-.55, .12)], .1, -.19, .03)
def korona():
    g = GOLD(); tor(g, .82, .09, (0, 0, -.55)); tor(g, .82, .07, (0, 0, -.22)); cyl(g, .80, .34, (0, 0, -.38), bev=.01)
    for i in range(8): a = i / 8 * 2 * pi + .2; x, y = .78 * C(a), .78 * S(a); cyl(g, .27, .75, (x, y, .12), (0, 0, a), .02, 4, .02); sph(mat((.7, .02, .05), .1) if i % 2 else mat((.02, .2, .75), .1), .11, (x * 1.02, y * 1.02, .55)); sph(mat((.7, .02, .05), .08), .09, (.86 * C(a), .86 * S(a), -.38))
def moneta():
    for i, (x, z) in enumerate(((-.12, -.62), (.10, -.42), (-.04, -.22))): cyl(GOLD(), .72, .17, (x, .1, z)); tor(GOLD(), .60, .035, (x, .1, z + .09))
    o = cyl(GOLD(), .62, .16, (.12, -.15, .52), (pi / 2, 0, .35)); tor(GOLD(), .50, .04, (.15, -.23, .52), (pi / 2, 0, .35)); box(GOLD(), (.10, .10, .52), (.15, -.23, .52), (0, 0, .35), .02); box(GOLD(), (.38, .10, .10), (.15, -.23, .60), (0, 0, .35), .02)
def kirka():
    w = cyl(WOOD(), .085, 2.1, (0, 0, -.12), (0, .62, 0)); d = Vector((S(.62), 0, C(.62))); c = d * .82 + Vector((0, 0, -.12))
    A = [(1.02 * S(a), 1.0 * C(a) - 1.0) for a in [i / 14 * 1.9 - .95 for i in range(15)]]; pl(STEEL(), A + [(x * .9, z - .17 - .10 * C(x * 1.6)) for x, z in A[::-1]][1:-1], .17, 0, .03, (c.x, c.z + .08), -.62); box(STEEL(), (.26, .27, .30), c, (0, .62, 0))
def vedro():
    m = mat((.55, .25, .08), .4); cyl(m, .56, 1.15, (0, 0, -.25), r2=.78)
    for z, r in ((-.55, .635), (.12, .755)): tor(STEEL(), r, .05, (0, 0, z))
    tor(STEEL(), .78, .06, (0, 0, .32)); tor(STEEL(), .76, .035, (0, 0, .34), (pi / 2 - .25, 0, 0)); [sph(STONE(((.80, .74, .62), (.62, .56, .46))[i % 2]), .27, (.42 * C(i * 2.4) * (i > 0), .42 * S(i * 2.4) * (i > 0), .36 + (.12 if i == 0 else 0)), (1, .9, .8)) for i in range(6)]
def kaplya():
    n = 28; o = pl(RED(), [(0, 0)], .1) if 0 else None; V = []; bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40, radius=.72, location=(0, 0, -.28)); o = bpy.context.object
    for v in o.data.vertices:
        if v.co.z > 0: q = v.co.z / .72; v.co.z = .72 * q + .78 * q ** 3; k = 1 - .45 * q ** 2 * (1 - q) - .25 * q; v.co.x *= k; v.co.y *= k
    add(o, RED(), 0); [sph(RED(), r, p) for r, p in ((.17, (.85, 0, .15)), (.11, (-.80, 0, .45)))]
def kamen():
    for x, z, w, c in ((-.42, -.55, .8, (.78, .70, .55)), (.45, -.55, .86, (.66, .58, .45)), (.02, -.02, .95, (.82, .75, .60)), (-.70, -.02, .42, (.62, .55, .43)), (.72, -.02, .40, (.72, .64, .50)), (.1, .50, .82, (.70, .62, .48))): box(STONE(c), (w, .75, .48), (x, 0, z), bev=.08)
def svitok():
    p = mat((.92, .78, .52), .55, 0, .1); pl(p, [(-.6, .7), (.6, .7), (.6, -.7), (-.6, -.7)], .06, 0, .01); [cyl(p, .17, 1.5, (0, -.06, z), (0, pi / 2, 0)) for z in (.76, -.76)]; [sph(WOOD(), .13, (x, -.06, z)) for x in (-.82, .82) for z in (.76, -.76)]
    for i, w in enumerate((.84, .84, .55)): box(mat((.20, .08, .04), .6), (w, .03, .07), (-.42 + w / 2, -.04, .36 - i * .24), bev=.01)
    cyl(RED(), .22, .10, (.36, -.08, -.38), (pi / 2, 0, 0))
def dvoe():
    for z, c in ((-1.0, (.10, .22, .50)), (.16, (.62, .20, .06))): cyl(mat(c, .35), .40, .85, (0, 0, z + .38), r2=.20); sph(mat((.93, .62, .42), .4), .26, (0, 0, z + .95)); [cyl(mat(c, .35), .085, .55, (sx * .32, -.02, z + .78), (0, sx * .5, 0)) for sx in (-1, 1)]
I = dict(korona=korona, moneta=moneta, kirka=kirka, vedro=vedro, kaplya=kaplya, kamen=kamen, svitok=svitok, dvoe=dvoe, shit1=lambda: shield((.85, .50, .04)), shit2=lambda: shield((.75, .10, .03)), shit3=lambda: shield((.03, .22, .70)))
def slom():                                                                                    # разбитый щит: две половины врозь
    Z = [(0, .95), (.16, .55), (-.10, .25), (.14, -.10), (-.08, -.45), (0, -1.05)]; Q = SH(1); L = [p for p in Q if p[0] < -.01]; R = [p for p in Q if p[0] > .01]
    for P, a, x in ((Z[::1] + L[::-1][:0] + [p for p in Q[Q.index((0, -1.05)) + 1:]] + Q[:2], .16, -.17), (Z[::-1] + Q[3:Q.index((0, -1.05))], -.16, .17)): pl(mat((.75, .06, .03), .25), P, .24, 0, .03, (x, 0), a)
I['slom'] = slom
def ogon():
    [cyl(WOOD(), .13, 1.5, (0, y, -.85), (0, pi / 2, a)) for y, a in ((-.1, .45), (.1, -.45))]
    for k, col, y in ((1, (.95, .16, .01), .05), (.66, (1, .48, .02), -.16), (.36, (1, .85, .25), -.34)): pl(mat(col, .25), [(k * x, k * z - .72 + .02) for x, z in [(0, 1.75), (.22, 1.25), (.40, 1.0), (.50, 1.12), (.66, .70), (.62, .30), (.38, .04), (0, -.04), (-.38, .04), (-.64, .32), (-.60, .72), (-.46, .98), (-.34, .80), (-.22, 1.15)]], .26, y, .09)
def krovat():
    w, r = WOOD(), RED(); [box(w, (.13, .13, 1.9), (x, y, 0)) for x in (-.85, .85) for y in (-.5, .6)]; box(r, (1.95, 1.35, .2), (0, .05, .95)); box(mat((.93, .88, .78), .6), (1.6, 1.0, .3), (0, .05, -.42)); box(r, (1.05, 1.06, .34), (.30, .02, -.40)); box(mat((1, .97, .9), .6), (.42, .7, .22), (-.56, .05, -.18)); box(w, (1.8, 1.15, .18), (0, .05, -.66)); [box(r, (.30, .10, 1.5), (x, -.5, .18)) for x in (-.72, .72)]
def okoshko():
    A = [(.78, -.95), (.78, .25)] + [(.78 * C(a), .25 + .78 * S(a)) for a in [i / 14 * pi for i in range(1, 14)]] + [(-.78, .25), (-.78, -.95)]; pl(STONE((.80, .72, .57)), A, .36, .05, .06); pl(mat((.10, .45, .95), .1), [(x * .72, z * .78 - .04) for x, z in A], .1, -.17, .02); pl(mat((.12, .40, .10), .5), [(-.55, -.77), (.55, -.77), (.55, -.42), (.1, -.25), (-.55, -.5)], .06, -.24, .02); g = STONE((.55, .47, .36)); box(g, (.09, .09, 1.55), (0, -.27, .02)); box(g, (1.08, .09, .09), (0, -.27, .05)); box(STONE(), (1.85, .55, .18), (0, -.05, -1.0))
def maslo():
    m = mat((1, .74, .16), .3); box(mat((.86, .88, .92), .2), (2.0, 1.2, .12), (0, 0, -.55)); box(m, (1.25, .75, .62), (.18, 0, -.18), bev=.1); box(m, (.17, .75, .62), (-.66, 0, -.21), (0, -.35, 0), .06)
def hleb():
    box(mat((.62, .27, .06), .5, 0, .2), (2.1, .95, .85), (0, 0, -.15), bev=.40); [box(mat((1, .80, .48), .7, 0, 0), (.16, .62, .10), (x, -.05, .26), (.1, 0, .55), .05) for x in (-.6, -.05, .5)]
def lopata():
    cyl(WOOD(), .08, 1.5, (.38, 0, .42), (0, .62, 0)); cyl(WOOD(), .08, .5, (.82, 0, 1.03), (0, .62 + pi / 2, 0)); pl(STEEL(), [(-.30, .42), (.30, .42), (.34, -.15), (.18, -.45), (0, -.58), (-.18, -.45), (-.34, -.15)], .1, 0, .04, (-.33, -.52), -.62); sph(mat((.30, .16, .07), .8, 0, 0), .5, (-.45, .1, -1.05), (1.4, 1, .45))
def strela():
    cyl(WOOD(), .06, 2.0, (0, 0, 0), (0, .8, 0)); d = Vector((S(.8), 0, C(.8))); a = d * -1.1; cyl(STEEL(), .20, .55, a, (0, .8 + pi, 0), .01, 4, .02); [pl(RED(), [(0, .0), (.24, -.16), (.24, -.62), (0, -.5)] if q > 0 else [(0, 0), (-.24, -.16), (-.24, -.62), (0, -.5)], .05, 0, .02, (d.x * 1.12, d.z * 1.12), -.8) for q in (-1, 1)]
def vopros():
    for t_, m in (('?', mat((1, .62, .06), .2)),): c = bpy.data.curves.new('v', 'FONT'); c.body = t_; c.size = 2.6; c.extrude = .22; c.bevel_depth = .06; c.bevel_resolution = 4; c.align_x = 'CENTER'; o = bpy.data.objects.new('v', c); bpy.context.collection.objects.link(o); o.rotation_euler = (pi / 2, 0, 0); o.location = (0, 0, -.9); c.materials.append(m)
def odin(c, kozha=(.93, .62, .42)): cyl(mat(c, .35), .62, 1.25, (0, 0, -.42), r2=.30); sph(mat(kozha, .4), .42, (0, 0, .52)); [cyl(mat(c, .35), .13, .85, (x * .50, -.02, -.28), (0, x * -.42, 0)) for x in (-1, 1)]
def snezh():
    m = mat((.45, .78, 1), .12, .1, 1)
    for a in range(3): cyl(m, .085, 2.1, (0, 0, 0), (0, a * pi / 3, 0))
    for a in range(6):
        t = a * pi / 3; [cyl(m, .065, .46, (q * S(t) + .17 * S(t + s_), 0, q * C(t) + .17 * C(t + s_)), (0, t + s_, 0)) for q in (.48, .76) for s_ in (-.95, .95)]
    sph(m, .17)
I.update(odin=lambda: odin((.62, .20, .06)), odin0=lambda: odin((.30, .42, .62), (.55, .68, .86)), snezh=snezh, ogon=ogon, krovat=krovat, okoshko=okoshko, maslo=maslo, hleb=hleb, lopata=lopata, strela=strela, vopros=vopros)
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
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; I[n](); e = bpy.data.objects.new('e', None); sc.collection.objects.link(e)
    for o in list(sc.objects):
        if o is not e: o.parent = e
    e.rotation_euler = (0, 0, -.42)
    w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; g = w.node_tree.nodes['Background']; g.inputs[0].default_value = (.75, .85, 1, 1); g.inputs[1].default_value = .55
    for en, sz, p, c in ((420, 2.5, (-3, -4, 4), (1, .95, .88)), (260, 1.2, (4, 1, 3), (.8, .9, 1)), (120, 4, (2, -5, -1), (1, .9, .8))):
        l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = en; l.data.size = sz; l.data.color = c; l.location = p; l.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
    c = bpy.data.cameras.new('c'); K = bpy.data.objects.new('c', c); sc.collection.objects.link(K); sc.camera = K; c.lens = 70; K.location = (0, -6.2, 1.7); K.rotation_euler = (-Vector(K.location)).to_track_quat('-Z', 'Y').to_euler(); sc.view_settings.view_transform = 'Standard'
    r = sc.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2; sc.cycles.samples = 40; sc.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x = r.resolution_y = 420; r.filepath = f'{O}/{n}.png'; bpy.ops.render.render(write_still=True)

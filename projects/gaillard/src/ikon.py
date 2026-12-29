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

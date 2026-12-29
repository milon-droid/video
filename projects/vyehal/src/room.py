"""Комната рыжего. Оси: кровать вдоль X (изголовье x=-1.2), камера со стороны -Y, дальняя стена с дверью y=2.3."""
import sys, os, math, random, bpy, bmesh, ast
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.dirname(os.path.abspath(__file__)) + '/../../shaurma/src']
import lib as L
from lib import me, mat, tex, bump, ph, area, tube, obj, link
from mathutils import Vector, Matrix
from math import sin, cos, pi, radians as D
LIB = L.LIB; FN = os.path.dirname(os.path.abspath(__file__)) + '/../../../fonts/'; HIP = Vector((-.42, 0, .60)); REC = 36
CTX = {}
def empty(p=None, loc=(0, 0, 0), rot=(0, 0, 0), s=1): o = link(bpy.data.objects.new('e', None), p); o.location = loc; o.rotation_euler = rot; o.scale = (s,) * 3; return o
def txt(s, size, m, p, loc, rot=(pi / 2, 0, 0), font='Inter-Bold.otf', ex=.0005):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.size = size; c.align_x = 'CENTER'; c.align_y = 'CENTER'; c.extrude = ex; c.font = bpy.data.fonts.load(FN + font, check_existing=True); c.materials.append(m); o = link(bpy.data.objects.new('t', c), p); o.location = loc; o.rotation_euler = rot; return o
def pic(f, k=0):                                                 # картинка: краска или свечение (экран)
    m = mat('pic', (.5, .5, .5), .5); n = m.node_tree; i = n.nodes.new('ShaderNodeTexImage'); i.image = bpy.data.images.load(f, check_existing=True); B = n.nodes['Principled BSDF']; n.links.new(i.outputs[0], B.inputs['Base Color'])
    if k: n.links.new(i.outputs[0], B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value = k
    return m
def akt(name, p):                                                # актёр из aktyor.py
    with bpy.data.libraries.load(f'{LIB}/act/{name}.blend') as (a, b): b.collections = ['ACT']
    c = b.collections[0]; rex = any(o.name.startswith('rex') for o in c.objects); sk = kozha() if rex else None
    for o in c.objects:
        link(o); o.parent = p; o.hide_render = False
        if rex and ('_head' in o.name or '_body' in o.name): [o.data.materials.__setitem__(j, sk) for j in range(len(o.data.materials))]
    return ast.literal_eval(c['pt'])
def kozha():                                                     # кожа Рекса: снимок не переехал; розовый нос и щёки по высоте
    m = L.mat('rexsk', (.72, .33, .20), .42, sss=.2); n = m.node_tree; B = n.nodes['Principled BSDF']; tc = n.nodes.new('ShaderNodeTexCoord'); v = n.nodes.new('ShaderNodeVectorMath'); v.operation = 'DISTANCE'; v.inputs[1].default_value = (0, -.20, 1.56); n.links.new(tc.outputs['Object'], v.inputs[0]); r = n.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.74, .16, .09, 1); r.color_ramp.elements[0].position = .03; r.color_ramp.elements[1].color = (.74, .36, .22, 1); r.color_ramp.elements[1].position = .17; n.links.new(v.outputs['Value'], r.inputs[0]); n.links.new(r.outputs[0], B.inputs['Base Color']); return bump(m, 60, .06, .004)
def telefon(p, loc, rot, scr=None):                               # экран 136×292 (плоскость по умолчанию 2×2), корпус обязан быть больше: иначе сзади виден экран зеркально
    e = empty(p, loc, rot); me('cube', mat('tel', (.02, .02, .025), .2, coat=.6), e, s=(.144, .0100, .300), bev=.004); me('plane', pic(scr, .9) if scr else mat('scr', (.25, .5, .9), emit=.8), e, (0, -.0052, 0), (pi / 2, 0, 0), (.068, .146, 1)); a, b = (max(v.co.x for v in o.data.vertices) * o.scale.x for o in e.children[:2]); print('ТЕЛЕФОН: экран больше корпуса — сзади будет зеркальный текст') if b > a else 0; return e
def trubka(p, pt, sd, scr=None):                               # телефон в ладони, экраном к щеке
    l, q = trub(pt, sd); return telefon(p, l, q, scr)
def trub(pt, sd): f, n = (Vector(v) for v in pt['kist' + sd]); y = -n; R = Matrix((y.cross(f), y, f)).transposed(); return Vector(pt['hand' + sd]) + f * .10 + n * .028, R.to_euler()
def odeyalo(p, x0=-.62, high=0):                        # ткань падает на ноги и матрас, складки настоящие
    f = f'{LIB}/act/_odeyalo{high}.npz'; import numpy as np; nx, ny = 90, 84
    if not os.path.exists(f):
        PR = [me('cube', None, None, (-.05, 0, .39), s=(2.2, 1.17, .27), bev=.05), me('cube', None, None, (-.05, 0, .25), s=(2.4, 1.27, .30), bev=.03), me('cube', None, None, (1.12, 0, .36), s=(.10, 1.28, .57), bev=.03)]
        for s in (-1, 1): a, b = Vector((-.40, s * .11, .62)), Vector((.42, s * .20, .60)); o = me('cylinder', None, None, (a + b) / 2, s=(1, 1, 1), radius=.10, depth=(b - a).length + .1); o.rotation_euler = (b - a).to_track_quat('Z', 'Y').to_euler(); PR.append(o); PR.append(me('uv_sphere', None, None, b + Vector((.06, 0, .06)), s=(.10, .08, .16)))
        PR.append(me('uv_sphere', None, None, (-.46, 0, .70), s=(.24, .31, .26)))
        if high:                                                  # настоящая фигура из последней позы: выпуклая оболочка головы с руками и тела
            z = np.load(f'{LIB}/kesh/povorot_phil.npz'); v = z['v'][-1]; R = np.array(Matrix.Rotation(pi / 2, 3, 'Z') @ Matrix.Rotation(-D(REC), 3, 'X')); w = (v - np.array([0, 0, .52])) @ R.T + np.array(HIP); print('ФИГУРА', w.min(0).round(2), w.max(0).round(2), flush=True); lo = v[:, 2] < 1.12
            for M in (w[~lo], w[lo & (v[:, 2] > .5)]):
                b = bmesh.new(); [b.verts.new(p) for p in M[::9]]; bmesh.ops.convex_hull(b, input=b.verts); [b.verts.remove(q) for q in [q for q in b.verts if not q.link_faces]]; bmesh.ops.recalc_face_normals(b, faces=b.faces); d = bpy.data.meshes.new('h'); b.to_mesh(d); PR.append(obj(d, None))
        for o in PR: m = o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .03; o.collision.cloth_friction = 25; o.hide_render = True
        W = 2.0 if not high else 2.55; o = me('grid', None, None, (x0 + W / 2 - (.92 if high else 0), 0, 1.0 + .85 * high), s=(W, 1.9, 1), x_subdivisions=nx, y_subdivisions=ny, size=1); bpy.context.view_layer.update(); o.data.transform(o.matrix_world); o.matrix_world = Matrix(); r = random.Random(4)
        for v in o.data.vertices: v.co.z += .03 * sin(v.co.x * 7 + 2 * sin(v.co.y * 5)) + r.uniform(-.004, .004); v.co.x += .05 * sin(v.co.y * 6)
        c = o.modifiers.new('cl', 'CLOTH'); s = c.settings; s.quality = 6; s.mass = .5; s.tension_stiffness = 12; s.compression_stiffness = 12; s.shear_stiffness = 6; s.bending_stiffness = 6; s.air_damping = 2; c.collision_settings.distance_min = .012; c.collision_settings.use_self_collision = True; c.collision_settings.self_distance_min = .010
        sc = L.sc; sc.frame_start = 1; sc.frame_end = 75; c.point_cache.frame_end = 75
        for i in range(1, 76): sc.frame_set(i)
        dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); v = np.empty(len(e.data.vertices) * 3, 'f'); e.data.vertices.foreach_get('co', v); np.savez(f, v=v, f=np.array([list(q.vertices) for q in o.data.polygons])); [bpy.data.objects.remove(q) for q in PR + [o]]; sc.frame_set(1)
    z = np.load(f); d = bpy.data.meshes.new('od'); d.from_pydata(z['v'].reshape(-1, 3).tolist(), [], z['f'].tolist()); m = bump(mat('od', (.018, .11, .42), .85, sheen=.4), 260, .25, .003); d.materials.append(m); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); o = obj(d, p); CTX['od'] = o; o.modifiers.new('s', 'SOLIDIFY'); o.modifiers['s'].thickness = .05; o.modifiers['s'].offset = 0; u = o.modifiers.new('u', 'SUBSURF'); u.levels = 0; u.render_levels = 1; return o
def podushka(p, loc, rot, s, m):
    o = me('cube', m, p, loc, rot, s); b = o.modifiers.new('s', 'SUBSURF'); b.levels = b.render_levels = 4
    x = bpy.data.textures.new('pd', 'CLOUDS'); x.noise_scale = .35; d = o.modifiers.new('d', 'DISPLACE'); d.texture = x; d.strength = .07; d.mid_level = .5
    for v in o.data.vertices: v.co.x *= 1.12; v.co.y *= 1.12
    return o
def tapki():                                                    # тапки врозь
    m = bump(mat('tp', (.60, .10, .08), .9, sheen=.6), 220, .3, .003); w = mat('tpw', (.85, .80, .70), .9)
    for x, y, a in ((.15, -1.05, .5), (.55, -1.25, 2.1)): e = empty(None, (x, y, 0), (0, 0, a)); me('uv_sphere', w, e, (0, 0, .018), s=(.055, .135, .018)); me('uv_sphere', m, e, (0, -.05, .045), s=(.058, .080, .042))
def kartina(o, i):                                              # снимок в рамку: стекло рамы чёрное и отражает огни — закрываем
    bpy.context.view_layer.update(); b = [o.matrix_world @ Vector(c) for c in o.bound_box]; x0, x1 = min(q.x for q in b), max(q.x for q in b); z0, z1 = min(q.z for q in b), max(q.z for q in b); f = os.path.dirname(os.path.abspath(__file__)) + f'/../assets/foto{i % 3}.png'; me('plane', pic(f, .05), None, ((x0 + x1) / 2, min(q.y for q in b) - .002, (z0 + z1) / 2), (pi / 2, 0, 0), ((x1 - x0) * .38, (z1 - z0) * .40, 1)); return o
GIR = []
def girlyanda(on=1):                                             # огни «ночной трассы» — гирлянда на дальней стене
    r = random.Random(7); C = [(1, .45, .10), (1, .50, .14), (1, .30, .05), (1, .06, .03), (.15, .9, .35), (1, .62, .25), (.25, .45, 1)]; M = [L.mat(f'g{i}', c, .4, emit=22 * on) for i, c in enumerate(C)]
    for z, n, x0, x1 in ((2.42, 15, -2.6, -.08), (2.14, 15, -2.6, -.05), (.92, 13, -2.6, -.05)):                  # выше и ниже картин: гирлянда их не пересекает
        P = [(x0 + (x1 - x0) * i / (n * 3), 2.25, z - .10 * abs(sin(i / (n * 3) * pi * 3)) + r.uniform(-.01, .01)) for i in range(n * 3 + 1)]; GIR.append(tube(P, .0035, mat('pr', (.03, .06, .03), .6)))
        for i in range(0, len(P), 3): GIR.append(me('uv_sphere', M[r.randrange(len(M))], None, Vector(P[i]) + Vector((0, -.012, -.02)), s=(.013, .013, .019), segments=12, ring_count=8))
def dver_(a=0, hall=1.):                                          # дверь в дальней стене: x .42…1.22; a — угол открытия
    wall = tex('plastered_wall_04', .5, (.34, .62, .70), .8); y = 2.3
    for c, s in (((-1.76, y + .05, 1.3), (3.72, .1, 2.6)), ((2.0, y + .05, 1.3), (2.2, .1, 2.6)), ((.5, y + .05, 2.35), (.8, .1, .5))): me('cube', wall, None, c, s=s)
    w = mat('nal', (.78, .74, .66), .45, coat=.2)
    for c, s in (((.07, y - .01, 1.05), (.07, .05, 2.13)), ((.93, y - .01, 1.05), (.07, .05, 2.13)), ((.50, y - .01, 2.13), (.93, .05, .07))): me('cube', w, None, c, s=s, bev=.008)
    h = CTX['dver'] = empty(None, (.89, y + .02, 0), (0, 0, a)); leaf = tex('white_planks_clean', .7, (.95, .72, .45), .5); me('cube', leaf, h, (-.39, 0, 1.05), s=(.78, .045, 2.08), bev=.006); br = mat('ruch', (.75, .55, .22), .25, 1); [me('uv_sphere', br, h, (-.71, s * .055, 1.02), s=(.03, .03, .03)) for s in (-1, 1)]
    hw = tex('yellow_plaster', .5, (1, .85, .62), .8); me('cube', hw, None, (.8, y + 1.9, 1.3), s=(3, .1, 2.6)); me('cube', hw, None, (-.4, y + 1.08, 1.3), s=(.1, 1.9, 2.6)); me('cube', hw, None, (2.1, y + 1.08, 1.3), s=(.1, 1.9, 2.6))
    if hall: area((.5, y + 1.5, 2.45), (.5, y, .6), 190 * hall, .5, (1, .72, .42)); area((.2, y + 1.75, 1.6), (.45, y - 2, .7), 60 * hall, .7, (1, .78, .52))
    return h
def shtory(y=-4.7):                                             # стена за камерой: окно, шторы, в щели солнце
    me('cube', tex('plastered_wall_04', .5, (.34, .62, .70), .8), None, (0, y - .1, 1.3), s=(8, .1, 2.6)); me('plane', mat('nebo', (1, .80, .52), emit=3), None, (-.75, y - .02, 1.35), (pi / 2, 0, 0), (.95, .8, 1)); m = tex('rough_linen', 1.5, (.85, .30, .14), .9)
    for x0, x1 in ((-1.95, -.80), (-.72, .45)):
        n, k = 160, 8; V = [(x0 + (x1 - x0) * i / n, y + .10 + .045 * sin(i * .42) * (.6 + .4 * j / k), 2.35 - 2.2 * j / k) for i in range(n + 1) for j in range(k + 1)]; F = [(i * (k + 1) + j, (i + 1) * (k + 1) + j, (i + 1) * (k + 1) + j + 1, i * (k + 1) + j + 1) for i in range(n) for j in range(k)]; d = bpy.data.meshes.new('sht'); d.from_pydata(V, [], F); d.materials.append(m); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); obj(d, None)
    me('cylinder', mat('karn', (.75, .55, .22), .3, 1), None, (-.75, y + .10, 2.38), (0, pi / 2, 0), radius=.018, depth=2.7)
def komnata(a=0, hall=1., od=0, on=1, blinds=1.):
    L.reset(bg=(.018, .030, .055)); d = dver_(a, hall); fl = tex('herringbone_parquet', .55, (.75, .55, .42), .42); me('plane', fl, None, (0, 0, 0), s=(14, 14, 1), size=1)
    me('cube', mat('pot', (.55, .52, .48), .9), None, (0, 0, 2.65), s=(8, 12, .1)); side = tex('plastered_wall_04', .5, (.34, .62, .70), .8); me('cube', side, None, (-2.75, 0, 1.3), s=(.1, 8, 2.6)); me('cube', side, None, (3.0, 0, 1.3), s=(.1, 8, 2.6)); me('cube', mat('plint', (.75, .72, .65), .5), None, (-1.0, 2.28, .05), s=(2.8, .03, .10))
    wd = tex('white_planks_clean', .9, (.62, .34, .18), .5); me('cube', wd, None, (-1.22, 0, .62), s=(.07, 1.28, 1.05), bev=.02); me('cube', wd, None, (1.12, 0, .36), s=(.06, 1.24, .55), bev=.02); [me('cube', wd, None, (-.05, s * .59, .27), s=(2.3, .05, .17), bev=.01) for s in (-1, 1)]; [me('cube', wd, None, (x, y, .12), s=(.07, .07, .24), bev=.01) for x in (-1.2, 1.1) for y in (-.58, .58)]
    sh = tex('cotton_jersey', 2, (.95, .90, .82), .9); me('cube', sh, None, (-.05, 0, .39), s=(2.16, 1.14, .26), bev=.06); pl = tex('cotton_jersey', 2.2, (1, .93, .84), .9); podushka(None, (-1.00, -.04, .78), (0, -.62, .04), (.22, .82, .52), pl); podushka(None, (-.93, .06, .62), (0, -.25, -.08), (.40, .80, .20), pl); odeyalo(None, high=od)
    me('cylinder', tex('knitted_fleece', 1.2, (.85, .35, .18), .95), None, (.35, .2, .008), s=(1, .72, 1), radius=1.35, depth=.014, vertices=96)
    ph('painted_wooden_nightstand', .55, (-.95, 1.0, 0), 0); ph('potted_plant_04', .55, (-2.35, 1.9, 0)); ph('mid_century_lounge_chair', .85, (1.9, 1.55, 0), -.5); ph('cardboard_box_01', .32, (-.25, 1.95, 0), .4); tapki(); ph('book_encyclopedia_set_01', .20, (-.80, 1.0, .55), .3)
    for i, (n, x, z, h) in enumerate((('hanging_picture_frame_01', -.62, 1.50, .42), ('hanging_picture_frame_02', -1.35, 1.15, .36), ('hanging_picture_frame_03', -1.65, 1.60, .34))): kartina(ph(n, h, (x, 2.24, z)), i)
    shtory(); girlyanda(on); r = random.Random(3); CL = [(.75, .12, .10), (.90, .62, .12), (.16, .45, .30), (.85, .80, .72), (.12, .14, .30)]
    for i in range(9): o = podushka(None, (1.88 + r.uniform(-.2, .2), 1.42 + r.uniform(-.15, .15), .47 + i * .055), (r.uniform(-.4, .4), r.uniform(-.4, .4), r.uniform(0, 3)), (.46, .34, .10), tex('denim_fabric' if i % 3 == 0 else 'cotton_jersey', 2, CL[i % 5], .9)); o.modifiers['d'].strength = .22
    if blinds:                                                    # солнце сквозь жалюзи: полосы по кровати и стене
        s = area((2.2, -3.6, 3.3), (-.45, .1, .9), 2600 * blinds, .10, (1, .66, .34)); q = Vector((-.45, .1, .9)) - s.location; e = empty(None, s.location + q * .30); e.rotation_euler = q.to_track_quat('Y', 'Z').to_euler(); b = mat('bl', (.02, .02, .02), 1)
        for i in range(-9, 10): sl = me('cube', b, e, (0, 0, i * .064), s=(2.6, .004, .036 if abs(i) < 8 else .06)); sl.visible_camera = False
        for c, z in (((1.25, 0, 0), (2, .004, 3)), ((-1.45, 0, 0), (2, .004, 3)), ((0, 0, 1.5), (4, .004, 1.9)), ((0, 0, -1.5), (4, .004, 1.9))): k = me('cube', b, e, c, s=z); k.visible_camera = False
    return d
def ryzhiy(poza, scr=os.path.dirname(os.path.abspath(__file__)) + '/../assets/ekran.png'):                                       # рыжий полулёжа в кровати; возвращает функцию «точка фигуры -> мир»
    e = empty(None, HIP, (0, 0, 0)); e.rotation_euler = (Matrix.Rotation(pi / 2, 3, 'Z') @ Matrix.Rotation(-D(REC), 3, 'X')).to_euler(); k = empty(e, (0, 0, -.52)); pt = akt(poza, k); bpy.context.view_layer.update(); W = lambda v: k.matrix_world @ Vector(v)
    CTX['phil'] = (k, trubka(k, pt, 'L', scr), 'L'); return k, W, pt
def rex(loc, rz=0, s=1.12):
    e = empty(None, loc, (0, 0, rz), s); pt = akt('drug', e); CTX['rex'] = (e, trubka(e, pt, 'R'), 'R'); return e, pt
def chasy(loc, rz=0, h=11, m=40, s=1.):                           # перекидные часы
    e = empty(None, loc, (0, 0, rz), s); me('cube', mat('chk', (.55, .10, .05), .3, coat=.6), e, (0, 0, .055), s=(.23, .11, .11), bev=.018); bk = mat('chb', (.02, .02, .02), .5); w = mat('chw', (.9, .87, .78), .5, emit=.5)
    for x, t in ((-.052, f'{h}'), (.052, f'{m:02d}')): me('cube', bk, e, (x, -.054, .056), s=(.092, .008, .080), bev=.004); txt(t, .080, w, e, (x, -.0585, .0555)); me('cube', bk, e, (x, -.0592, .056), s=(.092, .001, .0022))
    return e

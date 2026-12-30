"""Живые 3D-иконки для окон: каждая поворачивается на 13 кадрах. ik.sh имена… → assets/ik/<имя>/NN.webp. Подключается в shots.py"""
def _iks(f, naklon=.0, rz=0., k=1., pr=70, el=.28, sw=.42, up=0.):
    def g():
        for o in list(sc.objects): bpy.data.objects.remove(o)
        f(); bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); P = []
        for i in dg.object_instances:
            o = i.object
            if o.type in ('MESH', 'CURVE', 'FONT') and not o.hide_render: P += [i.matrix_world @ Vector(v) for v in o.bound_box]
        P = np.array(P); c = (P.max(0) + P.min(0)) / 2; R = max(np.linalg.norm(P - c, axis=1).max(), 1e-6); s = 1.72 * k / R; E = bpy.data.objects.new('E0', None); sc.collection.objects.link(E)
        for o in list(sc.objects):
            if o.parent is None and o is not E and o.type != 'LIGHT': o.parent = E
        E2 = bpy.data.objects.new('E1', None); sc.collection.objects.link(E2); E.parent = E2; E.scale = (s,) * 3; E.location = -Vector(c) * s; E2.location = (0, 0, up)
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; q = w.node_tree.nodes['Background']; q.inputs[0].default_value = (.70, .82, 1, 1); q.inputs[1].default_value = .55
        for en, sz, p, col in ((560, 2.2, (-3, -4, 4.5), (1, .95, .88)), (420, 1.0, (4, 1.6, 3), (.75, .87, 1)), (110, 4, (2, -5, -1.5), (1, .88, .76))):
            l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'AREA')); l.data.energy = en; l.data.size = sz; l.data.color = col; l.location = p; l.rotation_euler = (-Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(l)
        cd = bpy.data.cameras.new('c'); K = bpy.data.objects.new('c', cd); sc.collection.objects.link(K); sc.camera = K; cd.lens = pr; cd.clip_end = 100; K.location = (0, -7.4 * math.cos(el), 7.4 * math.sin(el)); K.rotation_euler = (-Vector(K.location)).to_track_quat('-Z', 'Y').to_euler()
        r = sc.render; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'; r.resolution_x = r.resolution_y = 440; sc.view_settings.view_transform = 'Standard'; sc.view_settings.look = 'None'
        def st(t): E2.rotation_euler = (naklon, 0, rz + sw * (2 * t - 1))
        return st, -.5
    return g
_gl = lambda n, c, r=.28, m=0.: mt(n, c, r, m, 0)
def _cyl(p, r, h, m, rot=(0, 0, 0), r2=None, n=64, bv=.02):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=p, rotation=rot); o = bpy.context.object; o.data.materials.append(m)
    if bv: b = o.modifiers.new('b', 'BEVEL'); b.width = bv; b.segments = 3; b.limit_method = 'ANGLE'; b.angle_limit = .6
    o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); a = o.modifiers.new('n', 'WEIGHTED_NORMAL'); return o
def _kub(p, s, m, rot=(0, 0, 0), bv=.05):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p, rotation=rot); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False); o.data.materials.append(m); b = o.modifiers.new('b', 'BEVEL'); b.width = bv; b.segments = 4; return o
_zj = lambda: zhelezo('zhik', (.50, .29, .13))                                     # для окон железо светлее, чтобы читалось на фоне настоящего
def _fur(): fura(0, 0, 0, 0, 1, _zj())
def _kn():
    bm = mt('bumi', (.90, .87, .80), .7)
    for s in (-1, 1): b1 = set(sc.objects); pechat(.30, .42, bm, f'{B}/instr{(s + 1) // 2}.png'); e = empt(set(sc.objects) - b1, 'I'); e.location = (s * .150, 0, .0); e.rotation_euler = (0, -s * .22, 0)
    [setattr(o, 'location', o.location) for o in ()]; k = _kub((0, 0, -.012), (.05, .43, .02), _gl('kor', (.55, .05, .04)), bv=.006)
def _detal():
    st = _zj(); _kub((0, 0, 0), (1.5, .10, 1.2), st, bv=.02); [_kub((0, -.12, 0), (2.3, .12, .26), st, (0, a, 0), .02) for a in (.55, -.55)]; g = _gl('zk', (.62, .44, .25), .3, .7)
    [_zk((x, -.20, z), .07, g) for a in (.55, -.55) for d in (-.9, -.55, .55, .9) for x, z in ((d * math.cos(a), -d * math.sin(a)),)]
def _zk(p, r, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=p); o = bpy.context.object; o.scale = (1, .6, 1); o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); return o
def _zakl():
    m = mt('hot', (.30, .10, .04), .45, .4); h = mt('hot2', (1, .20, .02), .4); b = h.node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value = (1, .16, .01, 1); b.inputs['Emission Strength'].default_value = 1.6
    _cyl((0, 0, -.2), .26, 1.35, m); _cyl((0, 0, -.72), .262, .42, h); bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.52, location=(0, 0, .46)); o = bpy.context.object; o.data.materials.append(m); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    for v in o.data.vertices: v.co.z = max(v.co.z, 0) * .8
def _bolt():
    s = _gl('bl', (.20, .24, .32), .30, .6); g = _gl('bl2', (.75, .30, .02), .30, .6); _cyl((0, 0, .72), .52, .34, s, n=6, bv=.05); _cyl((0, 0, .53), .60, .07, s); _cyl((0, 0, -.25), .26, 1.7, s, bv=.03); [_cyl((0, 0, -.98 + i * .085), .295, .035, s, (.05, 0, 0), bv=.012) for i in range(12)]; _cyl((0, 0, -.42), .52, .34, g, n=6, bv=.05)
def _pesok():
    w = mt('dsk', (.50, .30, .14), .6, 0, .2, .3, 6, .03); q = mt('pes', (.92, .66, .30), .9, 0, 0, .5, 40, .02); [_kub((x, 0, 0), (.08, 1.3, .72), w, bv=.015) for x in (-.68, .68)]; [_kub((0, y, 0), (1.42, .08, .72), w, bv=.015) for y in (-.64, .64)]; bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.72, location=(0, 0, .12)); o = bpy.context.object; o.scale = (.88, .84, .62); o.data.materials.append(q); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); [_kub((x, -.70, 0), (.10, .06, .8), _gl('uz', (.3, .32, .36), .3, .9), bv=.01) for x in (-.45, .45)]; bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=.34, location=(.5, -1.0, -.34)); o = bpy.context.object; o.scale = (1.2, 1, .45); o.data.materials.append(q)
def _remen():
    k = _gl('kozh', (.42, .10, .04), .4); z = _gl('zol', (1, .58, .12), .2, .95); bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=1, depth=.42, end_fill_type='NOTHING'); o = bpy.context.object; o.data.materials.append(k); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .09; b = o.modifiers.new('b', 'BEVEL'); b.width = .03; b.segments = 3; o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.scale = (1, .78, 1)
    for p, s in (((-.30, 0), (.10, .13, .66)), ((.30, 0), (.10, .13, .66)), ((0, .29), (.70, .13, .10)), ((0, -.29), (.70, .13, .10)), ((.02, 0), (.62, .10, .07))): _kub((p[0], -.86, p[1]), s, z, bv=.03)
def _znak():
    y = _gl('zhl', (1, .56, .02), .25); k = _gl('chr', (.05, .05, .06), .35); P = [(0, 1.05), (1.15, -.85), (-1.15, -.85)]
    def tr(s, d, y0, m, bv):
        V = [(x * s, y0 + e * d, z * s) for e in (0, 1) for x, z in P]; o = mesh('zn', V, [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], m, False); b = o.modifiers.new('b', 'BEVEL'); b.width = bv; b.segments = 6; o.data.polygons.foreach_set('use_smooth', [True] * 5); o.modifiers.new('n', 'WEIGHTED_NORMAL')
    tr(1, .30, 0, y, .14); _cyl((0, -.05, .02), .10, .72, k, r2=.15); _cyl((0, -.05, -.56), .13, .10, k, (math.pi / 2, 0, 0)); tr(1.0, .1, .25, k, .1)
def _pin():
    r = _gl('krs', (.86, .05, .03), .15); bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=.72, location=(0, 0, 0)); o = bpy.context.object
    for v in o.data.vertices:
        if v.co.z < 0: q = -v.co.z / .72; v.co.z = -(.72 * q + .85 * q ** 3); f = 1 - .62 * q ** 2; v.co.x *= f; v.co.y *= f
    o.data.materials.append(r); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=.34, location=(0, -.50, .02)); o = bpy.context.object; o.data.materials.append(_gl('bel', (.95, .95, .95), .2))
def _kal():
    b = _gl('klb', (.95, .95, .93), .35); r = _gl('klr', (.86, .05, .03), .2); s = _gl('kls', (.7, .74, .8), .2, .95); _kub((0, 0, -.12), (1.9, .34, 1.62), b, bv=.12); _kub((0, -.01, .68), (1.94, .38, .46), r, bv=.12); [_cyl((x, 0, .95), .08, .44, s) for x in (-.55, .55)]
def _ram(n):
    m = _gl('br' + str(n), (.10, .62, .30) if n == 3 else (.85, .12, .06), .3); z = _gl('zk', (.95, .75, .4), .25, .8); P = [(-.95, -.7), (.95, -.7), (0, .95)] if n == 3 else [(-.8, -.8), (.8, -.8), (1.12, .72), (-.48, .72)]
    for i in range(n): a, b = P[i], P[(i + 1) % n]; d = Vector((b[0] - a[0], 0, b[1] - a[1])); _kub(((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2), (d.length + .1, .22, .24), m, (0, -math.atan2(d.z, d.x), 0), .05); _zk((a[0], -.15, a[1]), .15, z)
def _ben():                                                                        # Биг-Бен без куска земли: грани шире башни убрать
    b0 = set(sc.objects); glb('t_ben', 0, 0, 1, 0, z=0); bpy.context.view_layer.update(); M = [o for o in set(sc.objects) - b0 if o.type == 'MESH']; P = [o.matrix_world @ v.co for o in M for v in o.data.vertices]; z1 = max(p.z for p in P); T = [p for p in P if p.z > z1 * .5]; cx = (max(p.x for p in T) + min(p.x for p in T)) / 2; cy = (max(p.y for p in T) + min(p.y for p in T)) / 2; r = max(max(abs(p.x - cx), abs(p.y - cy)) for p in T) * 1.15
    import bmesh
    for o in M:
        o.data = o.data.copy(); q = bmesh.new(); q.from_mesh(o.data); bmesh.ops.delete(q, geom=[v for v in q.verts if max(abs((o.matrix_world @ v.co).x - cx), abs((o.matrix_world @ v.co).y - cy)) > r], context='VERTS'); q.to_mesh(o.data); q.free()
def _bsh(): Bsh(_zj(), (0, 0, 0), 0)
def _avto(k): return lambda: glb(k, 0, 0, 1.6, 0, z=0)
for _n, _f in dict(ferma=_iks(lambda: seg((3, 2, 0), _zj()), 0, .5, 1.12), detal=_iks(_detal, 0, .1, 1.1, el=.1), fura=_iks(_fur, 0, .75, 1.35, sw=.3), kniga=_iks(_kn, .62, .1, 1.2, el=.5), bashnya=_iks(_bsh, 0, .5, 1.25, el=.12), zakl=_iks(_zakl, .1, .3, 1.1, el=.35), bolt=_iks(_bolt, .35, .2, 1.1, el=.3), kruas=_iks(lambda: kruassan(0, 0, 0, .17, 0), 0, .3, 1.25, el=.5), baur=_iks(lambda: baursaki((0, 0, 0)), 0, .0, 1.25, el=.5), chash=_iks(lambda: glb('cup2', 0, 0, .075, 0, z=0), 0, .4, 1.15, el=.5), golub=_iks(lambda: glb('golub', 0, 0, .3, 0, z=0), 0, 1.2, 1.2), yurta=_iks(lambda: yurta_kassa(0, 0, 0, 1.), 0, 0, 1.25, el=.25), lom=_iks(lambda: glb('i_lom', 0, 0, 1, 0, z=0), 0, .5, 1.2, el=.3), tvb=_iks(lambda: kok_tobe(0, 0), 0, .2, .97, el=.05), mon=_iks(monument, 0, .5, 1.2, el=.1), pesok=_iks(_pesok, 0, .45, 1.1, el=.6), remen=_iks(_remen, 0, .1, 1.1, el=.35), znak=_iks(_znak, 0, .15, 1.15, el=.05), pin=_iks(_pin, 0, .1, 1., el=.12), kal=_iks(_kal, 0, .15, 1.15, el=.15), kvadr=_iks(lambda: _ram(4), 0, .15, 1.1, el=.05), treug=_iks(lambda: _ram(3), 0, .15, 1.1, el=.05), molot=_iks(lambda: prop('cross_pein_hammer', 0, 0, .05, 0, z=0), 1.1, .5, 1.1, el=.1), gelik=_iks(_avto('c_g'), 0, .6, 1.25, el=.2), ben=_iks(_ben, 0, .5, .98, el=.1), piz=_iks(lambda: glb('t_piz', 0, 0, 1, 0, z=0), -1.5708, .3, 1.15, el=.12), kol=_iks(lambda: glb('t_col', 0, 0, 1, 0, z=0), 0, .3, 1.2, el=.35)).items(): SH['ik_' + _n] = _f

# ---------- «буквы в кадре» (вариант 2): объёмная надпись стоит в самой сцене
def _bukvy(s, st, tt, d, wf, v, col, r=.3, m=0., zem=False, em=0.):
    st(tt); bpy.context.view_layer.update(); K = sc.camera; M = K.matrix_world; fw = -(M.col[2].xyz); up = M.col[1].xyz; rt = M.col[0].xyz; f = K.data.lens / 36; half = d / f / 2      # половина высоты кадра на расстоянии d
    f_ = bpy.data.fonts.load(HERE + '/../../../fonts/Inter-Black.otf'); cu_ = bpy.data.curves.new('B', 'FONT'); cu_.body = s; cu_.font = f_; cu_.align_x = 'CENTER'; cu_.extrude = .13; cu_.bevel_depth = .018; cu_.bevel_resolution = 3; cu_.space_character = .94; o = link(bpy.data.objects.new('B', cu_)); bpy.context.view_layer.update(); w = o.dimensions.x; k = wf * 2 * half * 720 / 1280 / w; o.scale = (k,) * 3; o.data.materials.append(mt('bkv' + s, col, r, m, 0)); p = M.translation + fw * d + up * v * half
    if zem: q = (p - M.translation); p = M.translation + q * (-M.translation.z / q.z); p.z = 0; h2 = Vector((p.x - M.translation.x, p.y - M.translation.y, 0)); k *= h2.length / d; o.scale = (k,) * 3
    o.location = p; h2 = Vector((p.x - M.translation.x, p.y - M.translation.y, 0)); o.rotation_euler = (math.pi / 2, 0, math.atan2(h2.y, h2.x) - math.pi / 2); return o
def _b(n, *a, **k):
    def g(): st, ex = SH[n](); _bukvy(a[0], st, *a[1:], **k); return st, ex
    return g
SH['b_kafe'] = _b('n_kafe', 'УКРАЛИ', .9, 60, .86, .30, (1, .50, .05), .25)
SH['b_zhel'] = _b('n_zhel', '7300 Т', .62, 7.2, .78, .40, (.92, .16, .05), .3)
SH['b_365'] = _b('n_365', '365', .9, 95, .74, -.02, (.95, .95, .93), .3)
SH['b_instr'] = _b('n_instr', 'ОДНА', .7, 34, .74, .56, (.10, .35, .95), .3)

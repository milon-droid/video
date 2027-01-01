"""Новые 3D-иконки «Своего города» (движок _iks из bashnya/src/ikon3d.py)"""
def _pasport():
    k = _gl('psk', (.03, .07, .24), .4); z = _gl('psz', (1, .62, .16), .22, .95); b = _gl('psb', (.93, .90, .82), .7); _kub((0, 0, 0), (1.36, .16, 1.9), k, bv=.07); _kub((.03, 0, 0), (1.34, .11, 1.84), b, bv=.03)
    bpy.ops.mesh.primitive_torus_add(major_radius=.36, minor_radius=.035, location=(0, -.09, .22), rotation=(pi / 2, 0, 0)); bpy.context.object.data.materials.append(z); [_kub((x, -.09, .10 + h / 2), (.13, .04, h), z, bv=.01) for x, h in ((-.17, .20), (0, .36), (.17, .26))]; [_kub((0, -.09, y), (w, .04, .07), z, bv=.01) for y, w in ((-.42, .86), (-.58, .56), (.74, .7))]
def _kaplya():
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=48, radius=.7); o = bpy.context.object
    for v in o.data.vertices:
        if v.co.z > 0: q = v.co.z / .7; f = (1 - q) ** .75 / max(math.sqrt(1 - q * q), .05) if q < 1 else 0; v.co.x *= min(f, 1); v.co.y *= min(f, 1); v.co.z = .7 * q * 1.9
    o.data.materials.append(_gl('kpl', (.02, .30, .85), .06)); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); q = _zk((-.26, -.56, .10), .13, _gl('blk', (.85, .95, 1), .2)); q.scale = (.7, .4, 1.5)
def _korona():
    z = _gl('krz', (1, .58, .10), .2, .95); n = 60; V = []
    for i in range(n): a = 2 * pi * i / n; h = .45 + .62 * abs(((i * 5 / n) % 1) - .5) * 2; V += [(math.cos(a) * .9, math.sin(a) * .9, -.5), (math.cos(a) * 1.02, math.sin(a) * 1.02, h - .1)]
    o = mesh('kr', V, [(2 * i, 2 * ((i + 1) % n), 2 * ((i + 1) % n) + 1, 2 * i + 1) for i in range(n)], z, False); m = o.modifiers.new('s', 'SOLIDIFY'); m.thickness = .09
    bpy.ops.mesh.primitive_torus_add(major_radius=.93, minor_radius=.09, location=(0, 0, -.46)); bpy.context.object.data.materials.append(z)
    for i in range(5): a = 2 * pi * i / 5; _zk((math.cos(a) * 1.02, math.sin(a) * 1.02, 1.02), .11, z).scale = (1, 1, 1); a += pi / 5; _zk((math.cos(a) * .99, math.sin(a) * .99, -.08), .12, _gl('rub' + str(i % 2), (.85, .03, .05) if i % 2 else (.02, .25, .8), .08)).scale = (1, 1, 1)
def _dver():
    w = _gl('dvw', (.50, .30, .14), .5); s = _gl('dvs', (.03, .30, .62), .35); z = _gl('dvz', (1, .6, .15), .2, .9); [_kub((x, 0, 0), (.16, .26, 2.2), w, bv=.03) for x in (-.62, .62)]; _kub((0, 0, 1.12), (1.5, .30, .18), w, bv=.03); a = 1.0; _kub((-.54 + .53 * math.cos(a), -.53 * math.sin(a), 0), (1.06, .08, 2.04), s, (0, 0, -a), .02); _zk((-.54 + .95 * math.cos(a) - .06, -.95 * math.sin(a) - .08, 0), .07, z)
def _dom():
    b = _gl('dmb', (.86, .80, .68), .7); c = _gl('dmc', (.04, .16, .30), .1); k = _gl('dmk', (.80, .30, .12), .5); _kub((0, 0, 0), (1.5, .8, 2.1), b, bv=.03); _kub((0, 0, 1.09), (1.62, .92, .12), k, bv=.02)
    for i in range(5):
        for j in range(4):
            x, z = -.54 + j * .36, .82 - i * .4; _kub((x, -.40, z), (.22, .05, .24), c, bv=.01)
            if j in (0, 3): _kub((x, -.47, z - .15), (.30, .18, .12), k if i % 2 else b, bv=.02)
    _kub((0, -.41, -.94), (.3, .06, .3), k, bv=.01)
for _n, _f in dict(pasport=_iks(_pasport, 0, .25, 1.15), kaplya=_iks(_kaplya, 0, .3, 1.1), korona=_iks(_korona, 0, .2, 1.1, el=.35), dver=_iks(_dver, 0, .3, 1.2), dom=_iks(_dom, 0, .45, 1.2), palma=_iks(lambda: glb('palma', 0, 0, 2, 0, z=0), 0, 0, 1.2), kacheli=_iks(lambda: glb('kacheli', 0, 0, 1.5, 0, z=0), 0, .5, 1.3)).items(): SH['ik_' + _n] = _f

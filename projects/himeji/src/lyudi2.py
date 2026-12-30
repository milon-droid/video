"""Самураи с настоящими позами (PeaPufferFish, CC BY; prep_rab.py → man_sam*.blend), пламя, лепестки, подвижные части."""
_l = open(_ga + '/lyudi.py').read(); _l = _l.replace("'peas': .09}", "'peas': .09, 'samred': 1.45, 'samblk': 1.45, 'samor': 1.45}").replace("if kind in ('star', 'peas', 'muzh', 'zhilet'): lo_", "if kind in ('star', 'peas', 'muzh', 'zhilet', 'samred', 'samblk', 'samor'): lo_").replace("kind in ('muzh', 'star', 'peas', 'zhilet') else 2.1", "kind not in ('robe', 'archer', 'guard') else 2.1"); exec(_l)
JT.update({k: dict(sh=(.20, 1.40), el=(.45, 1.38), wr=(.68, 1.37), hd=(.76, 1.37)) for k in ('samred', 'samblk', 'samor')})
def kopyo(L=3.6, flag=0):                                                          # копьё яри; flag — узкий стяг за спиной
    e = link(bpy.data.objects.new('kp', None)); b = set(sc.objects); rod((0, 0, -1.2), (0, 0, L - 1.2), .018, MT['brus']); o = bpy.context
    mesh('ost', [(-.03, 0, L - 1.2), (.03, 0, L - 1.2), (0, 0, L - .85)], [(0, 1, 2)], _mat('stal', .3, (.7, .7, .72), 1)[0], False)
    if flag: m = mm(f'st{flag}', lambda: _mat(f'st{flag}', .8, {1: (.55, .03, .02), 2: (.75, .72, .66), 3: (.03, .05, .16)}[flag])[0]); mesh('fl', [(.02, 0, L - 1.3), (.55, .05, L - 1.3), (.55, .05, L - 3.0), (.02, 0, L - 3.0)], [(0, 1, 2, 3)], m, False)
    for o in set(sc.objects) - b: o.parent = e
    return e
def stroy(n, w, x0, y0, seed=1, flag=(1, 2), z=lambda x, y: 0, dx=1.5, dy=-1.9):    # строй самураев; возвращает шаг(путь): идут вдоль +y (лицом +y)
    mats2(); R = random.Random(seed); E = []
    for i in range(n):
        for j in range(w):
            x, y = x0 + (j - (w - 1) / 2) * dx + R.uniform(-.25, .25), y0 + i * dy + R.uniform(-.3, .3); k = R.choice(('samred', 'samblk', 'samor')); m = Man(k, x, y, z(x, y), pi, 0, R.uniform(.94, 1.05)); f = R.choice(flag) if R.random() < .4 else 0; m.hold(kopyo(R.uniform(3.2, 3.9), f), 1); E.append((m, x, y, R.random()))
    def go(d):
        for m, x, y, p in E: q = walkp(d / 1.35 + p, .45, .25); q.update(sh=(q.get('sh', (0, 0))[0], .75), el=(.3, 1.25)); m.pose(**q); m.at(x, y + d, z(x, y + d))
    return go
def kasa(m):                                                                       # соломенная шляпа строителя
    M_ = mm('kasa', lambda: _mat('kasa', .9, (.60, .45, .22))[0]); n = 20; o = mesh('ks', [(.33 * math.cos(2 * pi * i / n), -.02 + .33 * math.sin(2 * pi * i / n), 1.66) for i in range(n)] + [(0, -.02, 1.90)], [(i, (i + 1) % n, n) for i in range(n)], M_, False); o.parent = m.o; return o
OG = []
def ogonmat(k=2.6):                                                                 # пламя: плоскость с бегущим вверх шумом
    if 'plam' not in MT:
        m = bpy.data.materials.new('plam'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; N.clear(); out_ = N.new('ShaderNodeOutputMaterial'); uv = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(uv.outputs['UV'], sp.inputs[0]); oi = N.new('ShaderNodeObjectInfo')
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3.2, 1.5, 1); L.new(uv.outputs['UV'], mp.inputs[0]); nz = N.new('ShaderNodeTexNoise'); nz.noise_dimensions = '4D'; nz.inputs['Scale'].default_value = 1.7; nz.inputs['Detail'].default_value = 6; L.new(mp.outputs[0], nz.inputs['Vector']); mw = N.new('ShaderNodeMath'); mw.operation = 'MULTIPLY'; mw.inputs[1].default_value = 90; L.new(oi.outputs['Random'], mw.inputs[0]); L.new(mw.outputs[0], nz.inputs['W'])
        def ma(op, a, b_): n = N.new('ShaderNodeMath'); n.operation = op; [L.new(v, n.inputs[i]) if hasattr(v, 'links') else setattr(n.inputs[i], 'default_value', v) for i, v in enumerate((a, b_))]; return n.outputs[0]
        cx = ma('MULTIPLY', ma('ABSOLUTE', ma('SUBTRACT', sp.outputs[0], .5), 0), 2.0); a = ma('ADD', ma('MULTIPLY', ma('SUBTRACT', nz.outputs[0], .5), 3.4), ma('SUBTRACT', ma('MULTIPLY', ma('SUBTRACT', 1, sp.outputs[1]), 1.15), ma('ADD', .32, ma('MULTIPLY', ma('POWER', cx, 2.0), 1.1))))
        r = N.new('ShaderNodeValToRGB'); e = r.color_ramp.elements; e[0].position, e[0].color = .0, (.45, .015, .0, 1); e[1].position, e[1].color = .55, (1, .62, .14, 1); q = e.new(.22); q.color = (1, .15, .01, 1); L.new(a, r.inputs[0]); em = N.new('ShaderNodeEmission'); em.inputs[1].default_value = k; L.new(r.outputs[0], em.inputs[0]); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader'); al = N.new('ShaderNodeMapRange'); al.inputs[2].default_value = .30; L.new(a, al.inputs[0]); L.new(al.outputs[0], mx.inputs[0]); L.new(tr.outputs[0], mx.inputs[1]); L.new(em.outputs[0], mx.inputs[2]); L.new(mx.outputs[0], out_.inputs[0]); MT['plam'] = m; OG.append(mp)
    return MT['plam']
def plamya(x, y, z, w, h, rz=0):
    o = mesh('pl_', [(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, 0, h), (-w / 2, 0, h)], [(0, 1, 2, 3)], ogonmat(), False, uv=[(0, 0), (1, 0), (1, 1), (0, 1)]); o.location = (x, y, z); o.rotation_euler = (0, 0, rz); o.visible_shadow = False; return o
def goret(t, v=2.6): [mp.inputs['Location'].__setattr__('default_value', (0, -t * v, 0)) for mp in OG]
def lepestki(n, c, r, h, seed=1, col=(.95, .62, .70), s=.045):                      # лепестки: падают и кружат
    m = mm(f'lep{col}', lambda: _mat('lep', .8, col)[0]); R = random.Random(seed); me = bpy.data.meshes.new('lp'); me.from_pydata([(-1, 0, 0), (0, -.7, .15), (1, 0, 0), (0, .7, .15)], [], [(0, 1, 2, 3)]); me.materials.append(m); P = []
    for _ in range(n): o = link(bpy.data.objects.new('lp', me)); o.scale = (s * R.uniform(.7, 1.3),) * 3; P.append((o, R.uniform(-r, r), R.uniform(-r, r), R.random(), R.uniform(0, 6)))
    def go(t, v=1.):
        for o, x, y, p, q in P: u = (p + t * v * .22) % 1; o.location = (c[0] + x + 1.2 * math.sin(q + u * 7) + 3 * u, c[1] + y + .8 * math.cos(q * 2 + u * 6), c[2] + h * (1 - u)); o.rotation_euler = (q + u * 19, u * 13, q * 2)
    return go
def dvig(os_, dz=0, dx=0, dy=0, rot=(0, 0, 0)):                                     # сдвинуть набор деталей
    for o in os_:
        if 'b0' not in o: o['b0'] = tuple(o.location)
        b = o['b0']; o.location = (b[0] + dx, b[1] + dy, b[2] + dz); o.rotation_euler = rot
def vid(os_, on):
    for o in os_: o.hide_render = not on
def upal(t, a, b=.0): u = min(max((t - a) / .10, 0), 1); return u >= .01, 6 * (1 - u) ** 2                     # появление падением

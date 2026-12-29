"""Остальные планы «Вечной шаурмы»: core, wrap, sauce, fused, bite, reveal. Запуск — через anim.py <план>."""
from anim import *
import anim as A_
BL = (.015, .015, .02)
def bare(cam, cast, lt=True):
    people.CAST[:] = [(x, None) for x in cast]; people.LH.clear(); people.SZ.update({k: 1.30 for k in ('phil', 'ellie', 'av_Eugenia', 'snow', 'rain', 'jay')}); people.SZ['rex'] = 1.5; people.SZ['victoria'] = 1.45; world()
def faces(root): return [Face(o, i) for i, o in enumerate([o for o in root.children_recursive if o.name[:4] == 'neck'])]
def cam_(c, p, t): c.location = p; c.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler()
class Core:                                                  # слои раздвигаются шторой, внутри маленький Рекс: «Закройте, дует»
    def __init__(s):
        bare(0, ['rex']); kiosk(); grill(glow=.8); dn = bump(mm('downfill', (.93, .92, .88), .95), 40, 1, .03); s.M = []
        for t in range(9):
            for k in range(6):
                c = CO[(t * 3 + k * 7) % len(CO)]; m = mm(f'p{c}', c, .34, coat=.25); n = 60; F = [(i * 16 + j, (i + 1) * 16 + j, (i + 1) * 16 + (j + 1) % 16, i * 16 + (j + 1) % 16) for i in range(n) for j in range(16)]
                d = bpy.data.meshes.new('l'); d.from_pydata([(0, 0, 0)] * (61 * 16), [], F + [tuple(range(15, -1, -1)), tuple(range(n * 16, n * 16 + 16))]); d.materials.append(m); d.materials.append(dn); d.polygons.foreach_set('use_smooth', [True] * len(d.polygons)); d.polygons[-1].material_index = 1; d.polygons[-2].material_index = 1; obj(d); s.M.append((d, t, k))
        s.e = people.person(None, 4, 'toon', col=(.75, .42, .02)); s.e.location = (0, -.12, .86); s.e.scale = (.62,) * 3; s.lamp = area((0, -.75, 2.05), (0, -.1, 1.2), 1, .3, (1, .78, .5)); L.camera((0, -3.6, 1.45), (0, 0, 1.28), 46, 4, 3.4); s.c = L.sc.camera; people.heads_on(); light(); L.sc.view_layers[0].update(); s.f = faces(s.e)[0]
        area((0, -.75, 2.05), (0, -.1, 1.2), 8, .3, (1, .78, .5)); area((0, -3.4, 2.1), (0, -.2, 1.3), 24, .8, (1, .92, .8)); feathers(60, (0, -1.0, 1.0), (.5, .3, .6), (.03, .07)); s.fe = [(o, o.location.copy(), o.rotation_euler.copy()) for o in L.sc.objects if o.data == people.CH.get('fe')]
    def at(s, t):
        op = sm(.05, .75, t) - .55 * sm(2.45, 2.72, t)
        for d, k0, k in s.M:
            r = .42 + k * .125; g = max(0, op * 1.12 - .02 * k - .015 * abs(k0 - 4)); a0 = .02 + (.62 + .05 * k - (abs(k0 - 4) < 2) * .10) * g + .012 * math.sin(t * 13 + k0 + k); a = (a0 + (2 * pi - 2 * a0) * np.arange(61) / 60)[:, None]; b = (np.arange(16) / 16 * 2 * pi)[None]; q = r + .075 * np.cos(b) * (1 + .12 * np.sin(a * 23 + k)); V = np.stack([q * np.sin(a), -q * np.cos(a), np.broadcast_to(k0 * .30 + .165 * np.sin(b), q.shape)], -1); d.vertices.foreach_set('co', V.astype('f').ravel()); d.update()
        f = s.f; f.clear(); talk = sm(1.15, 1.2, t) * (1 - sm(2.15, 2.25, t)); cam_(s.c, (0, -3.6 + .95 * sm(.2, 1.6, t), 1.45 - .04 * t), (0, 0, 1.28 - .02 * t)); L.sc.view_layers[0].update()
        f.key('blink', max(1 - sm(.55, .8, t), bell(.98, .08, t), bell(2.3, .09, t))); f.gaze(s.c.location, sm(.7, .95, t)); f.key('open', talk * (.35 + .45 * abs(math.sin((t - 1.15) * 13.5)))); f.key('sad', .7 * sm(.9, 1.2, t)); f.n.rotation_euler = (f.r0[0] + .03 * math.sin(t * 5) + .05 * talk * math.sin(t * 14), .05 * math.sin(t * 3), f.r0[2] * .3); s.e.rotation_euler = (0, .02 * math.sin(t * 31) * sm(.9, 1.1, t), 0)
        for i, (o, p, r) in enumerate(s.fe): o.location = p + Vector((.10 * math.sin(t * 2 + i), -.05 * t, -.22 * t + .03 * math.sin(t * 5 + i))); o.rotation_euler = (r[0] + t * 1.5, r[1] + t, r[2])
class Wrap:                                                  # ковёр накручивается вокруг компании, снизу защёлкивается фольга
    CAST = ['phil', 'ellie', 'av_Eugenia', 'victoria', 'jay', 'snow', 'rex', 'rain', 'ellie']
    def __init__(s, sauce_=False):
        bare(0, s.CAST); table(); s.p = p = empty(None, (0, 0, .1), (0, 0, .2)); lettuce(p, 2.2, .66); old = set(L.sc.objects); roll(p); new = [o for o in L.sc.objects if o not in old]; s.lt = next(o for o in L.sc.objects if o.parent == p and o.type == 'MESH' and o.data.materials and o.data.materials[0] == CH['leaf']); s.lv = [(o, o.location.copy()) for o in p.children if o.type == 'MESH' and o.data.materials and o.data.materials[0] == CH['leaf']]; s.r = next(o for o in new if o.data and o.data.name.startswith('roll')); fm = CH['foil']; s.fo = [(o, o.location.copy()) for o in new if o.type == 'MESH' and o.data.materials and o.data.materials[0] == fm]; s.pp = [(o, o.location.copy(), o.rotation_euler.copy()) for o in new if o.parent == p and o.type == 'EMPTY']
        L.camera((.2, -5.0, 2.75), (.05, 0, 1.72), 45, 5); s.c = L.sc.camera; people.heads_on(); L.sc.view_layers[0].update(); s.F = faces(p); s.v = np.array([v.co for v in s.r.data.vertices]); [bpy.data.objects.remove(o) for o in list(L.sc.objects) if o.type == 'LIGHT']; L.sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.02, .026, .045, 1); L.area((1.6, 1.9, 3.2), (0, 2.6, 1.6), 30, .6, (1, .42, .14)); L.area((-2.8, -2.5, 3.6), (0, 0, 1.6), 230, .8, (1, .80, .55)); L.area((2.7, .6, 3.2), (0, 0, 1.9), 190, .8, (.4, .62, 1)); L.area((.5, -5, 1.6), (0, 0, 1.6), 24, 2, (1, .85, .7)); N = len(s.v) // 25; s.sh = None
    fall = lambda s, t, i: (lambda q: 2.6 * (1 - q) ** 2 if q < 1 else -.10 * math.sin(min(pi, (t - .42 - i * .035) * 16)))(max(0, min(1, (t + .12) / (.54 + i * .035))))
    def fuss(s, t):
        for i, (o, l, r) in enumerate(s.pp): o.location = l + Vector((0, 0, .035 * math.sin(t * 9 + i * 1.7) + s.fall(t, i))); o.rotation_euler = (r[0] + .05 * math.sin(t * 8 + i), r[1] + .06 * math.sin(t * 7 + 2 * i), r[2])
        L.sc.view_layers[0].update()
        for f in s.F: f.clear(); f.gaze(s.c.location, .9 * bell(.9 + f.i * .17 % .8, .8, t)); f.key('blink', bell((f.i * .37) % 1.7 + .2, .1, t)); f.key('wide', .8 * bell(.5, .4, t)); f.n.rotation_euler = (f.r0[0] + .05 * math.sin(t * 9 + f.i), f.r0[1] + .06 * math.sin(t * 7 + f.i), f.r0[2])
    def at(s, t):
        q = sm(.0, 1.15, t); v = s.v.copy(); th = (1 - q) * 5.2; z = v[:, 2]; R = np.hypot(v[:, 0], v[:, 1]); o = 1 + 1.5 * (1 - q) ** 1.5; a = np.arctan2(v[:, 0], -v[:, 1]) + th * (1 - .25 * z / 2.4); R = R * o; v[:, 0] = R * np.sin(a); v[:, 1] = -R * np.cos(a); v[:, 2] = z + (1 - q) * (-1.1 + .35 * np.sin(a * 2)); s.r.data.vertices.foreach_set('co', v.astype('f').ravel()); s.r.data.update()
        k = sm(1.12, 1.34, t); hop = .10 * math.sin(pi * max(0, min(1, (t - 1.3) / .22))); s.p.rotation_euler = (0, .10 * sm(1.3, 1.9, t), .2 + .9 * q + .12 * t); s.p.location.z = .1 + hop
        for o_, l in s.fo: o_.location = l - Vector((0, 0, 2.2 * (1 - k))); o_.hide_render = k < .02
        sq = 1 - .10 * bell(1.32, .10, t); s.p.scale = (1 / sq ** .5, 1 / sq ** .5, sq); [setattr(o, 'location', l - Vector((0, 0, 1.7 * (1 - sm(.35, .8, t))))) for o, l in s.lv]; cam_(s.c, (.2 - .25 * t, -4.6 + .75 * sm(1.0, 2, t), 2.85), (.05, 0, 1.80 + .22 * sm(1.2, 2, t))); s.fuss(t)
class Sauce(Wrap):
    fall = lambda s, t, i: 0                                         # пожарный шланг: струя, волна по лицам, потёки
    def __init__(s):
        super().__init__(); st = mm('steel', (.6, .6, .62), .2, 1); s.n = n = empty(None, (1.35, -.75, 3.75)); n.rotation_euler = (Vector((0, -.1, 2.7)) - Vector((1.35, -.75, 3.75))).to_track_quat('Z', 'Y').to_euler(); me('cone', st, n, (0, 0, 0), vertices=48, radius1=.17, radius2=.10, depth=.7); me('torus', mm('brass', (.7, .42, .12), .25, 1), n, (0, 0, .33), major_radius=.11, minor_radius=.03)
        tube([(1.38, -.77, 3.8), (1.75, -.95, 4.1), (2.2, -1.1, 4.0), (2.6, -1.2, 3.4), (2.9, -1.3, 2.4)], .19, bump(mm('hose', (.62, .04, .03), .8), 60, .5, .02)); s.p.location = (0, 0, .1); s.p.rotation_euler = (0, 0, 1.3); mb = bpy.data.metaballs.new('s'); mb.resolution = .05; mb.render_resolution = .026; s.mo = L.link(bpy.data.objects.new('s', mb)); mb.materials.append(mm('sauce', (.90, .86, .74), .13, sss=.25, coat=.5)); r = random.Random(3); s.E = []
        J = [Vector(x) for x in ((1.05, -.62, 3.5), (.6, -.4, 3.25), (.2, -.2, 2.95), (0, -.1, 2.74))]; JR = (.11, .13, .16, .20)
        for i in range(3):
            for k in range(9): u = (i + k / 9) / 3; s.E.append(('jet', .22 + .22 * u, J[i].lerp(J[i + 1], k / 9), (JR[i] + (JR[i + 1] - JR[i]) * k / 9) * 1.5, r.random()))
        for i in range(34): a = r.uniform(0, 6.28); q = .66 * math.sqrt(r.random()); s.E.append(('pool', .45 + q * .9, Vector((q * sin(a), -q * cos(a), 2.52 - q * .10)), r.uniform(.15, .23), 0))
        for a, l in ((-1.3, .5), (-.85, .95), (-.5, .35), (-.12, 1.25), (.2, .55), (.62, .8), (1.1, .3), (1.6, .7), (-1.8, .8)):
            for k in range(int(4 + l * 13)): z = k * .085; s.E.append(('drip', 1.0 + r.random() * .05 + z * .95, Vector(((.70 - .05 * min(1, z)) * sin(a), -(.70 - .05 * min(1, z)) * cos(a), 2.46 - z)), .125 - .03 * min(1, z), l))
        for i in range(30): a = i / 30 * 6.28; s.E.append(('rim', .85 + .012 * abs(15 - i), Vector((.66 * sin(a), -.66 * cos(a), 2.44)), .15 + .03 * math.sin(i * 2.3), 0))
        for i in range(34): s.E.append(('drop', .42 + r.random() * 1.9, Vector((r.gauss(0, .9), r.gauss(-.5, .7), r.uniform(.7, 2.3))), r.uniform(.035, .085), 0))
        s.G = [(mb.elements.new(), *e) for e in s.E]; 
        for e in s.G: e[0].radius = .001; e[0].co = (0, 0, -20)
    def at(s, t):
        on = sm(.18, .3, t); s.p.rotation_euler = (.03 * math.sin(t * 33) * on, .04 * on + .03 * math.sin(t * 27) * on, 1.3 + .25 * t); s.n.location = Vector((1.35, -.75, 3.75)) + Vector((math.sin(t * 41), math.cos(t * 37), math.sin(t * 29))) * .02 * on + Vector((.9, 0, .5)) * (1 - sm(0, .2, t)); cam_(s.c, (-.40 + .012 * math.sin(t * 50) * on, -4.7 + .35 * t, 3.10), (.30, 0, 2.48)); s.fuss(t)
        for e, k, t0, p, r, l in s.G:
            q = t - t0
            if q < 0: e.co = (0, 0, -20); e.radius = .001; continue
            if k == 'jet': w = p + Vector((math.sin(t * 40 + p.x * 9), math.cos(t * 33 + p.x * 7), math.sin(t * 47 + p.z * 5))) * .018; e.co = w; e.radius = r * (1 + .10 * math.sin(t * 52 - p.x * 14))
            elif k == 'drop': v = p; e.co = (v.x * q, -.1 + v.y * q, 2.75 + v.z * q - 4.6 * q * q); e.radius = r if e.co[2] > .1 else .001
            else: e.co = p; e.radius = r * sm(0, .22, q)
class Fused:                                                 # вертел разогнался: куртки сливаются в один красный пуховик
    def __init__(s):
        bare(0, Wrap.CAST); kiosk(); grill(glow=1.4); s.p = p = empty(); s.m = []; k = 24
        for i in range(k): t = i / (k - 1); r = .42 + .50 * t; c = CO[(i * 5) % len(CO)]; m = bump(L.mat(f'fu{i}', c, .34, coat=.3), 12, .35, .03); o = me('torus', m, p, (0, 0, 3.1 * t), major_radius=r, minor_radius=.095, major_segments=90, minor_segments=18); s.m.append((m, c, o))
        me('cone', mm('fuc', (.30, .015, .015), .4), p, (0, 0, 1.55), radius1=.42, radius2=.90, depth=3.1, vertices=64)
        for i in range(30): t = (i + .7) / 30; a = i * 2.39996; r = .42 + .50 * t + .10; e = empty(p, (r * sin(a), -r * cos(a), 3.1 * t - .16), (.25, 0, a)); e.name = 'neck'; people.QQ.append((e, 0, 0)); 
        q_ = people.lib_head
        L.camera((0, -5.2, 1.3), (0, 0, 1.6), 45, 6); s.c = L.sc.camera
        for j, (e, a, b) in enumerate(people.QQ): h = people.lib_head(e, Wrap.CAST[j % 9]); h.scale = [v * 1.05 for v in h.scale]
        people.QQ.clear(); light(1.3); L.sc.view_layers[0].update(); s.F = faces(p); L.sc.render.use_motion_blur = True; L.sc.render.motion_blur_shutter = .38
    def rot(s, t): return .2 + .6 * t + 2.6 * max(0, t - .35) ** 2.2
    def at(s, t):
        L.sc.render.use_persistent_data = False; mix = sm(.75, 1.7, t); s.p.animation_data_clear()
        for f in (0, 2): s.p.rotation_euler = (0, 0, -s.rot(t + (f - 1) / FPS)); s.p.keyframe_insert('rotation_euler', frame=f + 10)
        for fc in s.p.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for kp in fc.keyframe_points: kp.interpolation = 'LINEAR'
        for i, (m, c, o) in enumerate(s.m): m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*[a + (b - a) * mix for a, b in zip(c, (.62, .025, .025))], 1); o.scale = (1 + .10 * bell(1.6, .7, t) * math.sin(i * .8 - t * 12), ) * 2 + (1 + .5 * mix,)
        k = sm(.3, 2.4, t); cam_(s.c, (.05 * k * math.sin(t * 47), -5.2 + .6 * k, 1.3 + .04 * k * math.sin(t * 39)), (0, 0, 1.6)); s.c.rotation_euler.rotate_axis('Z', .10 * k * math.sin(t * 6)); 
        for f in s.F: f.clear(); f.key('wide', sm(.5, 1, t)); f.key('open', .55 * sm(.9, 1.5, t)); f.key('smile', 0)
        L.sc.frame_set(11)
def phil_eater(p=None):                                      # рыжий в чёрном пуховике держит шаурму с компанией
    q = people.person(p, 4, 'toon', col=BL); q.name = 'eater'; r = empty(q, (.02, -.56, .40), (-.50, 0, .1), .15); r.name = 'roll'; lettuce(r, 2.2, .66); n0 = len(people.QQ); roll(r, seed=3); H = []
    for x in (-1, 1): h = empty(q, (.03 + x * .125, -.56, .46), (1.05, 0, x * .75), .40); mitt(h, (.03, .03, .04), .85); H.append((h, h.location.copy()))
    return q, r, H
class Bite:                                                  # поднёс, открыл рот, хрум, жуёт
    def __init__(s):
        bare(0, Wrap.CAST); kiosk(); grill(glow=.22); s.q, s.r, s.H = phil_eater(); L.camera((-1.25, -1.75, 1.02), (.0, -.25, .82), 46, 4, 1.85); s.c = L.sc.camera; QQ = people.QQ
        for j, (q, t, tl) in enumerate(QQ): n = 'phil' if q == s.q else [x for x in Wrap.CAST if x != 'phil'][j % 8]; people.lib_head(next(o for o in q.children if o.name[:4] == 'neck'), n, turn=0 if q == s.q else t, tilt=0 if q == s.q else tl)
        QQ.clear(); light(); area((-1.1, -2.2, 1.9), (0, -.2, .85), 40, .6, (1, .84, .62)); L.sc.view_layers[0].update(); s.F = faces(s.q); s.h = next(f for f in s.F if f.n.parent == s.q); s.F.remove(s.h); s.r0 = s.r.location.copy(); s.fe = []; r = random.Random(4)
        for i in range(60): e = obj(feather(), None, (0, 0, -9), (r.uniform(0, 6), r.uniform(0, 6), r.uniform(0, 6)), r.uniform(.025, .06)); s.fe.append((e, Vector((r.gauss(0, .35), r.uniform(-.8, -.1), r.uniform(-.1, .8))), r.uniform(-4, 4), e.rotation_euler.copy()))
    def at(s, t):
        up = sm(.1, .62, t); bite = sm(.78, .90, t); f = s.h; f.clear(); d = Vector((0, .02 * up + .13 * bite, -.16 + .22 * up + .02 * bite)) + Vector((0, -.12, -.16)) * sm(1.05, 1.35, t); s.r.location = s.r0 + d
        for h, l in s.H: h.location = l + d
        L.sc.view_layers[0].update(); ch = sm(1.0, 1.1, t); f.key('open', 1.25 * sm(.25, .7, t) * (1 - bite) + ch * .28 * abs(math.sin((t - 1.0) * 11))); f.key('wide', .8 * sm(.2, .6, t) * (1 - bite)); f.key('smile', .5 * ch); f.key('blink', max(bell(.92, .12, t), bell(1.75, .09, t))); w = sm(1.15, 1.3, t); f.gaze(s.r.matrix_world @ Vector((0, 0, 2.6)) if w < .5 else s.c.location, (1 - w) if w < .5 else w); f.n.rotation_euler = (f.r0[0] - .16 * bell(.55, .4, t) + .14 * bell(.88, .16, t) + ch * .03 * math.sin(t * 22), .05 * ch * math.sin(t * 11), .05)
        for g in s.F: g.clear(); g.key('wide', up); g.key('up', up); g.key('open', .6 * bell(.8, .3, t)); g.key('blink', bell(.3 + g.i * .13 % .6, .1, t))
        cam_(s.c, (-1.25 + .75 * sm(1.0, 1.5, t) + .02 * bell(.9, .1, t), -1.75 + .12 * sm(0, .8, t) - .22 * sm(1.0, 1.5, t), 1.02 + .02 * bell(.9, .1, t)), (.0, -.25, .82))
        o = s.r.matrix_world @ Vector((0, 0, 2.55))
        for e, v, w, r in s.fe:
            q = t - .86
            if q < 0: e.location = (0, 0, -9); continue
            k = (1 - math.exp(-3 * q)) / 3; e.location = o + v * k * 1.5 - Vector((0, 0, .25 * q * q / (1 + q))); e.rotation_euler = (r[0] + w * q, r[1] + w * q * .6, r[2])
class Reveal:                                                # отъезд: он сам на вертеле; вертел раскручивается и приезжает ровно в первый кадр ролика
    def __init__(s):
        s.H = Hook(slot=True); s.R, s.F, s.J, s.c = s.H.R, s.H.F, s.H.J, s.H.c; s.q = s.H.eat; L.sc.view_layers[0].update(); s.h = next(f for f in s.F if f.n.parent == s.q); s.a = s.H.ang; s.F = [f for f in s.F if f is not s.h]; w = s.R.matrix_world.inverted() @ s.h.n.matrix_world.translation; s.z = w.z + .25; s.rad = math.hypot(w.x, w.y)
    def at(s, t):
        T = A_.DUR['reveal']; u = sm(1.55, T, t); front = s.a; end = .30
        while front < end: front += 2 * pi
        s.H.at(0, t0=t - T); k = sm(.15, 1.5, t); s.R.rotation_euler[2] = (front + .10 - .12 * t) * (1 - u) + (end - .46 * (t - T)) * u; near = Vector((-.30, -s.rad - 1.45, s.z + .10)); wide = Vector((0, -6.6, 1.55)); hk = s.H.c0; p = near.lerp(wide, k).lerp(hk, sm(1.9, T, t)); tn = Vector((0, -s.rad, s.z - .08)); tg = tn.lerp(Vector((0, 0, 1.50)), k).lerp(Vector((0, 0, 1.52)), sm(1.9, T, t)); cam_(s.c, p, tg); fd = s.c.data.dof; fd.focus_distance = 1.5 + 4.2 * k + (2.8 - 5.7) * sm(1.9, T, t); s.c.data.lens = 46 + 4 * sm(1.9, T, t); L.sc.view_layers[0].update()
        f = s.h; f.clear(); f.key('open', .25 * abs(math.sin(t * 11)) * (1 - sm(1.1, 1.3, t))); f.gaze(s.c.location, .9); f.key('wide', sm(1.0, 1.25, t)); f.key('blink', bell(.95, .1, t)); f.key('smile', .5)

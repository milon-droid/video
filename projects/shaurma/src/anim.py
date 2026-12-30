"""Пробное движение. python3 anim.py <hook|nozh> --f 0-60[:2] [--w 540] [--spp 12] [--th 2] --out папка. 24 к/с."""
import sys, os, argparse, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shots3 import *
import people, lib as L, numpy as np
from anim_time import FPS, DUR
sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, (x - a) / (b - a))))
bell = lambda c, w, x: sm(c - w, c, x) * (1 - sm(c, c + w, x))
def light(k=1):                                              # как в Sprite Fright: темнота, жар сзади, один тёплый ключ, холодный край
    for o in [o for o in L.sc.objects if o.type == 'LIGHT' and o.location.y < 1]: bpy.data.objects.remove(o)
    L.sc.world.node_tree.nodes['Background'].inputs[0].default_value = (.020, .026, .045, 1)
    area((-2.6, -2.2, 3.4), (.1, -.5, 1.45), 210 * k, .55, (1, .76, .48)); area((2.3, -.55, 2.9), (0, -.7, 1.4), 150 * k, .6, (.34, .55, 1)); area((1.2, -3.6, -.1), (0, -.6, 1.4), 9 * k, 1.8, (1, .55, .35)); area((-.6, -4.2, 2.2), (0, -.6, 1.4), 20 * k, 2.2, (.75, .82, 1))
    area((-1.9, .2, 1.2), (0, -.6, 1.3), 60 * k, .8, (1, .32, .08), 2.4)      # жар горелок лижет левый бок
EXTRA = [None]
class Face:
    """Мимика одной головы: key(имя, величина). Меши свои, чтобы лица жили порознь."""
    def __init__(s, neck, i):
        s.n, s.i, s.K = neck, i, {}; s.r0 = neck.rotation_euler.copy(); s.z0 = neck.location.z
        for o in neck.children_recursive:
            if o.type == 'MESH' and o.data.shape_keys:
                o.data = o.data.copy()
                for q in o.data.shape_keys.key_blocks[1:]: s.K.setdefault(q.name, []).append(q)
    def key(s, k, v):
        for q in s.K.get(k, []): q.slider_min = -1; q.value = v
    def clear(s): [s.key(k, 0) for k in s.K]
    def gaze(s, target, amp=1.):                             # взгляд на точку мира, глаза поворачиваются в своих осях
        d = s.n.matrix_world.inverted() @ Vector(target) - Vector((0, 0, .3)); y = max(-1, min(1, math.atan2(d.x, -d.y) / .75)) * amp; p = max(-1, min(1, math.atan2(d.z, math.hypot(d.x, d.y)) / .6)) * amp
        s.key('left', max(0, y)); s.key('right', max(0, -y)); s.key('up', max(0, p)); s.key('down', max(0, -p)); return y, p
def setup(cam, cast=None, hole=None):
    people.CAST[:] = cast or AN; people.LH.clear(); world(); kiosk(); grill(); people.SZ.update({k: 1.30 for k in ('phil', 'victoria', 'ellie', 'av_Eugenia', 'snow', 'rain', 'jay')}); people.SZ['rex'] = 1.5; people.SZ['victoria'] = 1.45; R, _ = spit(spin=.1, gap=.68, tiers=(7, 9, 9, 10), skip=((2, 3), (2, 4), (2, 5), (3, 4)) if hole is not None else ()); EXTRA[0] = EXTRA[0](R) if hole is not None else None; cam(); people.heads_on(); light(); L.sc.view_layers[0].update()
    F = [Face(o, i) for i, o in enumerate([o for o in R.children_recursive if o.name[:4] == 'neck'])]; J = [(o, o.rotation_euler.copy(), o.scale.copy()) for e in R.children for o in e.children if e.name[:1] == 'e' and o.type == 'EMPTY']; return R, F, J
def crowd(F, J, t, wob=1.):                                  # все дышат и трясутся вместе с вертелом
    for i, (o, r, s) in enumerate(J):
        a = i * 1.7; q = math.sin(t * 9 + a) * .018 * wob; o.rotation_euler = (r[0] + q, r[1] + math.sin(t * 7.3 + a * 2) * .022 * wob, r[2]); k = 1 + math.sin(t * 11 + a) * .013 * wob; o.scale = (s[0] / k ** .5, s[1] / k ** .5, s[2] * k)
    for f in F:
        a = f.i * 2.1; f.clear(); f.n.rotation_euler = (f.r0[0] + math.sin(t * 9 + a - .9) * .045 * wob, f.r0[1] + math.sin(t * 7.3 + a - .8) * .06 * wob, f.r0[2]); f.key('blink', bell((a * .37) % 2.2 + .25, .11, t % 2.6))
class Hook:
    def __init__(s, slot=False):
        if slot:
            from anim2 import phil_eater
            def mk(R): a = 2 * pi * 4 / 9; e = empty(R, (.92 * sin(a), -.92 * cos(a), 1.22), (.05, 0, a), 1.28); s.eat = phil_eater(e)[0]; s.ang = -a; return e
            EXTRA[0] = mk
        s.R, s.F, s.J = setup(lambda: L.camera((0, -3.75, 1.62), (0, 0, 1.52), 50, 4.5, 2.8), [(x, None) for x in ('phil', 'ellie', 'phil', 'victoria', 'av_Eugenia', 'rex', 'snow', 'jay', 'snow', 'ellie', 'victoria', 'phil', 'av_Eugenia', 'snow', 'ellie', 'victoria', 'phil', 'jay')], 4 if slot else None); people.SZ['rex'] = 1.5; s.c = L.sc.camera; s.c0 = s.c.location.copy()
    def at(s, t, t0=0):                                      # t0 < 0 — конец ролика: то же качание, чтобы стык был незаметен
        s.R.rotation_euler[2] = .30 - t * .46 + .02 * math.sin(t * 9); s.c.location = s.c0 + Vector((math.sin(t * 1.1) * .03, .22 * sm(0, 2.75, t), .02 * math.sin(t * 1.7))); crowd(s.F, s.J, t + t0); L.sc.view_layers[0].update()
        for f in s.F:                                        # заметил зрителя -> посмотрел -> отвернулся; рот живёт у каждого по-своему
            on = bell((f.i * .61) % 1.9 + .55, .55, t); tg = s.c.location if on > .02 else s.c.location; f.gaze(tg, on); f.key('smile', on * (.9 if f.i % 3 == 0 else .15)); f.key('wide', on * (1 if f.i % 3 == 1 else .2)); f.key('sad', (1 - on) * (.5 if f.i % 4 == 2 else 0)); f.n.rotation_euler[2] = f.r0[2] * (1 - on * .6)
class Nozh:                                                  # лезвие проходит у самого носа рыжего: косится, моргает, улыбается
    def __init__(s):
        s.R, s.F, s.J = setup(lambda: L.camera((-.10, -2.75, 1.72), (.02, -.6, 1.56), 58, 3.6, 1.75), [(x, None) for x in ('av_Eugenia', 'jay', 'ellie', 'victoria', 'snow', 'phil', 'rain', 'rex', 'ellie')]); s.c = L.sc.camera
        ph_ = [f for f in s.F if any('phil' in o.name for o in f.n.children_recursive)]; s.h = min(ph_, key=lambda f: abs(f.n.matrix_world.translation.z - 1.45) * 2 + f.n.matrix_world.translation.y * .3); w = s.h.n.matrix_world.translation; s.r0 = s.R.rotation_euler[2] - math.atan2(w.x, -w.y) + .10; s.R.rotation_euler[2] = s.r0; L.sc.view_layers[0].update(); w = s.h.n.matrix_world.translation.copy(); s.z = w.z + .30; print('герой', [round(v, 2) for v in w])
        s.c.location = (w.x - .22, w.y - 1.95, s.z + .16); s.c.rotation_euler = (Vector((w.x + .02, w.y, s.z + .03)) - s.c.location).to_track_quat('-Z', 'Y').to_euler(); s.c.data.lens = 50; s.c.data.dof.focus_distance = 1.75; s.c0 = s.c.location.copy(); s.yb = w.y - .52; s.xb = w.x
        s.k = empty(None, (.62, -1.60, 2.6)); s.k.rotation_euler = (-.35, .06, pi - .10); blade(s.k, 2.0); h = empty(s.k, (0, 0, 0), (0, 0, 1.75 + pi)); mitt(h)
        r = random.Random(3); s.fe = []; s.sl = []; L.LIB
        m = CH['blade']; n = m.node_tree; I = n.nodes['Principled BSDF'].inputs; I['Metallic'].default_value = .55; I['Roughness'].default_value = .24
        tc = n.nodes.new('ShaderNodeTexCoord'); sp = n.nodes.new('ShaderNodeSeparateXYZ'); n.links.new(tc.outputs['Object'], sp.inputs[0]); mr = n.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value = -.13; mr.inputs[2].default_value = 0; n.links.new(sp.outputs['Z'], mr.inputs[0]); cr = n.nodes.new('ShaderNodeValToRGB'); e = cr.color_ramp.elements; e[0].color = (.95, .97, 1, 1); e[0].position = .20; e[1].color = (.30, .33, .38, 1); e[1].position = .25; q = e.new(1.); q.color = (.62, .66, .72, 1); n.links.new(mr.outputs[0], cr.inputs[0])
        t = n.nodes.new('ShaderNodeTexNoise'); mp = n.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (3, 1, 160); n.links.new(tc.outputs['Object'], mp.inputs[0]); n.links.new(mp.outputs[0], t.inputs['Vector']); x = n.nodes.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = 'MULTIPLY'; x.inputs[0].default_value = .55; n.links.new(cr.outputs[0], x.inputs[6]); n.links.new(t.outputs['Color'], x.inputs[7]); n.links.new(x.outputs[2], I['Base Color']); L.area((-.4, w.y - 2.6, s.z + 1.6), (w.x, w.y - .5, s.z + .2), 26, 1.0, (.8, .9, 1))
        for i in range(9):                                   # ломти куртки отваливаются за лезвием
            old = set(L.sc.objects); slices([(0, 0, -9, 1)], seed=i); o_ = next(o for o in L.sc.objects if o not in old); s.sl.append((o_, 1.50 + i * .11, (-1) ** i * r.uniform(.16, .40), (-1) ** i * r.uniform(.15, .5), r.uniform(-3, 3), o_.rotation_euler.copy()))
        for i in range(170): e = obj(feather(), None, (0, 0, -9), (r.uniform(0, 6), r.uniform(0, 6), r.uniform(0, 6)), r.uniform(.035, .10)); s.fe.append((e, r.uniform(.75, 2.5), Vector((r.uniform(-.55, .40), s.yb + .06 + r.gauss(0, .05), 0)), Vector((r.gauss(-.25, .35), r.uniform(-.75, .05), r.uniform(-.1, .85))), e.rotation_euler.copy(), r.uniform(-4, 4)))
    def kz(s, t): return s.z + 1.0 - .80 * sm(.0, .70, t) - 1.30 * sm(1.05, 2.5, t) + .028 * math.sin(t * 34) * bell(1.7, .9, t)      # замах, пауза у глаз, срез вниз
    def at(s, t):
        cut = bell(1.8, 1.0, t); s.R.rotation_euler[2] = s.r0 + .010 * math.sin(t * 34) * cut; s.k.location = (s.xb + .66 + .10 * math.sin(t * 17) * cut, s.yb, s.kz(t)); sh = .008 * cut; s.c.location = s.c0 + Vector((sh * math.sin(t * 61), .16 * sm(.6, 3.2, t), sh * math.cos(t * 53))); crowd(s.F, s.J, t, .5 + cut); L.sc.view_layers[0].update()
        for f in s.F: f.gaze(s.k.location + Vector((-.62, 0, .03)), .9); f.key('wide', .5 * sm(.3, .7, t))
        f = s.h; f.key('blink', bell(.92, .08, t) + bell(2.62, .09, t)); f.key('wide', sm(.35, .6, t) * (1 - .8 * sm(2.5, 2.8, t))); f.key('open', .35 * bell(1.75, .7, t)); f.key('smile', sm(2.65, 2.95, t)); f.n.rotation_euler[0] = f.r0[0] - .10 * bell(1.6, .7, t)
        if t > 2.7: f.clear(); f.gaze(s.c.location, sm(2.7, 2.85, t)); f.key('smile', 1.5 * sm(2.7, 2.9, t))
        for e, t0, x, vx, w, r in s.sl:
            q = t - t0; e.location = (x, s.yb, s.kz(t)) if q < 0 else (s.xb + x + vx * q, s.yb - .02 - .30 * q, s.kz(t0) - .12 + .25 * q - 2.3 * q * q); e.scale = [v * 0 if q < 0 else v for v in (.42, .42, .40)]; e.rotation_euler = (r[0] + w * max(0, q), r[1], r[2] + w * .5 * max(0, q))
        for e, t0, p, v, r, w in s.fe:
            q = t - t0
            if q < 0: e.location = (0, 0, -9); continue
            d = (1 - math.exp(-2.6 * q)) / 2.6; e.location = Vector((p.x, p.y, s.kz(t0) - .05)) + v * d * 1.6 + Vector((.05 * math.sin(q * 5 + w), 0, -.22 * q * q / (1 + q))); e.rotation_euler = (r[0] + w * q, r[1] + w * .6 * q, r[2])
if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('n'); a.add_argument('--f', default='0-999'); a.add_argument('--w', type=int, default=540); a.add_argument('--spp', type=int, default=12); a.add_argument('--th', type=int, default=2); a.add_argument('--out', default=L.LIB + '/an'); a = a.parse_args(); os.makedirs(a.out, exist_ok=True); sys.modules['anim'] = sys.modules['__main__']; import anim2 as Z; X = dict(hook=Hook, nozh=Nozh, core=Z.Core, wrap=Z.Wrap, sauce=Z.Sauce, fused=Z.Fused, bite=Z.Bite, reveal=Z.Reveal)[a.n](); N = int(DUR[a.n] * FPS)
    L.sc.render.use_persistent_data = True
    if ',' in a.f: fr = [int(x) for x in a.f.split(',')]
    else: r, st = (a.f.split(':') + ['1'])[:2]; b = [int(x) for x in r.split('-')]; fr = range(b[0], min(b[-1] + 1, N), int(st))
    for i in fr:
        p = f'{a.out}/{a.n}_{i:04d}.png'
        if os.path.exists(p): continue
        t = time.time(); X.at(i / FPS); L.render(p, a.w, a.w * 16 // 9, a.spp, .10, th=a.th); print(a.n, i, round(time.time() - t, 1), 'с', flush=True)

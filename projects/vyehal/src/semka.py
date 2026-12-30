"""Съёмка: python3 semka.py <план> --f 0-30[:шаг] [--w 576 --spp 16 --th 2] --out папка. Кадр = ключевой (12 к/с). Одинаковые кадры не рисуются повторно — копируются."""
import sys, os, argparse, time, shutil; from kadr import *; import kadr, numpy as np; from vremya import *; from dvizh import sm, bell, mix, bl
FEN_R = Matrix.Rotation(0, 3, 'X')
class Kto:                                                       # герой из кэша вершин
    def __init__(s, p, who):
        z = np.load(f'{LIB}/kesh/{p}_{who}.npz'); s.v, s.ix = z['v'], z['ix']; s.pt = [eval(x) for x in z['pt']]; s.e, s.tel, s.sd = CTX[who]; s.o = []; i = 0; O = {o.name: o for o in s.e.children if o.type == 'MESH'}
        for q in z['nm']: n, k = q.split('|'); k = int(k); o = O[f'{who}_{n}']; assert len(o.data.vertices) == k, (n, k, len(o.data.vertices)); s.o.append((o, i, i + k)); i += k
        s.hair = [(o, a, b) for o, a, b in s.o if 'hair' in o.name.lower()]
    def at(s, i, veter=None):
        j = int(s.ix[min(i, len(s.ix) - 1)]); V = s.v[j]
        for o, a, b in s.o:
            v = V[a:b]
            if veter is not None and 'hair' in o.name.lower(): v = v.copy(); h = np.clip((v[:, 2] - 1.40) / .25, 0, 1); v[:, 0] += h * (.05 + .022 * np.sin(veter * 40 + v[:, 2] * 40)) ; v[:, 2] += h * .018 * np.sin(veter * 33 + v[:, 0] * 50)
            o.data.vertices.foreach_set('co', v.ravel()); o.data.update()
        s.p = s.pt[j]; l, r = trub(s.p, s.sd); s.tel.location = l; s.tel.rotation_euler = r; return j
    def W(s, v): return s.e.matrix_world @ Vector(v)
class Plan:
    bord = None
    def __init__(s, p):
        s.p = p; getattr(kadr, dict(edet='k1', krovat='k2', chasy='k2b', duma='kd', fen='k3b', utka='k3', dver='k4', ten='k5', drug='k6', povorot='k7')[p])(); s.c = L.sc.camera; s.c0 = s.c.location.copy(); s.r0 = s.c.rotation_euler.copy(); s.F = Kto(p, 'phil'); s.R = Kto(p, 'rex') if p == 'drug' else None
        s.g0 = [o.location.copy() for o in room.GIR]; s.f0 = s.c.data.dof.focus_distance; s.od0 = None
        if p == 'povorot': z0, z1 = (np.load(f'{LIB}/act/_odeyalo{k}.npz')['v'].reshape(-1, 3) for k in (0, 1)); s.od0, s.od1 = z0, z1
        if p == 'chasy': s.ch = [o for o in CTX['chasy'].children if o.type == 'FONT']
    def at(s, i):                                                # ставит сцену, возвращает ключ состояния
        t = i / KEY; p = s.p; j = s.F.at(i, t if p == 'fen' and t > .2 else None); key = [j]; F = s.F; bpy.context.view_layer.update()
        if p == 'edet':                                          # огни бегут мимо: гирлянда едет влево и тормозит вместе с мотором
            x = -(t * 1.5 if t < 2.7 else 2.7 * 1.5 + .28 * (1 - math.exp(-(t - 2.7) * 5)))
            for o, l in zip(room.GIR, s.g0): o.location = ((l.x + x + 2.6 + 9) % 3.0 - 2.6 - .1 if o.data.name[:1] != 't' and l.length > .01 else l.x, l.y, l.z)
            b = .006 * math.sin(t * 23) * (t < 2.7); s.c.location = s.c0 + Vector((-.05 * sm(0, 3.5, t), .10 * sm(0, 3.5, t), b)); key += [i]
        if 'rul' in CTX and p in ('krovat', 'chasy'):
            q = CTX['rul']; q.location = F.W(Vector(F.p['handR']) + Vector((.17, -.06, -.10))); a = math.sin((t + (2.6 if p == 'chasy' else 0)) * 5.2) * (1 - sm(1.75, 1.95, t) if p == 'krovat' else 1); q.rotation_euler = (a * .35, -.55, a * .25)
        if p == 'chasy' and t > .92: s.ch[1].data.body = '41'; key += ['41']
        if p == 'utka':
            q = CTX['utka']; h = F.W(F.p['handR']); q.location = h + Vector((.02, -.07, 0)); k = bell(1.45, .13, t) + bell(1.85, .13, t); s.z0 = getattr(s, 'z0', q.scale.copy()); q.scale = (s.z0.x * (1 + .16 * k), s.z0.y * (1 + .16 * k), s.z0.z * (1 - .30 * k)); key += [round(k, 2)]
        if p == 'fen':
            q = CTX['fen']; h = F.W(F.p['handR']); H = F.W((0, -.05, 1.35)); q.location = h + Vector((.02, 0, .13)); q.rotation_euler = (H + Vector((.05, 0, .06)) - q.location).to_track_quat('Z', 'Y').to_euler(); CTX['fruch'].location = q.location; key += [i]
        if p == 'dver':
            a = .06 * 0 + .30 * sm(.75, 1.45, t) + .30 * sm(2.9, 4.3, t); CTX['dver'].rotation_euler[2] = a; key += [round(a, 3)]
        if p == 'ten':
            CTX['dver'].rotation_euler[2] = .55 + 1.25 * sm(0, .9, t); e = CTX['rex'][0]; w = sm(.9, 2.3, t); e.location = (.50 + .9 * (1 - w), 2.95 + .5 * (1 - w), .02 * abs(math.sin(w * 9))); key += [round(w, 3), round(sm(0, .9, t), 3)]
        if p == 'drug':
            j2 = s.R.at(i); d = sm(1.5, 3.3, t); H = F.W((0, -.05, 1.35)); a, ta = H + Vector((.62, -1.45, .02)), H + Vector((.12, .0, -.04)); b, tb = Vector((-.02, -4.3, 1.30)), Vector((-.06, .6, 1.10)); s.c.location = a.lerp(b, d); T = ta.lerp(tb, d); s.c.rotation_euler = (T - s.c.location).to_track_quat('-Z', 'Y').to_euler(); s.c.data.lens = mix(52, 41, d); s.c.data.dof.focus_distance = (H.lerp(Vector((.3, 1.4, 1.1)), sm(.5, 1, d)) - s.c.location).length; s.c.data.dof.aperture_fstop = mix(2, 4, d); key += [j2, round(d, 3)]
        if p == 'povorot':                                       # одеяло ползёт на голову: край идёт первым, с дугой вверх
            u = sm(3.7, 4.9, t); x = s.od0[:, 0]; w = np.clip((x.max() - x) / (x.max() - x.min()), 0, 1); k = np.clip(u * 1.7 - (1 - w) * .7, 0, 1); k = (k * k * (3 - 2 * k))[:, None]; v = s.od0 * (1 - k) + s.od1 * k; v[:, 2] += (.22 * np.sin(np.pi * k[:, 0]) * w ** 2); CTX['od'].data.vertices.foreach_set('co', v.astype('f').ravel()); CTX['od'].data.update(); key += [round(u, 3)]
        L.sc.view_layers[0].update(); return tuple(key)
if __name__ == '__main__':
    A = argparse.ArgumentParser(); A.add_argument('p'); A.add_argument('--f', default=''); A.add_argument('--w', type=int, default=576); A.add_argument('--spp', type=int, default=16); A.add_argument('--th', type=int, default=2); A.add_argument('--out', default=LIB + '/ka'); a = A.parse_args(); os.makedirs(a.out, exist_ok=True)
    f, st = (a.f.split(':') + ['1'])[:2]; f = f or f'0-{N[a.p] - 1}'; q = f.split('-'); R = range(int(q[0]), min(int(q[-1]), N[a.p] - 1) + 1, int(st)); s = Plan(a.p); L.sc.render.use_persistent_data = True; L.sc.cycles.adaptive_threshold = .08; L.sc.cycles.adaptive_min_samples = 4; W = {}
    for i in R:
        o = f'{a.out}/{a.p}_{i:04d}.png'; t0 = time.time(); k = s.at(i)
        if os.path.exists(o): W.setdefault(k, o); continue
        if k in W: shutil.copy(W[k], o); print(a.p, i, 'повтор', flush=True); continue
        L.render(o[:-4] + '_.png', a.w, a.w * 16 // 9, a.spp, exp=.35, th=a.th); os.rename(o[:-4] + '_.png', o); W[k] = o; print(a.p, i, round(time.time() - t0, 1), 'с', flush=True)

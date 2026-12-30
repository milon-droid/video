"""Актёр: поза и мимика на родном риге Blender Studio -> готовая фигура $LIB/act/<поза>.blend (коллекция ACT). python3 aktyor.py <поза> [<поза>…]; позы — в pozy.py"""
import bpy, sys, os, re, numpy as np
from math import radians as D
from mathutils import Vector, Matrix
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pozy3 import POZY
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); os.makedirs(LIB + '/act', exist_ok=True)
class Akt:
    def __init__(s, n):
        bpy.ops.wm.open_mainfile(filepath=f'{LIB}/ch/{n}/a.blend', use_scripts=False); s.n = n; s.sc = bpy.context.scene; s.sc.render.use_simplify = True; s.sc.render.simplify_subdivision = 1; s.A = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and o.name.startswith('RIG')); s.B = s.A.pose.bones; h = s.B['Head'] if 'Head' in s.B else s.B['DEF-Head']; s.hd = h; s.W = (h.tail - h.head).length * {'phil': 1, 'rex': 1.35}[n]; s.H0 = h.matrix.copy(); s.R0 = {b.name: b.matrix.copy() for b in s.B if re.match('IK-MSTR|FK-', b.name)}; s.ey = None; s.K = {}; s.up(); s.E0 = {o.name: s.pts(o)[1] for o in s.sc.objects if o.type == 'MESH' and o.name.startswith('GEO') and re.search(r'eye(dot)?\.[LR]$', o.name)}
    def pts(s, o): dg = bpy.context.evaluated_depsgraph_get(); m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); v = np.empty(len(m.vertices) * 3, 'f'); m.vertices.foreach_get('co', v); M = np.array(o.matrix_world); return m, v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
    def up(s): bpy.context.view_layer.update()
    def turn(s, k, x=0, y=0, z=0):                                  # поворот кости вокруг осей мира, градусы
        b = s.B[k]; s.up(); M = b.matrix.copy(); p = M.translation.copy(); R = Matrix.Rotation(D(z), 4, 'Z') @ Matrix.Rotation(D(y), 4, 'Y') @ Matrix.Rotation(D(x), 4, 'X'); b.matrix = Matrix.Translation(p) @ R @ Matrix.Translation(-p) @ M; s.up()
    def move(s, k, v): b = s.B[k]; s.up(); b.matrix = Matrix.Translation(Vector(v)) @ b.matrix; s.up()
    def hand(s, sd, to, fing, palm, pole=None):                    # кисть: точка запястья, куда смотрят пальцы и ладонь
        g = 1 if sd == 'L' else -1; f, p = Vector(fing).normalized(), Vector(palm); p = (p - f * p.dot(f)).normalized(); a = Matrix((Vector((g, 0, 0)), Vector((0, 0, -1)), Vector((g, 0, 0)).cross(Vector((0, 0, -1))))).transposed(); b = Matrix((f, p, f.cross(p))).transposed(); R = b @ a.inverted(); s.K['kist' + sd] = (tuple(f), tuple(p)); M = s.R0['IK-MSTR-Wrist.' + sd]; s.B['IK-MSTR-Wrist.' + sd].matrix = Matrix.Translation(Vector(to)) @ R.to_4x4() @ M.to_3x3().to_4x4(); s.up()
        if pole: b = s.B['IK-POLE-Arm.' + sd]; b.matrix = Matrix.Translation(Vector(pole)) @ b.matrix.to_3x3().to_4x4(); s.up()
    def uho(s, sd, naklon=.42, pole=None, zh=.004):                 # телефон лежит на ухе и щеке: считаем от сетки головы, а не на глаз; рука подстраивается
        g = 1 if sd == 'L' else -1; s.up(); UH = getattr(s, 'UH', None); H = np.array(s.hd.matrix @ s.H0.inverted()); R = H[:3, :3]
        if UH and sd in UH: u, n, C = UH[sd]; T = lambda w: Vector(R @ w); return s.hand(sd, Vector(R @ C + H[:3, 3]) - T(u) * .115 - T(n) * .052, T(u), T(n), pole)       # в движении посадка на ухо посчитана один раз и едет с головой
        o = next(o for o in s.sc.objects if o.type == 'MESH' and re.match(r'GEO.*_head$', o.name)); m, v = s.pts(o); bpy.data.meshes.remove(m); q = (v - H[:3, 3]) @ R; z0, z1 = {'phil': (1.32, 1.42), 'rex': (1.52, 1.60)}[s.n]; k = (q[:, 2] > z0) & (q[:, 2] < z1); e = q[k][(q[k][:, 0] * g).argmax()]
        f = np.array((0, naklon, 1.)); best = None
        for yaw in range(-36, 41, 4):
            for rol in range(-14, 26, 3):
                n = np.array((-g * np.cos(D(yaw)), np.sin(D(yaw)), 0)); u = f + np.array((-g * np.tan(D(rol)), 0, 0)); u /= np.linalg.norm(u); n -= u * n.dot(u); n /= np.linalg.norm(n); x = np.cross(n, u); C = e - u * .105; d = q - C; r = (abs(d @ x) < .072) & (abs(d @ u) < .152); h = d[r] @ n; h = h[h < .16]; lo = h.min(); up_ = h[(d[r] @ u)[d[r] @ n < .16] > .05].min(); dn = h[(d[r] @ u)[d[r] @ n < .16] < -.03].min(); c = max(up_, dn) - lo + .02 * abs(D(yaw)) + .01 * abs(D(rol))
                if best is None or c < best[0]: best = (c, u, n, C + n * (lo - .0116 + zh), up_ - lo, dn - lo)
        c, u, n, C, a, b = best; UH is not None and UH.__setitem__(sd, (u, n, C)); T = lambda w: Vector(R @ w); to = Vector(H[:3, :3] @ C + H[:3, 3]) - T(u) * .115 - T(n) * .052; print('УХО', s.n, sd, 'зазор у уха', round(a, 3), 'у щеки', round(b, 3)); s.hand(sd, to, T(u), T(n), pole); s.up(); w = s.B['IK-MSTR-Wrist.' + sd].matrix.translation; d = next((s.B[k] for k in ('DEF-Wrist.' + sd, 'DEF-Hand.' + sd) if k in s.B), None); print('РУКА НЕ ДОСТАЁТ', round((d.matrix.translation - w).length, 3)) if d and (d.matrix.translation - w).length > .03 else None
    def curl(s, sd, a, th=0, only=None):                            # согнуть пальцы, градусы; у большого — отдельно
        for f in only or ('Index', 'Middle', 'Ring', 'Pinky'):
            for i in (1, 2, 3): b = s.B.get(f'FK-Finger_{f}{i}.{sd}'); b.rotation_mode = 'XYZ'; b.rotation_euler.x = D(a)
        for i in (2, 3): b = s.B.get(f'FK-Finger_Thumb{i}.{sd}'); b.rotation_mode = 'XYZ'; b.rotation_euler.x = D(th)
        s.up()
    def face(s, **k):                                               # wide, smile, open, blink, lips, brow; gx, gz — взгляд в градусах
        W = s.W; mv = lambda n, x=0, y=0, z=0: setattr(s.B[n], 'location', Vector(s.B[n].location) + Vector((x, y, z))) if n in s.B else print('нет', n)
        hr = (s.hd.matrix.to_3x3() @ s.H0.to_3x3().inverted()); ww = lambda n, v: s.move(n, hr @ Vector(v)) if n in s.B else print('нет', n)
        for sd in 'LR': q = k.get('wide', 0) * .10 - k.get('blink', 0) * .18 - k.get('lid', 0) * .18; mv('ACT-Eyelid_Upper.' + sd, y=q * W); mv('ACT-Eyelid_Lower.' + sd, y=(-.04 * k.get('wide', 0) + .06 * k.get('blink', 0) + .05 * k.get('squint', 0)) * W)
        for sd in 'LR': ww('MSTR-Eyebrow.' + sd, (0, 0, (k.get('wide', 0) * .26 + k.get('brow', 0) * .26) * W))
        if k.get('sad'): ww('Eyebrow_Mid', (0, 0, .06 * W * k['sad']))
        c = k.get('smile', 0) - k.get('sad', 0); [mv('ACT-MouthCorner.' + 'LR'[g < 0], x=g * .14 * c * W, y=-.14 * c * W) for g in (1, -1)]
        if k.get('open'): b = s.B['Jaw']; b.rotation_mode = 'XYZ'; b.rotation_euler.x = D(22) * k['open']
        if k.get('puff'): [ww('CTR-CheekPuff.' + sd, ((1 if sd == 'L' else -1) * .55 * W * k['puff'], -.12 * W * k['puff'], 0)) for sd in 'LR']
        s.ey = (D(k.get('gx', 0)), D(k.get('gz', 0))); s.up()
    def sbor(s, skip=()):                                           # меши актёра в текущей позе: {имя: (меш, вершины)} + точки рук
        s.up(); dg = bpy.context.evaluated_depsgraph_get(); hr = np.array(s.hd.matrix.to_3x3() @ s.H0.to_3x3().inverted()); O = []
        for o in list(s.sc.objects):
            hm = any(c.name.endswith('hair.mesh') for c in o.users_collection)
            if o.type == 'MESH' and (o.name.startswith('GEO') and o.visible_get()) and (not o.hide_render or hm) and not any(x in o.name for x in skip): O.append(o)
        P = {}
        for o in O: e = o.evaluated_get(dg); m = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg); v = np.empty(len(m.vertices) * 3, 'f'); m.vertices.foreach_get('co', v); M = np.array(o.matrix_world); P[o.name] = (m, v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3])
        HM = np.array(s.hd.matrix @ s.H0.inverted())
        for k, v in s.E0.items():                                     # риг оставляет глаза на месте при повороте головы: переносим сами
            if k in P: P[k] = (P[k][0], v @ HM[:3, :3].T + HM[:3, 3])
        for sd in 'LR':                                               # глаза: крутим шары в осях головы, по эллипсоиду
            e = next((k for k in P if re.search(r'eye\.' + sd + '$', k)), None)
            if not e or not s.ey: continue
            q = P[e][1] @ hr; c = (q.min(0) + q.max(0)) / 2; h = (q.max(0) - q.min(0)) / 2; R = np.array(Matrix.Rotation(s.ey[1], 3, 'Z') @ Matrix.Rotation(s.ey[0], 3, 'X'))
            for k in P:
                if re.search(r'eye(dot)?\.' + sd + '$', k): v = P[k][1] @ hr; P[k] = (P[k][0], (((v - c) / h) @ R.T * h + c) @ hr.T)
        T = {t: tuple(s.A.matrix_world @ s.B[b].matrix.translation) for t, b in (('head', s.hd.name), ('handL', 'IK-MSTR-Wrist.L'), ('handR', 'IK-MSTR-Wrist.R'))}; T.update(s.K); T['hm'] = tuple(map(tuple, s.hd.matrix @ s.H0.inverted())); return P, T
    def snyat(s, skip=()): P, T = s.sbor(skip); r = (np.concatenate([v for m, v in P.values()]).astype('f'), [(k, len(v)) for k, (m, v) in P.items()], T); [bpy.data.meshes.remove(m) for m, v in P.values()]; return r
    def save(s, name, skip=()):
        P, T = s.sbor(skip); col = bpy.data.collections.new('ACT')
        for k, (m, v) in P.items(): m.vertices.foreach_set('co', v.astype('f').ravel()); m.update(); col.objects.link(bpy.data.objects.new(s.n + '_' + k, m))
        col['pt'] = str(T); bpy.data.libraries.write(f'{LIB}/act/{name}.blend', {col}, fake_user=True, path_remap='ABSOLUTE'); print('АКТ', name, len(P), {k: tuple(round(x, 2) for x in v) for k, v in T.items() if k[:2] in ('he', 'ha')}, flush=True)
if __name__ == '__main__':
    for p in sys.argv[1:]: n, fn, sk = POZY[p]; a = Akt(n); fn(a); a.save(p, sk)

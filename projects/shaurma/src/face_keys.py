"""Голова с мимикой: python3 face_keys.py <имя> <файл.blend> <доля вниз> [исключить,по,имени]. Позы берём с родного рига Blender Studio (CloudRig), пишем ключами формы в heads/<имя>.blend.
Ключи: blink, wide, smile, sad, open, puff, up, down, left, right (взгляд), squash."""
import bpy, sys, os, re, bmesh, numpy as np
from math import radians as D
from mathutils import Vector, Matrix
n, f, dn = sys.argv[1], sys.argv[2], float(sys.argv[3]); ex = [x for x in (sys.argv[4] if len(sys.argv) > 4 else '').split(',') if x]; OUT = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad') + '/heads'
bpy.ops.wm.open_mainfile(filepath=f, use_scripts=False); sc = bpy.context.scene; sc.render.use_simplify = True; sc.render.simplify_subdivision = 1
GE = [o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('GEO')]; A = next(m.object for o in GE if re.search('head|body_upper', o.name) and o.visible_get() for m in o.modifiers if m.type == 'ARMATURE' and m.object); B = A.pose.bones; hd = B['Head'] if 'Head' in B else B['DEF-Head']; h0, h1 = A.matrix_world @ hd.head, A.matrix_world @ hd.tail; L = (h1 - h0).length; z0 = h0.z - L * dn
W = L * {'phil': 1, 'rex': 1.35}.get(n, 2.0)                   # масштаб лица: у фила и рекса кость головы длиннее
def mv(k, x=0, y=0, z=0, rx=0, rz=0, w=None):
    if k not in B: print('нет кости', k); return
    b = B[k]
    if w: b.matrix = Matrix.Translation(Vector(w)) @ b.matrix                       # сдвиг в осях мира
    else: b.location = Vector(b.location) + Vector((x, y, z)); b.rotation_mode = 'XYZ'; b.rotation_euler = (rx, 0, rz)
def lids(u, l):
    for s in 'LR': mv('ACT-Eyelid_Upper.' + s, y=u * W); mv('ACT-Eyelid_Lower.' + s, y=l * W)
EY = [None]
def eyes(rx, rz): EY[0] = Matrix.Rotation(rz, 3, 'Z') @ Matrix.Rotation(rx, 3, 'X')      # глаза цели рига не слушают: крутим сами шары вокруг центра
def eye_side(o): m = re.search(r'eye(dot|_highlights|_dots|s|_cornea\w*)?(\.([LR]))?$', o.name); return m
def brow(z, inn=0):
    for s in 'LR': mv('MSTR-Eyebrow.' + s, w=(0, 0, z * W))
    if inn: mv('Eyebrow_Mid', w=(0, 0, inn * W))
def corner(x, z):
    for s in (1, -1): mv('ACT-MouthCorner.' + 'LR'[s < 0], x=s * x * W, y=z * W)
P = dict(blink=lambda: lids(-.18, .06), wide=lambda: (brow(.26), lids(.10, -.04)), smile=lambda: corner(*SM), sad=lambda: (corner(-SM[0], -SM[1]), brow(.0, .06)), open=lambda: mv('Jaw', rx=JAW), puff=lambda: [mv('CTR-CheekPuff.' + s, w=((1 if s == 'L' else -1) * .55 * W, -.12 * W, 0)) for s in 'LR'],
    up=lambda: eyes(D(-GZ * .8), 0), down=lambda: (eyes(D(GZ * .8), 0), lids(-.05, 0)), left=lambda: eyes(0, D(GZ)), right=lambda: eyes(0, D(-GZ)))
SM = (-.14, -.14) if n == 'victoria' else (.14, -.14); JAW = D(22); GZ = {'phil': 15, 'rex': 14}.get(n, 25)
O = []
for o in list(sc.objects):
    hm = any(c.name.endswith('hair.mesh') for c in o.users_collection)
    if o.type != 'MESH' or (o.hide_render and not hm) or not o.visible_get() or any(x in o.name.lower() for x in ex) or max((o.matrix_world @ Vector(c)).z for c in o.bound_box) < z0 + .01: continue
    O.append(o)
def snap(o): bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); e = o.evaluated_get(dg); v = np.empty(len(e.data.vertices) * 3, 'f'); e.data.vertices.foreach_get('co', v); M = np.array(o.matrix_world); return v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); RS = {o: (snap(o), bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)) for o in O}; KS = {o: {} for o in O}
back = {b.name: (b.location.copy(), b.rotation_mode, b.rotation_euler.copy(), b.rotation_quaternion.copy(), b.scale.copy()) for b in B}
def reset_():
    for q, (l, m, e, qu, s) in back.items(): b = B[q]; b.rotation_mode = m; b.location = l; b.rotation_euler = e; b.rotation_quaternion = qu; b.scale = s
CE = {}; HE = {}                                                      # центры глаз по мешам eye.L / eye.R
for o in O:
    m = re.search(r'eye\.([LR])$', o.name)
    if m: r = RS[o][0]; CE[m[1]] = (r.min(0) + r.max(0)) / 2; HE[m[1]] = (r.max(0) - r.min(0)) / 2
print(n, 'глаза', {k: v.round(3).tolist() for k, v in CE.items()})
for k, fn in P.items():
    EY[0] = None; fn(); mx = 0
    for o in O:
        v = snap(o)
        if EY[0] is not None and re.search(r'eye(\.|dot|_highl)', o.name):
            R = np.array(EY[0]); r = RS[o][0]; v = r.copy()
            for sd, c in CE.items():
                if o.name.endswith('.' + ('R' if sd == 'L' else 'L')): continue
                w = (r[:, 0] > 0) == (c[0] > 0); h = HE[sd]; v[w] = ((r[w] - c) / h) @ R.T * h + c   # по эллипсоиду: сплюснутый глаз не вылезает
        if len(v) == len(RS[o][0]): d = v - RS[o][0]; KS[o][k] = d; mx = max(mx, float(np.abs(d).max()))
        else: print('топология', o.name, k)
    print(n, k, 'сдвиг, мм', round(mx * 1000), flush=True)
    reset_()
col = bpy.data.collections.new('HEAD_' + n)
for o in O:
    r, m = RS[o]; bad = (r[:, 2] < z0) | (np.abs(r[:, 0]) > L * 3.2)
    if 'body' in o.name or 'head' in o.name: bad |= (r[:, 2] < z0 + L * .8) & (np.abs(r[:, 0]) > L * 1.55)
    keep = np.where(~bad)[0]
    if len(keep) < 4: continue
    if m.shape_keys: q0 = bpy.data.objects.new('x', m); q0.shape_key_clear()
    m.vertices.foreach_set('co', r.ravel()); b = bmesh.new(); b.from_mesh(m); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[b.verts[i] for i in np.where(bad)[0]], context='VERTS'); b.to_mesh(m); b.free(); base = r[keep] - np.array([0, 0, z0]); m.vertices.foreach_set('co', base.astype('f').ravel()); m.update()
    q = bpy.data.objects.new(n + '_' + o.name, m); col.objects.link(q); q.shape_key_add(name='Basis')
    for k, d in KS[o].items():
        d = d[keep]
        if np.abs(d).max() < 2e-4: continue
        s = q.shape_key_add(name=k); s.data.foreach_set('co', (base + d).astype('f').ravel()); s.value = 0
bpy.data.libraries.write(f'{OUT}/{n}.blend', {col}, fake_user=True, path_remap='ABSOLUTE'); print('OK', n, len(col.objects))

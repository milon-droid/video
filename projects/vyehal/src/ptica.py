"""Птица из «Sprite Fright» (Forest Animals, CC-BY Blender Foundation | studio.blender.org): измученная жарой. python3 ptica.py -> $LIB/act/ptica.blend + $LIB/kesh3/ptica.npz (кадры 12 к/с)."""
import bpy, os, sys, numpy as np; from math import sin, cos, pi, radians as D; from mathutils import Matrix, Vector
LIB = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad'); NK = 24
G = ['GEO-bird_' + k for k in ('body', 'body.feathers', 'eye.L', 'eye.R', 'eyedot.L', 'feet', 'legs.feathers', 'tail', 'tongue', 'wings', 'wings.feathers')]
class Pt:
    def __init__(s):
        bpy.ops.wm.open_mainfile(filepath=LIB + '/zv/fa/forest_creatures/bird.blend', use_scripts=False); s.sc = bpy.context.scene; s.R = bpy.data.objects['RIG-bird']; s.B = s.R.pose.bones; s.M0 = {b.name: b.matrix_basis.copy() for b in s.B}; G[:] = [g for g in G if g in bpy.data.objects]
    def turn(s, k, x=0, y=0, z=0): b = s.B[k]; bpy.context.view_layer.update(); M = b.matrix.copy(); p = M.translation.copy(); b.matrix = Matrix.Translation(p) @ (Matrix.Rotation(D(z), 4, 'Z') @ Matrix.Rotation(D(y), 4, 'Y') @ Matrix.Rotation(D(x), 4, 'X')) @ Matrix.Translation(-p) @ M; bpy.context.view_layer.update()
    def move(s, k, v): b = s.B[k]; bpy.context.view_layer.update(); b.matrix = Matrix.Translation(Vector(v)) @ b.matrix; bpy.context.view_layer.update()
    def poza(s, t):                                              # тяжело дышит: клюв открыт, язык наружу, крылья повисли, веки падают
        for b in s.B: b.matrix_basis = s.M0[b.name]
        q = t * 2 * pi; br = sin(q * 2.0); F = s.fold if hasattr(s, 'fold') else .5
        for d in 'LR': g = 1 if d == 'L' else -1; s.B['ACT-Wing_Fold.' + d].location[0] = F
        s.turn('MSTR-Spine_Torso', x=-10 + 1.5 * br); s.move('MSTR-Spine_Torso', (.003 * sin(q * .5), 0, -.006 + .0012 * br))
        for d in 'LR': g = 1 if d == 'L' else -1; s.turn('FK-Wing1.' + d, y=g * (s.wy + 3 * br)); s.move('SK-Eyelid_Upper.' + d, (0, 0, -.0091 + .0012 * max(0, sin(q * .5)))); s.move('SK-Eyelid_Lower.' + d, (0, 0, .002))
        s.turn('FK-Head', x=10 + 3 * br, z=4 * sin(q * .5), y=9 + 3 * sin(q * .5)); s.turn('Beak_Lower', x=26 + 5 * br); s.turn('Beak_Upper', x=-7)
    wy = 32
    def mesh(s):
        bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); O = []
        for n in G: o = bpy.data.objects[n]; e = o.evaluated_get(dg); m = bpy.data.meshes.new_from_object(e, preserve_all_data_layers=True, depsgraph=dg); v = np.empty(len(m.vertices) * 3, 'f'); m.vertices.foreach_get('co', v); M = np.array(e.matrix_world); O.append((n[9:], m, v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]))
        return O
def tochki(s): W = s.R.matrix_world; return {k: tuple(W @ s.B[b].matrix.translation) for k, b in (('head', 'FK-Head'), ('beak', 'Beak_Lower'))} | {'beakt': tuple(W @ (s.B['Beak_Lower'].matrix @ Vector((0, s.B['Beak_Lower'].length, 0))))}
if __name__ == '__main__':
    s = Pt(); V, T = [], []
    for i in range(NK):                                           # петля ровно 2 с
        s.poza(i / 12); O = s.mesh(); V.append(np.concatenate([v for _, _, v in O]).astype('f')); T.append(repr(tochki(s)))
        if i == 0: col = bpy.data.collections.new('ACT'); [(m.vertices.foreach_set('co', v.astype('f').ravel()), col.objects.link(bpy.data.objects.new('pt_' + n, m))) for n, m, v in O]; bpy.data.libraries.write(LIB + '/act/ptica.blend', {col}, fake_user=True, path_remap='ABSOLUTE'); nm = [f'{n}|{len(v)}' for n, _, v in O]
        else: [bpy.data.meshes.remove(m) for _, m, _ in O]
    np.savez(LIB + '/kesh3/ptica.npz', v=np.array(V), nm=np.array(nm), pt=np.array(T)); print('ПТИЦА', len(V), V[0].min(0), V[0].max(0), T[0], nm)

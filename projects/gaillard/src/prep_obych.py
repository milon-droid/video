"""Обычные титаны (до 15 м, с кожей, все разные) из MPFB/MakeHuman, CC0. python3 prep_obych.py <blend-папка> <png-папка> <кто> [spp]"""
import bpy, sys, os, glob, math, importlib, random
from mathutils import Vector, Matrix
bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
from bl_ext.user_default.mpfb.services.locationservice import LocationService as Lo
D = Lo.get_user_data(); TG = os.path.dirname(importlib.import_module('bl_ext.user_default.mpfb').__file__) + '/data/targets'
EY = {'eye-left-opened-up': 1, 'eye-right-opened-up': 1}; BR = {'eyebrows-left-up': .8, 'eyebrows-right-up': .8}
GR = {'mouth-retraction': 1.5, 'mouth-corner-puller': 1.5, 'mouth-parling': 1.3, 'mouth-scale-horiz-incr': 1.}      # улыбка до ушей
#         возраст мышцы вес рост проп  кожа                     волосы     бров  голова  мишени лица. Все взрослые: возраст от .6
P = dict(ulyb=(.7, .55, .45, .6, .5, 'middleage_caucasian_male', 'short04', 9, 1.5, {**GR, **EY, 'mouth-open': .55, 'head-square': .8, 'chin-height-incr': .6}),
  puz=(.82, .3, 1., .4, .3, 'old_caucasian_male', None, 6, 1.5, {**EY, **BR, 'mouth-open': .9, 'mouth-elevation': .8, 'cheek-volume-incr': 1, 'stomach-pregnant-incr': 1, 'head-fat-incr': 1, 'nose-volume-incr': 1, 'head-age-incr': 1}),
  dlin=(.92, .35, .1, .8, .6, 'old_caucasian_male', 'short01', 7, 1.5, {**EY, **BR, 'mouth-retraction': 1.2, 'mouth-open': .7, 'mouth-elevation': .5, 'head-scale-vert-incr': 1, 'nose-scale-vert-incr': 1, 'head-age-incr': 1, 'head-oval': .8}),
  ded=(.95, .4, .5, .5, .5, 'old_caucasian_male', None, 7, 1.5, {**GR, 'mouth-open': .6, 'head-fat-incr': .5, 'eye-left-slit': .4, 'nose-volume-incr': 1, 'ear-scale-incr': 1}),
  kosm=(.7, .75, .5, .7, .5, 'middleage_caucasian_male', 'long01', 2, 1.42, {'mouth-retraction': 1.6, 'mouth-parling': 1.6, 'mouth-open': .25, **EY, 'eyebrows-left-down': 1, 'eyebrows-right-down': 1, 'chin-width-incr': 1, 'head-rectangular': .8}))
def target(b, k, v):
    F = [f for f in glob.glob(f'{TG}/**/*.target.gz', recursive=True) if os.path.basename(f) in (k + '.target.gz',) or os.path.basename(f)[2:] == k + '.target.gz']; F = [f for f in F if '/units/' not in f or 'caucasian' in f]
    for f in F: T.load_target(b, f, weight=v)
    if not F: print('нет мишени', k)
def make(n):
    a, mu, w, he, pr, sk, hr, eb, kh, tg = P[n]
    b = H.create_human(macro_detail_dict=dict(gender=1, age=a, muscle=mu, weight=w, proportions=pr, height=he, cupsize=.5, firmness=.5, race=dict(asian=0, caucasian=1, african=0)), scale=.1)
    for k, v in tg.items(): target(b, k, v)
    H.set_character_skin(f'{D}/skins/{sk}/{sk}.mhmat', b, skin_type='ENHANCED_SSS'); L = [b]
    for f, t in [(f'{D}/eyes/high-poly/high-poly.mhclo', 'Eyes'), (f'{D}/teeth/teeth_base/teeth_base.mhclo', 'Teeth'), (f'{D}/tongue/tongue01/tongue01.mhclo', 'Tongue'), (f'{D}/eyebrows/eyebrow{eb:03d}/eyebrow{eb:03d}.mhclo', 'Eyebrows'), (f'{D}/eyelashes/eyelashes01/eyelashes01.mhclo', 'Eyelashes')] + ([(f'{D}/hair/{hr}/{hr}.mhclo', 'Hair')] if hr else []):
        if os.path.exists(f): L.append(H.add_mhclo_asset(f, b, asset_type=t, subdiv_levels=0, material_type='MAKESKIN', set_up_rigging=False, interpolate_weights=False, import_subrig=False, import_weights=False))
    bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); M = []
    for o in L: m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); m.transform(o.matrix_world); M.append((o.name, m))
    e = [v.co for v in M[1][1].vertices]; ez = sum(v.z for v in e) / len(e); ey = sum(v.y for v in e) / len(e); z0 = ez - .16; piv = Vector((0, ey + .09, z0)); lo = min(v.co.z for v in M[0][1].vertices); R = []
    for i, (nm, m) in enumerate(M):
        for v in m.vertices:                              # голова больше человеческой, переход размазан по шее
            q = min(max((v.co.z - z0 + .06) / .12, 0), 1); q = q * q * (3 - 2 * q) * min(max((.24 - abs(v.co.x) - max(0, z0 + .05 - v.co.z)) / .12, 0), 1)
            v.co = v.co.lerp(piv + (v.co - piv) * kh, q)
        m.transform(Matrix.Translation((0, 0, -lo))); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); q = bpy.data.objects.new(f'ob_{n}_{i}', m); bpy.context.scene.collection.objects.link(q); R.append(q)
    for o in L: bpy.data.objects.remove(o)
    return R, max(v.co.z for v in R[0].data.vertices)
if __name__ == '__main__':
    B, O, W = sys.argv[1:4]; spp = int(sys.argv[4]) if len(sys.argv) > 4 else 32
    for n in W.split(','):
        for o in list(bpy.data.objects): bpy.data.objects.remove(o)
        R, top = make(n); sc = bpy.context.scene; print('ТИТАН', n, round(top, 2), [(o.name, len(o.data.polygons)) for o in R])
        [setattr(o, 'use_fake_user', True) for o in R]; bpy.data.libraries.write(f'{B}/ob_{n}.blend', set(R), fake_user=True, path_remap='ABSOLUTE')
        [(setattr(x.inputs['Base Color'], 'default_value', x.inputs['Base Color'].default_value)) for m in R[0].data.materials for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED']; w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; g = w.node_tree.nodes['Background']; g.inputs[0].default_value = (.72, .84, 1, 1); g.inputs[1].default_value = .55
        for e, r in ((3.6, (.85, 0, .75)), (1.5, (1.25, 0, -2.5))): l = bpy.data.objects.new('s', bpy.data.lights.new('s', 'SUN')); l.data.energy = e; l.rotation_euler = r; sc.collection.objects.link(l)
        c = bpy.data.cameras.new('c'); C = bpy.data.objects.new('c', c); sc.collection.objects.link(C); sc.camera = C; c.lens = 60
        r = sc.render; r.engine = 'CYCLES'; r.threads_mode = 'FIXED'; r.threads = 2; sc.cycles.samples = spp; sc.cycles.use_denoising = True; r.film_transparent = True; r.image_settings.color_mode = 'RGBA'
        for k, (p, t, wh) in {'bust': ((-.42, -1.75, top - .50), (0, 0, top - .27), (800, 800))}.items():
            C.location = p; C.rotation_euler = (Vector(t) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); r.resolution_x, r.resolution_y = wh; r.filepath = f'{O}/ob_{n}_{k}.png'; bpy.ops.render.render(write_still=True)

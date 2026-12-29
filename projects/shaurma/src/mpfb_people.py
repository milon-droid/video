"""Реалистичные люди из MPFB (MakeHuman, CC0) -> heads/mh_<имя>.blend. python3 mpfb_people.py ded,apa,..."""
import bpy, sys, os, glob, gzip, bmesh
from mathutils import Matrix, Vector
import importlib; bpy.ops.preferences.addon_enable(module='bl_ext.user_default.mpfb')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as H
from bl_ext.user_default.mpfb.services.targetservice import TargetService as T
from bl_ext.user_default.mpfb.services.locationservice import LocationService as Lo
D = Lo.get_user_data(); TG = os.path.dirname(importlib.import_module('bl_ext.user_default.mpfb').__file__) + '/data/targets'; OUT = os.environ.get('LIB', '/tmp/claude-0/s/470318469109/scratchpad') + '/heads'
A = (.9, .1, 0); C = (.15, .85, 0)      # пол, возраст, вес, раса, кожа, волосы, брови, мишени лица
P = dict(ded=(1, .95, .55, A, 'old_asian_male', None, 7, {'nose-scale-horiz-incr': .8, 'nose-volume-incr': .6, 'ear': 1}), apa=(0, .95, .75, A, 'old_asian_female', 'bob01', 3, {'cheek-volume-incr': .9, 'nose-scale-horiz-incr': .5}),
  muzh=(1, .62, .95, A, 'middleage_asian_male', 'short02', 6, {'cheek-volume-incr': 1, 'nose-scale-horiz-incr': .7}), hud=(1, .5, .1, C, 'young_caucasian_male', 'short04', 9, {'nose-scale-depth-incr': 1, 'nose-scale-vert-incr': .7, 'head-scale-vert-incr': .6}),
  teta=(0, .65, .9, C, 'middleage_caucasian_female', 'bob02', 11, {'cheek-volume-incr': .9}), devka=(0, .45, .4, A, 'young_asian_female', 'long01', 2, {}))
def target(b, k, v):
    for f in glob.glob(f'{TG}/**/*{k}.target.gz', recursive=True): T.load_target(b, f, weight=v)
def cut(objs, name, z0):
    dg = bpy.context.evaluated_depsgraph_get(); R = []; E = [o.matrix_world @ v.co for o in objs[1:2] for v in o.data.vertices] if z0 > 0 else [Vector()]; yc = sum(v.y for v in E) / len(E) + .085
    for o in objs:
        m = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg); m.transform(o.matrix_world); b = bmesh.new(); b.from_mesh(m); bmesh.ops.delete(b, geom=[v for v in b.verts if v.co.z < z0 or (z0 > 0 and v.co.z < z0 + .075 and (v.co.x / .075) ** 2 + ((v.co.y - yc) / .085) ** 2 > 1 and 'bob' not in o.name and 'long' not in o.name)], context='VERTS')
        if len(b.verts) < 4: continue
        b.to_mesh(m); b.free(); m.transform(Matrix.Translation((0, 0, -z0 if z0 > 0 else 0))); m.polygons.foreach_set('use_smooth', [True] * len(m.polygons)); R.append(bpy.data.objects.new(name + '_' + o.name, m))
    c = bpy.data.collections.new('HEAD_' + name); [c.objects.link(q) for q in R]; bpy.data.libraries.write(f'{OUT}/{name}.blend', {c}, fake_user=True, path_remap='ABSOLUTE'); print('OK', name, [(q.name, len(q.data.polygons)) for q in R])
if __name__ == '__main__':
    for n in sys.argv[1].split(','):
        g, a, w, (x, y, z), sk, hr, eb, tg = P[n]; [bpy.data.objects.remove(o) for o in list(bpy.data.objects)]
        b = H.create_human(macro_detail_dict=dict(gender=g, age=a, muscle=.4, weight=w, proportions=.5, height=.5, cupsize=.5, firmness=.5, race=dict(asian=x, caucasian=y, african=z)), scale=.1)
        for k, v in tg.items(): target(b, k, v)
        H.set_character_skin(f'{D}/skins/{sk}/{sk}.mhmat', b, skin_type='ENHANCED_SSS'); b2 = [b]
        for f, t in [(f'{D}/eyes/high-poly/high-poly.mhclo', 'Eyes'), (f'{D}/eyebrows/eyebrow{eb:03d}/eyebrow{eb:03d}.mhclo', 'Eyebrows'), (f'{D}/eyelashes/eyelashes01/eyelashes01.mhclo', 'Eyelashes')] + ([(f'{D}/hair/{hr}/{hr}.mhclo', 'Hair')] if hr else []):
            b2.append(H.add_mhclo_asset(f, b, asset_type=t, subdiv_levels=0, material_type='MAKESKIN', set_up_rigging=False, interpolate_weights=False, import_subrig=False, import_weights=False))
        bpy.context.view_layer.update(); top = max((o.matrix_world @ v.co).z for o in b2[1:2] for v in o.data.vertices); cut(b2, 'mh_' + n, top - .20)

"""Любая модель GLB целиком -> heads/<имя>.blend: python3 cut_glb.py имя=файл.glb ..."""
import bpy, sys
from mathutils import Vector
from mpfb_people import cut
for a in sys.argv[1:]:
    n, f = a.split('='); bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f); bpy.context.view_layer.update(); O = [o for o in bpy.data.objects if o.type == 'MESH' and 'Icosphere' not in o.name]; P = [o.matrix_world @ Vector(c) for o in O for c in o.bound_box]; print(n, [(round(min(p[i] for p in P), 2), round(max(p[i] for p in P), 2)) for i in range(3)]); cut(O, n, -1e6)

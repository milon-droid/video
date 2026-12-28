import bpy,math,os,random,addon_utils
from mathutils import Vector
sc=bpy.context.scene
for o in list(sc.objects): bpy.data.objects.remove(o)
for m in addon_utils.modules():
    if 'bagapie' in m.__name__.lower(): addon_utils.enable(m.__name__,default_set=True); print(m.__name__)
R='exa/Bagapie/'
def get(b,ns):
    with bpy.data.libraries.load(b) as (f,t): t.objects=[n for n in ns if n in f.objects]
    [sc.collection.objects.link(o) for o in t.objects if o.name not in sc.objects]; return list(t.objects)
P=get(R+'BagaPie_Parametric_Presets.blend',['BagaPie_StairSpiral_003','BagaPie_Tiles.001','BagaPie_Fence.001','BagaPie_Fence.005']);print([(o.name,[round(x,1) for x in o.dimensions]) for o in P])
def pmat(a):
    with bpy.data.libraries.load(f'ph/{a}/{a}_1k.blend') as (f,t): t.materials=f.materials
    return t.materials[0]
def box(c,s,m,u): 
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,scale=True);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.subdivide(number_cuts=30);bpy.ops.uv.cube_project(cube_size=u);bpy.ops.object.mode_set(mode='OBJECT');o.data.materials.append(m);return o
wall=box((0,1.2,2.2),(9,.5,4.6),pmat('rustic_stone_wall_02') if os.path.isdir('ph/rustic_stone_wall_02') else pmat('rocky_terrain_02'),2.4);g=box((0,0,-.1),(40,40,.2),pmat('brown_mud_dry'),2)
D={o.name:o for o in P};st=D['BagaPie_StairSpiral_003'];st.location=(2.3,-1.4,0);D['BagaPie_Tiles.001'].hide_render=True
for n,o in D.items():
    if 'Fence' in n: o.location=(-4.2,-1.6,0) if '1' in n[-1] else (30,0,0)
for k,x in enumerate((-2.6,.6)):
    bpy.ops.object.select_all(action='DESELECT');wall.select_set(True);g.select_set(True);bpy.context.view_layer.objects.active=wall;sc.cursor.location=(x,.9,.05)
    try: print('ivy',bpy.ops.bagapie.ivy())
    except Exception as e: print('ivy err',str(e)[-300:])
bpy.context.view_layer.update()
for o in sc.objects:
    for m in o.modifiers:
        if m.type=='NODES' and 'vy' in (m.node_group.name if m.node_group else ''): print(o.name,m.node_group.name,[(i.name,i.identifier) for i in m.node_group.interface.items_tree if getattr(i,'in_out','')=='INPUT'][:40]);break
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;e=w.node_tree.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(os.path.abspath('ph/kloofendal_48d_partly_cloudy_puresky.hdr'));bg=[x for x in w.node_tree.nodes if x.type=='BACKGROUND'][0];w.node_tree.links.new(e.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.5
l=bpy.data.lights.new('s','SUN');l.energy=4;l.color=(1,.8,.58);l.angle=.02;lo=bpy.data.objects.new('s',l);sc.collection.objects.link(lo);lo.rotation_euler=Vector((-.6,-.9,.7)).to_track_quat('Z','Y').to_euler()
cd=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cd);sc.collection.objects.link(co);sc.camera=co;co.location=(-1.6,-9.5,2.1);co.rotation_euler=(Vector((.1,1,2.2))-co.location).to_track_quat('-Z','Y').to_euler();cd.lens=36
sc.render.engine='CYCLES';sc.cycles.samples=40;sc.cycles.use_denoising=True;sc.render.resolution_x=800;sc.render.resolution_y=1000;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.3;sc.render.image_settings.file_format='PNG';sc.render.filepath=os.path.abspath('bp2.png');bpy.ops.render.render(write_still=True)

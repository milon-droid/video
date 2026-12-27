# blender -b --python rend.py -- <папка> <сэмплы> <масштаб%> <кадр…> : кадр → слои (npz) + отметки героев (json). Кадр шире видимого на 10 % — запас на ход камеры
import sys,os,json; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H]
import sets as S; from sets import *; import importlib; shots=importlib.import_module(os.environ.get("SHOTS","shots"))
from bpy_extras.object_utils import world_to_camera_view as wc
OV=1.1
def cam(loc,to,lens=35,roll=0):
    c=bpy.data.cameras.new('cam'); c.sensor_fit='VERTICAL'; c.sensor_height=36/1.0; c.lens=lens/OV; o=link(bpy.data.objects.new('cam',c)); o.location=loc; q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(math.radians(roll),3,'Z')).to_euler(); bpy.context.scene.camera=o; c.clip_start=.02; c.clip_end=3000; return o
S.cam=shots.cam=cam
BIG=('wall','floor','ceil','zem','board','bram','sky','gora','road')
def go(out,n,smp,pct):
    s=bpy.context.scene; bpy.context.view_layer.update(); c=s.camera; inv=c.matrix_world.inverted(); dep=lambda p:-(inv@Vector(p)).z
    cuts=sorted([dep((m[1],m[2],m[3]+m[4]*.5)) for m in S.MARK],reverse=True)
    for o in s.objects:
        if o.type not in('MESH','CURVE') or o.name.startswith(BIG): o.pass_index=0; continue
        d=min(dep(o.matrix_world@Vector(b)) for b in o.bound_box)*.5+dep(o.matrix_world@(sum((Vector(b) for b in o.bound_box),Vector())/8))*.5; o.pass_index=sum(d<q for q in cuts)
    v=s.view_layers[0]; v.use_pass_z=v.use_pass_normal=v.use_pass_diffuse_color=v.use_pass_object_index=True
    r=s.render; r.engine='CYCLES'; k=s.cycles; k.samples=smp; k.use_adaptive_sampling=True; k.adaptive_threshold=.03; k.use_denoising=True; k.max_bounces=5; k.diffuse_bounces=3; k.glossy_bounces=2; k.transparent_max_bounces=12; k.sample_clamp_indirect=4; r.use_persistent_data=False
    r.resolution_x=1188; r.resolution_y=2112; r.resolution_percentage=pct; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.filepath=out+'.exr'; bpy.ops.render.render(write_still=True)
    import OpenImageIO as oi; f=oi.ImageInput.open(out+'.exr'); q={}; i=0
    while f.seek_subimage(i,0): q[f.spec().getattribute('name').split('.')[1]]=np.array(f.read_image(subimage=i,miplevel=0,chbegin=0,chend=f.spec().nchannels,format='float')); i+=1
    f.close(); h=lambda k:q[k][...,:3].astype(np.float16)
    np.savez(out+'.npz',C=h('Combined'),D=h('Diffuse Color'),N=h('Normal'),Z=q['Depth'][...,0].astype(np.float32),I=np.rint(q['Object Index'][...,0]).astype(np.uint8)); os.remove(out+'.exr')
    px=lambda p:(lambda a:(a.x*1188-54,(1-a.y)*2112-96))(wc(s,c,Vector(p)))
    P={}
    for id,x,y,z,hh,sit in S.MARK:
        a=px((x,y,z)); b=px((x,y,z+hh)); P[id]={'x':round(a[0],1),'y':round(a[1],1),'top':round(b[1],1),'h':round(a[1]-b[1],1),'d':round(dep((x,y,z+hh*.5)),2),'k':sum(dep((x,y,z+hh*.5))<q-1e-4 for q in cuts),'sit':sit}
    json.dump({'F':round(c.data.lens*OV*1920/36,1),'p':P,'m':{k:[round(t,1) for t in px(v)] for k,v in getattr(S,'PTS',{}).items()},'n':len(cuts)},open(out+'.json','w'))
a=sys.argv[sys.argv.index('--')+1:]; os.makedirs(a[0],exist_ok=True)
for n in a[3:]:
    if os.path.exists(f'{a[0]}/{n}.npz') and not os.environ.get('FORCE'): continue
    try:
        reset(); w._lib.clear(); S._m.clear(); S.MARK.clear(); S.PTS={}; S.rnd.seed(5); getattr(shots,n)(); go(f'{a[0]}/{n}',n,int(a[1]),int(a[2])); print('DONE',n,flush=True)
    except Exception as e: import traceback; traceback.print_exc(); print('FAIL',n,flush=True)

# blender -b --python passes.py -- <папка> <pct> <сэмплы> <кадр…> : слои кадра (свет, краски, нормали, глубина, маски) для рисованных стилей
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../../p4v43/src']
import world as w; from world import *; import numpy as np
w.fog=lambda *a,**k:None   # туман дорисовывает look.py по глубине
import frames
def go(out,pct,smp):
    s=bpy.context.scene; v=s.view_layers[0]; v.use_pass_z=v.use_pass_normal=v.use_pass_diffuse_color=v.use_pass_object_index=v.use_pass_emit=True
    for o in s.objects:
        if o.name.startswith('Sphere') and o.data.materials: o.name=o.data.materials[0].name
        n=o.name; o.pass_index=(100+int(o.get('hid',0))) if n.startswith('hero') else 50 if n.startswith(('car','kamaz','check','sign','bus')) else 40 if n.startswith(('tree','leaf')) else 30 if n.startswith('house') else 20 if n.startswith('mount') else 10 if n.startswith(('zebra','lane','stop')) else 60 if n.startswith(('orb','tail','far','hl','hz','led','mk')) else 5
    r=s.render; r.engine='CYCLES'; c=s.cycles; c.samples=smp; c.use_adaptive_sampling=False; c.use_denoising=True; c.max_bounces=3; c.diffuse_bounces=1; c.glossy_bounces=2; c.transparent_max_bounces=16; c.sample_clamp_indirect=3; r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=pct; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.filepath=out+'.exr'; bpy.ops.render.render(write_still=True)
    import OpenImageIO as oi; f=oi.ImageInput.open(out+'.exr'); q={}; i=0
    while f.seek_subimage(i,0): q[f.spec().getattribute('name').split('.')[1]]=np.array(f.read_image(subimage=i,miplevel=0,chbegin=0,chend=f.spec().nchannels,format='float')); i+=1
    f.close()
    # проекция источников на экран — центры лучей и свечений
    from bpy_extras.object_utils import world_to_camera_view as wc
    L=[]
    for o in s.objects:
        if o.name.startswith(('far','hl','hz','led')): p=wc(s,s.camera,o.matrix_world.translation); L.append((p.x,1-p.y,p.z,{'f':0,'h':1 if o.name.startswith('hl') else 2,'l':3}[o.name[0]]))
    h=lambda k:q[k][...,:3].astype(np.float16)
    np.savez(out+'.npz',C=h('Combined'),D=h('Diffuse Color'),N=h('Normal'),Z=q['Depth'][...,0].astype(np.float32),I=np.rint(q['Object Index'][...,0]).astype(np.uint8),E=h('Emission'),L=np.array(L,np.float32).reshape(-1,4)); os.remove(out+'.exr')
a=sys.argv[sys.argv.index('--')+1:]; os.makedirs(a[0],exist_ok=True)
for n in a[3:]:
    reset(); w._lib.clear(); w.rnd.seed(7); getattr(frames,n)(); go(f'{a[0]}/{n}',int(a[1]),int(a[2])); print('DONE',n,flush=True)

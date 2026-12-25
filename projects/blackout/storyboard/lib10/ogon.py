# blender -b --python fx.py -- <сцена> <кадр> <out.png> — симуляция Mantaflow, картинка с прозрачностью
import bpy,sys,math,random,os,shutil
nm,FR,out=sys.argv[sys.argv.index('--')+1:][:3]; FR=int(FR); random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; C=bpy.context
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=int(os.environ.get('SM','24')); S.cycles.use_denoising=True; S.cycles.volume_step_rate=1; S.cycles.volume_bounces=2
S.render.threads_mode='FIXED'; S.render.threads=2
S.render.resolution_x=270; S.render.resolution_y=480; S.render.film_transparent=True; S.view_settings.view_transform='AgX'
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.05,.08,.18,1); W.node_tree.nodes['Background'].inputs[1].default_value=.6
S.frame_end=FR
def cube(n,loc,sz):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=C.object; o.name=n; o.scale=sz; return o
def sph(loc,r): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=24,ring_count=12); return C.object
def lamp(t,loc,e,col,size=1.5,rot=None):
    d=bpy.data.lights.new('l',t); d.energy=e; d.color=col
    if t=='AREA': d.size=size
    o=bpy.data.objects.new('l',d); o.location=loc; S.collection.objects.link(o)
    if rot: o.rotation_euler=rot
    return o
def cam(loc,look,lens=35):
    from mathutils import Vector
    d=bpy.data.cameras.new('c'); d.lens=lens; o=bpy.data.objects.new('c',d); o.location=loc; o.rotation_euler=(Vector(look)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); S.collection.objects.link(o); S.camera=o
def fluid(o,t): m=o.modifiers.new('f','FLUID'); m.fluid_type=t; return m
def domain(loc,sz,res,kind='GAS',**k):
    d=cube('dom',loc,sz); C.view_layer.objects.active=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); s=fluid(d,'DOMAIN').domain_settings; s.domain_type=kind; s.resolution_max=int(res*(1.0 if kind=='LIQUID' else float(os.environ.get('RK','.62')))); s.cache_type='REPLAY'
    s.cache_directory=out+'_cache'; s.cache_frame_end=FR
    for a,b in k.items(): setattr(s,a,b)
    return d,s
def flow(o,typ='SMOKE',beh='INFLOW',**k):
    s=fluid(o,'FLOW').flow_settings; s.flow_type=typ; s.flow_behavior=beh; o.hide_render=True
    for a,b in k.items(): setattr(s,a,b)
    return s
def eff(o): s=fluid(o,'EFFECTOR').effector_settings; return s
def vmat(d,dens=6,col=(.3,.32,.38),fire=0,ani=.3,tint=None):
    m=bpy.data.materials.new('v'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o=n.nodes.new('ShaderNodeOutputMaterial'); p=n.nodes.new('ShaderNodeVolumePrincipled'); n.links.new(p.outputs[0],o.inputs['Volume'])
    p.inputs['Color'].default_value=(*col,1); p.inputs['Density'].default_value=dens; p.inputs['Anisotropy'].default_value=ani
    if fire:
        a=n.nodes.new('ShaderNodeAttribute'); a.attribute_name='flame'; r=n.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp; e.elements[0].position=.05; e.elements[0].color=(0,0,0,1); e.elements[1].position=1; e.elements[1].color=(1,.6,.12,1)
        for q,c in((.25,(.55,.05,.01,1)),(.55,(1,.28,.03,1))): x=e.elements.new(q); x.color=c
        n.links.new(a.outputs['Fac'],r.inputs[0]); n.links.new(r.outputs[0],p.inputs['Emission Color']); u=n.nodes.new('ShaderNodeMath'); u.operation='MULTIPLY'; u.inputs[1].default_value=fire; n.links.new(a.outputs['Fac'],u.inputs[0]); n.links.new(u.outputs[0],p.inputs['Emission Strength'])
    d.data.materials.clear(); d.data.materials.append(m)
def flat(o,c,rough=.6,hold=False):
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; o.data.materials.clear(); o.data.materials.append(m); o.is_holdout=hold; return m
if nm=='ogon':
    S.view_settings.view_transform='Standard'; S.render.film_transparent=False; W.node_tree.nodes['Background'].inputs[1].default_value=0
    d,s=domain((0,0,2.4),(3.4,2,4.8),130,burning_rate=.62,flame_smoke=.35,flame_vorticity=.9,vorticity=.3,use_noise=True,beta=1.6,flame_max_temp=2.6)
    for x,r,fu in((-.62,.17,1.1),(-.12,.3,1.7),(.36,.2,1.2),(.74,.12,.9)): flow(sph((x,random.uniform(-.15,.15),.16),r),'BOTH',fuel_amount=fu,temperature=1.6,density=.05)
    vmat(d,1.2,(.05,.05,.06),float(os.environ.get('EM','14'))); cam((0,-8.6,2.3),(0,0,2.3),38)
if nm=='vzryv':     # взрыв: огненный шар с чёрной коркой
    d,s=domain((0,0,1.9),(4.4,4.4,4.2),120,burning_rate=.8,flame_smoke=3.5,flame_vorticity=.9,vorticity=.5,use_noise=True,alpha=.6,beta=1.5)
    for i in range(6):
        a=i*1.05; o=sph((.55*math.cos(a),.55*math.sin(a),.4+.2*(i%3)),.36); f=flow(o,'BOTH',fuel_amount=3.2,temperature=2.5,density=1.2,use_initial_velocity=True,velocity_normal=2.4); f.use_inflow=True; f.keyframe_insert('use_inflow',frame=1); f.use_inflow=False; f.keyframe_insert('use_inflow',frame=9)
    vmat(d,9,(.3,.27,.28),9); cam((0,-9.2,2),(0,0,2),40); lamp('AREA',(4,-4,6),900,(1,.7,.45))
if nm=='stolb':     # дым, который сносит ветер
    d,s=domain((1.1,0,2.4),(5,1.8,4.8),120,vorticity=.35,use_noise=True,beta=3); flow(sph((-.8,0,.3),.4),'SMOKE',temperature=3.5,density=1.6)
    bpy.ops.object.effector_add(type='WIND',location=(-4,0,2),rotation=(0,math.pi/2,0)); C.object.field.strength=.35
    vmat(d,11,(.2,.21,.26)); cam((1.0,-10,2.4),(1.0,0,2.4),38); lamp('AREA',(-2,-1.5,.2),420,(1,.42,.12),1.2,(math.radians(60),0,-.6)); lamp('AREA',(4,-3,6),700,(.6,.75,1),3)
if nm=='sled':      # след падающего самолёта
    d,s=domain((0,0,2.2),(3,1.6,5),130,vorticity=.4,use_noise=True,beta=.7); o=sph((1.1,0,4.4),.13); o.keyframe_insert('location',frame=1); o.location=(-1.0,0,.5); o.keyframe_insert('location',frame=FR)
    for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves: 
        for k in fc.keyframe_points: k.interpolation='LINEAR'
    flow(o,'BOTH',fuel_amount=.9,temperature=1.2,density=1.4,subframes=6); vmat(d,12,(.3,.32,.4),50); cam((0,-9.6,2.3),(0,0,2.3),38); lamp('AREA',(3,-3,6),700,(.65,.78,1),3)
if nm=='tuman':
    d,s=domain((0,0,1.2),(4.6,5,2.5),130,vorticity=.12,beta=-.3,alpha=0,use_noise=True)
    flow(cube('src',(0,2.1,.35),(4.3,.3,.6)),'SMOKE',density=1,temperature=-.3,use_initial_velocity=True,velocity_coord=(0,-1.7,0))
    def cyl(a,b,r1,r2):
        from mathutils import Vector
        a,b=Vector(a),Vector(b); v=b-a; bpy.ops.mesh.primitive_cone_add(radius1=r1,radius2=r2,depth=v.length,location=(a+b)/2,rotation=v.to_track_quat('Z','Y').to_euler(),vertices=28); o=C.object; eff(o); flat(o,(.01,.013,.028),.9); return o
    for x,y,h in((-1.15,.3,1),(-.3,-.35,.97),(.42,.1,1.02),(1.15,.7,.66)):
        q=lambda X,Z:(x+X*h,y,Z*h)
        for sg in(-1,1): cyl(q(.1*sg,0),q(.07*sg,.85),.075*h,.1*h); cyl(q(.21*sg,1.38),q(.27*sg,.8),.065*h,.05*h); o=sph(q(.21*sg,1.38),.07*h); flat(o,(.01,.013,.028),.9)
        cyl(q(0,.8),q(0,1.42),.17*h,.21*h); cyl(q(0,1.4),q(0,1.6),.07*h,.06*h); o=sph(q(0,1.68),.135*h); o.scale=(.9,.95,1.15); eff(o); flat(o,(.01,.013,.028),.9)
    vmat(d,1.5,(.6,.66,.8)); g=cube('g',(0,0,-.05),(30,40,.1)); flat(g,(.02,.025,.04),.7); cam((0,-6.6,1.25),(0,0,.95),32); lamp('AREA',(0,4.2,1.6),520,(1,.72,.4),1,(math.radians(-80),0,0)); lamp('AREA',(3,-3,5),120,(.6,.75,1),3)
if nm=='par':       # пар изо рта
    d,s=domain((.55,0,.5),(1.5,.8,1.4),110,vorticity=.3,beta=.45,use_noise=True,use_dissolve_smoke=True,dissolve_speed=34)
    o=sph((0,0,.32),.05); f=flow(o,'SMOKE',density=1,temperature=.6,use_initial_velocity=True,velocity_coord=(2.4,0,.15)); f.use_inflow=True; f.keyframe_insert('use_inflow',frame=1); f.use_inflow=False; f.keyframe_insert('use_inflow',frame=14)
    vmat(d,60,(.8,.86,1)); cam((.55,-3.4,.5),(.55,0,.5),45); lamp('AREA',(1.6,1.6,1.2),260,(1,.75,.45),.8,(math.radians(-70),0,2.4)); lamp('AREA',(-1,-2,2),160,(.6,.75,1),2)
if nm in('voda','kofe'):
    big=nm=='voda'
    if big:
        d,s=domain((0,0,.7),(3,3,1.6),130,'LIQUID',use_mesh=True,mesh_particle_radius=1.7); p=cube('pool',(0,0,.06),(2.98,2.98,.34)); flow(p,'LIQUID','GEOMETRY')
        b=sph((0,0,1.5),.3); b.keyframe_insert('location',frame=1); b.location=(0,0,.12); b.keyframe_insert('location',frame=5); b.location=(0,0,2.6); b.keyframe_insert('location',frame=9); eff(b); b.hide_render=True
        cam((0,-2.7,1.55),(0,0,.42),42)
    else:
        d,s=domain((0,0,.55),(2.4,2,1.2),120,'LIQUID',use_mesh=True,mesh_particle_radius=1.7); o=sph((-.55,0,.75),.24); f=flow(o,'LIQUID','GEOMETRY',use_initial_velocity=True,velocity_coord=(1.7,0,-1.1))
        t=cube('tab',(0,0,.0),(2.38,1.98,.08)); eff(t); g=cube('tb',(0,0,-.03),(9,9,.12)); flat(g,(.12,.065,.035),.35); bx=cube('ph',(.35,.1,.08),(.36,.7,.08)); eff(bx); flat(bx,(.015,.015,.02),.15)
        cp=cube('cp',(-.95,0,.2),(.02,.02,.02)); bpy.ops.mesh.primitive_cylinder_add(radius=.24,depth=.5,location=(-.98,0,.3),rotation=(0,math.radians(100),0),vertices=40); flat(C.object,(.75,.72,.66),.4); cam((.1,-2.9,1.9),(-.05,0,.15),40)
    m=flat(d,(.05,.09,.16) if big else (.10,.035,.01),.08); b=m.node_tree.nodes['Principled BSDF']; b.inputs['Transmission Weight'].default_value=.25 if big else 0
    lamp('AREA',(2.2,2.8,2.0),420 if big else 160,(1,.7,.4),1.4,(math.radians(-60),0,.7)); lamp('AREA',(-2.4,-1,3.2),220 if big else 130,(.6,.75,1),2,(0,math.radians(-35),0))
if nm=='pyl':       # пыль от удара о землю: кольцо расходится
    d,s=domain((0,0,.9),(5,4,2),120,vorticity=.4,beta=-.1,alpha=.3,use_noise=True)
    bpy.ops.mesh.primitive_torus_add(major_radius=.55,minor_radius=.12,location=(0,0,.15)); f=flow(C.object,'SMOKE',density=1.3,temperature=.2,use_initial_velocity=True,velocity_normal=4); f.use_inflow=True; f.keyframe_insert('use_inflow',frame=1); f.use_inflow=False; f.keyframe_insert('use_inflow',frame=7)
    vmat(d,55,(.42,.36,.3)); cam((0,-5.4,1.5),(0,0,.8),32); lamp('AREA',(3,2,2.5),500,(1,.7,.4),1.4,(math.radians(-60),0,.9)); lamp('AREA',(-3,-3,4),300,(.6,.75,1),3)
dom=bpy.data.objects['dom']
import time; t0=time.time()
for f in range(1,FR+1):
    S.frame_set(f)
    if (f==FR if os.environ.get('LAST') else f>34): S.render.filepath=out+'/%03d.png'%(f-35); bpy.ops.render.render(write_still=True)
print('СИМ',round(time.time()-t0),flush=True)
pass

import bpy,math; from mathutils import Vector
def link(o): bpy.context.scene.collection.objects.link(o); return o
def area(loc,to,e,size,c=(1,1,1)): d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=size; d.color=c; o=link(bpy.data.objects.new('a',d)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def world(c,k=1.):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(*c,1); b.inputs[1].default_value=k
def studio(bg=(.055,.06,.075)):
    world((.35,.42,.55),.25); area((-1.8,-2.6,2.6),(0,0,1.5),90,1.2,(1,.86,.70)); area((2.4,-1.2,1.9),(0,0,1.4),35,1.4,(.6,.75,1)); area((.9,2.2,2.4),(0,0,1.5),120,.8,(.65,.8,1)); m=bpy.data.materials.new('pol'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs[0].default_value=(*bg,1); b.inputs['Roughness'].default_value=.7
    v=[];f=[]; pr=[(-6,0),(1.6,0),(2.2,.08),(2.6,.35),(2.8,.8),(2.9,8)]
    for y,z in pr: v+=[(-9,y,z),(9,y,z)]
    for i in range(len(pr)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me=bpy.data.meshes.new('pol'); me.from_pydata(v,[],f); me.materials.append(m); [setattr(p,'use_smooth',True) for p in me.polygons]; link(bpy.data.objects.new('pol',me))
def cam(loc,to,mm=50,dof=None):
    s=bpy.context.scene
    if not s.camera: s.camera=link(bpy.data.objects.new('cam',bpy.data.cameras.new('cam')))
    c=s.camera; c.location=loc; c.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); c.data.lens=mm; c.data.sensor_fit='VERTICAL' if s.render.resolution_y>s.render.resolution_x else 'HORIZONTAL'
    if dof: c.data.dof.use_dof=True; c.data.dof.focus_distance=(Vector(to)-Vector(loc)).length; c.data.dof.aperture_fstop=dof
    return c
def shot(p,w,h,smp=48,exp=0.,look='AgX - Medium High Contrast',b=5,view='AgX'):
    s=bpy.context.scene; r=s.render; r.engine='CYCLES'; c=s.cycles; c.samples=smp; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=b; c.diffuse_bounces=min(3,b); c.glossy_bounces=3; c.transparent_max_bounces=16; c.transmission_bounces=4; c.volume_bounces=0; c.sample_clamp_indirect=4; c.use_light_tree=True
    r.use_simplify=True; r.simplify_subdivision_render=2; c.texture_limit_render='1024' if w<900 else '2048'
    r.resolution_x=w; r.resolution_y=h; r.resolution_percentage=100; s.view_settings.view_transform=view
    try: s.view_settings.look=look
    except TypeError: pass
    s.view_settings.exposure=exp; r.image_settings.file_format='PNG'; r.filepath=p; bpy.ops.render.render(write_still=True)

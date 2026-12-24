# Blender Freestyle: 3D-сцена → рисунок тушью. Улица с мёртвыми машинами, три вида. blender -b -P liniya.py -- <папка> <вид 0..2>
import bpy,sys,math,random
O,V=sys.argv[-2],int(sys.argv[-1]); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; random.seed(3)
def mat(n,c,e=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial')
    if e: q=t.nodes.new('ShaderNodeEmission'); q.inputs[0].default_value=(*c,1); q.inputs[1].default_value=e; t.links.new(q.outputs[0],o.inputs[0]); return m
    d=t.nodes.new('ShaderNodeBsdfDiffuse'); d.inputs[0].default_value=(1,1,1,1); s=t.nodes.new('ShaderNodeShaderToRGB'); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; r.color_ramp.elements[0].color=(*[x*.22 for x in c],1); r.color_ramp.elements[1].position=.12; r.color_ramp.elements[1].color=(*[x*.55 for x in c],1); k=r.color_ramp.elements.new(.45); k.color=(*c,1); e2=t.nodes.new('ShaderNodeEmission'); t.links.new(d.outputs[0],s.inputs[0]); t.links.new(s.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],e2.inputs[0]); t.links.new(e2.outputs[0],o.inputs[0]); return m
MM={}
def M(c,e=0): 
    if (c,e) not in MM: MM[(c,e)]=mat(str(c),c,e)
    return MM[(c,e)]
def box(x,y,z,w,d,h,c,p=None,bev=0,e=0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z+h/2)); o=bpy.context.object; o.scale=(w,d,h); bpy.ops.object.transform_apply(location=False,scale=True); o.data.materials.append(M(c,e))
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    if p: o.parent=p
    return o
def cyl(x,y,z,r,l,c,p=None,rot=(0,math.pi/2,0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=l,location=(x,y,z),rotation=rot,vertices=28); o=bpy.context.object; o.data.materials.append(M(c)); 
    if p:o.parent=p
def car(x,y,a,c):
    e=bpy.data.objects.new('car',None); S.collection.objects.link(e); box(0,0,.35,1.8,4.4,.62,c,e,.16); b=box(0,-.2,.95,1.56,2.3,.58,(.05,.07,.12),e,.22); box(0,-.2,1.47,1.3,1.7,.1,c,e,.05)
    for sx in(-1,1):
        for yy in(-1.4,1.4): cyl(sx*.86,yy,.36,.35,.24,(.05,.05,.07),e); cyl(sx*.99,yy,.36,.19,.05,(.5,.52,.56),e)
        box(sx*.6,2.18,.62,.4,.08,.16,(.8,.8,.7),e); box(sx*.6,-2.18,.66,.42,.08,.16,(.6,.06,.05),e)
    e.location=(x,y,0); e.rotation_euler[2]=a
box(0,40,-.1,200,200,.1,(.13,.15,.24)); box(-7,40,0,3,140,.16,(.34,.34,.44)); box(7,40,0,3,140,.16,(.34,.34,.44))
for i in range(14): box(0,-8+i*6,.0,.18,2.6,.012,(.8,.74,.55))
for s in(-1,1):
    y=-6
    for i in range(5):
        w=13+random.random()*4; h=9+random.random()*11; box(s*14.5,y+w/2,0,12,w-.8,h,[(.52,.42,.36),(.4,.44,.56),(.56,.5,.4),(.42,.36,.46)][(i+(s>0))%4]); box(s*14.5,y+w/2,h,12.6,w-.3,.5,(.3,.28,.32))
        for f in range(int(h//2.6)):
            for k in range(int(w//2.4)): box(s*8.47,y+1.7+k*2.4,1.3+f*2.6,.08,1.2,1.5,(.04,.05,.1) if random.random()<.93 else (1,.62,.2),e=0 if random.random()<2 else 1)
        y+=w+1.5
C=[(.6,.12,.1),(.75,.74,.7),(.12,.25,.45),(.8,.55,.12),(.3,.36,.33)]
for i,(x,y,a) in enumerate([(-2.4,4,.15),(2.6,7,2.9),(-1.6,12,-.5),(3,16,.2),(-3,20,3.1),(1.2,25,1.2),(-2,32,.1),(3,38,3),(-3,46,.2)]): car(x,y,a,C[i%5])
for s in(-1,1):
    for y in(2,16,30,44): cyl(s*5.9,y,3.2,.07,6.4,(.2,.2,.26),None,(0,0,0)); box(s*5.3,y,6.3,1.3,.16,.12,(.2,.2,.26))
bpy.ops.object.light_add(type='SUN',rotation=(math.radians(52),0,math.radians(-52))); bpy.context.object.data.energy=3.4; bpy.context.object.data.color=(1,1,1)
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=[(.95,.42,.2,1),(.1,.16,.4,1),(1,1,1,1)][V]
bpy.ops.object.camera_add(location=[(0,-9,2.1),(-6.6,-3,15),(1.0,1.2,.55)][V]); c=bpy.context.object; S.camera=c; tgt=[(0,20,3.4),(.6,14,0),(-2.2,9,1.7)][V]
import mathutils; c.rotation_euler=(mathutils.Vector(tgt)-c.location).to_track_quat('-Z','Y').to_euler(); c.data.lens=[24,28,20][V]
S.render.engine='BLENDER_EEVEE' if 'BLENDER_EEVEE' in [i.identifier for i in S.render.bl_rna.properties['engine'].enum_items] else 'BLENDER_EEVEE_NEXT'
S.render.resolution_x,S.render.resolution_y=430,768; S.render.resolution_percentage=150; S.view_settings.view_transform='Standard'; S.render.use_freestyle=True; S.render.line_thickness_mode='ABSOLUTE'; vl=S.view_layers[0]; vl.use_freestyle=True; fs=vl.freestyle_settings
L=fs.linesets[0] if len(fs.linesets) else fs.linesets.new('l'); st=L.linestyle or bpy.data.linestyles.new('s'); L.linestyle=st; st.color=(.015,.02,.045); st.thickness=2.6; L.select_silhouette=L.select_border=L.select_crease=True; t=st.thickness_modifiers.new('n','CALLIGRAPHY'); t.thickness_min=1; t.thickness_max=5; g=st.geometry_modifiers.new('w','PERLIN_NOISE_1D'); g.amplitude=1.6; g.frequency=9
if V==2:
    for m in bpy.data.materials:
        for n in m.node_tree.nodes:
            if n.type=='VALTORGB':
                for q,k in zip(n.color_ramp.elements,(.02,.55,1)): q.color=(k,k*.98,k*.94,1)
S.render.filepath=f'{O}/liniya{V}.png'; bpy.ops.render.render(write_still=True)

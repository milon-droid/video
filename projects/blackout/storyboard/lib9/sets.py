# Декорации в Blender по композиции настоящих кадров: blender -b -P sets.py -- <имя> <out.png>
import bpy,sys,math,random; from mathutils import Vector
n,out=sys.argv[sys.argv.index('--')+1:][:2]; random.seed(4); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; C=bpy.context.collection; M={}
def mat(c,r=.8,e=0,tex=0,met=0):
    k=(c,r,e,tex,met)
    if k in M: return M[k]
    m=bpy.data.materials.new('m'); m.use_nodes=True; b=m.node_tree.nodes.get('Principled BSDF'); rgb=[(int(c[i:i+2],16)/255)**2.2 for i in (1,3,5)]+[1]; b.inputs['Base Color'].default_value=rgb; b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=met
    if e: b.inputs['Emission Color'].default_value=rgb; b.inputs['Emission Strength'].default_value=e
    if tex:
        N=m.node_tree; t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=tex; t.inputs['Detail'].default_value=9; x=N.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=[v*.35 for v in rgb[:3]]+[1]; x.inputs[7].default_value=[min(1,v*1.25) for v in rgb[:3]]+[1]; q=N.nodes.new('ShaderNodeMapRange'); q.inputs[1].default_value=.38; q.inputs[2].default_value=.6; N.links.new(t.outputs[0],q.inputs[0]); N.links.new(q.outputs[0],x.inputs[0]); N.links.new(x.outputs[2],b.inputs['Base Color'])
        u=N.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.35; N.links.new(t.outputs[0],u.inputs['Height']); N.links.new(u.outputs[0],b.inputs['Normal'])
    M[k]=m; return m
def box(x,y,z,a,b,c,m,rz=0,rx=0,ry=0,bev=.01):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z),rotation=(rx,ry,rz)); o=bpy.context.object; o.scale=(a,b,c); o.data.materials.append(m); bpy.ops.object.transform_apply(location=False,rotation=False)
    if bev: v=o.modifiers.new('b','BEVEL'); v.width=min(bev,min(a,b,c)*.3); v.segments=2
    return o
def cyl(x,y,z,r,h,m,rx=0,ry=0,rz=0): bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,location=(x,y,z),rotation=(rx,ry,rz),vertices=20); o=bpy.context.object; o.data.materials.append(m); return o
def lamp(t,x,y,z,e,c,s=.3,to=None,sp=50):
    l=bpy.data.lights.new('l',t); l.energy=e; l.color=c
    if t=='AREA': l.size=s
    else: l.shadow_soft_size=s
    if t=='SPOT': l.spot_size=math.radians(sp); l.spot_blend=.6
    o=bpy.data.objects.new('l',l); o.location=(x,y,z); C.objects.link(o)
    if to: o.rotation_euler=(Vector(to)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(p,to,f,roll=0):
    c=bpy.data.cameras.new('c'); c.lens=f; c.sensor_fit='HORIZONTAL'; c.sensor_width=24; o=bpy.data.objects.new('c',c); o.location=p; q=(Vector(to)-Vector(p)).to_track_quat('-Z','Y'); o.rotation_euler=q.to_euler(); C.objects.link(o); sc.camera=o
def world(c,s): w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(*c,1); w.node_tree.nodes['Background'].inputs[1].default_value=s
def fog(d,loc,sz):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc); o=bpy.context.object; o.scale=sz; m=bpy.data.materials.new('f'); m.use_nodes=True; N=m.node_tree; N.nodes.clear(); v=N.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value=d; k=N.nodes.new('ShaderNodeOutputMaterial'); N.links.new(v.outputs[0],k.inputs['Volume']); o.data.materials.append(m)
if n=='podezd':   # лестничный пролёт сверху («Леон»): квадратная спираль, внизу чужой фонарь
    pl,st,wa,ra,wd=mat('#7fa598',.9,0,14),mat('#a29c90',.9,0,40),mat('#c9c2b0',.95,0,14),mat('#23262b',.5,0,0,.6),mat('#6a3524',.5)
    for f in range(7):
        z=-f*3.0
        for s in range(9): box(-1.75,-1.45+s*.33,z-.17*s-.1,1.1,.33,.17,st); box(1.75,1.45-s*.33,z-1.5-.17*s-.1,1.1,.33,.17,st)
        box(0,2.15,z-1.6,4.8,1.3,.18,st); box(0,-2.15,z-.05,4.8,1.3,.18,st)
        for a,(x0,y0,z0,x1,y1,z1) in enumerate([(-1.2,-1.5,z+.75,-1.2,1.5,z-.75),(1.2,1.5,z-.75,1.2,-1.5,z-2.25),(-1.2,1.5,z-.75,1.2,1.5,z-.75),(-1.2,-1.5,z+.75,1.2,-1.5,z+.75)]):
            d=Vector((x1-x0,y1-y0,z1-z0)); L=d.length; e=d.to_track_quat('X','Z').to_euler(); o=box((x0+x1)/2,(y0+y1)/2,(z0+z1)/2,L,.09,.07,wd); o.rotation_euler=e
            for i in range(1,12): t=i/12; box(x0+d.x*t,y0+d.y*t,z0+d.z*t-.42,.025,.025,.84,ra,bev=0)
    for x in (-2.35,2.35): box(x,0,-9,.1,5.8,26,pl)
    for y in (-2.85,2.85): box(0,y,-9,4.8,.1,26,wa)
    box(0,0,-20.6,5,6,.1,st); lamp('SPOT',.3,.2,-19.6,5200,(1,.86,.6),.08,(-.6,-.4,0),62); lamp('POINT',0,0,-18.6,260,(1,.8,.5),.3); lamp('AREA',0,-1,4.5,95,(.42,.58,1),3,(0,0,-6)); fog(.022,(0,0,-9),(4.6,5.6,24)); cam((.2,-.35,1.55),(-.05,.2,-14),15); world((.02,.03,.06),.5)
if n=='market':   # пустой ряд магазина («Заражение»): низкая камера, свет фонаря из глубины
    fl,sh,ba,ce=mat('#8b8d90',.28,0,7),mat('#b9bdc2',.5),mat('#7d2f2c',.6),mat('#3c4046',.9); box(0,8,-.05,14,30,.1,fl); box(0,8,3.6,14,30,.1,ce); box(0,22,1.8,14,.1,3.6,mat('#566070',.9,0,3))
    pc=[mat(c,.6) for c in ('#c8452e','#e2a93b','#3f7f5a','#d9d3c3','#2f5f94','#a3623a')]
    for s in (-1,1):
        for b in range(11):
            y=1+b*1.9; x=s*1.75; box(x+s*.42,y,1.1,.05,1.86,2.2,sh)
            for k in range(5): box(x,y,.18+k*.47,.8,1.86,.035,sh); box(x-s*.41,y,.17+k*.47,.02,1.84,.07,ba if k%2==0 else sh)
            box(x,y+.93,1.1,.82,.03,2.2,sh)
            for k in range(5):
                for j in range(8):
                    if random.random()<(.10 if b<7 else .3): h=.14+random.random()*.18; t=random.random()<.3; box(x-s*(.15+random.random()*.2),y-.8+j*.21,.2+k*.47+(h/2 if not t else .06),.13,.13,h,random.choice(pc),random.random(),0 if not t else 1.57)
    for i in range(46): q=random.random(); a=random.uniform(-1.15,1.15); y=1.2+random.random()**1.3*14; box(a,y,.05,.14+q*.16,.12+q*.2,.05+q*.05,random.choice(pc+[mat('#b08a5a',.9)]),random.random()*6)
    for i in range(7): box(0,1.5+i*2.8,3.5,.24,1.5,.08,mat('#a8b0b8',.4))
    o=box(-.35,5.2,.36,.6,1.0,.05,mat('#9aa2aa',.3,0,0,.9),.5,1.3,.1)
    lamp('SPOT',.35,17.5,1.55,2600,(1,.88,.66),.05,(-.1,3,.7),46); lamp('POINT',.35,17.3,1.5,26,(1,.85,.6),.1); lamp('AREA',0,-1.5,3.2,60,(.42,.58,1),3,(0,6,.5)); fog(.03,(0,8,1.8),(13,28,3.5)); cam((-.12,-1.6,.8),(.03,12,1.0),21); world((.02,.03,.06),.35)
if n=='perehod':  # подземный переход («Не оставляй следов»): герой у стены, свет в конце
    ti,fl,co=mat('#a9b3a6',.35,0,2),mat('#55585c',.45,0,6),mat('#7a7c7c',.95,0,3); L=22
    box(0,L/2,-.05,4.4,L,.1,fl); box(0,L/2,2.85,4.4,L,.1,co)
    for s in (-1,1):
        box(s*2.25,L/2,1.4,.1,L,2.9,co)
        for i in range(44):
            for k in range(8):
                if random.random()>.045: box(s*2.19,.25+i*.5,.15+k*.25,.03,.485,.235,mat(random.choice(['#8fa39a','#93a79c','#879b94','#9cac9e']),.3),bev=.006)
        for i in range(6): cyl(s*1.95,2+i*3.6,2.55,.05,3.6,mat('#5a4a3a',.6),1.5708)
    for i in range(14): y=L+i*.32; box(0,y,.08+i*.17,4.4,.34,.17,co)
    box(0,L+5,5.4,9,.1,7,mat('#cfe0f5',1,2.6)); lamp('AREA',0,L+3.4,4.6,900,(.72,.84,1),3,(0,6,0)); fog(.028,(0,L/2,1.4),(4.3,L+8,2.8))
    for i in range(60): box(random.uniform(-1.9,1.9),1+random.random()*18,.012,.16*random.random()+.08,.22*random.random()+.08,.008,mat(random.choice(['#d8d2c0','#a8a294','#7a5a3a']),.9),random.random()*6,bev=0)
    box(-1.72,3.35,.09,.85,1.7,.14,mat('#8a6a48',.95,0,8),.05); lamp('POINT',-.75,3.0,.42,34,(1,.62,.28),.06); lamp('AREA',.6,.6,2.5,30,(.4,.55,1),2,(0,6,.8)); cam((.7,.35,1.15),(-.38,8,.95),15); world((.02,.03,.05),.3)
if n=='vitrina':  # витрина кафе снаружи («Париж, Техас»: стекло между людьми): внутри свеча и опрокинутый стул
    br,wo,fr,fl=mat('#5a4a44',.9,0,5),mat('#7a4a2c',.5,0,3),mat('#1c1f26',.4),mat('#6a5644',.5,0,4); box(0,3.4,-.05,9,6.8,.1,fl); box(0,6.6,1.9,9,.1,4,mat('#7c6a58',.9,0,2)); box(-3.6,3.4,1.9,.1,6.6,4,br); box(3.6,3.4,1.9,.1,6.6,4,br); box(0,3.4,3.7,9,6.8,.1,mat('#3a3430',.9))
    for x,w in ((-2.75,1.9),(2.75,1.9)): box(x,0,1.9,w,.25,4.2,br)
    box(0,0,.35,3.7,.3,.7,br); box(0,-.02,.74,3.8,.42,.07,fr); box(0,0,3.45,3.8,.28,.9,fr)
    for x in (-1.82,1.82): box(x,0,1.9,.09,.2,2.4,fr)
    for x,y in ((-1.15,2.0),(1.25,3.3),(-1.9,4.6),(.2,5.1)): cyl(x,y,.74,.42,.05,wo); cyl(x,y,.37,.04,.72,fr); cyl(x,y,.02,.25,.04,fr)
    def chair(x,y,z,rz,rx): 
        P=bpy.data.objects.new('p',None); C.objects.link(P)
        for q in [box(0,0,.45,.42,.42,.04,wo),box(0,.2,.78,.42,.03,.34,wo)]+[box(a,b,.22,.035,.035,.45,fr) for a in (-.18,.18) for b in (-.18,.18)]+[box(a,.2,.62,.035,.03,.36,fr) for a in (-.18,.18)]: q.parent=P
        P.location=(x,y,z); P.rotation_euler=(rx,0,rz)
    chair(-1.75,2.3,0,.6,0); chair(-.35,1.35,.22,2.4,1.5708); chair(1.9,3.4,0,-1.4,0); chair(.75,3.9,0,2.9,0); chair(-1.3,4.9,0,1,0)
    cyl(-1.02,1.9,.82,.035,.13,mat('#f3ead2',.6)); bpy.ops.mesh.primitive_uv_sphere_add(radius=.022,location=(-1.02,1.9,.925)); f=bpy.context.object; f.scale=(1,1,2.1); f.data.materials.append(mat('#ffb050',1,40))
    for x,y in ((-1.32,1.86),(1.2,3.2)): cyl(x,y,.8,.04,.08,mat('#e8e4da',.3)); cyl(x,y,.77,.08,.01,mat('#e8e4da',.3))
    box(0,6.0,.55,4.4,.6,1.1,wo); [box(-1.8+i*.3,6.45,1.7+.42*(i%2),.1,.1,.26,mat(random.choice(['#3a6a5a','#a86a2a','#b8b0a0']),.2)) for i in range(13)]; box(0,6.5,1.5,4.2,.25,.04,wo); box(0,6.5,1.95,4.2,.25,.04,wo)
    lamp('POINT',-1.02,1.9,1.02,150,(1,.58,.24),.05); lamp('AREA',1.6,-3.4,4.2,120,(.42,.58,1),2,(0,1,.6)); fog(.01,(0,3.3,1.8),(7,6.4,3.5)); box(0,-2,-.06,14,4,.1,mat('#40434a',.4,0,5)); cam((.3,-3.9,1.5),(-.05,2.4,1.42),36); world((.03,.05,.1),.5)
if n=='tonnel':   # тоннель метро: тюбинги, рельсы, кабели; вдалеке идут с фонарями
    co,ri,st,sl,ba,ca=mat('#7c868c',.9,0,8),mat('#4c565e',.8,0,6),mat('#aeb8c4',.25,0,0,.95),mat('#4a4038',.9,0,8),mat('#5a5a5c',1,0,10),mat('#16181c',.6); R=2.7
    for i in range(34):
        y=i*1.1
        for k in range(15):
            a=math.radians(-24+k*(228/14)); x,z=math.cos(a)*R,1.75+math.sin(a)*R; box(x,y+.5,z,.16,1.02,.80,co,0,0,-a,bev=.03); box(math.cos(a)*(R-.1),y,1.75+math.sin(a)*(R-.1),.2,.13,.80,ri,0,0,-a,bev=.02)
    box(0,18,-.02,5,38,.3,ba); [box(0,.3+i*.62,.15,2.5,.24,.12,sl) for i in range(60)]
    for s in (-1,1): box(s*.76,18,.31,.07,38,.15,st); box(s*.76,18,.225,.14,38,.03,st); [cyl(s*2.42,18,1.35+j*.13,.035,38,ca,rx=1.5708) for j in range(5)]; [box(s*2.47,1+i*2.2,1.6,.05,.07,.75,ri) for i in range(16)]
    for i in range(170): box(random.uniform(-2,2),random.random()*20,.14,.06+random.random()*.09,.06,.05,ba,random.random()*3)
    lamp('SPOT',.25,19,1.5,5200,(.86,.93,1),.05,(-.1,0,.7),44); lamp('SPOT',-.5,21,1.45,2600,(1,.92,.78),.05,(.9,3,1.2),36); lamp('POINT',0,20.5,1.6,60,(.8,.9,1),.2); lamp('AREA',0,-2,3.4,46,(.45,.6,1),2.4,(0,6,.6)); fog(.028,(0,17,1.8),(5.2,38,5)); cam((.0,-1.6,1.25),(0,12,1.55),20); world((.02,.03,.06),.35)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(__import__("os").environ.get("SM","16")); sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.cycles.volume_bounces=0; sc.render.threads_mode='FIXED'; sc.render.threads=2; sc.render.resolution_x=int(720*float(__import__("os").environ.get("K","1"))); sc.render.resolution_y=int(1280*float(__import__("os").environ.get("K","1"))); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.6
sc.render.image_settings.file_format='PNG'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)

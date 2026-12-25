"""Точный мяч в очках Гарри (Blender Cycles): python dop3d.py выход.png ширина высота сэмплы [полный кадр: 916|34]
Мяч — усечённый икосаэдр: 12 чёрных пятиугольников (не касаются друг друга) и 20 белых шестиугольников; «нос» — пятиугольник, глаза — на белом."""
import bpy,sys,math,itertools,numpy as np
from mathutils import Vector,Matrix
out,W,H,SM=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]);K=sys.argv[5] if len(sys.argv)>5 else '916'
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
def mat(n,c,rough=.5,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def srgb(h): return tuple(((x/255+.055)/1.055)**2.4 if x/255>.04045 else x/255/12.92 for x in bytes.fromhex(h))
def leather(n,c,r,s=1):
    m=mat(n,c,r);t=m.node_tree;b=t.nodes['Principled BSDF'];v=t.nodes.new('ShaderNodeTexVoronoi');v.inputs['Scale'].default_value=95;v.feature='SMOOTH_F1';z=t.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=9;z.inputs['Detail'].default_value=8
    g=t.nodes.new('ShaderNodeTexCoord');t.links.new(g.outputs['Object'],v.inputs['Vector']);t.links.new(g.outputs['Object'],z.inputs['Vector']);p=t.nodes.new('ShaderNodeBump');p.inputs['Strength'].default_value=.30*s;p.inputs['Distance'].default_value=.006;t.links.new(v.outputs['Distance'],p.inputs['Height'])
    q=t.nodes.new('ShaderNodeBump');q.inputs['Strength'].default_value=.10;q.inputs['Distance'].default_value=.02;t.links.new(z.outputs[0],q.inputs['Height']);t.links.new(p.outputs['Normal'],q.inputs['Normal']);t.links.new(q.outputs['Normal'],b.inputs['Normal']);b.inputs['Coat Weight'].default_value=.12;b.inputs['Coat Roughness'].default_value=.3;return m
WH=leather('w',srgb('f4f1ea'),.42);BK=leather('b',srgb('0b0b0c'),.36,1.3);SEAM=mat('s',srgb('2a2724'),.8)
MET=mat('m',srgb('0c0c0d'),.22,Metallic=.6);WALL=mat('y',srgb('ffce45'),.85)
def mesh(n,V,F,m,smooth=True):
    d=bpy.data.meshes.new(n);d.from_pydata([tuple(v) for v in V],[],F);d.update();o=bpy.data.objects.new(n,d);sc.collection.objects.link(o);d.materials.append(m)
    if smooth: d.polygons.foreach_set('use_smooth',[True]*len(d.polygons))
    return o
# усечённый икосаэдр
f=(1+5**.5)/2;P=set()
for a in((0,1,3*f),(1,2+f,2*f),(f,2,2*f+1)):
    for sg in itertools.product((1,-1),repeat=3):
        q=[a[i]*sg[i] for i in range(3)]
        for r in range(3): P.add(tuple(round(x,6)+0. for x in q[r:]+q[:r]))
P=np.array(sorted(P));P/=np.linalg.norm(P[0]);assert len(P)==60
ico=np.array([q[r:]+q[:r] for a in(1,-1) for b in(f,-f) for q in [[0,a,b]] for r in range(3)],float);ico/=np.linalg.norm(ico[0])
dod=[];E=min(np.linalg.norm(ico[0]-x) for x in ico[1:])
for i,j,k in itertools.combinations(range(12),3):
    if all(abs(np.linalg.norm(ico[a]-ico[b])-E)<1e-6 for a,b in((i,j),(j,k),(i,k))): c=ico[i]+ico[j]+ico[k];dod.append(c/np.linalg.norm(c))
assert len(dod)==20
def face(c,n):
    d=P@c;I=np.argsort(-d)[:n];q=P[I];u=q[0]-c*(q[0]@c);u/=np.linalg.norm(u);v=np.cross(c,u);return q[np.argsort([math.atan2(x@v,x@u) for x in q])]
# поворот: пятиугольник 0 смотрит в камеру (−Y) чуть вниз, вершиной вверх
c0=ico[0];q0=face(c0,5);u=q0[0]-c0*(q0[0]@c0);u/=np.linalg.norm(u);r0=np.cross(u,c0);tl=math.radians(17)
fw=np.array([0,-math.cos(tl),-math.sin(tl)]);up=np.array([0,-math.sin(tl),math.cos(tl)]);R=np.outer(fw,c0)+np.outer(up,u)+np.outer(np.cross(up,fw),r0)
def panel(c,n,m):
    q=face(c,n);C=q.mean(0);N=70;V=[];F=[];idx={}
    for s in range(n):
        A,B=q[s],q[(s+1)%n]
        for i in range(N+1):
            for j in range(N+1-i):
                p=C+(A-C)*i/N+(B-C)*j/N;ek=min(np.linalg.norm(np.cross(p-q[e],q[(e+1)%n]-q[e]))/np.linalg.norm(q[(e+1)%n]-q[e]) for e in range(n))
                e=min(ek/.055,1);puff=1-.030*(1-math.sqrt(max(0,1-(1-e)**2)))
                w=R@(p/np.linalg.norm(p))*puff;idx[s,i,j]=len(V);V.append(w)
        for i in range(N):
            for j in range(N-i):
                a,b,d=idx[s,i,j],idx[s,i+1,j],idx[s,i,j+1];F.append((a,b,d))
                if j<N-i-1:F.append((b,idx[s,i+1,j+1],d))
    o=mesh('p',V,F,m);bm=o.modifiers.new('w','WELD');bm.merge_threshold=.0004
    return o
for c in ico: panel(c,5,BK)
for c in dod: panel(c,6,WH)
bpy.ops.mesh.primitive_uv_sphere_add(radius=.971,segments=128,ring_count=64);bpy.context.object.data.materials.append(SEAM)
# очки: плоскость y=-YG, чуть наклонены вниз
YG=1.045;CX,CZ,LR,TB=.395,.235,.315,.0135
def tube(pts,r,m=MET,cyc=False):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=8;cu.resolution_u=24;s=cu.splines.new('NURBS' if not cyc else 'POLY');s.points.add(len(pts)-1)
    for a,b in zip(s.points,pts): a.co=(*b,1)
    s.use_cyclic_u=cyc
    if not cyc: s.use_endpoint_u=True;s.order_u=4
    o=bpy.data.objects.new('t',cu);sc.collection.objects.link(o);cu.materials.append(m);cu.use_fill_caps=True;return o
G=[];GL=bpy.data.materials.new('gl');GL.use_nodes=True;t=GL.node_tree;t.nodes.clear();o_=t.nodes.new('ShaderNodeOutputMaterial');mx=t.nodes.new('ShaderNodeMixShader');tr=t.nodes.new('ShaderNodeBsdfTransparent');gs=t.nodes.new('ShaderNodeBsdfGlossy');gs.inputs['Roughness'].default_value=.02;fr=t.nodes.new('ShaderNodeFresnel');fr.inputs['IOR'].default_value=1.45;t.links.new(fr.outputs[0],mx.inputs[0]);t.links.new(tr.outputs[0],mx.inputs[1]);t.links.new(gs.outputs[0],mx.inputs[2]);t.links.new(mx.outputs[0],o_.inputs[0])
def clear(m): # тень от стекла и воды прозрачная
    t=m.node_tree;o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');q=o.inputs[0].links[0].from_socket;lp=t.nodes.new('ShaderNodeLightPath');x=t.nodes.new('ShaderNodeMixShader');r=t.nodes.new('ShaderNodeBsdfTransparent');t.links.new(lp.outputs['Is Shadow Ray'],x.inputs[0]);t.links.new(q,x.inputs[1]);t.links.new(r.outputs[0],x.inputs[2]);t.links.new(x.outputs[0],o.inputs[0])
clear(GL)
def tearsh(m): # слеза: полупрозрачная голубая вода с бликом
    t=m.node_tree;b=t.nodes['Principled BSDF'];o=next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL');b.inputs['Base Color'].default_value=(.16,.56,1,1);b.inputs['Transmission Weight'].default_value=0;b.inputs['Roughness'].default_value=.06;b.inputs['Specular IOR Level'].default_value=.12
    a=t.nodes.new('ShaderNodeBsdfTransparent');a.inputs[0].default_value=(.62,.88,1,1);x=t.nodes.new('ShaderNodeMixShader');w=t.nodes.new('ShaderNodeLayerWeight');w.inputs[0].default_value=.4;r=t.nodes.new('ShaderNodeMapRange');r.inputs[3].default_value=.42;r.inputs[4].default_value=.95;L=t.links.new;L(w.outputs['Facing'],r.inputs[0]);L(r.outputs[0],x.inputs[0]);L(a.outputs[0],x.inputs[1]);L(b.outputs[0],x.inputs[2]);L(x.outputs[0],o.inputs[0])
for s in(-1,1):
    G.append(tube([(s*CX+LR*math.cos(a),-YG,CZ+LR*math.sin(a)) for a in np.linspace(0,2*math.pi,160,endpoint=False)],TB,cyc=True))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=96,ring_count=48,location=(s*CX,-YG,CZ));o=bpy.context.object;o.scale=(LR,.012,LR);o.data.materials.append(GL);bpy.ops.object.shade_smooth();G.append(o)
    x=s*(CX+LR);G.append(tube([(x,-YG,CZ+.05),(x+s*.05,-YG,CZ+.06),(x+s*.10,-YG+.01,CZ+.06),(x+s*.115,-YG+.07,CZ+.06),(x+s*.125,-YG+.35,CZ+.06),(x+s*.15,-.1,CZ+.07),(x+s*.14,.35,CZ+.03),(x+s*.12,.6,CZ-.10)],TB*1.05))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=32,ring_count=16,location=(s*.115,-YG+.04,CZ-.10));o=bpy.context.object;o.scale=(.014,.022,.042);o.rotation_euler=(0,s*.35,0);o.data.materials.append(MET);bpy.ops.object.shade_smooth();G.append(o)
    G.append(tube([(s*(CX-LR*.93),-YG,CZ-.10),(s*.10,-YG-.01,CZ-.09),(s*.115,-YG+.03,CZ-.10)],.006))
G.append(tube([(-(CX-LR*.985),-YG,CZ+.055),(-.05,-YG-.02,CZ+.115),(.05,-YG-.02,CZ+.115),(CX-LR*.985,-YG,CZ+.055)],TB*1.05))
# слеза по поверхности мяча из-под левого стекла
wat=mat('wt',(.62,.86,1),0.0,IOR=1.30,Transmission_Weight=1);tearsh(wat);clear(wat);V=[];F=[];NS,NU=120,40
def wd(s): return .118/.345*s**1.3*math.sqrt(max(0,1-s)) # классическая капля: острая сверху, круглая снизу
LT=.37;Z0=CZ-LR-.015;X0=-CX-.055
for side in(1,0):
    for i in range(NS+1):
        s=i/NS;w=wd(s)
        for j in range(NU+1):
            a=math.pi*j/NU;dx=-math.cos(a)*w;h=(math.sin(a)**.8)*min(w*.9,.085)*side
            x=X0+dx;z=Z0-LT*s;n=Vector((x,-math.sqrt(max(.05,1-x*x-z*z)),z));n*=(.992+h) if side else .985;V.append(n)
M=NU+1;T=(NS+1)*M
for i in range(NS):
    for j in range(NU): a=i*M+j;F+=[(a,a+1,a+M+1,a+M),(T+a,T+a+M,T+a+M+1,T+a+1)]
    for j in(0,NU): a=i*M+j;q=(a,a+M,T+a+M,T+a);F.append(q if j==0 else q[::-1])
for j in range(NU): F.append((j,T+j,T+j+1,j+1));a=NS*M+j;F.append((a,a+1,T+a+1,T+a))
mesh('tear',V,[f[::-1] for f in F],wat)
# блик на слезе
em=bpy.data.materials.new('hl');em.use_nodes=True;b=em.node_tree.nodes['Principled BSDF'];b.inputs['Emission Color'].default_value=(1,1,1,1);b.inputs['Emission Strength'].default_value=1.0
for dx,sz,r in((-.052,.205,.017),(-.060,.262,.008)):
    x=X0+dx;z=Z0-sz;n=Vector((x,-math.sqrt(1-x*x-z*z),z))*1.066;bpy.ops.mesh.primitive_uv_sphere_add(radius=1,segments=32,ring_count=16,location=n);o=bpy.context.object;o.scale=(r*.8,.006,r*1.5);o.rotation_euler=(0,.25,0);o.data.materials.append(em);bpy.ops.object.shade_smooth()
# фон-циклорама
q=[(-9,0)]+[(3.2,0)]+[(3.2+2.6*math.sin(a),2.6-2.6*math.cos(a)) for a in np.linspace(.05,math.pi/2,24)]+[(5.8,16)];V=[(x,y,z-.985) for y,z in q for x in(-16,16)];mesh('cyc',V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(q)-1)],WALL)
def area(loc,to,sz,e,c=(1,1,1)):
    l=bpy.data.lights.new('l','AREA');l.size=sz;l.energy=e;l.color=c;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4.2,-3.6,5.2),(0,0,0),1.7,370,(1,.97,.92));area((4.5,-5,2.5),(0,0,0),5,34);area((0,-3,9),(0,4,2),6,300)
wo=bpy.data.worlds.new('w');sc.world=wo;wo.use_nodes=True;wo.node_tree.nodes['Background'].inputs[0].default_value=(1,.96,.9,1);wo.node_tree.nodes['Background'].inputs[1].default_value=.5
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.sensor_fit='HORIZONTAL';cam.sensor_width=36;cam.lens=98;D=8.6;co.location=(0,-D,.55);co.rotation_euler=(Vector((0,0,.10))-co.location).to_track_quat('-Z','Y').to_euler();cam.shift_y=.25 if K=='916' else .09
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SM;cy.use_adaptive_sampling=True;cy.adaptive_threshold=.02;cy.use_denoising=True;cy.max_bounces=10;cy.transmission_bounces=8;cy.transparent_max_bounces=12;cy.caustics_refractive=False;cy.caustics_reflective=False
sc.view_settings.view_transform='Standard';sc.view_settings.look='None';sc.render.resolution_x=W;sc.render.resolution_y=H;sc.render.resolution_percentage=100;sc.render.image_settings.file_format='PNG';
if len(sys.argv)>6: sc.render.use_border=sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=map(float,sys.argv[6].split(','))
sc.render.filepath=out;bpy.ops.render.render(write_still=True)

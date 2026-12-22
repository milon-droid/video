# Мир «проспект Назарбаева ночью» для Blender Cycles. Метры; дорога вдоль Y, зебра у Y=0, горы и КамАЗ — со стороны +Y.
import bpy,sys,math,random,numpy as np
from mathutils import Vector,Matrix,noise
CUT='/tmp/claude-0/s/539531042971/scratchpad/cut3d'; PH='/opt/ph'; OB='/opt/obj'
rnd=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); return bpy.context.scene
def link(o): bpy.context.scene.collection.objects.link(o); return o
def img(p,data=False):
    i=bpy.data.images.load(p,check_existing=True)
    if data: i.colorspace_settings.name='Non-Color'
    return i
class M:  # короткая сборка материалов
    def __init__(s,name):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.t=s.m.node_tree; s.b=next(n for n in s.t.nodes if n.type=='BSDF_PRINCIPLED')
    def n(s,k,inp={},**a):
        x=s.t.nodes.new(k)
        for q,v in a.items(): setattr(x,q,v)
        for q,v in inp.items(): s.l(v,x.inputs[q]) if isinstance(v,bpy.types.NodeSocket) else setattr(x.inputs[q],'default_value',v)
        return x
    def l(s,a,b): s.t.links.new(a,b)
    def set(s,**k):
        for q,v in k.items():
            i=s.b.inputs[q.replace('_',' ')]; s.l(v,i) if isinstance(v,bpy.types.NodeSocket) else setattr(i,'default_value',v)
        return s
    def ramp(s,f,a,b,ca=(0,0,0,1),cb=(1,1,1,1)):
        r=s.n('ShaderNodeValToRGB',{'Fac':f}); e=r.color_ramp.elements; e[0].position=a;e[1].position=b;e[0].color=ca;e[1].color=cb; return r.outputs[0]
    def mix(s,f,a,b,t='MIX'):
        x=s.n('ShaderNodeMix',data_type='RGBA',blend_type=t); 
        for i,v in ((0,f),(6,a),(7,b)): s.l(v,x.inputs[i]) if isinstance(v,bpy.types.NodeSocket) else setattr(x.inputs[i],'default_value',v)
        return x.outputs[2]
def flat(name,col,rough=.6,metal=0,emit=0,**k):
    m=M(name).set(Base_Color=(*col,1),Roughness=rough,Metallic=metal)
    if emit: m.set(Emission_Color=(*col,1),Emission_Strength=emit)
    return m.set(**k).m
def pbr(name,tex,sc=1.,tint=(1,1,1),wet=0,bump=.4,dark=1.):
    m=M(name); g=m.n('ShaderNodeNewGeometry'); mp=m.n('ShaderNodeMapping',{'Vector':g.outputs['Position'],'Scale':(sc,)*3})
    T=lambda k,d: m.n('ShaderNodeTexImage',{'Vector':mp.outputs[0]},image=img(f'{PH}/tex/{tex}/{k}.jpg',d),projection='BOX',projection_blend=.2).outputs[0]
    col=m.mix(1.,T('Diffuse',0),(*[c*dark for c in tint],1),'MULTIPLY'); r=T('Rough',1); h=T('Displacement',1)
    if wet:
        ns=m.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':.33,'Detail':5.,'Roughness':.55}).outputs[0]
        hh=m.n('ShaderNodeMath',{0:ns,1:h},operation='MULTIPLY_ADD'); hh.inputs[2].default_value=0; pud=m.ramp(ns,.50-.1*wet,.60-.1*wet)
        r=m.mix(pud,m.mix(1.,r,(.62,.62,.62,1),'MULTIPLY'),(.045,)*3+(1,)); col=m.mix(pud,col,m.mix(1.,col,(.45,.45,.5,1),'MULTIPLY'))
        inv=m.n('ShaderNodeInvert',{'Color':pud}).outputs[0]; h=m.mix(1.,h,inv,'MULTIPLY'); m.set(IOR=1.4)
    b=m.n('ShaderNodeBump',{'Height':h,'Strength':bump,'Distance':.02}); m.set(Base_Color=col,Roughness=r,Normal=b.outputs[0]); return m.m
def mesh(name,v,f,mat=None,uv=None,smooth=False):
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update()
    if uv is not None:
        l=me.uv_layers.new(); idx=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',idx); l.data.foreach_set('uv',np.asarray(uv)[idx].astype(np.float32).ravel())
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if mat: me.materials.append(mat)
    return link(bpy.data.objects.new(name,me))
def box(x0,x1,y0,y1,z0,z1,mat,name='box',bev=0):
    o=mesh(name,[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],mat)
    if bev: b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=3
    return o
def rect(x0,x1,y0,y1,z,mat,name='r'): return mesh(name,[(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],[(0,1,2,3)],mat)
def curve(pts,r,mat,name='c',res=2):
    c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=res
    for P in (pts if isinstance(pts[0][0],(tuple,list,Vector)) else [pts]):
        s=c.splines.new('POLY'); s.points.add(len(P)-1)
        for i,p in enumerate(P): s.points[i].co=(*p[:3],1); s.points[i].radius=p[3] if len(p)>3 else 1
    if mat: c.materials.append(mat)
    return link(bpy.data.objects.new(name,c))
# ── модели
_lib={}
def model(k,height=None,length=None,rot=0,mats=None):
    """один объединённый меш: низ на z=0, центр в 0; повторно — экземпляр"""
    if k in _lib: return _lib[k]
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{OB}/{k}.glb'); new=[o for o in bpy.data.objects if o not in old]; ms=[o for o in new if o.type=='MESH']
    if mats: mats(ms)
    bpy.context.view_layer.update(); V=[];
    for o in ms: o.data=o.data.copy(); o.data.transform(o.matrix_world)
    for o in ms: o.parent=None; o.matrix_world=Matrix()
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active=ms[0]; bpy.ops.object.join(); o=ms[0]
    for x in list(bpy.data.objects):
        if x not in old and x is not o: bpy.data.objects.remove(x)
    o.data.transform(Matrix.Rotation(rot,4,'Z')); c=np.zeros(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',c); c=c.reshape(-1,3); lo,hi=c.min(0),c.max(0)
    s=height/(hi[2]-lo[2]) if height else length/(hi[1]-lo[1]) if length else 1; o.data.transform(Matrix.Scale(s,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))); o.data.update()
    d=o.data; bpy.data.objects.remove(o); _lib[k]=(d,(hi-lo)*s); return _lib[k]
def put(d,x,y,z=0,rot=0,s=1.,name='i'):
    o=link(bpy.data.objects.new(name,d)); o.location=(x,y,z); o.rotation_euler[2]=rot; o.scale=(s,)*3; return o
def ph(name,pick=None):
    k='ph_'+name
    if k in _lib: return _lib[k]
    with bpy.data.libraries.load(f'{PH}/mod/{name}/{name}.blend') as (a,b): b.objects=a.objects
    ms=[o for o in b.objects if o and o.type=='MESH' and (not pick or pick(o.name))]; _lib[k]=[(o.data,o.matrix_basis.copy()) for o in ms]; return _lib[k]
def putph(name,x,y,z=0,rot=0,s=1.,pick=None):
    e=link(bpy.data.objects.new(name,None)); e.location=(x,y,z); e.rotation_euler[2]=rot; e.scale=(s,)*3
    for d,mt in ph(name,pick): o=link(bpy.data.objects.new(name,d)); o.parent=e; o.matrix_basis=mt
    return e
# ── улица
RW=7.2; SW=5.5
def paintmat(wear=.45):
    m=M('paint'); g=m.n('ShaderNodeNewGeometry'); n1=m.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':9.,'Detail':8.,'Roughness':.7}).outputs[0]
    n2=m.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':1.1,'Detail':3.}).outputs[0]; k=m.mix(.45,n1,n2); a=m.ramp(k,wear-.05,wear+.03)
    m.set(Base_Color=m.mix(n1,(.60,.60,.56,1),(.82,.82,.78,1)),Roughness=.42,Alpha=a); return m.m
def tree(seed,h=8.5,mat=None,leaf=None,white=None):
    r=random.Random(seed); S=[]; L=[]
    def grow(p,d,l,rad,dep):
        n=4; P=[(*p,rad)]
        for i in range(n):
            d=(d+Vector((r.gauss(0,.13),r.gauss(0,.13),r.gauss(.05,.06)))).normalized(); p=p+d*l/n; P.append((*p,rad*(1-.38*(i+1)/n)))
        S.append(P)
        if dep==0:
            if r.random()<.2: L.append(p)
            return
        for _ in range(3 if dep>2 else r.choice((2,3,3))):
            q=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(.15,.5))).normalized(); grow(p,(d*1.05+q*.78).normalized(),l*r.uniform(.62,.85),rad*.58,dep-1)
    grow(Vector((0,0,0)),Vector((0,0,1)),h*.3,h*.021,5); o=curve(S,1,mat,'tree',1); w=curve([(0,0,0,h*.0225),(0,0,1.15,h*.0215)],1,white,'white',3) if white else None
    v=[];f=[]
    for p in L:
        a=Vector([r.gauss(0,1) for _ in range(3)]).normalized(); b=a.orthogonal(); b.rotate(Matrix.Rotation(r.random()*6,3,a)); c=a.cross(b); s=r.uniform(.04,.075); i=len(v); v+=[tuple(p+b*s),tuple(p+c*s*.6),tuple(p-b*s),tuple(p-c*s*.6)]; f.append((i,i+1,i+2,i+3))
    lf=mesh('leaf',v,f,leaf) if v else None
    ds=[x.data for x in(o,w,lf) if x]; [bpy.data.objects.remove(x) for x in(o,w,lf) if x]; return ds
def tint(ms,mul):
    for o in ms:
        for m in o.data.materials:
            if not m or not m.use_nodes: continue
            b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if not b: continue
            i=b.inputs['Base Color']
            if i.links:
                s=i.links[0].from_socket; x=m.node_tree.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*mul,1); m.node_tree.links.new(s,x.inputs[6]); m.node_tree.links.new(x.outputs[2],i)
def recolor(ms,names,col,rough=.35,sat=1.):
    """перекрасить кузов: яркость текстуры × новый цвет"""
    for o in ms:
        for m in o.data.materials:
            if m and m.name.split('.')[0] in names:
                b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); i=b.inputs['Base Color']; t=m.node_tree
                if not i.links: i.default_value=(*col,1); continue
                s=i.links[0].from_socket; g=t.nodes.new('ShaderNodeRGBToBW'); t.links.new(s,g.inputs[0]); r=t.nodes.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.012;e[0].color=(.008,.008,.01,1);e[1].position=.10;e[1].color=(*col,1); t.links.new(g.outputs[0],r.inputs[0]); t.links.new(r.outputs[0],i)
                q=b.inputs['Roughness']; [t.links.remove(l) for l in list(q.links)]; q.default_value=rough; mm=b.inputs['Metallic']; [t.links.remove(l) for l in list(mm.links)]; mm.default_value=0
def street(y0=-40,y1=190,wet=1.,trees=True,houses=True,gap=None,leaves=900,zebra=True,mount=True,poles=True,wear=.45,xs=1.):
    asp=pbr('asphalt','asphalt_02',.28,wet=wet,bump=.5,dark=.62); rect(-60,60,y0-80,y1+400,0,asp,'road')
    side=pbr('side','pavement_03',.35,bump=.5,dark=.7,wet=.25); kerb=pbr('kerb','concrete_pavement',.5,dark=.9); pm=paintmat(wear)
    for s in(-1,1):
        box(*sorted((s*(RW+.22),s*(RW+SW+20))),y0-60,y1+300,-.2,.13,side,'side'); 
        for i in range(int((y1-y0+60)/2)): box(*sorted((s*RW,s*(RW+.21))),y0-30+i*2+.012,y0-30+i*2+1.988,-.2,.165,kerb,'kerb',.015)
    if zebra:
        x=-RW+.35
        while x<RW-.5: rect(x,x+.5,-2,2,.0012,pm,'zebra'); x+=1.0
    for x in(-3.6,0,3.6):
        for i in range(int((y1-y0)/6)):
            y=y0+i*6
            if -7<y<4: continue
            rect(x-.06,x+.06,y,y+(6 if x==0 else 2.4),.0011,pm,'lane')
    for s in(-1,1): rect(-RW+.3 if s<0 else .2,-.2 if s<0 else RW-.3,s*4-.18,s*4+.18,.0011,pm,'stop')
    if trees:
        bark=pbr('bark','bark_brown_02',1.2,dark=.55); wh=flat('white',(.62,.62,.58),.8); lf=flat('leaf',(.42,.2,.035),.6); T=[tree(i,8.5+i%3,bark,lf,wh) for i in range(5)]; i=0
        for s in(-1,1):
            y=y0-4+(3 if s>0 else 0)
            while y<y1:
                if not(-5<y<5):
                    d=T[i%5]; sc=rnd.uniform(.85,1.15); r=rnd.random()*6.28
                    for q in d: put(q,s*(RW+1.7),y,.12,r,sc,'tree')
                i+=1; y+=rnd.uniform(6.5,8.5)
        v=[];f=[];
        for _ in range(leaves):
            s=rnd.choice((-1,1)); x=s*(RW+rnd.gauss(.2,1.6)) if rnd.random()<.62 else rnd.uniform(-RW,RW); y=rnd.uniform(-22,45); a=rnd.random()*6.28; k=rnd.uniform(.035,.07); c,e=math.cos(a)*k,math.sin(a)*k; z=(.15 if abs(x)>RW else .012); j=len(v)
            v+=[(x+c,y+e,z+rnd.uniform(0,.02)),(x-e*.6,y+c*.6,z),(x-c,y-e,z+rnd.uniform(0,.025)),(x+e*.6,y-c*.6,z)]; f.append((j,j+1,j+2,j+3))
        mesh('fallen',v,f,flat('fallen',(.36,.17,.04),.55))
    if houses:
        K=[('khr',16.5),('sov',17.5)]; D=[]
        for k,h in K: D.append(model(k,height=h,mats=lambda ms:tint(ms,(.62,.6,.6))))
        for s in(-1,1):
            y=y0-10; j=0 if s<0 else 1
            while y<y1+40:
                d,dim=D[j%2]; L=dim[1]; W=dim[0]; y+=L/2; put(d,s*(RW+SW+3.2+W/2)*xs,y,.1,0 if s<0 else math.pi,1,'house'); y+=L/2+rnd.uniform(3,7); j+=1
    if poles:
        st=flat('pole',(.06,.065,.07),.5,.6); W=[]
        for i,y in enumerate(range(int(y0),int(y1),28)):
            for s in(-1,1): curve([(s*(RW+.7),y,0,.09),(s*(RW+.7),y,8.6,.06),(s*(RW-.6),y,9.3,.04),(s*(RW-2.2),y,9.45,.035)],1,st,'pole'); box(*sorted((s*(RW-2.1),s*(RW-2.9))),y-.13,y+.13,9.38,9.5,st,'lamp',.03)
            W.append([(-RW-.7,y,7.0),(0,y,6.7),(RW+.7,y,7.0)])
        for x in(-2.4,-1.8,1.8,2.4): W.append([(x,y0-40,6.35),(x,y1,6.35)])
        curve(W,.011,flat('wire',(.01,.01,.012),.6),'wires',0)
    if mount: mountains()
def mountains(dist=2300,h=760,seed=5.3):
    nx,ny=620,170; X,Y=np.meshgrid(np.linspace(-3600,3600,nx),np.linspace(0,1,ny)); v=[]
    for x,u in zip(X.ravel(),Y.ravel()):
        p=Vector((x/1150,u*1.75,seed)); q=p+Vector((noise.noise(p*2.3),noise.noise(p*2.3+Vector((9,2,4))),0))*.28; e=noise.ridged_multi_fractal(q,.95,2.15,9,1.,2.1)*.42
        v.append((x,dist+u*2000,h*(u**.75)*(.22+.78*e)-15))
    idx=np.arange(nx*ny).reshape(ny,nx); f=np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4).tolist()
    m=M('mount'); g=m.n('ShaderNodeNewGeometry'); z=m.n('ShaderNodeSeparateXYZ',{0:g.outputs['Position']}).outputs[2]; nz=m.n('ShaderNodeSeparateXYZ',{0:g.outputs['Normal']}).outputs[2]; ns=m.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':.02,'Detail':6.}).outputs[0]
    k=m.n('ShaderNodeMath',{0:z,1:1/700},operation='MULTIPLY').outputs[0]; k=m.n('ShaderNodeMath',{0:k,1:nz},operation='MULTIPLY').outputs[0]; k=m.n('ShaderNodeMath',{0:k,1:ns},operation='MULTIPLY').outputs[0]; c=m.ramp(k,.10,.17,(.018,.025,.042,1),(.6,.7,.9,1)); m.set(Base_Color=c,Roughness=.95,Emission_Color=c,Emission_Strength=.012); return mesh('mount',v,f,m.m)
# ── небо, туман, свет
def sky(hdr='qwantani_night_puresky',k=.35,rot=0,tintc=(.55,.7,1.),up=0.):
    w=bpy.data.worlds.new('w'); bpy.context.scene.world=w; w.use_nodes=True; t=w.node_tree; b=t.nodes['Background']; e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(f'{PH}/hdr/{hdr}.hdr'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2]=rot; mp.inputs['Location'].default_value[2]=up; tc=t.nodes.new('ShaderNodeTexCoord'); x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tintc,1)
    for a,c in((tc.outputs['Generated'],mp.inputs[0]),(mp.outputs[0],e.inputs[0]),(e.outputs[0],x.inputs[6]),(x.outputs[2],b.inputs[0])): t.links.new(a,c)
    b.inputs[1].default_value=k
def fog(d=.012,box_=(-40,40,-30,200,-.5,16),aniso=.55,col=(.75,.85,1.)):
    m=bpy.data.materials.new('fog'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o=t.nodes.new('ShaderNodeOutputMaterial'); v=t.nodes.new('ShaderNodeVolumePrincipled'); v.inputs['Density'].default_value=d; v.inputs['Anisotropy'].default_value=aniso; v.inputs['Color'].default_value=(*col,1); t.links.new(v.outputs[0],o.inputs['Volume']); q=box(*box_,m,'fog'); q.visible_shadow=False; return q
def lamp(kind,loc,to=None,e=100,col=(1,1,1),size=.1,ang=60,blend=.4,name='l'):
    l=bpy.data.lights.new(name,kind); l.energy=e; l.color=col
    if kind=='SPOT': l.spot_size=math.radians(ang); l.spot_blend=blend; l.shadow_soft_size=size
    elif kind=='POINT': l.shadow_soft_size=size
    elif kind=='SUN': l.angle=size
    elif kind=='AREA': l.size=size
    o=link(bpy.data.objects.new(name,l)); o.location=loc
    if to is not None: o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
    return o
def moon(e=.05,frm=(-6,8,9),col=(.55,.7,1.)): return lamp('SUN',frm,(0,0,0),e,col,.01)
def orb(p,r,col,e,name='orb'):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=24,ring_count=12); o=bpy.context.object; o.data.materials.append(flat(name,col,.5,0,e)); return o
WARM=(1.,.72,.38); COLD=(.72,.86,1.); AMB=(1.,.42,.06); RED=(1.,.05,.02)
# ── герой: рисунок серии, надутый в объём
def hero(name,x,y,h=1.75,face=None,z=0,depth=.13,foot=1292,rot=None,flip=False,emit=0.,lean=0,dark=1.,zcut=None):
    """h — рост в метрах (1130 ед. рисунка); face — точка, куда повёрнут лицом (по умолчанию к камере)"""
    d=np.load(f'{CUT}/{name}.npz'); H=d['h']; A=d['a']; m,n=H.shape; W=1200/1130*h; px=W/n; idx=-np.ones((m,n),int); ys,xs=np.nonzero(A); idx[ys,xs]=np.arange(len(ys)); N=len(ys)
    X=(xs+.5)*px-W/2; Z=(foot/1400*m-(ys+.5))*px; D=H[ys,xs]*depth*h/1.75; AA=A.copy()
    if zcut is not None: AA[int((foot/1400*m)-zcut/px):,:]=False
    A=AA; q=A[:-1,:-1]&A[1:,:-1]&A[:-1,1:]&A[1:,1:]; j,i=np.nonzero(q); a,b,c,e=idx[j,i],idx[j,i+1],idx[j+1,i+1],idx[j+1,i]
    if flip: X=-X
    v=np.concatenate([np.c_[X,-D,Z],np.c_[X,D+.002,Z]]); F=np.c_[a,e,c,b]; F=np.concatenate([F,np.c_[a,b,c,e]+N]); uv=np.c_[(xs+.5)/n,1-(ys+.5)/m]; uv=np.concatenate([uv,uv])
    k='hero_'+name+str(emit)+str(dark); mt=bpy.data.materials.get(k)
    if not mt:
        q=M(k); q.m.name=k; t=q.n('ShaderNodeTexImage',image=img(f'{CUT}/{name}.t.png'),extension='CLIP'); al=q.ramp(t.outputs[1],.35,.65); col=t.outputs[0] if dark==1 else q.mix(1.,t.outputs[0],(dark,dark,dark,1),'MULTIPLY'); q.set(Base_Color=col,Alpha=al,Roughness=.62,Emission_Color=col,Emission_Strength=emit); q.b.inputs['Specular IOR Level'].default_value=.25; mt=q.m
    o=mesh('hero_'+name,v.tolist(),F.tolist(),mt,uv,True); o.location=(x,y,z); o['face']=1
    if rot is not None: o.rotation_euler[2]=rot; o['face']=0
    elif face: o.rotation_euler[2]=math.atan2(face[1]-y,face[0]-x)+math.pi/2; o['face']=0
    o.rotation_euler[1]=lean; return o
def phone(p,to,e=14,col=COLD,ang=95,rot=None):
    o=box(-.037,.037,-.004,.004,-.078,.078,flat('ph',(.01,.01,.012),.2),'phone',.004); o.location=p; q=(Vector(to)-Vector(p)).to_track_quat('-Y','Z'); o.rotation_euler=q.to_euler(); s=mesh('scr',[(-.033,-.0055,-.072),(.033,-.0055,-.072),(.033,-.0055,.072),(-.033,-.0055,.072)],[(0,1,2,3)],flat('scr',col,.3,0,9)); s.parent=o; f=Vector(p)+(Vector(to)-Vector(p)).normalized()*.03; lamp('SPOT',f,to,e,col,.05,ang,.7); return o
# ── камера и рендер
def cam(loc,to,lens=35,focus=None,fstop=2.,roll=0):
    s=bpy.context.scene; c=bpy.data.cameras.new('cam'); o=link(bpy.data.objects.new('cam',c)); o.location=loc; q=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y'); o.rotation_euler=(q.to_matrix()@Matrix.Rotation(roll,3,'Z')).to_euler(); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; c.clip_end=20000; s.camera=o
    if focus: c.dof.use_dof=True; c.dof.focus_distance=(Vector(focus)-Vector(loc)).length if not isinstance(focus,(int,float)) else focus; c.dof.aperture_fstop=fstop
    for h in s.objects:
        if h.get('face'): h.rotation_euler[2]=math.atan2(loc[1]-h.location.y,loc[0]-h.location.x)+math.pi/2
def render(path,pct=100,samples=160,exposure=0,W=1440,H=2560):
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=7; c.diffuse_bounces=3; c.glossy_bounces=3; c.transparent_max_bounces=24; c.volume_bounces=0; c.transmission_bounces=4; c.sample_clamp_indirect=4; c.sample_clamp_direct=0; c.use_light_tree=True
    s.render.resolution_x=W; s.render.resolution_y=H; s.render.resolution_percentage=pct; s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=exposure; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_depth='16'; s.render.filepath=path; s.render.use_persistent_data=False; bpy.ops.render.render(write_still=True)
# ── машины
def kamaz(x,y,rot=0,lights=1.,beam=2600,ground=True):
    d,dim=model('kam2',height=3.1,mats=lambda ms:recolor(ms,('hull',),(.80,.235,.03),.38)); o=put(d,x,y,0,rot,1,'kamaz'); o['front']=dim[1]/2; R=Matrix.Rotation(rot,3,'Z'); fr=-dim[1]/2
    if lights:
        for s in(-1,1):
            p=Vector((x,y,0))+R@Vector((s*.93,fr-.05,.98)); orb(p,.1,(1,.86,.6),260*lights,'hl'); t=p+R@Vector((s*.35,-12,-.75)); lamp('SPOT',p+R@Vector((0,-.14,0)),t,beam*lights,WARM,.09,70,.8)
        for s in(-.5,0,.5): orb(Vector((x,y,0))+R@Vector((s,fr+.25,3.02)),.035,(1,.45,.1),40*lights,'mk')
    return o
def sedan(x,y,rot=0,front=0,tail=0,taxi=False,col=None,beam=500,hazard=0):
    k='nexia'; d,dim=model(k,length=4.4)
    o=put(d,x,y,0,rot,1,'car'); R=Matrix.Rotation(rot,3,'Z'); P=lambda a,b,c:Vector((x,y,0))+R@Vector((a,b,c)); L=dim[1]/2; 
    if col is not None or taxi:
        c=(.78,.78,.76) if taxi else col; key='nx'+str(c); 
        if key not in _lib:
            q=d.copy()
            for i,m in enumerate(q.materials):
                if m.name.startswith('Body'): 
                    m2=m.copy(); q.materials[i]=m2; b=next(n for n in m2.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); inp=b.inputs['Base Color']; s=inp.links[0].from_socket; t=m2.node_tree; g=t.nodes.new('ShaderNodeSeparateColor'); t.links.new(s,g.inputs[0]); s2=t.nodes.new('ShaderNodeMath'); s2.operation='SUBTRACT'; t.links.new(g.outputs[2],s2.inputs[0]); t.links.new(g.outputs[0],s2.inputs[1]); r=t.nodes.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.02; r.color_ramp.elements[1].position=.05; t.links.new(s2.outputs[0],r.inputs[0]); x2=t.nodes.new('ShaderNodeMix'); x2.data_type='RGBA'; t.links.new(r.outputs[0],x2.inputs[0]); t.links.new(s,x2.inputs[6]); x2.inputs[7].default_value=(*c,1); t.links.new(x2.outputs[2],inp); q0=b.inputs['Roughness']; [t.links.remove(l) for l in list(q0.links)]; q0.default_value=.3
            _lib[key]=q
        o.data=_lib[key]
    if front:
        for s in(-1,1): p=P(s*.62,-L-.01,.66); orb(p,.055,(1,.93,.8),120*front,'hl'); lamp('SPOT',p+R@Vector((0,-.1,0)),P(s*.8,-L-10,0),beam*front,(1,.88,.68),.06,75,.8)
    if tail:
        for s in(-1,1): e=box(-.17,.17,-.02,.02,-.06,.06,flat('tl',RED,.3,0,22*tail),'tail',.01); e.location=P(s*.64,L-.02,.78); e.rotation_euler[2]=rot; lamp('POINT',P(s*.62,L+.18,.75),e=5*tail,col=RED,size=.08)
    if hazard:
        for a in(-1,1):
            for s in(-1,1): p=P(s*.78,a*(L-.03),.66); orb(p,.05,AMB,70*hazard,'hz'); lamp('POINT',p+R@Vector((s*.1,a*.16,.02)),e=55*hazard,col=AMB,size=.06)
    if taxi:
        z=1.47; b=box(-.42,.42,-.1,.1,0,.2,flat('sign',(1.,.45,.012),.4,0,1.5),'sign',.03); b.location=P(0,-.1,z); b.rotation_euler[2]=rot; tx=bpy.data.curves.new('t','FONT'); tx.body='ТАКСИ'; tx.size=.17; tx.align_x='CENTER'; tx.extrude=.004; tx.font=bpy.data.fonts.load('/opt/bl/taxi.ttf'); to=link(bpy.data.objects.new('t',tx)); tx.materials.append(flat('ink',(.01,.01,.01),.6)); to.location=P(0,-.215,z+.04); to.rotation_euler=(math.pi/2,0,rot); t2=to.copy(); link(t2); t2.location=P(0,.015,z+.04); t2.rotation_euler=(math.pi/2,0,rot+math.pi)
    if taxi: # шашечки по борту: клетки ложатся на кузов лучом
        bpy.context.view_layer.update(); A,B=[],[]; oi=o.matrix_world.inverted()
        for sd in(-1,1):
            for a in range(44):
                for b_ in range(2):
                    q=[]
                    for u,v in((0,0),(1,0),(1,1),(0,1)):
                        p=P(sd*2,-1.5+(a+u)*.068,.735+(b_+v)*.05); d3=(R@Vector((-sd,0,0))); ok,l,n,_=o.ray_cast(oi@p,oi.to_3x3()@d3)
                        if ok: q.append(tuple(o.matrix_world@l+R@Vector((sd*.006,0,0))))
                    if len(q)==4 and max((Vector(q[0])-Vector(z_)).length for z_ in q)<.14: (A if (a+b_)%2 else B).append(q)
        for L_,mt in((A,flat('ck1',(.012,.012,.014),.4)),(B,flat('ck2',(.9,.5,.02),.4))):
            if L_: mesh('check',[p for q in L_ for p in q],[(4*i,4*i+1,4*i+2,4*i+3) for i in range(len(L_))],mt)
    return o

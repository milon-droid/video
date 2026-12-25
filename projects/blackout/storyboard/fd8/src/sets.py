# декорации филлера «Одна галочка» (Blender). Метры. Каждая функция строит место; тень героев — невидимые камере фигуры (man)
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../../p4v43/src']
from world import *; import world as w
TX='/tmp/claude-0/s/539531042971/scratchpad/fd/tx/'; rnd=random.Random(5)
hx=lambda s:tuple(((int(s[i:i+2],16)/255)**2.2) for i in(1,3,5))
_m={}
def F(col,rough=.6,metal=0,emit=0,**k):
    q=(col,rough,metal,emit,tuple(k.items()))
    if q not in _m: _m[q]=flat('f'+col,hx(col),rough,metal,emit,**k)
    return _m[q]
def P(tex,sc=.5,tint=(1,1,1),wet=0,bump=.4,dark=1.):
    q=(tex,sc,tint,wet,dark)
    if q not in _m: _m[q]=pbr('p'+tex,tex,sc,tint,wet,bump,dark)
    return _m[q]
def T(f,emit=0,rough=.7):
    q=('T',f,emit)
    if q not in _m:
        m=M('t'+f); i=m.n('ShaderNodeTexImage',image=img(TX+f)); m.set(Base_Color=i.outputs[0],Roughness=rough)
        if emit: m.set(Emission_Color=i.outputs[0],Emission_Strength=emit)
        _m[q]=m.m
    return _m[q]
def pic(f,c,wd,ht,face,emit=0,name='pic',frame=None,tilt=0):
    """картинка на стене: c — центр, face — куда смотрит: '-y','+y','+x','-x','+z'"""
    a,b=wd/2,ht/2; V={'-y':lambda u,v:(u,0,v),'+y':lambda u,v:(-u,0,v),'+x':lambda u,v:(0,u,v),'-x':lambda u,v:(0,-u,v),'+z':lambda u,v:(u,v,0)}[face]
    ct,st=math.cos(tilt),math.sin(tilt); R=lambda u,v:(u*ct-v*st,u*st+v*ct)
    o=mesh(name,[V(*R(u,v)) for u,v in((-a,-b),(a,-b),(a,b),(-a,b))],[(0,1,2,3)],T(f,emit),[(0,0),(1,0),(1,1),(0,1)]); o.location=c
    if frame:
        n={'-y':(0,-1),'+y':(0,1),'+x':(1,0),'-x':(-1,0)}[face]; t=.05
        for (u0,u1,v0,v1) in((-a-t,a+t,b,b+t),(-a-t,a+t,-b-t,-b),(-a-t,-a,-b,b),(a,a+t,-b,b)):
            if n[0]==0: box(c[0]+u0,c[0]+u1,c[1]-.015,c[1]+.03 if n[1]>0 else c[1]+.015,c[2]+v0,c[2]+v1,frame,'fr') if n[1]>0 else box(c[0]+u0,c[0]+u1,c[1]-.03,c[1]+.015,c[2]+v0,c[2]+v1,frame,'fr')
            else: box(c[0]-.015,c[0]+.03,c[1]+u0,c[1]+u1,c[2]+v0,c[2]+v1,frame,'fr') if n[0]>0 else box(c[0]-.03,c[0]+.015,c[1]+u0,c[1]+u1,c[2]+v0,c[2]+v1,frame,'fr')
    return o
PH2='/opt/ph/mod/'
def G(k,x,y,z=0,rot=0,h=None,s=1.):
    """модель Poly Haven (gltf), низ на z"""
    if ('g',k,h) not in w._lib:
        old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{PH2}{k}/{k}.gltf'); new=[o for o in bpy.data.objects if o not in old]; ms=[o for o in new if o.type=='MESH']; bpy.context.view_layer.update()
        for o in ms: o.data=o.data.copy(); o.data.transform(o.matrix_world); o.parent=None; o.matrix_world=Matrix()
        bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ms]; bpy.context.view_layer.objects.active=ms[0]
        if len(ms)>1: bpy.ops.object.join()
        o=ms[0]
        for q in list(bpy.data.objects):
            if q not in old and q is not o: bpy.data.objects.remove(q)
        c=np.zeros(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',c); c=c.reshape(-1,3); lo,hi=c.min(0),c.max(0); k2=h/(hi[2]-lo[2]) if h else 1
        o.data.transform(Matrix.Scale(k2,4)@Matrix.Translation((-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2]))); o.data.update(); w._lib[('g',k,h)]=(o.data,(hi-lo)*k2); bpy.data.objects.remove(o)
    d,sz=w._lib[('g',k,h)]; return put(d,x,y,z,rot,s,k)
def area(loc,to,sx,sy,col,e,spread=3.14):
    l=bpy.data.lights.new('a','AREA'); l.shape='RECTANGLE'; l.size=sx; l.size_y=sy; l.color=hx(col); l.energy=e; l.spread=spread; o=link(bpy.data.objects.new('a',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
def spot(loc,to,ang,col,e,r=.08,blend=.5):
    l=bpy.data.lights.new('s','SPOT'); l.spot_size=math.radians(ang); l.spot_blend=blend; l.color=hx(col); l.energy=e; l.shadow_soft_size=r; o=link(bpy.data.objects.new('s',l)); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def pt(loc,col,e,r=.06):
    l=bpy.data.lights.new('p','POINT'); l.color=hx(col); l.energy=e; l.shadow_soft_size=r; o=link(bpy.data.objects.new('p',l)); o.location=loc; return o
def sun(az,el,col,e,ang=1.2):
    l=bpy.data.lights.new('sun','SUN'); l.color=hx(col); l.energy=e; l.angle=math.radians(ang); o=link(bpy.data.objects.new('sun',l)); o.rotation_euler=(math.radians(90-el),0,math.radians(az)); return o
def world(col=None,e=1.,hdr=None,rot=0):
    W=bpy.data.worlds.new('w'); bpy.context.scene.world=W; W.use_nodes=True; t=W.node_tree; bg=t.nodes['Background']; bg.inputs[1].default_value=e
    if hdr: g=t.nodes.new('ShaderNodeTexCoord'); mp=t.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value[2]=math.radians(rot); i=t.nodes.new('ShaderNodeTexEnvironment'); i.image=img(f'/opt/ph/hdr/{hdr}.hdr'); t.links.new(g.outputs['Generated'],mp.inputs[0]); t.links.new(mp.outputs[0],i.inputs[0]); t.links.new(i.outputs[0],bg.inputs[0])
    else: bg.inputs[0].default_value=(*hx(col),1)
def ball(x,y,z,r,mat,name='ball',sz=1): 
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,radius=r,location=(x,y,z)); o=bpy.context.object; o.scale[2]=sz; o.name=name; o.data.materials.append(mat); [setattr(p,'use_smooth',True) for p in o.data.polygons]; return o
def cyl(x,y,z0,z1,r,mat,name='cyl',r2=None,n=28):
    bpy.ops.mesh.primitive_cone_add(vertices=n,radius1=r,radius2=r if r2 is None else r2,depth=z1-z0,location=(x,y,(z0+z1)/2)); o=bpy.context.object; o.name=name; o.data.materials.append(mat)
    for p in o.data.polygons: p.use_smooth=len(p.vertices)==4
    return o
# ── герой: отметка на экране + невидимая камере фигура, которая кладёт настоящую тень
MARK=[]
def man(id,x,y,h=1.5,z=0,sit=0,sh=True,arm=0):
    MARK.append((id,x,y,z,h,sit))
    if not sh: return
    k=h/1.6; m=F('#b8a08c',.8); zz=z+(-.42*k if sit else 0); O=[ball(x,y,zz+1.42*k,.15*k,m,'ten',1.15),cyl(x,y,zz+.72*k,zz+1.24*k,.15*k,m,'ten',.19*k)]
    if sit: O.append(cyl(x,y-.0,z,zz+.8*k,.17*k,m,'ten'))
    else: O+=[cyl(x-.08*k,y,zz,zz+.75*k,.07*k,m,'ten',.085*k),cyl(x+.08*k,y,zz,zz+.75*k,.07*k,m,'ten',.085*k)]
    for o in O: o.visible_camera=False; o.visible_glossy=False
WALL2=lambda c1='#d9c9a2',c2='#7fa08a':(P('painted_plaster_wall',.35,hx(c1)),P('painted_plaster_wall',.35,hx(c2)))
# ── КЛАСС 7 «Б»: x −4.3…4.3 (окна слева), y −3.6 (задняя стена) … 3.6 (доска)
def bag(x,y,z,c,rot=0,s=1.,name='bag'):
    e=[]; m=F(c,.75); d=F(c,.55); 
    b=box(-.17,.17,-.09,.09,0,.42,m,name,.07); b2=box(-.13,.13,-.15,-.07,.05,.24,m,name,.04); b3=curve([(-.05,.03,.41),(-.04,.03,.47),(.04,.03,.47),(.05,.03,.41)],.012,F('#20202a',.8),name); b4=box(-.11,.11,-.158,-.15,.15,.165,F('#e8d8a0',.4),name)
    b5=[curve([(q*.1,.09,.38),(q*.12,.15,.3),(q*.12,.14,.12),(q*.1,.09,.06)],.018,F('#20202a',.8),name) for q in(-1,1)]
    for o in [b,b2,b3,b4]+b5: o.matrix_world=Matrix.Translation((x,y,z))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(s,4)@o.matrix_world
def desk(x,y,seed=0,stuff=True,tag='d',cl='#c99a5e'):
    r=random.Random(seed); n=f'{tag}'; tp=P('oak_veneer_01',1.1,(1.05,.86,.62)); mt=F('#5f7f8a',.45,.3)
    box(x-.6,x+.6,y-.25,y+.25,.70,.728,tp,n,.008); box(x-.56,x+.56,y+.17,y+.185,.40,.70,tp,n)
    for q in(-.54,.54): curve([(x+q,y-.2,.70),(x+q,y-.2,.02),(x+q,y+.22,.02),(x+q,y+.22,.70)],.016,mt,n); curve([(x+q,y-.2,.3),(x+q,y+.22,.3)],.012,mt,n)
    for q in(-.29,.29):
        X,Y=x+q,y-.52+r.uniform(-.04,.03); box(X-.19,X+.19,Y-.19,Y+.19,.42,.44,tp,n+'c',.01); box(X-.19,X+.19,Y-.215,Y-.195,.62,.83,tp,n+'c',.01)
        for u in(-.17,.17): curve([(X+u,Y+.17,.42),(X+u,Y+.17,.01),(X+u,Y-.19,.01),(X+u,Y-.2,.42),(X+u,Y-.205,.8)],.012,mt,n+'c')
    if stuff:
        for q in(-.3,.3):
            a=r.uniform(-.15,.15); c=r.choice(['#3f6fa5','#b8503f','#5a9a6a','#d8a83a'])
            def B(x0,x1,y0,y1,z0,z1,m): 
                o=box(x0,x1,y0,y1,z0,z1,m,n+'s'); o.matrix_world=Matrix.Translation((x+q,y-.02,0))@Matrix.Rotation(a,4,'Z'); return o
            B(-.16,-.003,-.1,.11,.729,.737,F('#f6f0e0',.9)); B(.003,.16,-.1,.11,.729,.737,F('#f6f0e0',.9)); B(-.166,.166,-.106,.116,.7285,.732,F(c,.7)); [B(-.14,-.02,-.08+k*.028,-.076+k*.028,.7372,.7376,F('#6a86b8',.9)) for k in range(6)]
            if r.random()<.6: B(.19,.25,-.05,.13,.729,.76,F(r.choice(['#d86a50','#4a8aa0','#8a5a9a']),.7))
            curve([(x+q+.05,y-.06,.742),(x+q+.13,y+.06,.742)],.005,F('#2a4ab0',.4),n+'s')
def klass(sunaz=-62,sunel=27,suncol='#ffd9a0',se=5.5,day=1,stuff=True,brd='board.jpg',skip=()):
    A,Bm=WALL2('#efdcb0','#8fae98'); wh=F('#f4efe2',.5)
    X,Y,Z=4.3,3.6,3.15
    rect(-X,X,-Y,Y,0,P('herringbone_parquet',.55,(1.1,.86,.62),bump=.2),'floor'); rect(-X,X,-Y,Y,Z,F('#f2ecdc',.9),'ceil')
    for (a,b,c,d) in((-X,X,Y,Y+.1),(-X,X,-Y-.1,-Y),(X,X+.1,-Y,Y)):
        if d==-Y and 'zad' in skip: continue
        if a==X and 'prav' in skip: continue
        box(a,b,c,d,1.35,Z,A,'wall'); box(a,b,c,d,0,1.35,Bm,'wall'); box(a-(.012 if a==X else 0),b,c-(.012 if c==Y else 0),d+(.012 if d==-Y else 0),1.34,1.375,F('#5f7f70',.6),'wall'); box(a-(.03 if a==X else 0),b,c-(.03 if c==Y else 0),d+(.03 if d==-Y else 0),0,.1,F('#6a4a34',.6),'wall')
    # окна слева: 3 проёма
    if 'okna' not in skip:
        ws=[(-2.9,-1.3),(-.8,.8),(1.3,2.9)]; ys=[-Y]+[q for a in ws for q in a]+[Y]
        for i in range(0,len(ys),2): box(-X-.35,-X,ys[i],ys[i+1],0,Z,A,'wall')
        for a,b in ws:
            box(-X-.35,-X,a,b,0,.85,Bm,'wall'); box(-X-.35,-X,a,b,2.75,Z,A,'wall'); box(-X-.35,-X+.16,a-.06,b+.06,.85,.9,wh,'sill',.01)
            for q in(a+.03,(a+b)/2,b-.03): box(-X-.26,-X-.19,q-.035,q+.035,.9,2.75,wh,'win')
            for z in(.93,2.15,2.72): box(-X-.26,-X-.19,a,b,z-.035,z+.035,wh,'win')
            for k in range(9): box(-X+.05,-X+.13,a+.1+k*.16,a+.2+k*.16,.2,.74,F('#e8e4d8',.4),'rad',.02)   # батарея
            for s,q in((1,a-.1),(-1,b+.1)):       # шторы
                pts=[]; N=26
                for k in range(N+1): u=k/N; pts.append((-X+.1+.045*math.sin(k*1.5),q+s*(u*.42)))
                mesh('shtora',[(px,py,z) for px,py in pts for z in(.35,2.95)],[(2*k,2*k+2,2*k+3,2*k+1) for k in range(N)],F('#d9a65a',.9,Transmission_Weight=0.0,Subsurface_Weight=.15),smooth=True)
            curve([(-X+.1,a-.25,2.96),(-X+.1,b+.25,2.96)],.014,F('#6a4a34',.5),'karniz')
        for k,(m,y,h) in enumerate([('potted_plant_04',-2.4,.36),('potted_plant_02',-1.7,.42),('potted_plant_01',.3,.45),('potted_plant_04',1.7,.32),('calathea_orbifolia_01',2.4,.4)]): G(m,-X-.03,y,.9,k,h)
    # доска
    bx0,bx1,bz0,bz1=-1.9,1.9,.98,2.32; pic(brd,(0,Y-.05,(bz0+bz1)/2),bx1-bx0,bz1-bz0,'-y',name='board'); wd=P('oak_veneer_01',1.,(1,.72,.45))
    for a in((bx0-.07,bx1+.07,bz1,bz1+.07),(bx0-.07,bx1+.07,bz0-.07,bz0),(bx0-.07,bx0,bz0,bz1),(bx1,bx1+.07,bz0,bz1)): box(a[0],a[1],Y-.08,Y,a[2],a[3],wd,'bram',.006)
    box(bx0,bx1,Y-.17,Y-.05,bz0-.09,bz0-.065,wd,'bram'); [box(-1.2+k*.12,-1.13+k*.12,Y-.13,Y-.115,bz0-.065,bz0-.05,F(c,.9),'mel') for k,c in enumerate(['#ffffff','#f4e08a','#f0a0a0','#ffffff'])]; box(.9,1.08,Y-.15,Y-.08,bz0-.065,bz0-.02,F('#6a4a3a',.9),'mel',.01)
    pic('rasp.jpg',(-2.75,Y-.02,1.95),.8,1.07,'-y',frame=wd); pic('form.jpg',(2.7,Y-.02,1.95),.78,1.08,'-y',frame=wd)
    # над доской: часы и ряд рамок (emptycheck: пустая стена над доской)
    for k,(f,x) in enumerate((('p3.jpg',-1.5),('p1.jpg',-.95),('p4.jpg',.95),('p2.jpg',1.5))): pic(f,(x,Y-.02,2.74),.34,.44,'-y',frame=wd)
    G('wall_clock',0,Y-.04,2.62,0,.32)
    # свет: лампы на потолке
    for x in(-2,.2,2.4):
        for y in(-1.8,.9): box(x-.6,x+.6,y-.09,y+.09,Z-.14,Z-.06,F('#fff4e0',.4,0,.8 if day else 0),'lamp',.02)
    # стена справа: дверь, карта, стенд класса; задняя: шкафы и вешалка
    if 'prav' not in skip:
        box(X-.05,X,2.0,2.95,0,2.1,P('oak_veneer_01',.7,(.95,.6,.36)),'dver',.01); box(X-.08,X,1.93,2.0,0,2.18,wh,'dver'); box(X-.08,X,2.95,3.02,0,2.18,wh,'dver'); box(X-.08,X,1.93,3.02,2.1,2.18,wh,'dver'); ball(X-.09,2.12,1.0,.035,F('#c8a050',.25,1),'ruchka')
        pic('karta.jpg',(X-.02,.35,2.05),1.75,1.2,'-x',frame=wd); pic('klass.jpg',(X-.02,-1.45,2.0),.95,1.22,'-x',frame=wd); G('wall_clock',X-.04,1.45,2.55,-math.pi/2,.32)
        if stuff: box(X-.45,X,-3.3,-2.3,0,.0,wh,'n')
    if 'zad' not in skip:
        for x in(-3.6,-2.6): box(x-.48,x+.48,-Y,-Y+.42,0,2.1,P('oak_veneer_01',.8,(1,.76,.5)),'shkaf',.01); [box(x-.44+k*.45,x-.02+k*.45,-Y+.42,-Y+.44,.06,1.0,P('oak_veneer_01',.8,(1.05,.8,.52)),'shkaf',.01) for k in(0,1)]; [pic('books.jpg',(x,-Y+.43,1.24+k*.45),.86,.36,'+y') for k in(0,1)]
        pic('p2.jpg',(-1.2,-Y+.02,2.0),.7,.98,'+y',frame=wd); pic('p1.jpg',(-.2,-Y+.02,2.0),.7,.98,'+y',frame=wd)
        box(.6,3.9,-Y,-Y+.05,1.6,1.72,wd,'vesh')
        for k in range(9):
            c=['#31456e','#7a3a3a','#4a6a52','#c08a3a','#5a4a72','#2e5a6a','#8a5a40','#a84a4a','#40506a'][k]; x=.8+k*.36; o=ball(x,-Y+.17,1.3,.2,F(c,.9),'kurtka',1.9); o.scale=(.75,.55,1.9); ball(x,-Y+.15,1.63,.1,F(c,.9),'kurtka')
    G('potted_plant_01',3.95,3.2,0,1,1.1)
    # учительский стол
    box(-3.6,-2.2,2.2,2.8,.72,.76,P('oak_veneer_01',1.,(1,.7,.42)),'ust',.01); box(-3.55,-2.25,2.25,2.3,.1,.72,P('oak_veneer_01',1.,(1,.7,.42)),'ust'); [box(a,a+.05,2.25,2.75,0,.72,P('oak_veneer_01',1.,(.9,.62,.38)),'ust') for a in(-3.55,-2.3)]; G('book_encyclopedia_set_01',-3.2,2.5,.76,.3,.24); ball(-2.5,2.5,.98,.14,F('#4a8ab0',.4),'glob'); cyl(-2.5,2.5,.76,.84,.08,F('#6a4a34',.5),'glob',.03)
    if day:
        world('#cfe0ee',1.1); sun(sunaz,sunel,suncol,se,1.6)
        if 'okna' not in skip: [area((-X-.5,y,1.9),(0,y,1.0),1.5,1.8,'#dbe8f4',75) for y in(-2.1,0,2.1)]
        rect(-30,-X-3,-20,20,-1,F('#8a9a6a',.9),'zem')
    return wd
SEATS=[(cx,cy) for cy in(-2.2,-.95,.3,1.5) for cx in(-2.4,0,2.4)]
def desks(seed=1,skip=(),cy=(-2.3,-1.05,.2,1.4),cx=(-2.45,0,2.45),stuff=True):
    for i,y in enumerate(cy):
        for j,x in enumerate(cx):
            if (i,j) in skip: continue
            desk(x,y,seed+i*3+j,stuff,f'd{i}{j}')
            if (i*3+j)%2==0: bag(x+(.72 if j<2 else -.72),y-.35,0,['#b5302f','#2f5f8a','#4a7a4a','#c98a2a','#6a4a8a','#2a2a3a'][(i*3+j)%6],.4+i,1.,f'd{i}{j}b')

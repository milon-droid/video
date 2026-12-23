# Видео-пролёт в 3D: та же улица, машины и путь камеры, что в рисованном плане `rug` (rugan.tsx, P1), поэтому стили можно сплавить без склейки.
# blender -b --python polet_video.py -- <папка> <кадры: 12-320 или 40,75> [pct от 1080×1920] [сэмплы] [туман 0/1]. Кадр n = n/30 с от начала `rug`.
# Мерки: x рисованного мира = x, z рисованного = y − YO. Готовые кадры пропускает — можно прервать и продолжить.
import sys,os,json,time; HD=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HD); from polet import *
import polet as P0
YO=10.5; Y1,Y2=4.5,24.5; SEQ=os.environ.get('SEQ','/tmp/claude-0/s/539531042971/scratchpad/seq3d'); DG=math.pi/180
NAZ=[(-6.6,-2.6,88,WHITE),(-1.6,2.6,176,CRIM),(2.6,-1.8,12,BLUE),(6.8,3.4,262,(.55,.55,.53)),(-7.6,6.6,118,(.04,.05,.07)),(4.2,9,200,(.33,.33,.35)),(-3.6,10.4,160,(.05,.13,.10)),(-13.6,1.9,92,(.2,.22,.25))]
# путь камеры: t, x, y, z, yaw, pitch, f, cx, сила размытия фона (0 — всё резко), дальность фокуса
CAM=json.load(open(HD+'/cam.json'))
def path(t):
    P=CAM; i=0
    while i<len(P)-2 and t>P[i+1][0]: i+=1
    b,c=P[i],P[i+1]; h=c[0]-b[0]; u=max(0,min(1,(t-b[0])/h)); sl=lambda k,j:0 if k<0 or k>=len(P)-1 else (P[k+1][j]-P[k][j])/(P[k+1][0]-P[k][0])
    def m(k,j): p,q=sl(k-1,j),sl(k,j); return 0 if p*q<=0 else math.copysign(min(abs(p+q)/2,3*min(abs(p),abs(q))),p)
    return [(2*u**3-3*u*u+1)*b[j]+(u**3-2*u*u+u)*m(i,j)*h+(-2*u**3+3*u*u)*c[j]+(u**3-u*u)*m(i+1,j)*h for j in range(len(b))]
def town():
    street(y0=-50,y1=170,wet=1.15,leaves=350,zebra=False,mount=False,xs=1.0); K=('side','kerb','tree','leaf','lane','stop','house','lamp','c','pole')
    for o in list(bpy.context.scene.objects):
        n=o.name.split('.')[0]
        if n not in K or o.type not in('MESH','CURVE'): continue
        bb=[o.matrix_world@Vector(c) if o.location.length==0 else o.location+Matrix.Rotation(o.rotation_euler[2],3,'Z')@Vector(c) for c in o.bound_box]; a,b=min(q.y for q in bb),max(q.y for q in bb); m=(a+b)/2
        if n in('side','stop') or (n=='house' and a<Y2+3 and b>Y1-3) or (n=='lane' and -3<m<31) or (n!='house' and Y1-.4<m<Y2+.4): bpy.data.objects.remove(o)
    sm=bpy.data.materials['side']; km=bpy.data.materials['kerb']; hs=[d for k,d in w._lib.items() if k in('khr','sov')]
    for s in(-1,1):
        for a,b in((-130,Y1),(Y2,470)): box(*sorted((s*(RW+.22),s*(RW+90))),a,b,-.2,.13,sm,'side')
        for y in(Y1,Y2):
            for i in range(24): box(*sorted((s*(RW+.2+i*2),s*(RW+2.19+i*2))),y-.1,y+.1,-.2,.165,km,'kerb',.015)
        for i,(y,r) in enumerate(((Y1-17,math.pi/2),(Y2+17,-math.pi/2))):
            xx=RW+13
            for j in range(5): d,dm=hs[(i+j+(s>0))%2]; put(d,s*(xx+dm[1]/2),y,.1,r,1,'house'); xx+=dm[1]+4
        d,dm=hs[0]; [put(d,s*250,yy,.1,0,1.3,'house') for yy in(-25,14,53)] # улица упирается в дома, а не в пустоту
        T=[o.data for o in bpy.context.scene.objects if o.name.split('.')[0] in('tree','c') and o.type=='CURVE' and o.data.name.startswith('tree')]; T=list(dict.fromkeys(T))[:5]
        for y in(Y1-2.4,Y2+2.4):
            for q in range(9): put(T[q%len(T)],s*(24+q*9.5),y,.12,q*1.7,.85+.05*(q%4),'tree2') if T else 0
    pm=bpy.data.materials['paint']; ye=pm.copy(); mx=next(n for n in ye.node_tree.nodes if n.type=='MIX' and n.outputs[2].links and n.outputs[2].links[0].to_socket.name=='Base Color'); mx.inputs[6].default_value=(.52,.34,.06,1); mx.inputs[7].default_value=(.76,.50,.10,1)
    for zc in(0,28):
        for a in range(14): x=-7.4+a; rect(x,x+.55,zc-2,zc+2,.0012,ye if a%2 else pm,'zebra')
    for s in(-1,1):
        for a in range(20): y=YO+4-10+a; rect(s*15.5-2,s*15.5+2,y,y+.55,.0012,ye if a%2 else pm,'zebra')
    for n in bpy.data.materials['asphalt'].node_tree.nodes: # лужи чуть матовее: фары отражаются пятном, а не белым шаром
        if n.type=='MIX':
            for i in n.inputs:
                if i.type=='RGBA' and abs(i.default_value[0]-.045)<.002: i.default_value=(.15,.15,.15,1)
    sky(k=.36,rot=float(os.environ.get('SKY','1.1'))); moon(.11,(-6,-5,9))
    t=bpy.context.scene.world.node_tree; b=t.nodes['Background']; src=b.inputs[0].links[0].from_socket; lp=t.nodes.new('ShaderNodeLightPath'); mx=t.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[7].default_value=(.33,.42,.60,1); t.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); t.links.new(src,mx.inputs[6]); t.links.new(mx.outputs[2],b.inputs[0]) # небо в кадре синее и темнее, как в рисовке; свет от него прежний
def parked():
    C=[]
    for x,z,yw,c in NAZ: C.append(sedan(x,z+YO,(180-yw)*DG,front=1,tail=1,beam=230,col=c))
    G=[(.33,.33,.35),(.04,.05,.07),(.55,.55,.53),(.09,.15,.10),(.2,.2,.22),(.30,.03,.03),(.05,.09,.2)]; r=random.Random(3)
    for li,x in enumerate((-5.6,-1.9,1.9,5.6)):
        y=34+li*1.3
        while y<135: up=x>0; sedan(x+r.uniform(-.15,.15),y,(math.pi if up else 0)+r.uniform(-.03,.03),front=0 if up else 1,tail=1 if up else 0,beam=60,col=r.choice(G)); y+=r.uniform(6,7.6)
    for s in(-1,1):
        for li in range(2):
            x=22+li*2
            while x<70: sedan(s*x,YO+4+(s*2.0+li*3.4*s),(-s)*math.pi/2 if li%2 else s*math.pi/2,front=1,beam=40,col=r.choice(G)); x+=r.uniform(6,8)
    bpy.context.view_layer.update(); n=0
    for o in list(bpy.context.scene.objects): # дальние машины светят только самими фарами: лампы у них лишний счёт
        if o.type=='LIGHT' and (o.location.y>42 or abs(o.location.x)>17) and o.data.type!='SUN': bpy.data.objects.remove(o); n+=1
    for o in bpy.context.scene.objects: # фара — плоский диск, а не шар
        if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0]=='hl':
            c=min((q for q in bpy.context.scene.objects if q.name.split('.')[0]=='car'),key=lambda q:(q.location-o.location).length); R=Matrix.Rotation(c.rotation_euler[2],3,'Z'); o.data=o.data.copy(); o.data.transform((R@Matrix.Diagonal((1.25,.18,.8))@R.inverted()).to_4x4()); l=R.inverted()@(o.location-c.location); ok,h,_,_=c.ray_cast(Vector((math.copysign(.52,l.x),-4,.645)),Vector((0,1,0))); o.location=c.location+R@Vector((math.copysign(.52,l.x),(h.y if ok else l.y)-.012,.645)) # ровно на стекле фары
    print('ламп убрано',n); return C
def mast(X,Z,ax): # столб с мёртвым светофором там же, где в рисунке (ulica.tsx, post)
    st=flat('pole2',(.10,.11,.12),.45,.6); bk=flat('hs',(.02,.022,.025),.4); y=Z+YO; bl=flat('znak',(.02,.10,.42),.4,0,.08); wt=flat('zb',(.8,.8,.78),.4,0,.06); yl=flat('zy',(.8,.45,.03),.4,0,.06)
    curve([(X,y,0,.12),(X,y,6.1,.10),(X+ax,y,6.3,.07)],1,st,'mast'); x=X+ax; box(x-.2,x+.2,y-.2,y+.1,5.55,6.75,bk,'head',.05)
    for z,c in((6.5,(.10,.012,.01)),(6.15,(.11,.06,.008)),(5.8,(.008,.07,.03))): orb((x,y-.2,z),.125,c,0,'lens'); curve([(x+.15*math.cos(a),y-.34,z+.15*math.sin(a)) for a in np.linspace(0,math.pi,12)],.018,bk,'hood')
    def dia(q,m,e): mesh('d',[(x+.85-q,y-e,6.15),(x+.85,y-e,6.15-q),(x+.85+q,y-e,6.15),(x+.85,y-e,6.15+q)],[(0,1,2,3)],m)
    box(x+.38,x+1.32,y-.05,y,5.7,6.6,wt,'zn',.02); dia(.42,wt,.055); dia(.30,yl,.06); box(x+1.5,x+2.6,y-.05,y,5.7,6.6,bl,'zn2',.02)
    for q in(0,.55): curve([(x+1.78+q,y-.06,5.82),(x+1.78+q,y-.06,6.38)],.035,wt,'st'); mesh('st',[(x+1.66+q,y-.065,6.32),(x+1.90+q,y-.065,6.32),(x+1.78+q,y-.065,6.52)],[(0,1,2)],wt)
# ── живые водители: на каждый кадр своя вырезка из папки SEQ (scripts/cutseq.mjs → prepseq.py)
FIG=[('A',0,.03,-.335,-.22),('B',1,.03,-.365,-.22),('W',2,.03,-.345,-.18)]
class Live:
    def __init__(s,n,car,y,z,r):
        s.n=n; s.car=car; s.fr=sorted(int(f[1:5]) for f in os.listdir(SEQ) if f[0]==n and f.endswith('.npz')); q=M('live'+n); s.t=q.n('ShaderNodeTexImage',extension='CLIP'); al=q.ramp(s.t.outputs[1],.35,.65); q.set(Base_Color=s.t.outputs[0],Alpha=al,Roughness=.62); q.b.inputs['Specular IOR Level'].default_value=.25; s.m=q.m
        s.o=link(bpy.data.objects.new('live'+n,bpy.data.meshes.new('e'))); s.o.location=(.43,y,z); s.o.rotation_euler[2]=math.pi/2+r; s.o.parent=car; s.r=math.pi/2+r; s.cur=None
    def go(s,f,cam):
        k=min(s.fr,key=lambda q:abs(q-f)); u=s.car.matrix_world.inverted()@Vector(cam); a=math.atan2(u.y-s.o.location.y,u.x-s.o.location.x)+math.pi/2; d=(a-s.r+math.pi)%(2*math.pi)-math.pi; s.o.rotation_euler[2]=s.r+max(-.42,min(.42,d*.6))
        if k==s.cur: return
        s.cur=k; d=np.load(f'{SEQ}/{s.n}{k:04d}.npz'); H=d['h']; A=d['a'].copy(); m,n=H.shape; h=1.57; W=1200/1130*h; px=W/n; ft=1292/1400*m; A[int(ft-.86/px):]=False; idx=-np.ones((m,n),int); ys,xs=np.nonzero(A); N=len(ys); idx[ys,xs]=np.arange(N)
        X=-((xs+.5)*px-W/2); Z=(ft-(ys+.5))*px; D=H[ys,xs]*.12*h/1.75; q=A[:-1,:-1]&A[1:,:-1]&A[:-1,1:]&A[1:,1:]; j,i=np.nonzero(q); a,b,c,e=idx[j,i],idx[j,i+1],idx[j+1,i+1],idx[j+1,i]
        v=np.concatenate([np.c_[X,-D,Z],np.c_[X,D+.002,Z]]).astype(np.float32); F=np.concatenate([np.c_[a,b,c,e],np.c_[a,e,c,b]+N]); uv=np.c_[(xs+.5)/n,1-(ys+.5)/m]; uv=np.concatenate([uv,uv]).astype(np.float32)
        me=bpy.data.meshes.new('l'); me.vertices.add(len(v)); me.vertices.foreach_set('co',v.ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.ravel().astype(np.int32)); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype=np.int32)); me.update(calc_edges=True); me.uv_layers.new().data.foreach_set('uv',uv[F.ravel()].ravel()); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.materials.append(s.m)
        old=s.o.data; s.o.data=me; bpy.data.meshes.remove(old); im=s.t.image; s.t.image=bpy.data.images.load(f'{SEQ}/{s.n}{k:04d}.png'); 
        if im: bpy.data.images.remove(im)
def main():
    a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; os.makedirs(out,exist_ok=True); fr=list(range(*(lambda q:(int(q[0]),int(q[1])+1))(a[1].split('-')))) if '-' in a[1] else [int(q) for q in a[1].split(',')]; pct=float(a[2]) if len(a)>2 else 66.667; smp=int(a[3]) if len(a)>3 else 16; fg=int(a[4]) if len(a)>4 else 0
    reset(); town(); C=parked(); mast(-12.5,-8.5,7.5); mast(12.6,15.8,-7.5)
    if fg: fog(.0065,(-60,60,-55,200,-.5,20))
    for c in C[:3]: openwin(c)
    bpy.context.view_layer.update(); L=[Live(n,C[i],y,z,r) for n,i,y,z,r in FIG]
    for n,(i,e,rm) in {'A':(0,80,110),'B':(1,72,110),'W':(2,76,110)}.items(): # свет на лица, как в утверждённых кадрах
        c=C[i]; mw=c.matrix_world; key(mw@Vector((.45,.03,1.12)),mw.to_3x3()@Vector((1,-.28,0)),e,rm)
    for o in bpy.context.scene.objects:
        if o.type=='LIGHT' and o.data.type=='AREA': o.visible_glossy=False
    s=bpy.context.scene; cd=bpy.data.cameras.new('cam'); co=link(bpy.data.objects.new('cam',cd)); s.camera=co; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.clip_end=20000; cd.dof.use_dof=True; co.rotation_mode='QUATERNION'
    r=s.render; r.engine='CYCLES'; c=s.cycles; c.samples=smp; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=2; c.transparent_max_bounces=12; c.volume_bounces=0; c.transmission_bounces=2; c.sample_clamp_indirect=3; c.sample_clamp_direct=20; c.use_light_tree=True; c.seed=4
    r.resolution_x=1080; r.resolution_y=1920; r.resolution_percentage=100; r.resolution_x=round(1080*pct/100); r.resolution_y=round(1920*pct/100); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.3; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.image_settings.exr_codec='DWAA'; r.use_persistent_data=True; s.render.threads_mode='FIXED' if os.environ.get('TH') else 'AUTO'
    if os.environ.get('TH'): r.threads=int(os.environ['TH'])
    if int(os.environ.get('DEPTH','1')):
        vl=s.view_layers[0]; vl.use_pass_mist=True; s.world.mist_settings.start=6; s.world.mist_settings.depth=170; s.world.mist_settings.falloff='LINEAR'
    for f in fr:
        p=f'{out}/{f:04d}.exr'
        if os.path.exists(p) or os.path.exists(p+'.lock'): continue
        open(p+'.lock','w').close(); t0=time.time(); t,x,y,z,yaw,pi,fo,cx,bl,fd=path(f/30); q=Vector((math.sin(yaw*DG)*math.cos(pi*DG),math.cos(yaw*DG)*math.cos(pi*DG),math.sin(pi*DG))); co.location=(x,z+YO,y); co.rotation_quaternion=q.to_track_quat('-Z','Y'); cd.lens=fo/1920*36; cd.shift_x=-(cx-540)/1920; cd.dof.focus_distance=max(.5,fd); cd.dof.aperture_fstop=2.8/max(.02,bl)
        for l in L: l.go(f,co.location)
        s.render.filepath=out+f'/tmp{os.getpid()}.exr'; bpy.ops.render.render(write_still=True); os.replace(s.render.filepath,p); os.remove(p+'.lock'); print(f'КАДР {f} {time.time()-t0:.1f} с',flush=True)
main()

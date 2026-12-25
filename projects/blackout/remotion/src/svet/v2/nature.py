# природа для sets.py (exec): деревья EZ-Tree, трава, ковыль, цветы, камни, хребты, облака, вода. TR — папка сеток деревьев (derevya-run.cjs)
from mathutils import noise as NZ
TR=os.environ.get('TR','/tmp/claude-0/s/539531042971/scratchpad/m2/tr'); TC={}
def _img(m,f,alpha=False,tint=None,e=0):
    m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; t=N.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{TR}/{f}',check_existing=True); q=t.outputs[0]
    if tint: x=N.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=1; x.inputs[7].default_value=(*tint,1); N.links.new(q,x.inputs[6]); q=x.outputs[2]
    if alpha:  # у каждого дерева чуть свой цвет
        i=N.nodes.new('ShaderNodeObjectInfo'); r=N.nodes.new('ShaderNodeMapRange'); r.inputs[3].default_value=.65; r.inputs[4].default_value=1.35; N.links.new(i.outputs['Random'],r.inputs[0]); v=N.nodes.new('ShaderNodeHueSaturation'); N.links.new(r.outputs[0],v.inputs['Value']); N.links.new(q,v.inputs['Color']); q=v.outputs[0]; N.links.new(t.outputs[1],b.inputs['Alpha'])
    N.links.new(q,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85; return m
def tree(k,x,y,z,h,tint=(1,1,1),rz=None,leaf=True):   # h — высота в метрах
    if (k,tint) not in TC:
        d=json.load(open(f'{TR}/{k}.json')); kind=k[:-1]; H_=max(d['b']['p'][1::3]); M_=[]
        for part,im,al in(('b',{'pine':'pine_color_1k.jpg','aspen':'birch_color_1k.jpg'}.get(kind,'oak_color_1k.jpg'),False),('l',{'pine':'pine_color.png','aspen':'aspen_color.png','ash':'ash_color.png'}.get(kind,'oak_color.png'),True)):
            g=d[part]; p=g['p']; me=bpy.data.meshes.new(k+part); me.from_pydata([(p[i]/H_,-p[i+2]/H_,p[i+1]/H_) for i in range(0,len(p),3)],[],[tuple(g['i'][i:i+3]) for i in range(0,len(g['i']),3)]); uv=me.uv_layers.new(name='u'); u=g['u']; uv.data.foreach_set('uv',[c for l in me.loops for c in(u[l.vertex_index*2],u[l.vertex_index*2+1])]); me.materials.append(_img(bpy.data.materials.new('t'+k+part),im,al,tint if al else None)); M_.append(me)
        TC[(k,tint)]=M_
    rz=R()*6.28 if rz is None else rz
    for me in TC[(k,tint)][:2 if leaf else 1]: o=bpy.data.objects.new(k,me); o.location=(x,y,z); o.scale=(h*U(.92,1.08),h*U(.92,1.08),h); o.rotation_euler=(0,0,rz); C.objects.link(o)
def put(me,x,y,z,s,rz=None): o=bpy.data.objects.new('i',me); o.location=(x,y,z); o.scale=(s,s,s*U(.8,1.2)); o.rotation_euler=(U(-.12,.12),U(-.12,.12),R()*6.28 if rz is None else rz); C.objects.link(o)
def vary(c1,c2,r=.9):    # цвет по высоте травинки: корень тёмный, кончик светлый; куст к кусту разный
    m=bpy.data.materials.new('tr'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; T=N.nodes.new('ShaderNodeTexCoord'); s=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(T.outputs['Object'],s.inputs[0]); g=N.nodes.new('ShaderNodeMapRange'); g.inputs[2].default_value=.42; N.links.new(s.outputs[2],g.inputs[0]); x=N.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; f=lambda h:[(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)]+[1]; x.inputs[6].default_value=f(c1); x.inputs[7].default_value=f(c2); N.links.new(g.outputs[0],x.inputs[0]); i=N.nodes.new('ShaderNodeObjectInfo'); r_=N.nodes.new('ShaderNodeMapRange'); r_.inputs[3].default_value=.6; r_.inputs[4].default_value=1.4; N.links.new(i.outputs['Random'],r_.inputs[0]); v=N.nodes.new('ShaderNodeHueSaturation'); N.links.new(r_.outputs[0],v.inputs['Value']); N.links.new(x.outputs[2],v.inputs['Color']); N.links.new(v.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=r; return m
def tuft(m,n=34,h=.42,sp=.16,w=.007,bend=.18,plume=None):   # пучок изогнутых травинок; plume — метёлка ковыля
    v=[];f=[];pl=[]
    for _ in range(n):
        a=R()*6.28; q=sp*R()**.6; x,y=cos(a)*q,sin(a)*q; hh=h*U(.5,1.1); bx,by=cos(a)*bend*U(.2,1.3),sin(a)*bend*U(.2,1.3)+.05; c,s=cos(a+1.57)*w,sin(a+1.57)*w; k=len(v); J=4
        for j in range(J+1): t=j/J; X,Y,Z=x+bx*t*t,y+by*t*t,hh*t; ww=1-t*.92; v+=[(X-c*ww,Y-s*ww,Z),(X+c*ww,Y+s*ww,Z)]
        f+=[(k+2*j,k+2*j+1,k+2*j+3,k+2*j+2) for j in range(J)]
        if plume and R()<.4: pl.append((x+bx,y+by,hh,bx,by))
    me=bpy.data.meshes.new('tu'); mats=[m]; nf=len(f)
    for X,Y,Z,bx,by in pl:
        for j in range(26): t=j/26; g=.055*(1-t*.6); a=R()*6.28; k=len(v); px,py,pz=X+bx*1.1*t,Y+by*1.1*t+.10*t*t,Z+.17*t-.06*t*t; v+=[(px,py,pz),(px+.003,py,pz+.003),(px+cos(a)*g*.5+bx*.3,py+sin(a)*g*.5+.03,pz+g)]; f.append((k,k+1,k+2))
    me.from_pydata(v,[],f)
    for q in mats: me.materials.append(q)
    if plume: me.materials.append(plume); [setattr(p,'material_index',1) for p in me.polygons[nf:]]
    return me
def flower(c,st):
    v=[];f=[]; v+=[(-.004,0,0),(.004,0,0),(.004,.02,.3),(-.004,.02,.3)]; f.append((0,1,2,3))
    for i in range(6): a=i*1.047; k=len(v); v+=[(0,.02,.3),(cos(a-.4)*.035,.02+sin(a-.4)*.035,.335),(cos(a)*.03,.02+sin(a)*.03,.385),(cos(a+.4)*.035,.02+sin(a+.4)*.035,.335)]; f.append((k,k+1,k+2,k+3))
    me=bpy.data.meshes.new('fl'); me.from_pydata(v,[],f); me.materials.append(st); me.materials.append(c); [setattr(p,'material_index',1) for p in me.polygons[1:]]; return me
def rock(m,seed=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=1,location=(0,0,-999)); o=bpy.context.object; me=o.data
    for q in me.vertices: c=q.co; d=1+.42*NZ.fractal(c*1.1+Vector((seed*7,0,0)),1,2,5)-.16*NZ.cell(c*1.8+Vector((seed,3,0))); q.co=Vector((c.x*d*1.2,c.y*d,c.z*d*.62))
    me.materials.append(m); C.objects.unlink(o); return me
def ridge(x,y,s=.02,o=8,seed=0): return NZ.ridged_multi_fractal(Vector((x*s+seed,y*s,.7+seed)),.95,2.1,o,1.0,2.0)
def slope(rk,gr,sn,zs,zg):   # гора: снег наверху и на пологих местах, скала на крутых, лес внизу
    m=bpy.data.materials.new('sl'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; g=N.nodes.new('ShaderNodeNewGeometry'); p=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(g.outputs['Position'],p.inputs[0]); n_=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(g.outputs['Normal'],n_.inputs[0]); t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.35; t.inputs['Detail'].default_value=10; N.links.new(g.outputs['Position'],t.inputs[0])
    def ma(op,a,b_,c=None):
        q=N.nodes.new('ShaderNodeMath'); q.operation=op
        for i,z in enumerate((a,b_,c)):
            if z is None: continue
            if isinstance(z,(int,float)): q.inputs[i].default_value=z
            else: N.links.new(z,q.inputs[i])
        return q.outputs[0]
    def mr(v,a,b_): q=N.nodes.new('ShaderNodeMapRange'); q.inputs[1].default_value=a; q.inputs[2].default_value=b_; N.links.new(v,q.inputs[0]); return q.outputs[0]
    def mx(f,a,b_):
        q=N.nodes.new('ShaderNodeMix'); q.data_type='RGBA'; N.links.new(f,q.inputs[0])
        for i,c in((6,a),(7,b_)):
            if isinstance(c,tuple): q.inputs[i].default_value=(*c,1)
            else: N.links.new(c,q.inputs[i])
        return q.outputs[2]
    h=ma('MULTIPLY_ADD',t.outputs[0],10,p.outputs[2]); rk2=mx(mr(t.outputs[0],.35,.65),tuple(v*.45 for v in rk),tuple(min(1,v*1.5) for v in rk)); c=mx(mr(h,zg+6,zg+9),gr,rk2); f=ma('MULTIPLY',mr(h,zs+5,zs+8),mr(n_.outputs[2],.42,.68)); c=mx(f,c,sn); N.links.new(c,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95
    u=N.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.6; N.links.new(t.outputs[0],u.inputs['Height']); N.links.new(u.outputs[0],b.inputs['Normal']); return m
def ground(c1,c2,c3,sc_=1):   # земля: крупные пятна + мелкая крошка
    m=bpy.data.materials.new('gd'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; T=N.nodes.new('ShaderNodeTexCoord'); f=lambda h:[(int(h[i:i+2],16)/255)**2.2 for i in(1,3,5)]+[1]; ts=[]
    for s in(.35*sc_,6*sc_): t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=s; t.inputs['Detail'].default_value=12; N.links.new(T.outputs['Object'],t.inputs[0]); r=N.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=.38; r.inputs[2].default_value=.62; N.links.new(t.outputs[0],r.inputs[0]); ts.append((t,r))
    x=N.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=f(c1); x.inputs[7].default_value=f(c2); N.links.new(ts[0][1].outputs[0],x.inputs[0]); y=N.nodes.new('ShaderNodeMix'); y.data_type='RGBA'; y.inputs[7].default_value=f(c3); N.links.new(x.outputs[2],y.inputs[6]); w=N.nodes.new('ShaderNodeMath'); w.operation='MULTIPLY'; w.inputs[1].default_value=.55; N.links.new(ts[1][1].outputs[0],w.inputs[0]); N.links.new(w.outputs[0],y.inputs[0]); N.links.new(y.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; u=N.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.7; u.inputs['Distance'].default_value=.05; N.links.new(ts[1][0].outputs[0],u.inputs['Height']); N.links.new(u.outputs[0],b.inputs['Normal']); return m
def clouds(c_lit,c_dk,cover=.52,sc_=1.1,s=1,stretch=2.2):   # облака слоем в небе: внизу подсвечены, рваные края
    w=sc.world.node_tree; b=w.nodes['Background']; old=b.inputs[0].links[0].from_socket; g=w.nodes.new('ShaderNodeTexCoord'); p=w.nodes.new('ShaderNodeSeparateXYZ'); w.links.new(g.outputs['Generated'],p.inputs[0]); z=w.nodes.new('ShaderNodeMath'); z.operation='ADD'; z.inputs[1].default_value=.10; w.links.new(p.outputs[2],z.inputs[0]); dv=[]
    for i in(0,1): q=w.nodes.new('ShaderNodeMath'); q.operation='DIVIDE'; w.links.new(p.outputs[i],q.inputs[0]); w.links.new(z.outputs[0],q.inputs[1]); dv.append(q.outputs[0])
    cb=w.nodes.new('ShaderNodeCombineXYZ'); w.links.new(dv[0],cb.inputs[0]); w.links.new(dv[1],cb.inputs[1]); mp=w.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc_,sc_*stretch*.4,1); w.links.new(cb.outputs[0],mp.inputs[0]); T=[]
    for dx in(0,.10): m2=w.nodes.new('ShaderNodeMapping'); m2.inputs['Location'].default_value=(dx*.4,dx,0); w.links.new(mp.outputs[0],m2.inputs[0]); t=w.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; t.inputs['Detail'].default_value=11; t.inputs['Roughness'].default_value=.58; t.inputs['Distortion'].default_value=.35; w.links.new(m2.outputs[0],t.inputs[0]); T.append(t.outputs[0])
    d=w.nodes.new('ShaderNodeMapRange'); d.interpolation_type='SMOOTHSTEP'; d.inputs[1].default_value=cover; d.inputs[2].default_value=cover+.16; w.links.new(T[0],d.inputs[0]); hz=w.nodes.new('ShaderNodeMapRange'); hz.inputs[1].default_value=.0; hz.inputs[2].default_value=.10; w.links.new(p.outputs[2],hz.inputs[0]); a=w.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY'; w.links.new(d.outputs[0],a.inputs[0]); w.links.new(hz.outputs[0],a.inputs[1])
    e=w.nodes.new('ShaderNodeMath'); e.operation='SUBTRACT'; w.links.new(T[0],e.inputs[0]); w.links.new(T[1],e.inputs[1]); l=w.nodes.new('ShaderNodeMapRange'); l.inputs[1].default_value=-.05; l.inputs[2].default_value=.06; w.links.new(e.outputs[0],l.inputs[0]); c=w.nodes.new('ShaderNodeMix'); c.data_type='RGBA'; c.inputs[6].default_value=(*c_dk,1); c.inputs[7].default_value=(*c_lit,1); w.links.new(l.outputs[0],c.inputs[0]); x=w.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; w.links.new(a.outputs[0],x.inputs[0]); w.links.new(old,x.inputs[6]); w.links.new(c.outputs[2],x.inputs[7]); w.links.new(x.outputs[2],b.inputs[0])

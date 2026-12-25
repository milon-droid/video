# Парк машин Алматы для Blender: avto(вид, x, y, угол, цвет, …). Перёд машины — −Y, метры. Модели CC BY 4.0 — авторы в AVTORY.
import sys,os; HD=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HD,HD+'/../p4v43/src']
import bpy,bmesh,math,random,numpy as np; from mathutils import Vector,Matrix; import world as w
AVTORY='Nexia, VAZ-2104 — vsevolod_smoki; VAZ 2107 — prephonat; Golf 2 — teofels; Golf 4 — nickbroad; W124 — San.Dro; Tucson — razor24; Pajero — rileylane; Priora — Okopchi (Sketchfab, CC BY 4.0)'
# файл, длина, поворот, краска: имена материалов кузова, стекло, водитель (x,y,z таза) слева
K=dict(nexia=('nexia',4.48,0,('Body',),('Glass',)),vaz07=('c_vaz07b',4.13,0,('CarBody',),('Windows',)),vaz04=('vaz',4.11,0,(),()),golf2=('c_golf2',3.99,0,('lambert',),()),golf4=('c_golf4',4.15,0,('Paint',),('Glass',)),w124=('c_w124b',4.74,0,('CarPaint',),('Windshield',)),tucson=('c_tucson',4.48,0,('varnish',),('glass',)),pajero=('c_pajero',4.30,0,('Body',),()),priora=('c_priora',4.35,math.pi/2,(),()))
CV=dict(belyi=(.62,.63,.64),chern=(.012,.013,.016),serebro=(.38,.39,.41),grafit=(.07,.075,.085),vishnya=(.20,.012,.018),siniy=(.018,.055,.22),zelen=(.02,.075,.05),bezh=(.42,.34,.22),krasn=(.42,.02,.015),golub=(.10,.24,.42))
def kraska(c):
    n='kraska%.3f%.3f%.3f'%c; m=bpy.data.materials.get(n)
    if m: return m
    q=w.M(n); g=q.n('ShaderNodeNewGeometry'); d=q.n('ShaderNodeTexNoise',{'Vector':q.n('ShaderNodeTexCoord').outputs['Object'],'Scale':3.2,'Detail':8.,'Roughness':.62}).outputs[0]; z=q.n('ShaderNodeSeparateXYZ',{'Vector':q.n('ShaderNodeTexCoord').outputs['Object']}).outputs[2]
    low=q.n('ShaderNodeMapRange',{0:z,1:.20,2:.62,3:1.,4:0.}).outputs[0]; dirt=q.n('ShaderNodeMath',{0:low,1:q.ramp(d,.35,.65)},operation='MULTIPLY').outputs[0] # пыль только по низу дверей
    q.set(Base_Color=q.mix(q.n('ShaderNodeMath',{0:dirt,1:.55},operation='MULTIPLY').outputs[0],(*c,1),(.10,.085,.07,1)),Metallic=.35 if max(c)<.6 else .05,Coat_Weight=1.,Coat_Roughness=.03); r=q.mix(dirt,(.32,)*3+(1,),(.8,)*3+(1,)); q.set(Roughness=r); return q.m
def _steklo():
    m=bpy.data.materials.get('steklo')
    if m: return m
    q=w.M('steklo'); lw=q.n('ShaderNodeLayerWeight',{'Blend':.25}); mx=q.n('ShaderNodeMixShader'); tr=q.n('ShaderNodeBsdfTransparent',{'Color':(.42,.47,.48,1)}); gl=q.n('ShaderNodeBsdfGlossy',{'Roughness':.03}); a=q.n('ShaderNodeMath',{0:lw.outputs[1],1:.75},operation='MULTIPLY_ADD'); a.inputs[2].default_value=.06; q.l(a.outputs[0],mx.inputs[0]); q.l(tr.outputs[0],mx.inputs[1]); q.l(gl.outputs[0],mx.inputs[2]); q.l(mx.outputs[0],next(n for n in q.t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); return q.m
def _nomer(d,txt): pass
_c={}; _f={}
def _legk(d,n=110000):
    if len(d.polygons)<n: return d
    o=w.link(bpy.data.objects.new('t',d)); m=o.modifiers.new('d','DECIMATE'); m.ratio=n/len(d.polygons); q=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(o); return q
def kuzov(k,c=None,okno=0,ng=110000):
    """меш машины с краской; okno=(y0,y1,z0) — убрать стекло водителя"""
    key=(k,c,okno,ng); fk=(k,okno,ng); f,L,r,pn,gn=K[k]
    if key in _c: return _c[key]
    if fk not in _f: d,dm=w.model(f,length=L,rot=r); d=_legk(d,ng).copy(); _f[fk]=(d,float(dm[0]),float(dm[2]),list(d.materials))
    d,W,H,mt=_f[fk]; mt=list(mt)
    for i,m in enumerate(mt):
        if not m: continue
        if gn and m.name.startswith(gn) and 'light' not in m.name.lower() and 'Black' not in m.name: mt[i]=_steklo()
        elif c and pn and m.name.startswith(pn):
            b=next((n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'),None)
            if b and b.inputs['Base Color'].links: # текстурный кузов: насыщенная часть текстуры → новый цвет, хром и резина прежние
                m2=m.copy(); t=m2.node_tree; b=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); inp=b.inputs['Base Color']; s=inp.links[0].from_socket; h=t.nodes.new('ShaderNodeSeparateColor'); h.mode='HSV'; t.links.new(s,h.inputs[0]); r_=t.nodes.new('ShaderNodeValToRGB'); r_.color_ramp.elements[0].position=.18; r_.color_ramp.elements[1].position=.30; t.links.new(h.outputs[1],r_.inputs[0]); v=t.nodes.new('ShaderNodeMapRange'); t.links.new(h.outputs[2],v.inputs[0]); v.inputs[1].default_value=.0; v.inputs[2].default_value=.55; v.inputs[3].default_value=.35; v.inputs[4].default_value=1.; cc=t.nodes.new('ShaderNodeVectorMath'); cc.operation='SCALE'; cc.inputs[0].default_value=c; t.links.new(v.outputs[0],cc.inputs[3]); x=t.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; t.links.new(r_.outputs[0],x.inputs[0]); t.links.new(s,x.inputs[6]); t.links.new(cc.outputs[0],x.inputs[7]); t.links.new(x.outputs[2],inp); [t.links.remove(l) for l in list(b.inputs['Roughness'].links)]; b.inputs['Roughness'].default_value=.3; b.inputs['Coat Weight'].default_value=.8; b.inputs['Coat Roughness'].default_value=.04; mt[i]=m2
            else: mt[i]=kraska(c)
    if okno and not d.get('okno'):
        d['okno']=1; y0,y1,z0=okno; gi=[i for i,m in enumerate(mt) if m and m.name.startswith('steklo')]; bm=bmesh.new(); bm.from_mesh(d); D=[f for f in bm.faces if f.material_index in gi and f.calc_center_median().x>W*.24 and y0<f.calc_center_median().y<y1 and f.calc_center_median().z>z0]; print('окно',k,len(D)); bmesh.ops.delete(bm,geom=D,context='FACES'); bm.to_mesh(d); bm.free()
    d=d.copy()
    for i,m in enumerate(mt): d.materials[i]=m
    _c[key]=(d,W,L,H,mt); return _c[key]
K.update(sentra=('c_sentra',4.62,math.pi/2,('wire_087224198_1','wire_143224087_2'),()),accord=('c_accord',4.94,0,('Body_Color',),('Translucent_Glas',)),logan=('c_logan',4.25,0,('Kuzov1',),('glass',)),sportage=('c_sportage',4.44,0,('Body_1',),('window_glass','Translucent_Glas')),b3=('c_b3',4.57,0,('.010',),()),avtobus=('c_isuzu',9.0,-math.pi/2,(),()))
AVTORY+='; Sentra — Davidson741; Accord — David_Holiday; Logan — goooddenis; Sportage — farhad.Guli; Passat B3 — kuwalol93; автобус — own.guest'
def _fara(e): return bpy.data.materials.get('fara%g'%e) or w.flat('fara%g'%e,(1,.93,.80),.3,0,e)
def _fon(e): return bpy.data.materials.get('fon%g'%e) or w.flat('fon%g'%e,(1.,.035,.02),.3,0,e)
def avto(k,x,y,rot=0,c=None,front=0,tail=0,okno=0,beam=230,lampy=True,taxi=False,ng=110000):
    """машина на месте; front/tail — яркость фар и фонарей; lampy=False — светятся только стёкла"""
    d,W,L,H,mt=kuzov(k,CV.get(c,c) if c else None,okno,ng); o=w.put(d,x,y,0,rot,1,'car');
    o['HW']=(H,W,L); bpy.context.view_layer.update(); R=Matrix.Rotation(rot,3,'Z'); P=lambda a,b,q:Vector((x,y,0))+R@Vector((a,b,q))
    zf=min(.72,.44*H); zt=min(.95,.58*H)
    for on,sg,z,sx in((front,-1,zf,.35),(tail,1,zt,.37)):
        if not on: continue
        for s in(-1,1):
            ok,h,n,_=o.ray_cast(Vector((s*sx*W,sg*L,z)),Vector((0,-sg,0))); yy=h.y if ok and h.y*sg>L*.3 else sg*L*.48; r=.07 if sg<0 else .085; me=w.mesh('fara' if sg<0 else 'fon',[(r*1.35*math.cos(a)*(1 if sg<0 else 1.3),0,r*math.sin(a)*(1 if sg<0 else .7)) for a in np.linspace(0,2*math.pi,20,endpoint=False)],[tuple(range(20))],_fara(70*on) if sg<0 else _fon(16*on)); me.location=P(s*sx*W,yy+sg*.012,z); me.rotation_euler[2]=rot
            if lampy and sg<0: w.lamp('SPOT',P(s*sx*W,yy-.05,z),P(s*.8,yy-10,0),beam*on,(1,.88,.68),.06,75,.8)
            if lampy and sg>0: w.lamp('POINT',P(s*sx*W,yy+.2,z),e=5*on,col=w.RED,size=.08)
    if taxi:
        b=w.box(-.40,.40,-.09,.09,0,.18,w.flat('sign',(1.,.45,.012),.4,0,1.5),'sign',.03); b.location=P(0,.05,H-.02); b.rotation_euler[2]=rot
        for q,rr in((-.10,0),(.10,math.pi)):
            tx=bpy.data.curves.new('t','FONT'); tx.body='ТАКСИ'; tx.size=.16; tx.align_x='CENTER'; tx.extrude=.004; tx.font=bpy.data.fonts.load(HD+'/../../../../fonts/'+sorted(f for f in os.listdir(HD+'/../../../../fonts') if 'old' in f and f.endswith(('ttf','otf')))[0],check_existing=True); to=w.link(bpy.data.objects.new('t',tx)); tx.materials.append(w.flat('ink',(.01,.01,.01),.6)); to.location=P(0,.05+q*1.02,H+.02); to.rotation_euler=(math.pi/2,0,rot+rr)
    return o

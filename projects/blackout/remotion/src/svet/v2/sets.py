# Места выпуска 1 (v2) в Blender: blender -b -P sets.py -- <имя> <out.png>   K=.35 SM=12 — проба; рядом пишет <out>_z.png (глубина, 16 бит)
import os,sys; H=os.path.dirname(os.path.abspath(__file__)); L=open(H+'/../../../../storyboard/lib9/sets.py').read().split("if n=='podezd'")[0]; exec(L)
import json; from math import *; R=random.random; U=random.uniform
def sky(top,mid,hor,s=1,stars=0):
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree; b=N.nodes['Background']; g=N.nodes.new('ShaderNodeTexCoord'); x=N.nodes.new('ShaderNodeSeparateXYZ'); r=N.nodes.new('ShaderNodeValToRGB'); N.links.new(g.outputs['Generated'],x.inputs[0]); N.links.new(x.outputs[2],r.inputs[0])
    e=r.color_ramp; e.elements[0].position=0; e.elements[0].color=(*hor,1); e.elements[1].position=.75; e.elements[1].color=(*top,1); q=e.elements.new(.22); q.color=(*mid,1); out=r.outputs[0]
    if stars:
        t=N.nodes.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value=170; N.links.new(g.outputs['Generated'],t.inputs[0]); m=N.nodes.new('ShaderNodeMapRange'); m.inputs[1].default_value=.0; m.inputs[2].default_value=.085; m.inputs[3].default_value=stars; m.inputs[4].default_value=0; N.links.new(t.outputs[0],m.inputs[0]); a=N.nodes.new('ShaderNodeVectorMath'); N.links.new(out,a.inputs[0]); N.links.new(m.outputs[0],a.inputs[1]); out=a.outputs[0]
    N.links.new(out,b.inputs[0]); b.inputs[1].default_value=s
def glow(c,e,al=1,fres=0,name='g'):   # светящаяся полупрозрачная оболочка; fres>0 — ярче к краю
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree; N.nodes.clear(); o=N.nodes.new('ShaderNodeOutputMaterial'); em=N.nodes.new('ShaderNodeEmission'); em.inputs[0].default_value=(*c,1); em.inputs[1].default_value=e; tr=N.nodes.new('ShaderNodeBsdfTransparent'); mx=N.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value=al
    if fres: f=N.nodes.new('ShaderNodeLayerWeight'); f.inputs[0].default_value=.5; p=N.nodes.new('ShaderNodeMath'); p.operation='POWER'; p.inputs[1].default_value=fres; N.links.new(f.outputs['Facing'],p.inputs[0]); q=N.nodes.new('ShaderNodeMath'); q.operation='MULTIPLY'; q.inputs[1].default_value=al; N.links.new(p.outputs[0],q.inputs[0]); N.links.new(q.outputs[0],mx.inputs[0])
    N.links.new(tr.outputs[0],mx.inputs[1]); N.links.new(em.outputs[0],mx.inputs[2]); N.links.new(mx.outputs[0],o.inputs[0]); return m
def ball(p,r,m,seg=24,sc_=(1,1,1)): bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=p,segments=seg,ring_count=seg//2); o=bpy.context.object; o.scale=sc_; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
def mesh(v,f,m,smooth=False):
    d=bpy.data.meshes.new('m'); d.from_pydata(v,[],f); o=bpy.data.objects.new('m',d); C.objects.link(o); d.materials.append(m)
    if smooth: [setattr(p,'use_smooth',True) for p in d.polygons]
    return o
def dots(P,m,r=.02):    # много маленьких точек одной сеткой
    v=[];f=[]
    for p in P:
        x,y,z=p[:3]; q=r*(p[3] if len(p)>3 else 1); i=len(v); v+=[(x+q,y,z),(x-q,y,z),(x,y+q,z),(x,y-q,z),(x,y,z+q),(x,y,z-q)]; f+=[(i+a,i+b,i+c) for a,b,c in((0,2,4),(2,1,4),(1,3,4),(3,0,4),(2,0,5),(1,2,5),(3,1,5),(0,3,5))]
    return mesh(v,f,m)
def wire(P,m,r=.02):
    c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; s=c.splines.new('POLY'); s.points.add(len(P)-1); [setattr(s.points[i],'co',(*p,1)) for i,p in enumerate(P)]; o=bpy.data.objects.new('c',c); C.objects.link(o); c.materials.append(m); return o
def ns(x,y,s=1,o=5):
    from mathutils import noise; return noise.fractal(Vector((x*s,y*s,1.7)),1,2.1,o)
def land(x0,x1,y0,y1,n,fn,m,nf=True):
    v=[(x0+(x1-x0)*i/n,y0+(y1-y0)*j/n,0) for j in range(n+1) for i in range(n+1)]; v=[(a,b,fn(a,b)) for a,b,_ in v]; return mesh(v,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)],m,not nf)
def mount(c1,c2,z):    # склон: снег выше z
    m=bpy.data.materials.new('mt'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; g=N.nodes.new('ShaderNodeNewGeometry'); s=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(g.outputs['Position'],s.inputs[0]); t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.5; a=N.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=6; N.links.new(t.outputs[0],a.inputs[0]); N.links.new(s.outputs[2],a.inputs[2]); r=N.nodes.new('ShaderNodeMapRange'); r.inputs[1].default_value=z+2.6; r.inputs[2].default_value=z+3.4; N.links.new(a.outputs[0],r.inputs[0]); x=N.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=(*c1,1); x.inputs[7].default_value=(*c2,1); N.links.new(r.outputs[0],x.inputs[0]); N.links.new(x.outputs[2],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; return m
def curtain(P,h,c1,c2,e,al=.5,seed=1):   # полотно сияния: низ яркий, верх тает, вертикальные струи
    v=[];f=[]; n=len(P)
    for i,(x,y,z) in enumerate(P): v+=[(x,y,z),(x,y,z+h)]
    f=[(2*i,2*i+2,2*i+3,2*i+1) for i in range(n-1)]; o=mesh(v,f,None or glow(c1,e,1)); d=o.data; uv=d.uv_layers.new(name='u')
    for p in d.polygons:
        for l in p.loop_indices: k=d.loops[l].vertex_index; uv.data[l].uv=(k//2/n,k%2)
    m=d.materials[0]; N=m.node_tree; T=N.nodes.new('ShaderNodeTexCoord'); S=N.nodes.new('ShaderNodeSeparateXYZ'); N.links.new(T.outputs['UV'],S.inputs[0]); r=N.nodes.new('ShaderNodeValToRGB'); N.links.new(S.outputs[1],r.inputs[0]); e_=r.color_ramp; e_.elements[0].color=(*c1,1); e_.elements[1].color=(*c2,1); e_.elements[1].position=.6; N.links.new(r.outputs[0],[q for q in N.nodes if q.type=='EMISSION'][0].inputs[0])
    a=N.nodes.new('ShaderNodeValToRGB'); N.links.new(S.outputs[1],a.inputs[0]); q=a.color_ramp; q.elements[0].color=(0,0,0,1); q.elements[1].color=(0,0,0,1); k=q.elements.new(.12); k.color=(1,1,1,1); k=q.elements.new(.4); k.color=(.35,.35,.35,1)
    mp=N.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(38,.5,1); mp.inputs['Location'].default_value=(seed*3.3,0,0); N.links.new(T.outputs['UV'],mp.inputs[0]); t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=1; N.links.new(mp.outputs[0],t.inputs[0]); w=N.nodes.new('ShaderNodeMapRange'); w.inputs[1].default_value=.35; w.inputs[2].default_value=.7; N.links.new(t.outputs[0],w.inputs[0])
    x=N.nodes.new('ShaderNodeMath'); x.operation='MULTIPLY'; N.links.new(a.outputs[0],x.inputs[0]); N.links.new(w.outputs[0],x.inputs[1]); y=N.nodes.new('ShaderNodeMath'); y.operation='MULTIPLY'; y.inputs[1].default_value=al; N.links.new(x.outputs[0],y.inputs[0]); N.links.new(y.outputs[0],[q for q in N.nodes if q.type=='MIX_SHADER'][0].inputs[0]); return o
G=json.load(open(H+'/../geo.json')); CITY=[[76.9,43.24,5],[71.43,51.13,4],[73.1,49.8,3],[69.6,42.3,4],[57.2,50.28,2],[51.9,47.1,2],[51.37,51.23,2],[82.6,49.97,2],[80.2,50.4,2],[76.95,52.3,2],[63.6,53.2,2],[69.15,54.87,2],[65.5,44.85,2],[71.37,42.9,2],[67.71,47.78,1.4],[78.4,45,1.5],[51.2,43.65,1.5],[69.4,53.28,1.4],[74.98,46.85,1],[61.2,50.2,1]]
def ll(lo,la,r=10):   # Казахстан сверху шара
    a=radians(lo-67.5)*cos(radians(48)); b=radians(la-45); return (r*sin(a)*cos(b),r*sin(b),r*cos(a)*cos(b))
def earth(night=1):
    m=bpy.data.materials.new('e'); m.use_nodes=True; N=m.node_tree; b=N.nodes['Principled BSDF']; t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.42; t.inputs['Detail'].default_value=12; T=N.nodes.new('ShaderNodeTexCoord'); N.links.new(T.outputs['Object'],t.inputs[0]); r=N.nodes.new('ShaderNodeValToRGB'); N.links.new(t.outputs[0],r.inputs[0]); e=r.color_ramp; e.elements[0].position=.36; e.elements[0].position=.3; e.elements[0].color=(.045,.085,.05,1); e.elements[1].position=.72; e.elements[1].color=(.27,.20,.11,1); k=e.elements.new(.46); k.color=(.12,.13,.06,1); k=e.elements.new(.58); k.color=(.20,.17,.09,1); t.inputs['Scale'].default_value=1.1; t.inputs['Roughness'].default_value=.68; N.links.new(r.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.75; u=N.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.5 if n!='mimo' else .18; N.links.new(t.outputs[0],u.inputs['Height']); N.links.new(u.outputs[0],b.inputs['Normal'])
    ball((0,0,0),10,m,160); cl=glow((.55,.68,.9),.5,1); N=cl.node_tree; t=N.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=.9; t.inputs['Detail'].default_value=10; t.inputs['Distortion'].default_value=1.1; T=N.nodes.new('ShaderNodeTexCoord'); N.links.new(T.outputs['Object'],t.inputs[0]); w=N.nodes.new('ShaderNodeMapRange'); w.inputs[1].default_value=.52; w.inputs[2].default_value=.78; w.inputs[4].default_value=.55; N.links.new(t.outputs[0],w.inputs[0]); N.links.new(w.outputs[0],[q for q in N.nodes if q.type=='MIX_SHADER'][0].inputs[0]); em=[q for q in N.nodes if q.type=='EMISSION'][0]; di=N.nodes.new('ShaderNodeBsdfDiffuse'); di.inputs[0].default_value=(.7,.78,.9,1); N.links.new(di.outputs[0],[q for q in N.nodes if q.type=='MIX_SHADER'][0].inputs[2]); ball((0,0,0),10.07,cl,128)
    sea=mat('#0d3a66',.18,0,0,.1); LK=[[(47.2,45.4),(49.2,46.4),(51.4,46.9),(53.0,46.6),(53.1,45.3),(51.2,45.2),(50.9,44.5),(50.3,44.4),(51.5,43.2),(52.6,42.3),(52.8,41.2),(53.9,40.6),(53.8,38.6),(53.8,37.1),(51.0,36.7),(49.0,37.6),(49.3,39.5),(49.5,40.4),(48.6,41.8),(47.4,43.2),(47.0,44.6)],[(73.6,45.4),(73.9,46.1),(74.8,46.7),(76.2,46.7),(77.6,46.6),(79.0,46.6),(79.1,46.3),(77.5,46.3),(76.0,46.4),(75.0,46.2),(74.4,45.5),(74.0,45.0)],[(60.0,46.7),(61.0,46.9),(61.8,46.5),(61.3,46.1),(60.3,46.2)],[(58.3,45.3),(58.8,45.7),(58.9,44.6),(58.4,43.9)],[(83.2,48.1),(84.4,48.1),(84.2,47.8),(83.4,47.8)]]
    for q in LK: P=[]; [P.extend([(a[0]+(b[0]-a[0])*t/4+.13*NZ.noise(Vector((a[0]+t,a[1],2))),a[1]+(b[1]-a[1])*t/4+.13*NZ.noise(Vector((a[0],a[1]+t,7)))) for t in range(4)]) for a,b in zip(q,q[1:]+q[:1])]; mesh([ll(a,b,10.035) for a,b in P],[tuple(range(len(P)))],sea)
    sn=bpy.data.materials.new('sn'); sn.use_nodes=True; N=sn.node_tree; b=N.nodes['Principled BSDF']; g=N.nodes.new('ShaderNodeNewGeometry'); l=N.nodes.new('ShaderNodeVectorMath'); l.operation='LENGTH'; N.links.new(g.outputs['Position'],l.inputs[0]); w=N.nodes.new('ShaderNodeValToRGB'); mr=N.nodes.new('ShaderNodeMapRange'); mr.inputs[1].default_value=10.0; mr.inputs[2].default_value=10.062; N.links.new(l.outputs['Value'],mr.inputs[0]); N.links.new(mr.outputs[0],w.inputs[0]); e=w.color_ramp; e.elements[0].color=(.06,.08,.045,1); e.elements[1].color=(.85,.9,1,1); k=e.elements.new(.45); k.color=(.13,.10,.075,1); k=e.elements.new(.7); k.color=(.6,.66,.78,1); N.links.new(w.outputs[0],b.inputs['Base Color'])
    def rel(A,B,wd,nn,amp):   # горная цепь вдоль ломаной
        v=[];W=46
        for i in range(nn+1):
            t=i/nn*(len(A)-1); k=min(int(t),len(A)-2); u=t-k; lo,la=A[k][0]+(A[k+1][0]-A[k][0])*u,A[k][1]+(A[k+1][1]-A[k][1])*u
            for j in range(W+1): d=(j/W*2-1); a,c=lo+d*wd*.35,la+d*wd; v.append(ll(a,c,9.996+amp*max(0,1-d*d)**1.2*(.35+.75*ridge(a*3,c*3,.5,7,2))*min(1,min(i,nn-i)/34)*(.7+.5*NZ.noise(Vector((i*.05,j*.09,1))))))
        mesh(v,[(i*(W+1)+j,i*(W+1)+j+1,(i+1)*(W+1)+j+1,(i+1)*(W+1)+j) for i in range(nn) for j in range(W)],sn)
    rel([(66,41.2),(70.5,42.4),(74,42.6),(77,42.9),(80.2,42.3),(84,42.6)],0,1.7,260,.062); rel([(79.4,44.9),(82.6,45.4)],0,.8,70,.045); rel([(82.6,48.6),(85.5,49.3),(88.5,49.0)],0,1.5,110,.052)
    for q in range(5): ball((0,0,0),10.12+q*.09,glow((.12,.42,1),1.5,.33-.05*q,3+q*.4),160)
exec(open(H+'/nature.py').read())
if n in('orbit','orbit2'):    # космос над Казахстаном: огни городов, край Земли, вспышка
    earth(); P=[]
    for lo,la,k in CITY:
        for i in range(int(46*k)): a=R()*6.28; q=abs(random.gauss(0,.26))*k**.5; P.append((*ll(lo+cos(a)*q*1.4,la+sin(a)*q,10.09),(.6+R())*(1.7 if q<.12 else .8)))
    if n=='orbit': dots(P,mat('#ffb45a',.5,16),.011)
    
    for ring in G['kz'][:1]: wire([ll(a,b,10.1) for a,b in ring],glow((.35,.75,1),3.2,.9),.012)
    e=ll(65.3,47.8,11.55); ball(e,.17,mat('#fff6e0',.5,60))
    lamp('POINT',*e,900,(1,.72,.4),.2); lamp('AREA',-9,16,16,1500,(.4,.6,1),6,(0,0,9)); sky((.001,.002,.006),(.001,.003,.01),(.002,.005,.02),1,3); cam((.1,-5.0,15.0),(.05,2.75,9.75),31)
if n in('step','step2'):    # степь, столбы, вспышка в небе
    gr,wd,ir,ws=mat('#8a6a3a',.95,0,3),mat('#3d2a1e',.9,0,9),mat('#d8d4c8',.25),mat('#1c1a20',.5); hf=lambda x,y: ns(x,y,.09)*.5+ns(x,y,.7)*.05-.25*exp(-((x-1.4)/1.6)**2); land(-60,60,-3,96,260,hf,ground('#5a4426','#94743c','#b89a5e'))
    tops=[]
    for i in range(12):
        y=2.4+i*5.2; x=1.75; h=5.6; cyl(x,y,h/2-.3,.11,h+.4,wd); box(x,y,h-.35,1.7,.11,.13,wd); box(x,y,h-.95,1.25,.10,.12,wd); T=[]
        for sx,z in((-.75,h-.2),(.75,h-.2),(-.5,h-.8),(.5,h-.8)): cyl(x+sx,y,z,.05,.17,ir); ball((x+sx,y,z+.09),.065,ir,12); T.append((x+sx,y,z+.12))
        tops.append(T)
    for a,b in zip(tops,tops[1:]):
        for j,(p,q) in enumerate(zip(a,b)): wire([tuple(p[k]+(q[k]-p[k])*t/14-(.42*4*(t/14)*(1-t/14) if k==2 else 0) for k in range(3)) for t in range(15)],mat('#ffd27a',.4,26) if j==0 else ws,.022 if j==0 else .013)
    g1,g2,g3=vary('#3e2c16','#c9a052'),vary('#33301a','#8f9048'),mat('#f0dcb8',.95); TU=[tuft(g1),tuft(g1,26,.55,.12,.006,.26),tuft(g2,40,.26,.2),tuft(g1,30,.62,.10,.004,.3,g3),tuft(g1,34,.7,.12,.004,.34,g3)]; FL=[flower(mat('#e0402a',.6),mat('#3e4a22')),flower(mat('#f2c23a',.6),mat('#3e4a22'))]; RK=[rock(mat('#6e6058',.9,0,2.5),i) for i in range(4)]; TK=lambda x:abs(x+1.35)<.36 or abs(x+3.0)<.36
    for i in range(9000):
        y=R()**2.1*58-1.9; x=U(-1,1)*(3.2+(y+2)*.62); q=R()
        if TK(x) and R()<.93: continue
        if y<.6 and abs(x+.35)<.75: continue
        d=NZ.noise(Vector((x*.35,y*.35,3))); k=4 if q>.90 and d>-.1 else 3 if q>.78 and d>-.2 else 2 if d<-.12 else (0 if q<.4 else 1); put(TU[k],x,y,hf(x,y)-.02,U(.75,1.35)*(1+y*.012))
    [put(FL[R()<.35],*(lambda x,y:(x,y,hf(x,y)))(U(-1,1)*4+.5,R()**1.6*13+.2),U(.8,1.5)) for i in range(190)]
    [put(RK[i%4],*(lambda x,y:(x,y,hf(x,y)+.01))(U(-1,1)*(2.5+i*.03),R()**1.5*26),U(.03,.10)*(1+3.5*(i%19==0 and i>60))) for i in range(210)]; [put(RK[i],x,y,hf(x,y),q) for i,(x,y,q) in enumerate(((-3.9,7.5,.42),(3.6,6.2,.36),(-3.2,8.1,.24),(4.3,11,.5)))]
    [tree(random.choice(('bush0','bush1','bush2')),x,y,hf(x,y)-.05,U(.7,1.5),(1.15,.85,.45)) for x,y in [(U(-1,1)*(5+i*.42),7+i*.85) for i in range(56)] if not TK(x) and abs(x-1.75)>.8]
    land(-95,95,58,150,230,lambda x,y:max(-1,(ridge(x,y,.021)*11-3)*exp(-((y-108)/24)**2)*(.72+.35*sin(x*.05+2.6))),slope((.15,.085,.12),(.15,.09,.08),(.85,.62,.60),13,1))
    e=(-5.5,64,33); ball(e,2.1,mat('#fff4dc',.5,40))
    lamp('SUN',0,0,9,2.6,(1,.66,.36),.03,(3,-11,3)); lamp('AREA',0,-4,5,120,(.4,.45,1),4,(0,4,0)); fog(.0045,(0,45,9),(150,100,22)); sky((.018,.02,.10),(.16,.06,.19),(.95,.30,.12),.95,1.6); clouds((1.0,.36,.20),(.12,.05,.16),.465,.7); cam(*(((-.35,-2.6,1.15),(.35,10,4.6),17) if n=='step' else ((.1,.35,4.55),(1.25,2.9,5.25),24)))
if n=='lager':   # лагерь золотоискателей, красно-зелёное сияние
    gr,tn,tn2,wd,rk,irn=mat('#4c5038',.95,0,2.2),mat('#d9c39a',.9),mat('#c9a878',.9),mat('#4a2f1e',.85,0,7),mat('#5d5a5e',.9,0,3),mat('#2a2a2e',.4,0,0,.7); hf=lambda x,y: ns(x,y,.16)*.35; land(-40,40,-3,60,200,hf,ground('#2a2e1a','#4c5030','#6a5a3c'))
    land(-85,85,44,150,250,lambda x,y: max(-1,(ridge(x,y,.026,8,3)*23-3)*exp(-((y-92)/25)**2)),slope((.10,.09,.12),(.03,.045,.035),(.72,.74,.88),15,3)); h2=lambda x,y: max(0,(ns(x+30,y,.09,6)+.5))*6*exp(-((y-46)/9)**2); land(-60,60,30,60,120,h2,mat('#141c18',.95),False)
    TU=[tuft(vary('#1a2010','#7a8446'),40,.22,.2),tuft(vary('#2a2614','#a08a4a'),30,.36,.14,.006,.2)]; RK=[rock(mat('#5d5a5e',.9,0,2.5),i) for i in range(4)]; FL=[flower(mat('#e8e2f0',.6),mat('#3e4a22')),flower(mat('#8a6ae0',.6),mat('#3e4a22'))]
    for i in range(5200):
        y=R()**1.8*30-1.2; x=U(-1,1)*(2.4+(y+2)*.62)
        if (x-.15)**2+(y-3.6)**2<.9 or (y>5 and any(abs(x-a)<1.5 and abs(y-b)<1.9 for a,b in((-2.5,7.2),(2.9,9.5),(.3,14)))): continue
        put(TU[R()<.35],x,y,hf(x,y)-.02,U(.7,1.4))
    [put(FL[R()<.4],*(lambda x,y:(x,y,hf(x,y)))(U(-1,1)*3.4,R()**1.4*8+.3),U(.6,1.1)) for i in range(120)]; [put(RK[i%4],*(lambda x,y:(x,y,hf(x,y)+.01))(U(-1,1)*(2.2+i*.06),.6+R()**1.4*18),U(.04,.11)*(1+2.6*(i%13==0 and i>50))) for i in range(130)]
    for i in range(120): y=17+R()**1.2*30; x=U(-1,1)*(6+y*.62); (abs(x)>2.6+(34-y)*.12 or y>34) and tree(random.choice(('pine0','pine1','pine2')),x,y,max(hf(x,y),h2(x,y))-.1,U(3.2,6.2),(.55,.75,.6))
    [tree('pine%d'%(i%3),x,y,hf(x,y)-.1,h,(.5,.7,.55)) for i,(x,y,h) in enumerate(((-6.4,9.5,8.5),(-8.2,13,9.5),(6.6,11.5,9),(8.6,15,10),(-4.9,12.5,6.5),(5.4,18,8)))]; [tree('bush%d'%(i%3),*p,(.6,.8,.5)) for i,p in enumerate(((-3.4,5.0,0,.7),(3.5,6.2,0,.8),(-4.6,8,0,1),(4.8,8.2,0,.9)))]
    for x,y,s,l,rz in((-2.5,7.2,1.25,1,.35),(2.9,9.5,1.3,1,-.3),(.3,14,1.35,1,.05),(-5.8,15,1.3,0,.5),(6.4,17,1.3,1,-.5)):
        c,q=cos(rz),sin(rz); W=lambda a,b,z:(x+(a*c-b*q)*s,y+(a*q+b*c)*s,z*s); m=tn if l else tn2
        mm=bpy.data.materials.new('t'); mm.use_nodes=True; b=mm.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.62,.44,.24,1); b.inputs['Roughness'].default_value=.9; b.inputs['Emission Color'].default_value=(1,.42,.12,1); b.inputs['Emission Strength'].default_value=.55 if l else .02
        mesh([W(-1.1,-1.4,0),W(0,-1.4,1.75),W(1.1,-1.4,0),W(-1.1,1.4,0),W(0,1.4,1.75),W(1.1,1.4,0),W(-.28,-1.42,0),W(.28,-1.42,0)],[(0,1,4,3),(1,2,5,4),(3,4,5),(0,6,1),(7,2,1)],mm); wire([W(0,-1.6,1.76),W(0,1.6,1.76)],wd,.035); wire([W(-1.1,-1.4,0),W(0,-1.4,1.76),W(1.1,-1.4,0)],wd,.03); [wire([W(a,b,1.2),W(a*2.6,b*1.2,0)],mat('#8a7a5a'),.008) for a in(-.35,.35) for b in(-1.4,1.4)]
        if l: lamp('POINT',*W(0,0,.7),38,(1,.5,.18),.2)
    F=(.15,3.6); [cyl(F[0]+cos(a)*.42,F[1]+sin(a)*.42,.05,.1,.16,rk,R()*.6,R()*.6) for a in [i*.63 for i in range(10)]]; [cyl(F[0],F[1],.16+i*.03,.05,.75,wd,1.35,0,i*1.05) for i in range(5)]
    for i in range(9): a=R()*6.28; q=R()*.2; h=.35+R()*.5; mesh([(F[0]+cos(a)*q-.1,F[1]+sin(a)*q,.15),(F[0]+cos(a)*q+.1,F[1]+sin(a)*q,.15),(F[0]+cos(a)*q+U(-.08,.08),F[1]+sin(a)*q,.15+h)],[(0,1,2)],glow((1,.42,.08),14,.9))
    lamp('POINT',F[0],F[1]-.1,.6,190,(1,.5,.18),.12); [wire([(F[0]+s*.75,F[1],0),(F[0]+s*.55,F[1],1.15)],irn,.022) for s in(-1,1)]; wire([(F[0]-.7,F[1],1.1),(F[0]+.7,F[1],1.1)],irn,.02)
    cyl(F[0]+.1,F[1]-.18,.62,.3,.06,irn); wire([(F[0]+.35,F[1]-.25,.65),(F[0]+.95,F[1]-.62,.78)],irn,.025); [(ball((F[0]+.1+dx,F[1]-.18+dy,.655),.1,mat('#f6f1e4',.5),16,(1,1,.2)),ball((F[0]+.1+dx,F[1]-.18+dy,.675),.042,mat('#ffab1e',.4),12,(1,1,.6))) for dx,dy in((-.1,-.05),(.11,.05))]
    dots([(F[0]+random.gauss(0,.35),F[1]+random.gauss(0,.3),.7+R()*2.6,.4+R()) for i in range(70)],mat('#ff9a3a',.5,22),.012)
    [cyl(x,y,.35,.33,.7,wd) for x,y in((-1.7,3.2),(2.1,4.4))]; box(1.9,2.6,.18,.9,.5,.36,wd,.4); 
    curtain([(-95+i*2.4,95+sin(i*.33)*9,20+sin(i*.21)*3) for i in range(80)],95,(.08,.9,.28),(.85,.015,.09),2.0,.95,1); curtain([(-110+i*2.6,110+sin(i*.27+2)*12,24) for i in range(86)],130,(.9,.10,.10),(.7,.01,.12),1.7,.9,2); curtain([(-20+i*1.7,70+sin(i*.4+1)*6,22) for i in range(30)],60,(.08,.9,.35),(.9,.03,.12),1.7,.8,3)
    lamp('AREA',-1.5,-3.5,4.5,150,(1,.45,.5),4,(.3,3,0)); lamp('SUN',0,0,20,.75,(1,.28,.30),.4,(2,-6,4)); lamp('AREA',-3,20,18,900,(.4,1,.55),12,(0,6,0)); fog(.006,(0,30,6),(90,60,12)); sky((.03,.008,.035),(.10,.015,.05),(.12,.07,.06),1,2.2); cam((.1,-1.9,1.35),(.15,10,3.9),20)
if n=='aero':    # полоса на рассвете: бомбардировщики, огромное Солнце
    asf,al,dk,yl=mat('#3a3a42',.32,0,1.3),mat('#a9b0bb',.35,0,0,.55),mat('#23252c',.6),mat('#d8b23a',.6); box(0,60,-.05,170,150,.1,mat('#4a4238',.95,0,1)); box(0,60,0,30,150,.04,asf); [box(0,2+i*7,.03,.42,3.6,.02,mat('#e8e4d8',.6),bev=0) for i in range(18)]
    [(ball((s*14.2,1+i*5,.22),.13,mat('#8fd0ff',.5,24),12),cyl(s*14.2,1+i*5,.1,.05,.2,dk)) for i in range(24) for s in(-1,1)]
    def plane(x,y,rz,s=1):
        import mathutils; T=mathutils.Matrix.Translation((x,y,0))@mathutils.Matrix.Rotation(rz,4,'Z')@mathutils.Matrix.Scale(s,4); O=[]
        def Q(o): O.append(o); return o
        prof=[(-13,.25),(-12.4,.75),(-11.2,1.15),(-9,1.35),(6,1.35),(11,.85),(14.5,.2)]; v=[(cos(a*pi/10)*r,yy,3.1+sin(a*pi/10)*r) for yy,r in prof for a in range(20)]; f=[(i*20+a,i*20+(a+1)%20,(i+1)*20+(a+1)%20,(i+1)*20+a) for i in range(6) for a in range(20)]; Q(mesh(v,f,al,True)); 
        for sx in(-1,1):
            Q(mesh([(sx*1,-4.5,4.0),(sx*1,1.2,4.0),(sx*16,7.2,3.4),(sx*16,5.2,3.4),(sx*1,-4.5,3.6),(sx*1,1.2,3.6),(sx*16,7.2,3.25),(sx*16,5.2,3.25)],[(0,1,2,3),(4,7,6,5),(0,3,7,4),(1,5,6,2),(3,2,6,7)],al)); Q(mesh([(sx*.4,10.6,3.7),(sx*.4,13.6,3.7),(sx*5.6,14.8,3.8),(sx*5.6,13.4,3.8)],[(0,1,2,3)],al))
            for ex,ey in((5,-1.7),(5.9,-1.4),(10,.9),(10.9,1.2)): Q(cyl(sx*ex,ey,2.65,.42,3.2,al,pi/2)); Q(cyl(sx*ex,ey-1.62,2.65,.34,.06,dk,pi/2)); Q(box(sx*ex,ey+.5,3.2,.1,1.6,.7,al))
        Q(mesh([(0,9.4,4),(0,13.8,4),(0,14.6,8.4),(0,12.2,8.4)],[(0,1,2,3)],al)); [Q(cyl(a,b,.55,.55,.35,dk,0,pi/2)) for a in(-1,-.5,.5,1) for b in(-7,5)]; [Q(box(a*.75,b,1.4,.16,.2,1.6,dk)) for a in(-1,1) for b in(-7,5)]
        Q(mesh([(-.62,-11.95,3.55),(.62,-11.95,3.55),(.72,-11.0,4.12),(-.72,-11.0,4.12)],[(0,1,2,3)],mat('#ffcf7a',.2,1.6)))
        for o in O: o.matrix_world=T@o.matrix_world
    plane(-1.0,22,.13,.8); [plane(a,b,c,.62) for a,b,c in((-17,37,.5),(17,41,-.45),(-20,62,.5),(21,67,-.45),(0,58,.02))]
    TU=[tuft(vary('#2e2412','#b88a42'),36,.45,.2),tuft(vary('#262a14','#8a8a44'),28,.6,.14,.006,.24)]
    for i in range(5200): q=random.choice((-1,1)); y=-1+R()**1.5*75; put(TU[R()<.4],q*(15.4+R()**1.4*(9+y*.5)),y,0,U(.8,1.7))
    for i in range(420): y=R()**1.3*22; put(TU[0],round(U(-3,3))*2.2+U(-.06,.06),y,.02,U(.15,.42))
    cr=mat('#15151a',.9); [wire([(x+k*.35+NZ.noise(Vector((k*.7,i,0)))*.5,y+NZ.noise(Vector((k*.6,i,5)))*.9,.024) for k in range(9)],cr,.011) for i,(x,y) in enumerate([(U(-7,6),1.5+R()*22) for _ in range(46)])]
    [tree('pine%d'%(i%3),x,y,-.2,U(7,12),(.5,.5,.45)) for i,(x,y) in enumerate([(U(-1,1)*95,U(102,128)) for _ in range(210)]) if abs(x-4)>15 or i%3==0]; land(-140,140,128,215,230,lambda x,y:max(-1,(ridge(x,y,.016,8,2)*17-6)*exp(-((y-172)/24)**2)*(.35+.65*min(1,abs(x-4)/60))),slope((.10,.05,.09),(.10,.05,.07),(.7,.42,.42),22,4))
    s=(4,150,21); ball(s,26,mat('#ff6a18',.6,3.2),64)
    for x,y,h in((-24,84,12),(25,92,9)): box(x,y,h/2,3,3,h,dk); box(x,y,h+1.2,4.6,4.6,2.2,mat('#ffb45a',.3,1.4)); box(x,y,h+2.5,5,5,.4,dk)
    lamp('SUN',0,0,9,3.4,(1,.45,.18),.05,(-.35,-12,6)); lamp('AREA',-6,-6,14,1500,(.42,.5,1),9,(0,20,2)); fog(.0042,(0,70,10),(150,150,26)); sky((.05,.02,.10),(.42,.10,.10),(1,.32,.08),.8); clouds((1.0,.30,.10),(.16,.04,.10),.47,.7); lamp('AREA',2,4,5,900,(.55,.6,1),7,(-1,20,3)); cam((2.9,2.5,1.25),(-.3,30,7.2),24)
if n=='lift':    # разрез дома: лифт застрял между этажами
    co,wl,wl2,st,dk,cab,rl=mat('#6f7480',.9,0,2),mat('#7a8f8c',.9,0,3),mat('#9a8468',.9,0,3),mat('#8a9098',.35,0,0,.8),mat('#1b2029',.8),mat('#8a5a34',.55,0,5),mat('#c9a04a',.35,0,0,.9)
    box(0,2.6,0,14,.2,30,wl)
    for z in(-7.4,-3.7,0,3.7,7.4):
        for s in(-1,1): box(s*4.3,.6,z-1.85,5.2,3.9,.32,co)
    for s in(-1,1): box(s*1.72,.6,0,.18,3.9,30,co); [box(s*1.55,1.3,0,.09,.12,30,st)]; [box(s*1.6,1.3,-14+i*1.05,.22,.3,.05,st) for i in range(28)]
    zc=-.75; box(0,.9,zc-1.28,2.8,2.6,.14,st); box(0,.9,zc+1.42,2.8,2.6,.16,st); box(0,2.15,zc,2.8,.08,2.6,cab); [box(s*1.36,.9,zc,.08,2.6,2.6,cab) for s in(-1,1)]; [box(-1.05+i*.7,2.1,zc,.03,.04,2.5,rl) for i in range(4)]; wire([(-1.25,2.0,zc-.3),(1.25,2.0,zc-.3)],rl,.03); box(1.15,2.05,zc+.1,.22,.05,.75,st); [ball((1.15,2.01,zc+.35-i*.14),.035,mat('#e8e0c8',.4),10) for i in range(5)]
    [wire([(x,.9,zc+1.5),(x,.9,15)],mat('#15171c',.5),.035) for x in(-.3,-.1,.1,.3)]; box(0,-.35,zc-1.28,2.8,.05,.3,rl); box(0,-.35,zc+1.42,2.8,.05,.3,rl); box(0,.9,zc+1.65,1.1,.5,.3,dk); wire([(0,.9,zc-1.35),(.2,.9,zc-3.2),(-.1,.9,-12)],mat('#15171c'),.03)
    for z in(-7.4,-3.7,0,3.7,7.4):
        z+=.35
        for s in(-1,1): 
            box(s*2.0,1.4,z-.55,.12,1.3,2.3,mat('#4c5560',.4,0,0,.6)); box(s*4.9,2.35,z+.1,1.5,.1,1.6,mat('#2a4a7a',.2,.55)); box(s*4.9,2.28,z+.1,.07,.12,1.6,wl); box(s*4.9,2.28,z+.1,1.5,.12,.07,wl); box(s*3.2,2.3,z-.6,.8,.12,2.1,wl2)
            if (z*7+s*3)%5<3: box(s*4.4,1.3,z-1.2,1.5,.8,.09,cab); [box(s*4.4+d,1.3,z-1.45,.07,.7,.5,dk) for d in(-.65,.65)]; box(s*4.4,1.4,z-.85,.62,.07,.45,dk)
            else: box(s*4.7,1.8,z-1.0,1.2,.5,1.3,mat('#3f5a48',.8)); cyl(s*3.7,1.5,z-1.45,.2,.45,wl2); [mesh([(s*3.7,1.5,z-1.25),(s*3.7+cos(a)*.3,1.5+sin(a)*.2,z-.8),(s*3.7+cos(a)*.55,1.5+sin(a)*.3,z-.6),(s*3.7+cos(a)*.2,1.5+sin(a)*.32,z-.85)],[(0,1,2,3)],mat('#2f6a48',.7)) for a in [i*.8 for i in range(8)]]
    lamp('POINT',.05,.3,zc+.25,120,(1,.55,.2),.07); [lamp('AREA',s*4.6,1.9,z+.45,46,(.32,.5,1),1.3,(s*2.6,-.5,z-1.4)) for s in(-1,1) for z in(-3.35,.35,4.05)]; lamp('AREA',-5,-7,6,900,(.35,.5,1),6,(0,1,0)); lamp('AREA',5,-6,-9,240,(.3,.42,.9),6,(0,1,-3)); lamp('SPOT',0,.9,14,1500,(.5,.7,1),.2,(0,.9,0),24); fog(.018,(0,.6,0),(3.2,3.4,30)); sky((.01,.014,.03),(.01,.014,.03),(.01,.014,.03),1); cam((0,-7.4,-.1),(0,1,-.15),25)
if n=='kuhnya':  # кухня, третий день без света
    wl,til,fl,wd,wh,mt,dk,gl=mat('#5f8a86',.9,0,2),mat('#d8d2bf',.35),mat('#8a6a4a',.55,0,4),mat('#a8703c',.6,0,5),mat('#e6e2d6',.4),mat('#b8bec4',.25,0,0,.9),mat('#22262e',.6),mat('#9fd0e0',.1)
    box(0,2.4,-.05,6,7,.1,fl); [box(-3+i*.42,2.4,.003,.012,7,.004,dk,bev=0) for i in range(15)]; box(0,4.9,1.5,6,.1,3.1,wl); box(-2.4,2.4,1.5,.1,7,3.1,wl); box(2.55,2.4,1.5,.1,7,3.1,wl); [box(-1.2+i*.31,4.83,1.02+j*.31,.295,.04,.295,til,bev=.012) for i in range(12) for j in range(2)]
    box(0,2.4,3.05,6,7,.1,mat('#8f8a7c',.95,0,2)); box(1.75,4.62,2.15,.75,.5,.95,mat('#3f6f78',.5)); box(-.75,4.62,2.15,.6,.5,.95,mat('#3f6f78',.5))
    box(.55,4.86,2.05,1.7,.06,1.35,mat('#0c1a3a',.2,.5)); [box(.55+a,4.78,2.05+b,c,.12,d,wh) for a,b,c,d in((0,.7,1.9,.1),(0,-.7,1.95,.12),(-.9,0,.1,1.45),(.9,0,.1,1.45),(0,0,.07,1.4))]; [box(.0+i*.27,4.835,1.55+h/2,.2,.02,h,mat('#070d1c')) for i,h in enumerate((.35,.55,.42,.7,.3))]; ball((1.0,4.82,2.45),.1,mat('#dfe9ff',.5,4),20,(1,.2,1))
    box(.75,4.5,.45,3.4,.75,.9,wh); [(box(-.72+i*.62,4.11,.44,.58,.04,.78,mat('#3f6f78',.5)),box(-.52+i*.62,4.07,.62,.03,.04,.16,mt)) for i in range(5)]; box(.75,4.47,.93,3.5,.85,.06,wd); box(.6,4.45,.955,.9,.55,.03,mt); box(.6,4.45,.93,.75,.42,.06,dk); cyl(.6,4.72,1.12,.025,.35,mt); wire([(.6,4.72,1.28),(.6,4.66,1.37),(.6,4.5,1.38),(.6,4.42,1.3)],mt,.024); cyl(.48,4.72,1.05,.03,.09,mt,0,1.2)
    for i in range(5): cyl(.35+.012*i,4.4,.97+i*.03,.16,.02,wh); 
    cyl(1.5,4.45,1.07,.13,.22,mat('#b8452e',.35)); cyl(1.9,4.5,1.02,.16,.12,dk); [cyl(-.45+i*.16,4.55,1.1,.055,.28,gl) for i in range(3)]
    box(-1.75,4.35,1.0,.95,.85,2.0,wh,bev=.05); box(-1.75,3.93,1.38,.9,.04,1.18,dk); [box(-1.75,4.02,1.05+i*.3,.82,.3,.02,mt) for i in range(3)]; box(-1.18,3.55,1.38,.05,.8,1.2,wh,.32,bev=.04); [cyl(-1.95+i*.2,3.98,1.16+.3*(i%2),.06,.2,mat(c,.5)) for i,c in enumerate(('#c94a34','#5a9a4a','#d8b040','#7a4a8a'))]; box(-1.75,3.9,.45,.9,.05,.7,wh); box(-1.75,3.86,.7,.3,.03,.04,mt); ball((-1.55,3.35,.006),.62,mat('#6fa8c4',.03,0,0,.2),32,(1.15,.62,.012))
    ty=2.15; box(.45,ty,.78,2.3,1.15,.07,wd,bev=.02); [cyl(.45+a,ty+b,.38,.045,.76,wd) for a in(-1,1) for b in(-.45,.45)]
    cx,cy=1.05,1.95; cyl(cx,cy,.83,.13,.03,mt); cyl(cx,cy,.95,.045,.22,mat('#f4ead0',.5,.25)); ball((cx,cy,1.115),.028,mat('#ffc04a',.5,60),16,(1,1,2.2)); lamp('POINT',cx,cy-.03,1.22,62,(1,.55,.2),.03)
    [cyl(-.25+i*.2,ty+.2,.99,.075,.34,gl) for i in range(2)]; cyl(-.25,ty+.2,1.19,.03,.06,mat('#2f6ac0')); box(.3,1.85,.825,.12,.25,.018,dk,.3); box(.6,2.4,.88,.36,.14,.14,mat('#b03a2a',.5),.2); cyl(.87,2.38,.98,.006,.4,mt); [cyl(.62+i*.09,2.32,.88,.035,.02,mt,1.57) for i in range(1)]; cyl(.2,2.35,.88,.11,.14,wh)
    cyl(.4,3.0,2.92,.015,.6,dk); mesh([(.4+cos(a*pi/12)*r,3.0+sin(a*pi/12)*r,z) for r,z in((.05,2.62),(.3,2.4)) for a in range(24)],[(a,(a+1)%24,24+(a+1)%24,24+a) for a in range(24)],mat('#c9803a',.6)); ball((.4,3.0,2.42),.07,mat('#5a5a5a',.1),16)
    lamp('AREA',.55,4.6,2.2,80,(.32,.5,1),1.4,(0,1.4,.6)); lamp('AREA',-1.4,-.3,2.8,60,(.35,.5,1),2,(0,3,1)); fog(.03,(0,2,1.5),(5,6,3.2)); sky((.02,.03,.06),(.02,.03,.06),(.02,.03,.06),1); cam((.25,-.55,1.5),(.05,3.6,1.2),19)
if n=='krysha':  # крыша, Алматы без света, Млечный путь
    ro,br,mt,co=mat('#4a4c56',.8,0,3),mat('#7a4a3a',.9,0,5),mat('#7d858f',.35,0,0,.8),mat('#5a606c',.9,0,1.5); box(0,1.6,-.1,12,7,.2,ro); box(0,5.1,.28,12,.25,.75,co); box(0,5.1,.68,12.2,.36,.07,mt); [box(-5+i*.95,1.6,.01,.03,7,.02,co) for i in range(12)]
    box(-2.35,3.7,.85,.8,.7,1.7,br); box(-2.35,3.7,1.75,.95,.85,.12,co); [cyl(-2.5+i*.32,3.7,2.0,.09,.45,mt) for i in range(2)]; cyl(2.3,3.9,1.7,.03,3.4,mt); [box(2.3,3.9,3.3-i*.3,1.3-i*.2,.03,.03,mt) for i in range(4)]; wire([(2.3,3.9,2.4),(-.5,4.6,1.2),(-2.3,3.8,1.75)],mat('#15171c'),.012)
    dots([(U(-5.5,5.5),-1.6+R()**1.3*6.4,.003,.4+R()**5*2.2) for i in range(16000)],mat('#454955',.95),.0042); wt=mat('#0c1220',.03,0,0,.0)
    for x,y,a in((-1.1,1.0,.62),(1.9,2.3,.8),(-3.1,2.2,.5),(.5,3.7,.45)): P=[(x+cos(t*.1745)*a*(1+.35*NZ.noise(Vector((cos(t*.1745)*1.3+x,sin(t*.1745)*1.3,y)))),y+sin(t*.1745)*a*.62*(1+.35*NZ.noise(Vector((cos(t*.1745)*1.3,sin(t*.1745)*1.3+x,y)))),.006) for t in range(36)]; mesh(P,[tuple(range(36))],wt)
    for x,y,h in((3.6,3.2,.7),(3.95,3.3,.5),(-3.7,1.9,.6)): cyl(x,y,h/2,.12,h,mt); cyl(x,y,h+.06,.2,.05,mt); cyl(x,y,.03,.2,.06,co)
    box(3.75,4.55,.6,1.5,.9,1.2,co); box(3.75,4.06,.6,.8,.05,.95,mat('#3a4a42',.5)); [box(3.75+k*.3,4.03,.6,.02,.02,.9,mt) for k in(-1,1)]; box(3.75,4.55,1.24,1.7,1.1,.08,mt)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.5,location=(-1.15,4.7,1.55),segments=28,ring_count=14); o=bpy.context.object; o.scale=(1,.28,1); o.rotation_euler=(.5,0,.3); o.data.materials.append(mat('#b8bcc6',.5)); cyl(-1.15,4.85,1.1,.03,.9,mt); wire([(-1.15,4.6,1.5),(-1.3,4.2,1.75)],mt,.014)
    [wire([(x,1.2+k*.5,.03+.012*sin(k*1.7)) for k in range(8)]+[(x+.3,5,.7)],mat('#15171c',.6),.014) for x in(-.55,2.7)]; [box(-5+i*.6,5.1,.735,.02,.4,.02,co) for i in range(18)]; g1=tuft(vary('#22281a','#7a7a48'),22,.3,.08); [put(g1,U(-5,5),4.9-R()*.12,.0,U(.5,1.1)) for i in range(46)]
    WN=[]
    for i in range(330):
        y=11+R()**1.3*95; x=U(-1,1)*(7+y*.62); w=U(2.2,4.6); h=U(1.5,5.5)*(1+(R()>.88)*1.6)-7+y*.028; h=min(h,2.2+y*.004) if abs(x)<4+y*.22 else h; bx=box(x,y,(h-9)/2,w,U(2,4),h+9,mat(random.choice(('#3a4358','#465069','#50566a','#3a4a5e')),.9)); 
        if y<48: [WN.append((x-w/2+.35+k*.6,y-2.06,h-.6-j*.75)) for k in range(int(w/.6)) for j in range(9) if R()>.1]
    v=[];f=[]
    for X,Y,Z in WN: k=len(v); v+=[(X-.15,Y,Z-.2),(X+.15,Y,Z-.2),(X+.15,Y,Z+.2),(X-.15,Y,Z+.2)]; f.append((k,k+1,k+2,k+3))
    mesh(v,f,mat('#1c2a48',.12))
    land(-110,110,92,200,330,lambda x,y: (13+ridge(x,y,.019,9,5)*15+7*abs(sin(x*.045+1)))*exp(-((y-148)/27)**2)-5+1.2*ridge(x,y,.09,6,2),slope((.07,.08,.13),(.02,.035,.05),(.66,.76,1),17,5)); [tree(random.choice(('ash0','oak0','pine0','aspen0')),x,y,-7+y*.028-3,U(5,9),(.5,.65,.6)) for x,y in [(U(-1,1)*(8+i*.5),13+i*.55) for i in range(90)]]
    lamp('SUN',0,0,9,2.4,(.45,.6,1),.05,(-5,7,-4)); lamp('AREA',2,-2,6,260,(.4,.55,1),4,(0,3,0)); lamp('POINT',.9,2.35,.5,34,(1,.6,.25),.08); fog(.0036,(0,70,5),(200,120,24)); sky((.008,.014,.05),(.02,.04,.12),(.06,.09,.2),1,2.4); cam((.1,-2.1,1.7),(.1,10,3.0),16)
if n=='mimo':    # 2012: облако с Солнца проходит мимо Земли
    earth(); P=[];Q=[]
    for i in range(16000): t=R(); s=random.gauss(0,1); g=random.gauss(0,1); w=2.6+2.4*t; x=-34+t*70; P.append((-34+t*120+s,-13+t*66+g*w*.7,9.5+t*7+s*w*1.5+2.6*sin(t*11+s*2)+g,.3+R()**4*3)); 
    dots(P[:11000],mat('#ff7a1c',.5,2.6),.05); dots(P[11000:],mat('#ffb85a',.5,5),.05)
    s=(-37,-6,14); ball(s,9,mat('#ff8a20',.5,2.6),48)
    lamp('SUN',0,0,0,3.2,(1,.75,.5),.02,(3,.6,-.9)); lamp('AREA',14,-20,14,900,(.35,.55,1),10,(0,0,0)); sky((.001,.002,.006),(.001,.003,.01),(.002,.005,.02),1,3); cam((3,-42,13),(-1.5,0,3.6),17)
import time; print('ПОСТРОЕНО',round(time.process_time()),'c, объектов',len(bpy.data.objects),flush=True); K=float(os.environ.get('K','1')); sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=int(os.environ.get('SM','40')); sc.cycles.use_denoising=True; sc.cycles.max_bounces=5; sc.cycles.transparent_max_bounces=28; sc.cycles.volume_bounces=0; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('TH','2')); sc.render.resolution_x=int(1080*K); sc.render.resolution_y=int(1920*K); sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(os.environ.get('EX','0'))
sc.render.image_settings.file_format='PNG'; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
if os.environ.get('Z'):   # глубина: 1/z в 16 бит — для облёта 2,5D
    m=bpy.data.materials.new('z'); m.use_nodes=True; N=m.node_tree; N.nodes.clear(); o=N.nodes.new('ShaderNodeOutputMaterial'); e=N.nodes.new('ShaderNodeEmission'); c=N.nodes.new('ShaderNodeCameraData'); d=N.nodes.new('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[0].default_value=1; N.links.new(c.outputs['View Z Depth'],d.inputs[1]); N.links.new(d.outputs[0],e.inputs[0]); N.links.new(e.outputs[0],o.inputs[0]); [setattr(q,'hide_render',True) for q in bpy.data.objects if q.type=='MESH' and any(x and x.name[0] in 'gf' for x in q.data.materials)]
    sc.view_layers[0].material_override=m; sc.world.node_tree.nodes['Background'].inputs[1].default_value=0; sc.cycles.samples=1; sc.cycles.use_denoising=False; sc.view_settings.view_transform='Raw'; sc.view_settings.look='None'; sc.view_settings.exposure=0; sc.render.image_settings.color_depth='16'; sc.render.filepath=out[:-4]+'_z.png'; bpy.ops.render.render(write_still=True)

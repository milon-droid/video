# Каменщик: собирает здание в один меш из деталей (коробки, выдавленные контуры, тела вращения). Метры.
import sys,os; HD=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HD,HD+'/../p4v43/src']
import bpy,math,random,numpy as np; from mathutils import Vector,Matrix; import world as w
from world import M,flat,pbr,link
def ark(wd,h,n=10,ost=0): # арка: прямоугольник + полукруг (или стрельчатая/килевидная при ost)
    r=wd/2; P=[(-r,0),(r,0)]
    for i in range(n+1):
        a=math.pi*i/n; x,y=r*math.cos(a),r*math.sin(a); y+=ost*r*(1-abs(x)/r)**2.2; P.append((x,h-r+y))
    return P
class Dom:
    def __init__(s): s.v=[]; s.f=[]; s.m=[]; s.uv=[]; s.mats=[]; s.T=Matrix()
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s,V,F,m,uv=None):
        b=len(s.v); s.v+=[tuple(s.T@Vector(p)) for p in V]; k=s.mi(m); s.f+=[tuple(b+i for i in q) for q in F]; s.m+=[k]*len(F); s.uv+=uv or [(0,0)]*len(V)
    def box(s,m,x0,x1,y0,y1,z0,z1): s.add([(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
    def extr(s,m,P,y0,y1,x=0,z=0): # контур в плоскости XZ, толщина по Y (y0 — к зрителю)
        n=len(P); V=[(x+a,y0,z+b) for a,b in P]+[(x+a,y1,z+b) for a,b in P]; s.add(V,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)],m)
    def ramka(s,m,P,t,y0,y1,x=0,z=0): # наличник: рамка вокруг контура
        c=np.mean(P,0); Q=[]
        n=len(P)
        for i in range(n):
            a,b,d=np.array(P[i-1]),np.array(P[i]),np.array(P[(i+1)%n]); e=(b-a)/(np.linalg.norm(b-a)+1e-9); g=(d-b)/(np.linalg.norm(d-b)+1e-9); q=e-g; q=np.array([e[1]+g[1],-e[0]-g[0]]); q/=np.linalg.norm(q)+1e-9; Q.append(tuple(b+q*t))
        V=[(x+a,y0,z+b) for a,b in P]+[(x+a,y0,z+b) for a,b in Q]+[(x+a,y1,z+b) for a,b in P]+[(x+a,y1,z+b) for a,b in Q]
        s.add(V,sum([[(i,(i+1)%n,(i+1)%n+n,i+n),(i+n,(i+1)%n+n,(i+1)%n+3*n,i+3*n),(i,i+2*n,(i+1)%n+2*n,(i+1)%n)] for i in range(n)],[]),m)
    def tochen(s,m,pr,n=32,x=0,y=0,a0=0.,smooth=True,uvk=(1,1)): # тело вращения: профиль [(r,z)]; n граней
        V=[];U=[]; l=0
        for j,(r,z) in enumerate(pr):
            if j: l+=math.hypot(r-pr[j-1][0],z-pr[j-1][1])
            for i in range(n+1): a=a0+2*math.pi*i/n; V.append((x+r*math.cos(a),y+r*math.sin(a),z)); U.append((i/n*uvk[0],l*uvk[1]))
        s.add(V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(len(pr)-1) for i in range(n)],m,U)
    def dom(s,name,smooth=(),loc=(0,0,0),rot=0):
        o=w.mesh(name,s.v,s.f,None,s.uv); [o.data.materials.append(m) for m in s.mats]; o.data.polygons.foreach_set('material_index',s.m); sm=[s.mats.index(q) for q in smooth if q in s.mats]
        if sm: o.data.polygons.foreach_set('use_smooth',[q in sm for q in s.m])
        o.location=loc; o.rotation_euler[2]=rot; return o
def okno_mat(name,svet,c=(1.,.55,.20),tem=.25): # стекло: светится неровно, к углам темнее; без света — тёмное и блестит
    q=M(name); g=q.n('ShaderNodeNewGeometry'); isl=g.outputs['Random Per Island']; n=q.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':1.3,'Detail':2.}).outputs[0]; k=q.n('ShaderNodeMath',{0:isl,1:q.ramp(n,.3,.7,(.55,)*3+(1,))},operation='MULTIPLY').outputs[0]
    on=q.n('ShaderNodeMath',{0:isl,1:tem},operation='GREATER_THAN').outputs[0]; e=q.n('ShaderNodeMath',{0:on,1:q.n('ShaderNodeMapRange',{0:k,3:.45*svet,4:1.35*svet}).outputs[0]},operation='MULTIPLY').outputs[0]
    q.set(Base_Color=(.012,.016,.022,1),Roughness=.07,Emission_Color=(*c,1),Emission_Strength=e if svet else 0.); return q.m
def cheshuya(name,C,N=26,H=2.4): # пёстрая чешуя куполов: ромбы четырёх цветов с фаской
    q=M(name); uv=q.n('ShaderNodeUVMap').outputs[0]; x=q.n('ShaderNodeSeparateXYZ',{0:uv}).outputs; mt=lambda op,a,b=0.: q.n('ShaderNodeMath',{0:a,1:b},operation=op).outputs[0]
    u=mt('MULTIPLY',x[0],float(N)); v=mt('MULTIPLY',x[1],H); a=mt('ADD',u,v); b=mt('SUBTRACT',u,v); fa,fb=mt('FLOOR',a),mt('FLOOR',b); wn=q.n('ShaderNodeTexWhiteNoise',{'Vector':q.n('ShaderNodeCombineXYZ',{0:mt('MODULO',mt('ADD',fa,400.),4.),1:mt('MODULO',mt('ADD',fb,400.),3.)}).outputs[0]},noise_dimensions='3D').outputs[0]
    r=q.n('ShaderNodeValToRGB',{0:wn}); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements; e[0].color=(*C[0],1); e[1].position=1/len(C); e[1].color=(*C[1],1)
    for i in range(2,len(C)): k=e.new(i/len(C)); k.color=(*C[i],1)
    d=mt('MULTIPLY',mt('FRACT',a),mt('FRACT',b)); gr=q.ramp(d,.0,.10,(.25,.25,.25,1)); bm=q.n('ShaderNodeBump',{'Height':d,'Strength':.7,'Distance':.05}); q.set(Base_Color=q.mix(1.,r.outputs[0],gr,'MULTIPLY'),Roughness=.32,Normal=bm.outputs[0]); q.b.inputs['Coat Weight'].default_value=.5; return q.m
ZOL=lambda: bpy.data.materials.get('zoloto') or M('zoloto').set(Base_Color=(1.,.62,.18,1),Metallic=1.,Roughness=.16).m
def stena(name,c,sc=.5,bump=.25,tex='yellow_plaster_02',gr=.35): # окрашенная штукатурка: родной рельеф + подтёки
    q=M(name); g=q.n('ShaderNodeNewGeometry'); mp=q.n('ShaderNodeMapping',{'Vector':g.outputs['Position'],'Scale':(sc,)*3}); T=lambda k,d: q.n('ShaderNodeTexImage',{'Vector':mp.outputs[0]},image=w.img(f'{w.PH}/tex/{tex}/{k}.jpg',d),projection='BOX',projection_blend=.2).outputs[0]
    h=T('Displacement',1); st=q.n('ShaderNodeTexNoise',{'Vector':q.n('ShaderNodeMapping',{'Vector':g.outputs['Position'],'Scale':(1.6,1.6,.16)}).outputs[0],'Detail':6.}).outputs[0]; q.set(Base_Color=q.mix(q.ramp(st,.42,.72,(0,0,0,1),(gr,)*3+(1,)),(*c,1),(*[k*.42 for k in c],1)),Roughness=.75,Normal=q.n('ShaderNodeBump',{'Height':h,'Strength':bump,'Distance':.02}).outputs[0]); return q.m
def gorod(n=2600,svet=1,x=(-2600,2600),y=(300,5200),z=-330,seed=4): # огни города внизу
    r=np.random.default_rng(seed); V=[];F=[];m=[]
    for i in range(n):
        if i%3: X=round(r.uniform(*x)/130)*130+r.normal(0,5); Y=r.uniform(*y)
        else: X=r.uniform(*x); Y=round(r.uniform(*y)/170)*170+r.normal(0,5)
        s=r.uniform(.9,2.3)*(1+Y/2500); b=len(V); Z=z+r.uniform(4,26); V+=[(X-s,Y,Z-s*.6),(X+s,Y,Z-s*.6),(X+s,Y,Z+s*.6),(X-s,Y,Z+s*.6)]; F.append((b,b+1,b+2,b+3)); m.append(int(r.choice(3,p=[.66,.24,.10])))
    if not svet: k=[i for i in range(len(F)) if r.random()<.05]; F=[F[i] for i in k]; m=[m[i] for i in k]
    o=w.mesh('gorod',V,F); [o.data.materials.append(flat('og%d'%i,c,.5,0,e)) for i,(c,e) in enumerate((((1,.55,.2),14),((.8,.9,1),12),((1,.2,.12),10)))]; o.data.polygons.foreach_set('material_index',m); o.visible_diffuse=o.visible_glossy=False; return o
def tekst(t,h,m,loc,rot=(math.pi/2,0,0),font='Inter-ExtraBold.otf',ext=.06):
    c=bpy.data.curves.new('t','FONT'); c.body=t; c.size=h; c.extrude=ext; c.align_x='CENTER'; c.font=bpy.data.fonts.load(os.path.abspath(HD+'/../../../../fonts/'+font),check_existing=True); c.materials.append(m); o=link(bpy.data.objects.new('t',c)); o.location=loc; o.rotation_euler=rot; return o
def lyudi_na(P,pers,kadr=0): # прохожие из готовых файлов: [(имя,x,y,угол)]
    for n,x,y,a in P:
        f=f'{pers}/{n}.blend'
        if not os.path.exists(f): print('НЕТ человека',n); continue
        with bpy.data.libraries.load(f) as (q,b): b.objects=q.objects
        r=None
        for o in b.objects: link(o); r=o if o.type=='ARMATURE' else r
        bpy.context.scene.frame_set(kadr); z=r.location.z; r.animation_data_clear() if 0 else None; e=link(bpy.data.objects.new('mesto',None)); e.location=(x,y,0); e.rotation_euler[2]=a
        L=r.matrix_world.copy(); r.parent=e; r.matrix_parent_inverse=Matrix.Rotation(-L.to_euler().z,4,'Z')@Matrix.Translation((-L.translation.x,-L.translation.y,-(.13 if L.translation.z>.1 else 0)))

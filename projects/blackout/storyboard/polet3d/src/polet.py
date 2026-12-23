# Пролёт с руганью водителей в стиле раскадровки p4v43 (Blender Cycles). blender -b --python polet.py -- <кадр 1–8> <out.png> [pct] [samples]
# Перекрёсток: зебра y=0, пересечение y 3.4…20.6. Водители — объёмные фигуры figs3d.mjs (форма), материалы и свет — как в тех 13 кадрах, без обводки.
import sys,os,json; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H+'/../../p4v43/src'); from world import *
import world as w
FG=os.environ.get('FIGS','/tmp/claude-0/s/539531042971/scratchpad/p3'); FACE=H+'/../../../remotion/public/d3'; Y1,Y2=3.4,20.6
def fmat(name,part,fid,look):
    k=part['kind']; q=M(name); A=lambda n:q.n('ShaderNodeAttribute',attribute_name=n).outputs; lp=A('lp')[1]; sx=q.n('ShaderNodeSeparateXYZ',{0:lp}).outputs; col=(*[c**2.2 for c in part['col']],1); c2=(*[c**2.2 for c in part['col2']],1)
    mt=lambda op,a,b=0,c=0: q.n('ShaderNodeMath',{0:a,1:b,2:c},operation=op).outputs[0]
    skin=abs(part['col'][0]-int(look['skin'][1:3],16)/255)<.01 and abs(part['col'][2]-int(look['skin'][5:7],16)/255)<.01
    if k==1: # голова: наше нарисованное лицо поверх кожи
        uv=q.n('ShaderNodeCombineXYZ',{0:mt('MULTIPLY_ADD',sx[0],1/260,.5),1:mt('MULTIPLY_ADD',sx[1],1/260,.5)}).outputs[0]; t=q.n('ShaderNodeTexImage',{'Vector':uv},image=img(f'{FACE}/F{fid}.png'),extension='CLIP'); f=mt('MULTIPLY',t.outputs[1],mt('GREATER_THAN',sx[2],20)); base=q.mix(f,col,t.outputs[0]); q.set(Base_Color=base,Roughness=.52,Subsurface_Weight=.12,Subsurface_Scale=.012); q.b.inputs['Specular IOR Level'].default_value=.35
    elif k==3: # волосы: пряди фактурой, край по форме стрижки
        cut=part['cut']; an=mt('ARCTAN2',sx[0],sx[2]); st=q.n('ShaderNodeTexNoise',{'Vector':q.n('ShaderNodeCombineXYZ',{0:mt('MULTIPLY',an,9. if cut else 14.),1:mt('MULTIPLY',sx[1],.012)}).outputs[0],'Scale':2.2,'Detail':4.}).outputs[0]; b=q.n('ShaderNodeBump',{'Height':st,'Strength':.55,'Distance':.012}); q.set(Base_Color=q.mix(q.ramp(st,.35,.75),(*[x*.55 for x in col[:3]],1),q.mix(.35,col,c2)),Roughness=.42,Normal=b.outputs[0],Alpha=mt('GREATER_THAN',A('lim')[2],0)); q.b.inputs['Specular IOR Level'].default_value=.45
    elif skin: q.set(Base_Color=col,Roughness=.52,Subsurface_Weight=.12,Subsurface_Scale=.012); q.b.inputs['Specular IOR Level'].default_value=.35
    else: # ткань; у куртки — полоса кофты и стёжка
        c=col; nz=q.n('ShaderNodeTexNoise',{'Vector':lp,'Scale':.16,'Detail':3.}).outputs[0]; h=nz
        if k==2: fr=mt('MULTIPLY',mt('LESS_THAN',mt('ABSOLUTE',mt('ADD',sx[0],3)),32),mt('GREATER_THAN',sx[2],0)); c=q.mix(fr,col,c2); sv=mt('ABSOLUTE',mt('SUBTRACT',mt('FRACT',mt('DIVIDE',sx[1],62)),.5)); h=q.mix(fr,q.ramp(sv,.5,.38),nz)
        q.set(Base_Color=q.mix(.12,c,nz,'MULTIPLY'),Roughness=.66,Normal=q.n('ShaderNodeBump',{'Height':h,'Strength':.5 if k==2 else .12,'Distance':.02 if k==2 else .003}).outputs[0]); q.b.inputs['Specular IOR Level'].default_value=.28; q.b.inputs['Sheen Weight'].default_value=.25
    return q.m
def lims(l,cut):
    a=np.arctan2(l[:,0],l[:,2]); A=np.abs(a); ss=lambda p,q:(lambda u:u*u*(3-2*u))(np.clip((A-p)/(q-p),0,1)); mx=lambda x,y,k:x*(1-k)+y*k
    lim=np.where(A<.95,74+8*np.cos(a*3),mx(74,-28,ss(.95,1.25))) if cut<.5 else np.where(A<.9,66+10*np.sin(a*9),mx(66,-34,ss(.9,1.2))) if cut<1.5 else np.where(A<.74,52+2*np.sin(a*22),mx(52,-112,ss(.74,.86)))
    return l[:,1]-lim
def driver(f,car,mouth='3'):
    d=json.load(open(f'{FG}/{f}.json'))
    for i,p in enumerate(d['parts']):
        v=np.array(p['v']).reshape(-1,3); l=np.array(p['l']).reshape(-1,3); fc=np.array(p['f']).reshape(-1,3); o=mesh(f'{f}{i}',v.tolist(),fc.tolist(),fmat(f'{f}{i}',p,f"{d['id']}-{mouth}",d['look']),None,True); me=o.data
        a=me.attributes.new('lp','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',l.astype(np.float32).ravel())
        if p['kind']==3: a=me.attributes.new('lim','FLOAT','POINT'); a.data.foreach_set('value',lims(l,p['cut']).astype(np.float32)); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.004
        o.parent=car
SEAT={'fA':('drvA',.03,-.335,-.22),'fB':('drvB',.03,-.365,-.22),'fW':('drvW',.03,-.345,-.18)} # фигура, y, z, доворот к капоту
def driver2(f,car):
    """водитель как герои 13 кадров: рисунок серии, надутый в объём; сидит за дверью, рука у проёма"""
    n,y,z,r=SEAT[f]; o=hero(n,.43,y,1.57,rot=math.pi/2+r,z=z,zcut=.86,depth=.12,flip=True); o.parent=car; return o
def openwin(o):
    """опустить стекло водителя: убрать грани переднего левого окна"""
    import bmesh
    o.data=o.data.copy(); gi=[i for i,m in enumerate(o.data.materials) if m.name.startswith('Glass')]; b=bmesh.new(); b.from_mesh(o.data); D=[]
    for f in b.faces:
        c=f.calc_center_median()
        if f.material_index in gi and c.x>.56 and -.60<c.y<.235 and c.z>.84 and max(v.co.x for v in f.verts)-min(v.co.x for v in f.verts)<.24: D.append(f)
    bmesh.ops.delete(b,geom=D,context='FACES'); b.to_mesh(o.data); b.free()
WHITE=(.60,.61,.62); CRIM=(.40,.022,.028); BLUE=(.035,.10,.30)
def world_(leaves=500):
    street(y0=-50,y1=150,wet=1.15,leaves=leaves); K=('side','kerb','tree','leaf','lane','stop','house','lamp','c','pole')
    for o in list(bpy.context.scene.objects):
        n=o.name.split('.')[0]
        if n not in K or o.type not in('MESH','CURVE'): continue
        bb=[o.matrix_world@Vector(c) if o.location.length==0 else o.location+Matrix.Rotation(o.rotation_euler[2],3,'Z')@Vector(c) for c in o.bound_box]; a,b=min(q.y for q in bb),max(q.y for q in bb); m=(a+b)/2
        if n=='side' or (n=='house' and a<Y2+3 and b>Y1-3) or (n!='house' and Y1-.4<m<Y2+.4): bpy.data.objects.remove(o)
    sm=bpy.data.materials['side']; km=bpy.data.materials['kerb']; hs=[d for k,d in w._lib.items() if k in('khr','sov')]
    for s in(-1,1):
        for a,b in((-110,Y1),(Y2,450)): box(*sorted((s*(RW+.22),s*(RW+90))),a,b,-.2,.13,sm,'side')
        for y in(Y1,Y2):
            for i in range(24): box(*sorted((s*(RW+.2+i*2),s*(RW+2.19+i*2))),y-.1,y+.1,-.2,.165,km,'kerb',.015)
        for i,(y,r) in enumerate(((Y1-17,math.pi/2),(Y2+17,-math.pi/2))):
            for j in range(2): d,dm=hs[(i+j)%2]; put(d,s*(RW+38+j*62),y,.1,r,1,'house')
    pm=bpy.data.materials['paint']; [rect(x,x+.5,22.2,26.,.0012,pm,'zebra') for x in np.arange(-RW+.35,RW-.5,1.)]
    for s in(-1,1): [rect(s*9.2-1.6,s*9.2+1.6,y,y+.5,.0012,pm,'zebra') for y in np.arange(Y1+.5,Y2-.5,1.)]
    sky(k=.36); moon(.11,(-6,-5,9)); fog(.0065,(-60,60,-45,200,-.5,20))
def cars(drv=True,skip=()):
    A=sedan(-3.6,9,math.pi/2,front=1,beam=240,col=WHITE); B=sedan(-.6,14.5,.06,front=1,beam=240,col=CRIM); C=sedan(3.4,10.4,math.pi-.10,tail=1,col=BLUE)
    if drv: 
        for c,f in((A,'fA'),(B,'fB'),(C,'fW')): openwin(c); (driver if os.environ.get('FIG')=='glad' else driver2)(f,c)
    G=[(.33,.33,.35),(.04,.05,.07),(.55,.55,.53),(.09,.15,.10),(.2,.2,.22)]; r=random.Random(3)
    for x,y,t,fr in((-8.6,6.3,1.5,1),(-9.5,9.4,1.6,1),(8.6,17.6,-1.55,1),(9.4,13.9,-1.6,1),(5.6,17.4,-1.2,1),(-5.2,16.6,1.9,0)): sedan(x,y,t,front=fr,tail=1-fr,beam=150,col=r.choice(G))
    for li,(x,fr) in enumerate(((-5.4,1),(-2.1,1),(2.0,0),(5.3,0))):
        y=29+li*1.3
        while y<115: sedan(x+r.uniform(-.2,.2),y,(0 if fr else math.pi)+r.uniform(-.04,.04),front=fr,tail=1-fr,beam=60 if y<45 else .01,col=r.choice(G)); y+=r.uniform(5.6,7)
    return A,B,C
def signal():
    st=flat('pole2',(.10,.11,.12),.45,.6); bk=flat('hs',(.02,.022,.025),.4); curve([(-RW-.9,-3.2,0,.11),(-RW-.9,-3.2,6.4,.09),(-RW+.2,-3.2,6.75,.07),(-.9,-3.2,6.85,.055)],1,st,'mast'); box(-1.62,-1.22,-3.42,-3.15,5.5,6.7,bk,'head',.05)
    for z,c in((6.42,(.10,.012,.01)),(6.1,(.11,.06,.008)),(5.78,(.008,.07,.03))): orb((-1.42,-3.42,z),.125,c,0,'lens')
    for z in(6.42,6.1,5.78): curve([(-1.42+.15*math.cos(a),-3.56,z+.15*math.sin(a)) for a in np.linspace(0,math.pi,12)],.018,bk,'hood')
CO=dict(exposure=.15)
def key(p,face,e=70,rim=150,side=1): # свет встречных фар на лицо + холодный кант сзади — как в кадре с таксистом
    p=Vector(p); f=Vector(face).normalized(); s=Vector((-f.y,f.x,0))*side; lamp('SPOT',p+f*2.6+s*1.6+Vector((0,0,.15)),p+Vector((0,0,.10)),e*2.6,WARM,.10,17,.9); lamp('AREA',p+f*1.6-s*1.8+Vector((0,0,.9)),p,9,COLD,1.); lamp('SPOT',p-f*2.2-s*1.6+Vector((0,0,1.5)),p+Vector((0,0,.05)),rim,COLD,.1,30,.8)
def p1(): world_(); cars(); signal(); cam((.7,-10.2,5.0),(-.35,12,3.9),27,(-1.4,-3.3,6),7); return dict(exposure=.7)
def p2(): world_(); cars(); lamp('AREA',(1,12.5,4),(-3,9,1),60,COLD,3); key((-3.45,9.75,1.12),(.2,1,0),40,90); cam((-2.2,13.6,1.6),(-3.42,9.2,1.02),46,(-3.3,9.6,1.1),3.2,.05); return dict(exposure=.35)
def p3(): world_(); cars(); key((-3.45,9.75,1.12),(.3,1,0),80,120); cam((-2.62,11.72,1.22),(-3.47,9.62,1.06),54,(-3.4,9.85,1.12),2.8,.03); return CO
def p4(): world_(); cars(); lamp('AREA',(1.6,8.2,3.2),(1.6,12,1),45,COLD,2.5); key((.12,14.4,1.12),(1,-.45,0),60,90); key((2.65,10.5,1.12),(-1,-.25,0),40,60); cam((1.75,10.7,1.34),(.55,14.6,1.06),29,(.1,14.2,1.1),4.,-.03); return dict(exposure=.35)
def p5(): world_(); cars(); key((.14,14.36,1.12),(1,-.25,0),70,120,-1); cam((2.0,13.42,1.22),(.06,14.34,1.06),54,(.2,14.3,1.12),2.8,-.03); return CO
def p6(): world_(); cars(); key((2.66,10.55,1.12),(-1,.2,0),75,120); cam((.78,11.55,1.20),(2.75,10.56,1.06),54,(2.6,10.55,1.12),2.8,.03); return CO
def p7(): world_(); cars(); key((2.66,10.55,1.12),(-1,.3,0),30,60); lamp('AREA',(-2,2,6),(1,11,1),260,COLD,4); cam((.7,3.9,3.3),(1.7,13.5,.95),30,(2.4,10,1),5.6,.02); return dict(exposure=.45)
def p8():
    world_(300); cars(drv=False)
    for n,x,y in(('alik_sw',-2.9,.9),('beka_sw',-1.35,-.6),('dias_sw',.15,.1),('alish_sw',1.6,1.0)): hero(n,x,y,rot=0.)
    t=sedan(1.45,-6.2,math.pi,front=1.3,tail=1.3,taxi=True,beam=700); lamp('AREA',(-3,-6,4.5),(-.6,.5,1),420,(.8,.88,1.),2.); lamp('SPOT',(2.2,-4.4,.9),(-.8,.5,1.),520,WARM,.1,46,.8); cam((-.1,-12.4,4.3),(-.1,4,1.45),34,(0,0,1),5.6); return dict(exposure=.4)
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; reset(); kw=globals()['p'+a[0]]()
    for o in bpy.context.scene.objects: # лампы-панели не отражаются в лужах белым ромбом
        if o.type=='LIGHT' and o.data.type=='AREA': o.visible_glossy=False
    render(a[1],int(a[2]) if len(a)>2 else 30,int(a[3]) if len(a)>3 else 24,**kw)

# Сцены серии в Blender под людей three.js: blender -b --python sc3.py -- <план> <кадры a-b[:шаг] | a,b | glb> <папка> [ширина] [сэмплы]
# eat ripple under — кухня с.1 · bus1 bus2 — салон · jet1 jet2 — истребитель над Алматы · start1 start2 — «Союз». Камера и тела — $S/kin/<план>.json (scripts/sceny.mjs dan)
import sys,os,json,time; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stroi import *; import render as R
S=os.environ['S']; A=sys.argv[sys.argv.index('--')+1:]; Q,FR,OUT=A[:3]; W=int(A[3]) if len(A)>3 else 576; SM=int(A[4]) if len(A)>4 else 8; pi=math.pi; ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(max(0,min(1,(x-a)/(b-a)))); L=lambda a,b,u:a+(b-a)*u; V3=lambda a,b,u:tuple(L(p,q,u) for p,q in zip(a,b))
w.reset(); s=bpy.context.scene; anim=[]; ZAS=[]; mist=(400,3000); EX=.35; K=None
def lofty(m,pr,n=24,name='l',**k): q=Dom(); q.tochen(m,pr,n); return q.dom(name,(m,),**k)
# ── кухня ──
def kuhnya():
    global ZAS,EX; import komnata as Kk; tx,ty,tz=Kk.komnata(1,1); [setattr(o,'visible_shadow',False) for o in s.objects if 'ceiling_lamp' in o.name]; la=w.lamp('POINT',(tx,ty+.05,1.90),e=54,col=(1,.74,.46),size=.11); w.lamp('AREA',(.3,-1.2,2.5),(0,.6,.9),20,(1,.80,.58),1.6); w.lamp('AREA',(1.92,.6,1.43),(1.8,.6,.8),5,(1,.85,.65),.5); w.lamp('AREA',(-.15,2.9,1.7),(-.15,0,1.),10,(.45,.62,1.),1.2)
    ZAS=[o for o in s.objects if o.type=='MESH' and (o.name.split('.')[0] in('stol','kleenka','dosh','doska','rubashka','ut','hol','hol2') or any(q in o.name for q in('jug_','wooden_bowl','food_apple')))]
    if Q=='ripple': # волны по бульону, стаканы подпрыгивают
        c=(tx+.02,ty+.22,tz+.002+.0905); N,Kk_=36,44; m=flat('bul2',(.52,.20,.035),.06); o=w.mesh('volny',[(0,0,0)]*(N*Kk_),[(j*N+i,j*N+(i+1)%N,(j+1)*N+(i+1)%N,(j+1)*N+i) for j in range(Kk_-1) for i in range(N)],m,None,True); o.location=c
        gr=flat('luk',(.12,.42,.06),.5); rr=random.Random(3); lk=[]
        for i in range(16): a,r=rr.uniform(0,6.28),rr.uniform(.01,.045); b=w.mesh('luk',[(.004*math.cos(q),.004*math.sin(q),z) for z in(0,.002) for q in np.arange(0,6.28,.785)],[tuple(range(8,16))]+[(k,(k+1)%8,(k+1)%8+8,k+8) for k in range(8)],gr); lk.append((b,a,r))
        h=lambda r,t: .0032*ss(0,.35,t)*math.sin(r*420-t*30)*math.exp(-r*9)*(.65+.35*math.sin(t*9.4))
        def f(t):
            co=np.zeros((N*Kk_,3),np.float32)
            for j in range(Kk_): r=.0005+.0535*j/(Kk_-1); a=np.arange(N)*2*pi/N; co[j*N:(j+1)*N]=np.stack([r*np.cos(a),r*np.sin(a),np.full(N,h(r,t))],-1)
            o.data.vertices.foreach_set('co',co.ravel()); o.data.update()
            for b,a,r in lk: b.location=(c[0]+r*math.cos(a+t*.1),c[1]+r*math.sin(a+t*.1),c[2]+h(r,t)+.0005)
        anim.append(f)
# ── салон автобуса ──
def avtobus_salon():
    global ZAS,EX; from komnata import list_,kart,TX,skrugl; EX=.2; X=1.24; H=2.28; Y0,Y1=-3.4,6.2; bl=flat('panel',(.70,.71,.72),.42); ser=flat('ser',(.32,.33,.36),.5); zh=flat('zhelt',(.95,.60,.02),.28); ch=flat('cher',(.02,.02,.024),.4); rez=flat('rez',(.012,.012,.014),.7); hr=flat('hr',(.7,.7,.72),.2,1.)
    pl=pbr('polb','rubber_tiles',1.4,(.55,.55,.62),.35,.5) if os.path.exists(w.PH+'/tex/rubber_tiles') else M('polb'); 
    if isinstance(pl,M): v=pl.n('ShaderNodeTexVoronoi',{'Vector':pl.n('ShaderNodeNewGeometry').outputs['Position'],'Scale':170.}).outputs[1]; pl.set(Base_Color=pl.mix(pl.ramp(v,.75,.85),(.052,.054,.068,1),(.20,.20,.24,1)),Roughness=.32); pl=pl.m
    w.rect(-X,X,Y0,Y1,0,pl,'pol'); D=Dom(); wz0,wz1=.92,1.86
    for sx in(-1,1):
        x=sx*X; a,b=(x,x+sx*.09) if sx>0 else (x+sx*.09,x); dv=[(-.55,.62)] if sx>0 else [] # дверь у валидатора
        D.box(bl,a,b,Y0,Y1,wz1,H-.12)
        for y0,y1 in ([(Y0,-.55),(.62,Y1)] if sx>0 else [(Y0,Y1)]): D.box(bl,a,b,y0,y1,0,wz0); D.box(ser,x-sx*.012 if sx>0 else x,x if sx>0 else x+.012,y0,y1,.02,.34)
        st=[-3.4,-1.95,-.55,.62,2.05,3.45,4.85,6.2]
        for y in st: D.box(ch,a,b,y-.045,y+.045,wz0,wz1)
        for i,(p,q) in enumerate(zip(st,st[1:])):
            if sx>0 and i==2: continue
            D.box(rez,x-.012,x+.012,p+.045,q-.045,wz0,wz0+.025); D.box(rez,x-.012,x+.012,p+.045,q-.045,wz1-.025,wz1); D.box(ch,x-.008,x+.02,p+.045,q-.045,1.56,1.585)
    for sx in(-1,1): D.extr(bl,[(sx*X,H-.12),(sx*(X-.16),H+.02),(sx*(X-.16),H+.08),(sx*(X+.09),H+.08),(sx*(X+.09),H-.12)][::sx],Y0,Y1)
    D.box(bl,-X,X,Y0,Y1,H+.02,H+.09); [D.box(ser,-.62+i*.62-.004,-.62+i*.62+.004,Y0,Y1,H+.012,H+.022) for i in range(3)]; [D.box(ser,-.95,.95,y-.004,y+.004,H+.012,H+.022) for y in np.arange(Y0,Y1,1.2)]; D.box(bl,-.45,.45,.9,1.9,H-.03,H+.02); [D.box(ch,-.36,.36,1.0+i*.09,1.03+i*.09,H-.034,H-.028) for i in range(9)]
    skrugl(D.dom('kuzov'),.006); sv=flat('lenta',(1.,.96,.88),.4,0,5.5); [w.box(sx*.86-.05,sx*.86+.05,y,y+1.2,H+.004,H+.02,sv,'lenta') for sx in(-1,1) for y in np.arange(Y0+.2,Y1-1,1.45)]
    gl=M('stb'); tr=gl.n('ShaderNodeBsdfTransparent',{'Color':(.62,.68,.72,1)}); gs=gl.n('ShaderNodeBsdfGlossy',{'Roughness':.02}); mx=gl.n('ShaderNodeMixShader',{0:.16}); gl.l(tr.outputs[0],mx.inputs[1]); gl.l(gs.outputs[0],mx.inputs[2]); gl.l(mx.outputs[0],next(n for n in gl.t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); [w.mesh('st',[(sx*(X+.004),Y0,wz0),(sx*(X+.004),Y1,wz0),(sx*(X+.004),Y1,wz1),(sx*(X+.004),Y0,wz1)],[(0,1,2,3)],gl.m) for sx in(-1,1)]
    # дверь: две створки
    D=Dom()
    for y0,y1 in((-.52,.03),(.04,.59)): [D.box(ch,X,X+.05,*q) for q in((y0,y0+.05,.03,H-.15),(y1-.05,y1,.03,H-.15),(y0,y1,.03,.16),(y0,y1,H-.22,H-.15),(y0,y1,1.0,1.05))]; D.box(zh,X-.035,X-.01,y0+.09,y0+.115,.85,1.5)
    D.box(ch,X-.02,X+.09,-.55,.62,H-.15,H-.10); D.dom('dver')
    # сиденья: чаша, спинка с вырезом, поручень
    tk=M('sid'); vv=tk.n('ShaderNodeTexVoronoi',{'Vector':tk.n('ShaderNodeNewGeometry').outputs['Position'],'Scale':26.}); tk.set(Base_Color=tk.mix(tk.ramp(vv.outputs[0],.10,.16),(.80,.45,.03,1),tk.mix(tk.ramp(vv.outputs[1],.45,.5),(.20,.05,.32,1),(.13,.04,.24,1))),Roughness=.9); kor=flat('korpus',(.09,.035,.15),.35)
    def sid(x,y,rot):
        q=Dom(); q.box(kor,-.22,.22,-.21,.22,.40,.45); q.box(tk.m,-.20,.20,-.20,.18,.45,.485); q.box(kor,-.22,.22,.20,.255,.43,1.02); q.box(tk.m,-.19,.19,.172,.20,.50,.93); q.box(hr,-.03,.03,-.03,.03,0,.40); q.box(hr,-.18,.18,-.05,.05,0,.02); o=skrugl(q.dom('sid'),.022,3); T=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z'); o.matrix_world=T; w.curve([[tuple(T@Vector(p)) for p in((-.2,.23,1.0),(-.17,.23,1.07),(0,.23,1.09),(.17,.23,1.07),(.2,.23,1.0))]],.014,zh)
    for y,a in((.62,.9),(1.52,.9),(2.42,.9),(3.35,.9),(-.55,.9)): sid(-1.0,y+.02,math.radians(82)); 
    for y in(2.35,3.25,4.1): sid(1.0,y+.02,-math.radians(82))
    for y in(-1.5,-2.4): sid(-1.0,y,math.radians(82)); sid(1.0,y,-math.radians(82))
    # поручни и петли
    P=[[(sx*.56,Y0,1.98),(sx*.56,Y1,1.98)] for sx in(-1,1)]+[[(sx*.56,y,0),(sx*.56,y,1.98)] for sx,y in((-1,1.02),(1,1.72),(-1,2.9),(1,3.7),(-1,-.95),(-1,4.6))]+[[(sx*.56,y,1.98),(sx*.56,y,H+.02)] for sx in(-1,1) for y in np.arange(Y0+.4,Y1,1.5)]+[[(-1.2,1.02,1.2),(-.56,1.02,1.2)],[(1.2,1.72,1.2),(.56,1.72,1.2)]]; [w.curve([p],.0165,zh,'poruch') for p in P]
    rr=random.Random(4); pt=[]
    for sx in(-1,1):
        for y in np.arange(Y0+.7,Y1-.3,.52):
            o=w.curve([[(0,0,0),(.0,0,-.13)]],.011,ch,'petlya'); o2=w.curve([[(.055*math.sin(q)*(1 if abs(q-pi)>1.0 else 1),0,-.20+.07*math.cos(q)) for q in np.linspace(0,2*pi,22)]],.0095,zh,'petlya'); o2.parent=o; o.location=(sx*.56,y,1.975); pt.append((o,rr.uniform(0,6)))
    anim.append(lambda t:[setattr(o,'rotation_euler',(math.sin(t*2.3+k)*.07,math.sin(t*1.9+k*2)*.05,0)) for o,k in pt])
    # валидатор на поручне у двери, поручень у двери
    w.curve([[(.815,.485,0),(.815,.485,H)]],.0165,zh,'poruch'); T=Matrix.Translation((.80,.42,1.30))@Matrix.Rotation(math.radians(-24),4,'Z')@Matrix.Rotation(math.radians(-10),4,'X'); q=Dom(); q.box(zh,-.075,.075,-.03,.03,-.14,.14); q.box(ch,-.068,.068,-.036,-.028,-.13,.13); o=skrugl(q.dom('valid'),.012,3); o.matrix_world=T; list_(kart('valek',TX+'/valid.png',.2,3.2),(0,-.0375,0),(.060,0,0),(0,0,.108)).matrix_world=T; w.lamp('POINT',tuple(T@Vector((0,-.14,.0))),e=2.4,col=(1.,.08,.05),size=.05)
    # кабина водителя, схема маршрута, реклама, огнетушитель, люк
    D=Dom(); D.box(ser,-X,.18,4.55,4.60,0,1.12); D.box(ch,-X,.18,4.55,4.60,1.12,1.16); D.box(ser,.14,.20,4.55,5.6,0,1.12); D.box(ch,.15,.19,4.55,4.6,1.1,H); D.box(ch,-X,X,Y1-.06,Y1,0,.75); D.box(ser,-X,X,5.55,Y1,.62,.92); skrugl(D.dom('kab'),.008); w.curve([[(-.52+.21*math.cos(q),5.35+.08*math.sin(q),1.02+.19*math.sin(q)) for q in np.linspace(0,2*pi,30)]],.014,ch); w.mesh('lob',[(-X,Y1,.9),(X,Y1,.9),(X,Y1,H),(-X,Y1,H)],[(0,1,2,3)],gl.m)
    list_(kart('mar',TX+'/marsh.png',.5,.25),(-X+.006,2.75,1.995),(0,.42,0),(0,0,.09)); list_(kart('mar2',TX+'/marsh.png',.5,.25),(X-.006,2.6,1.995),(0,-.42,0),(0,0,.09)); lofty(flat('ogn',(.65,.02,.015),.25),[(0,.0),(.055,.005),(.055,.33),(.03,.38),(.018,.40),(.018,.43),(0,.43)],name='ogn',loc=(.62,4.42,.12))
    # улица за окнами: тёмный город, встречные фары
    w.sky('qwantani_night_puresky',.35,2.,(.42,.55,1.)); w.rect(-80,80,-60,120,-.35,pbr('asf','worn_asphalt',.4,(.5,.5,.55),.7),'zem'); ds=stena('dal',(.20,.19,.21),.15,.3,'precast_concrete_wall'); okn=okno_mat('ok',0.,(1,.6,.3),.5); rr=random.Random(6)
    for sx in(-1,1):
        for i in range(7):
            q=Dom(); h=rr.choice((12,15,15,18)); y=-30+i*24; q.box(ds,0,14,0,20,0,h)
            for z in np.arange(2,h-1,3): [q.box(okn,-.04,0,a,a+1.5,z,z+1.5) for a in np.arange(1.5,18,3)]
            q.dom('d',(),(sx*20-(0 if sx>0 else 14),y,-.35))
        for i in range(9): y=-22+i*11+rr.uniform(-3,3); [w.orb(Vector((sx*(7+3.3*(i%2)),y+a,.35)),.09,(1,.93,.8) if i%2 else (1,.06,.03),40) for a in(-.6,.6)]
    w.lamp('AREA',(0,1,H-.02),(0,1,0),52,(1.,.95,.88),1.9); w.lamp('AREA',(0,4,H-.02),(0,4,0),26,(1.,.95,.88),1.6); w.lamp('AREA',(0,-2,H-.02),(0,-2,0),26,(1.,.95,.88),1.6); w.lamp('AREA',(3.6,-.2,1.6),(0,1.2,1.1),90,(1.,.09,.05),1.2)
    ZAS=[o for o in s.objects if o.name.split('.')[0] in('sid','poruch','valid','petlya','kab')]
# ── Алматы под истребителем ──
def istrebitel():
    bylo=set(s.objects); bpy.ops.import_scene.gltf(filepath='/opt/obj/su27.glb'); bpy.context.view_layer.update(); O=[]; N=[o for o in s.objects if o.type=='MESH' and o not in bylo]
    m=M('chern_kras'); nz=m.n('ShaderNodeTexNoise',{'Vector':m.n('ShaderNodeNewGeometry').outputs['Position'],'Scale':.7,'Detail':3.}).outputs[0]; m.set(Base_Color=m.mix(m.ramp(nz,.48,.52),(.10,.12,.15,1),(.045,.055,.075,1)),Roughness=.38); fon=flat('fonar',(.01,.02,.03),.05); so=flat('soplo',(.05,.045,.04),.35,1.); e=link(bpy.data.objects.new('samol',None))
    for o in N:
        P=[o.matrix_world@Vector(c) for c in o.bound_box]
        if max(p.y for p in P)<8 and min(p.x for p in P)>-1.2 and max(p.x for p in P)<10.2:
            mw=o.matrix_world.copy(); o.parent=None; o.matrix_world=Matrix.Translation((-4.55,0,-3.9))@mw; bpy.context.view_layer.update(); n=o.data.materials[0].name; q=fon if n=='Glass' else so if n in('Metal','Grey') and o.name.startswith('Circle') else m.m; o.data.materials.clear(); o.data.materials.append(q); O.append(o)
        else: bpy.data.objects.remove(o)
    bpy.context.view_layer.update()
    for o in O: mw=o.matrix_world.copy(); o.parent=e; o.matrix_world=mw
    fl=plamya('forsazh',1.0,7.5,(1.,.36,.08),(.45,.55,1.),4); fl.data.materials[0].name='forsazh'
    for i,sx in enumerate((-1.03,1.03)): q=fl if i==0 else link(bpy.data.objects.new('f2',fl.data)); q.parent=e; q.location=(sx,6.1,-.02); q.rotation_euler=(pi/2,0,0); q.scale=(.50,.50,1.); q2=q; anim.append(lambda t,q=q2,i=i: setattr(q,'scale',(.50,.50,1.+.16*math.sin(t*71+i*2)+.1*math.sin(t*113))))
    l=w.lamp('POINT',(0,9.5,-1.2),e=900,col=(1.,.45,.16),size=1.2); l.parent=e; q=w.lamp('AREA',(-14,10,16),(0,0,0),5200,(.55,.72,1.),6.); q.parent=e; return e
def plamya(name,r,h,c1,c2,k): # огонь: оболочки вдоль −Z, ярче у сопла, рвётся к хвосту
    m=M(name); t=m.t; tc=m.n('ShaderNodeTexCoord'); x=m.n('ShaderNodeSeparateXYZ',{0:tc.outputs['Object']}).outputs; u=m.n('ShaderNodeMath',{0:x[2],1:-1/h},operation='MULTIPLY').outputs[0]; nz=m.n('ShaderNodeTexNoise',{'Vector':m.n('ShaderNodeMapping',{0:tc.outputs['Object'],'Scale':(1.6/r,1.6/r,.5/r)}).outputs[0],'Scale':1.,'Detail':3.}).outputs[0]; lw=m.n('ShaderNodeLayerWeight',{'Blend':.35}).outputs[1]; mt=lambda op,a,b: m.n('ShaderNodeMath',{0:a,1:b},operation=op).outputs[0]
    a=mt('MULTIPLY',mt('POWER',mt('SUBTRACT',1.,u),1.7),mt('SUBTRACT',1.,mt('MULTIPLY',lw,.92))); a=mt('MULTIPLY',a,m.ramp(nz,.30,.62,(.35,.35,.35,1),(1,1,1,1))); col=m.mix(m.ramp(u,.0,.55),(1.,.86,.62,1),(*c1,1)); em=m.n('ShaderNodeEmission',{'Color':col}); m.l(mt('MULTIPLY',a,float(k)),em.inputs['Strength']); tr=m.n('ShaderNodeBsdfTransparent'); mx=m.n('ShaderNodeAddShader'); m.l(tr.outputs[0],mx.inputs[0]); m.l(em.outputs[0],mx.inputs[1]); m.l(mx.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
    q=Dom()
    for g in(1.,.72,.45): q.tochen(m.m,[(r*g*(.82+.55*math.sin(min(1,z*2.2)*pi*.5)*(1-z)**.8+.0)*(1-z**3),-h*z*(1.15-.35*g)) for z in np.linspace(0,1,18)],28)
    o=q.dom(name,(m.m,)); o.visible_shadow=False; o.visible_diffuse=False; return o
def almaty():
    global mist,EX; mist=(60,5200); EX=.75; w.sky('qwantani_night_puresky',.16,2.,(.42,.58,1.)); mo=w.mountains(2100,900); mo.location.z=-20
    rr=random.Random(12); ok=okno_mat('ok1',.95,(1,.60,.26),.66); kr=flat('krd',(.05,.05,.055),.8); shv=flat('shov',(.13,.12,.12),.9); bk=[stena('fa%d'%i,c,.15,.3,'precast_concrete_wall') for i,c in enumerate([(.42,.36,.30),(.35,.35,.37),(.45,.33,.25),(.30,.33,.38)])]; T=[]
    for i,(Wd,h,dp) in enumerate([(48,15,12),(36,27,13),(22,48,20),(60,15,12),(26,36,18),(30,54,16)]):
        q=Dom(); c=bk[i%4]; q.box(c,-Wd/2,Wd/2,-dp/2,dp/2,0,h); q.box(kr,-Wd/2-.3,Wd/2+.3,-dp/2-.3,dp/2+.3,h,h+.7); q.box(kr,-3,3,-2,2,h,h+3); [q.box(kr,a,a+.08,0,.08,h,h+rr.uniform(3,6)) for a in np.arange(-Wd/2+4,Wd/2-3,9)]
        for sd in(-1,1):
            for z in np.arange(1.4,h-1.5,3.):
                q.box(shv,-Wd/2,Wd/2,sd*dp/2-.03,sd*dp/2+.03,z-.75,z-.66)
                for a in np.arange(-Wd/2+1.3,Wd/2-1.4,3.1):
                    q.box(ok,a,a+1.6,sd*dp/2-.05,sd*dp/2+.05,z,z+1.45)
                    if rr.random()<.32: y=sd*(dp/2+.6); q.box(c,a-.3,a+1.9,y-.6,y+.6,z-.75,z+.25); q.box(ok,a-.25,a+1.85,y-.58,y+.58,z+.3,z+1.35)
        for sd in(-1,1):
            for z in np.arange(1.4,h-1.5,3.): q.box(ok,sd*Wd/2-.05,sd*Wd/2+.05,-1.2,.6,z,z+1.45)
        T.append(q.dom('tip%d'%i).data)
    for o in list(s.objects):
        if o.name.startswith('tip'): bpy.data.objects.remove(o)
    tr=[w.tree(k,h=9) for k in(3,8,21)]; tr=[t if isinstance(t,(list,tuple)) else [t] for t in tr]
    for iy in range(26):
        for ix in range(-13,14):
            x,y=ix*78+rr.uniform(-9,9),40+iy*70+rr.uniform(-9,9); far=iy>9
            if abs(ix)<1 and iy<3 and Q=='jet1': continue
            k=rr.choice((0,0,1,3,3,4)) if iy<5 else rr.choice((0,1,2,3,4,5)); o=link(bpy.data.objects.new('dom',T[k])); o.location=(x,y,0); o.rotation_euler[2]=rr.choice((0,0,pi/2))
            if iy<7 and abs(ix)<6:
                for _ in range(5): m=rr.choice(tr); xx,yy,a,sc=x+rr.uniform(-36,36),y-rr.uniform(16,34),rr.uniform(0,6),rr.uniform(.8,1.3); [w.put(d,xx,yy,0,a,sc,'der') for d in m if d]
    zm=M('zem'); mt=lambda op,a,b: zm.n('ShaderNodeMath',{0:a,1:b},operation=op).outputs[0]; px=zm.n('ShaderNodeSeparateXYZ',{0:zm.n('ShaderNodeNewGeometry').outputs['Position']}).outputs
    dr=lambda v,o,P: mt('ABSOLUTE',mt('SUBTRACT',mt('MULTIPLY',mt('FRACT',mt('DIVIDE',mt('ADD',v,o),P),0),P),P/2),0) # расстояние до оси улицы
    ax,ay=dr(px[0],0,78.),dr(px[1],-40.,70.); pyat=lambda a,v: mt('MULTIPLY',mt('POWER',2.718,mt('MULTIPLY',mt('POWER',mt('DIVIDE',a,5.),2.),-1.)),mt('ADD',.18,mt('POWER',mt('ADD',.5,mt('MULTIPLY',mt('COSINE',mt('MULTIPLY',v,2*pi/28),0),.5)),2.)))
    ng=zm.n('ShaderNodeTexNoise',{'Vector':zm.n('ShaderNodeNewGeometry').outputs['Position'],'Scale':.08,'Detail':4.}).outputs[0]; zm.set(Base_Color=zm.mix(zm.ramp(ng,.4,.6),(.03,.035,.03,1),(.07,.07,.075,1)),Roughness=.75,Emission_Color=(1.,.50,.17,1)); zm.l(mt('MULTIPLY',mt('ADD',pyat(ax,px[1]),pyat(ay,px[0])),mt('MULTIPLY',mt('LESS_THAN',px[1],2150.),.17)),zm.b.inputs['Emission Strength']); w.rect(-9000,9000,-300,14000,0,zm.m,'zem'); og=gorod(1500,1,(-1300,1300),(700,2400),3,4); w.moon(.22,(-6,-4,7),(.55,.7,1.))
    for ix in range(-8,9):
        for y in np.arange(15,420,28): 
            if rr.random()<.55: w.orb(Vector((ix*78+37,y,8.5)),.28,(1,.62,.28),60) if len([1])and y<230 else None
def jet1():
    global K; almaty(); e=istrebitel(); K=lambda t:((0,-46+t*1.2,33),(L(20,-30,ss(.35,2.4,t)),120,L(70,80,ss(.35,2.4,t))),27)
    def f(t): u=(t-.45)/1.55; e.location=(105-u*210,62-u*14,58+u*7); e.rotation_euler=(math.radians(-4),math.radians(-28),-pi/2+math.radians(8)); 
    anim.append(f)
def jet2(): # вдогонку: самолёт уходит на восток, под ним гаснущий город
    global K; almaty(); e=istrebitel()
    def pos(t): return Vector((60-t*105,330-t*8,118+t*5+2.5*math.sin(t*1.7)))
    K=lambda t:(tuple(pos(t)+Vector((L(17,34,ss(0,3.4,t)),L(-15,-23,ss(0,3.4,t)),L(4,10,ss(0,3.4,t))))),tuple(pos(t)+Vector((-9,8,-2.2))),L(30,34,ss(0,3.4,t)))
    anim.append(lambda t:(setattr(e,'location',pos(t)),setattr(e,'rotation_euler',(math.radians(-3+2*math.sin(t*1.3)),math.radians(-14+20*ss(.6,3.2,t)),-pi/2+math.radians(4)))))
# ── Байконур ──
def baikonur():
    global mist,EX; mist=(200,9000); EX=.3; w.sky('qwantani_night_puresky',.15,.6,(.45,.58,1.)); zm=M('step'); po=zm.n('ShaderNodeNewGeometry').outputs['Position']; n1=zm.n('ShaderNodeTexNoise',{'Vector':po,'Scale':.12,'Detail':8.,'Roughness':.7}).outputs[0]; n2=zm.n('ShaderNodeTexNoise',{'Vector':po,'Scale':2.2,'Detail':6.,'Roughness':.75}).outputs[0]; vr=zm.n('ShaderNodeTexVoronoi',{'Vector':po,'Scale':.45},feature='DISTANCE_TO_EDGE').outputs[0]; c=zm.mix(zm.ramp(n1,.42,.58),(.10,.075,.05,1),(.26,.20,.13,1)); c=zm.mix(zm.ramp(n2,.45,.62),c,(.045,.040,.022,1)); c=zm.mix(zm.ramp(vr,.0,.035,(1,1,1,1),(0,0,0,1)),c,(.02,.015,.01,1)); bp_=zm.n('ShaderNodeBump',{'Height':n2,'Strength':.9,'Distance':.25}); zm.set(Base_Color=c,Roughness=.95); zm.l(bp_.outputs[0],zm.b.inputs['Normal']); w.rect(-6000,6000,-3000,9000,-.05,zm.m,'step')
    tr=flat('polyn',(.13,.12,.06),.95); rr=random.Random(8); V=[]; Fc=[]
    for i in range(1500): # полынь пучками
        y=-88+66*rr.random()**1.6; x=rr.uniform(-60,40); 
        for _ in range(9): a=rr.uniform(0,6.28); h=rr.uniform(.18,.5); d=rr.uniform(.05,.3); b=len(V); V+=[(x+.02,y,-.05),(x-.02,y,-.05),(x+math.cos(a)*d,y+math.sin(a)*d,h)]; Fc.append((b,b+1,b+2))
    w.mesh('trava',V,Fc,tr); q=Dom(); sb=flat('stolb',(.30,.29,.27),.9)
    for x in np.arange(-60,34,3.2): q.box(sb,x-.07,x+.07,-62.07,-61.93,0,2.1)
    q.dom('zabor'); w.curve([[(-60,-62,z),(34,-62,z)] for z in(.5,.9,1.3,1.7,2.05)],.012,flat('provol',(.2,.2,.2),.5,1.)); be=stena('beton',(.40,.39,.37),.12,.4,'precast_concrete_wall'); st=flat('stal',(.13,.15,.17),.45,.6); zh=flat('zhelt',(.75,.42,.03),.45); hr=flat('kras',(.55,.05,.03),.5); bp=flat('belp',(.62,.62,.60),.5)
    D=Dom(); D.box(be,-32,32,-24,-8,-.04,.9); D.box(be,-32,32,8,30,-.04,.9); D.box(be,-32,-8,-8,8,-.04,.9); D.box(be,8,32,-8,8,-.04,.9); D.box(flat('yama',(.012,.011,.010),.9),-8,8,-8,8,-.04,.02); [D.box(zh,-8.2,8.2,y-.12,y+.12,.9,1.05) for y in(-8,8)]; [D.box(zh,x-.12,x+.12,-8.2,8.2,.9,1.05) for x in(-8,8)]
    for x in np.arange(-31,32,2.2): [D.box(zh,x-.03,x+.03,y-.03,y+.03,.9,2.) for y in(-23.8,29.8)]
    [D.box(zh,-31,31,y-.025,y+.025,z,z+.05) for y in(-23.8,29.8) for z in(1.45,1.95)]; D.dom('stol')
    def ferma(q,x,y,h,a,m,sh=3.,k=.12): # решётчатая мачта
        n=int(h/sh); [q.box(m,x+i*a-k,x+i*a+k,y+j*a-k,y+j*a+k,0,h) for i in(-1,1) for j in(-1,1)]; e=[]
        for z in range(n):
            for (i,j),(p,r) in zip(((-1,-1),(1,-1),(1,1),(-1,1)),((1,-1),(1,1),(-1,1),(-1,-1))): e+=[[(x+i*a,y+j*a,z*sh),(x+p*a,y+r*a,(z+1)*sh)],[(x+p*a,y+r*a,z*sh),(x+i*a,y+j*a,(z+1)*sh)],[(x+i*a,y+j*a,(z+1)*sh),(x+p*a,y+r*a,(z+1)*sh)]]
        w.curve(e,k*.55,m,'raskos',1)
    q=Dom(); [ferma(q,x,y,66,1.5,bp,4.) for x,y in((-46,-20),(46,-20),(-46,44),(46,44))]; ferma(q,17,14,46,2.6,st,3.8,.2); [q.box(st,14.2,19.8,11.2,16.8,z,z+.25) for z in np.arange(7.6,46,7.6)]; [q.box(zh,14.2,19.8,11.1,11.2,z+1.1,z+1.2) for z in np.arange(7.6,46,7.6)]; q.dom('machty')
    [w.orb(Vector((x,y,66.6)),.45,(1,.07,.04),90) for x,y in((-46,-20),(46,-20),(-46,44),(46,44))]
    # фермы обслуживания отведены «тюльпаном»
    q=Dom()
    for a in(0,90,180,270):
        for g in(-1.5,1.5): q.T=Matrix.Rotation(math.radians(a+45),4,'Z')@Matrix.Translation((8.6,g,1.))@Matrix.Rotation(math.radians(38),4,'Y'); [q.box(st,x-.14,x+.14,-.14,.14,0,23) for x in(-.8,.8)]; [q.box(st,-.8,.8,-.08,.08,z,z+.16) for z in np.arange(1,23,1.7)]
    q.T=Matrix(); q.dom('tulpan')
    # корпуса, цистерны, прожектора
    ok=okno_mat('okb',1.6,(1,.75,.42),.6); q=Dom(); rr=random.Random(5)
    for x,y,Wd,dp,h in((-120,150,70,26,16),(95,190,46,30,28),(-40,260,90,30,12),(180,110,40,24,10),(-210,90,50,20,9)):
        q.box(be,x,x+Wd,y,y+dp,0,h); q.box(flat('kr',(.05,.05,.055),.8),x-.4,x+Wd+.4,y-.4,y+dp+.4,h,h+.8)
        for z in np.arange(2,h-2,3.6): [q.box(ok,a,a+2.2,y-.06,y,z,z+1.5) for a in np.arange(x+2,x+Wd-3,4.4)]
    for i in range(5): q.tochen(bp,[(0,0),(4,0),(4,9),(2.6,11),(0,11.6)],24,-80+i*10,60)
    q.dom('korpusa',(bp,)); 
    for x,y in((-40,-6),(40,-6),(-38,36),(38,36),(-58,8),(58,8)):
        q=Dom(); ferma(q,x,y,24,.8,st,3.,.09); q.box(st,x-2.4,x+2.4,y-.3,y+.3,23.6,26.4); q.dom('proj'); [w.orb(Vector((x-1.8+i*1.2,y-.5 if y<20 else y-.6,24.3+j*1.4)),.42,(1,.95,.85),55) for i in range(4) for j in range(2)]; w.lamp('SPOT',(x,y-1,25),(0,0,22),90000,(1,.94,.84),1.2,52,.7)
    w.moon(.06,(6,-8,7),(.55,.68,1.))
def soyuz():
    bpy.ops.import_scene.gltf(filepath='/opt/obj/soyuzfg.glb'); bpy.context.view_layer.update(); N=[o for o in s.objects if o.type=='MESH' and o.data.materials and o.data.materials[0] and o.data.materials[0].name.startswith('Scene_-_Root')]; e=link(bpy.data.objects.new('raketa',None))
    m=M('obsh'); g=m.n('ShaderNodeTexCoord',object=e) if 0 else m.n('ShaderNodeTexCoord'); g.object=e; x=m.n('ShaderNodeSeparateXYZ',{0:g.outputs['Object']}).outputs; z=x[2]; mt=lambda op,a,b: m.n('ShaderNodeMath',{0:a,1:b},operation=op).outputs[0]; an=mt('ARCTAN2',x[1],x[0]); cr=m.n('ShaderNodeValToRGB',{0:mt('MULTIPLY',z,1/49.5)}); E=cr.color_ramp; E.interpolation='CONSTANT'; K_=[(0,(.10,.12,.10)),(.03,(.42,.44,.42)),(.235,(.50,.15,.03)),(.25,(.44,.46,.44)),(.40,(.72,.72,.70)),(.52,(.04,.05,.05)),(.535,(.46,.48,.46)),(.66,(.60,.18,.03)),(.672,(.78,.78,.76)),(.86,(.72,.72,.72)),(.90,(.66,.66,.66))]
    E.elements[0].position=0; E.elements[0].color=(*K_[0][1],1); E.elements[1].position=K_[1][0]; E.elements[1].color=(*K_[1][1],1); [setattr(E.elements.new(p),'color',(*c,1)) for p,c in K_[2:]]
    nz=m.n('ShaderNodeTexNoise',{'Vector':m.n('ShaderNodeMapping',{0:g.outputs['Object'],'Scale':(1.6,1.6,.22)}).outputs[0],'Scale':1.6,'Detail':5.}).outputs[0]; iney=m.ramp(nz,.52,.66); c=m.mix(mt('MULTIPLY',iney,.6),cr.outputs[0],(.85,.90,.95,1)); shv=mt('GREATER_THAN',mt('FRACT',mt('MULTIPLY',z,.5),0),.975); c=m.mix(mt('MULTIPLY',shv,.6),c,(.05,.05,.05,1)); m.set(Base_Color=c,Roughness=.42,Metallic=.1)
    ls=[]
    for o in N: mw=o.matrix_world.copy(); o.parent=e; o.matrix_world=mw; o.data.materials.clear(); o.data.materials.append(m.m); ls+= [mw@Vector(c) for c in o.bound_box]
    cx=0; [e_ for e_ in ()]
    fl=flat('flg',(.0,.28,.42),.4); q=Dom(); q.box(fl,-.9,.9,-1.36,-1.33,29.2,30.4); q.dom('flag').parent=e; t_=tekst('KAZCOSMOS',.62,flat('nad',(.02,.03,.12),.5),(0,-1.40,26.6),(pi/2,0,0),ext=.01); t_.parent=e
    F=[]
    for i,(x,y,r,h) in enumerate(((0,0,1.25,26),(3.0,0,1.05,20),(-3.0,0,1.05,20),(0,3.0,1.05,20),(0,-3.0,1.05,20))): o=plamya('plam%d'%i,r,h,(1.,.36,.07),(1,.8,.5),8) if i<2 else link(bpy.data.objects.new('pl',F[1].data)); o.parent=e; o.location=(x*.92,y*.92,.2); o.visible_shadow=o.visible_diffuse=False; F.append(o)
    l=w.lamp('POINT',(0,0,-9),e=1.,col=(1.,.52,.22),size=3.5); l.parent=e; return e,F,l
def dym(n,mat): # клуб: шар со «цветной капустой»
    from mathutils import noise as N_; R_=[]
    for k in range(4):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=1); o=bpy.context.object
        for v in o.data.vertices:
            p=v.co.normalized(); d=0; a=.34; f=1.7
            for _ in range(4): d+=a*min(1,(N_.noise(p*f+Vector((k*7,3,1)))**2+.0006)**.5*2.6); a*=.50; f*=2.1
            v.co=p*(.70+d*.95)
        o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); o.data.materials.append(mat); R_.append(o.data); bpy.data.objects.remove(o)
    return [link(bpy.data.objects.new('dym',R_[i%4])) for i in range(n)]
def start(n):
    global K; baikonur(); e,F,l=soyuz(); m=M('dymm'); gp=m.n('ShaderNodeNewGeometry').outputs['Position']; val=m.n('ShaderNodeCombineXYZ',{2:4.}); ds=m.n('ShaderNodeVectorMath',{0:gp,1:val.outputs[0]},operation='DISTANCE').outputs[1]; gl=m.n('ShaderNodeMath',{0:2.718,1:m.n('ShaderNodeMath',{0:ds,1:-1/10},operation='MULTIPLY').outputs[0]},operation='POWER').outputs[0]; sila=m.n('ShaderNodeMath',{0:gl,1:0.},operation='MULTIPLY'); m.set(Base_Color=(.74,.70,.67,1),Roughness=1.,Emission_Color=(1.,.40,.11,1)); m.l(sila.outputs[0],m.m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']); rr=random.Random(9); z0=2.0
    T0=.55; hz=lambda t: z0+(0 if t<1.05 else 6.4*(t-1.05)**2.1) if n==1 else 210+58*t+9*t*t
    if n==1:
        P=dym(230,m.m); pr=[(rr.uniform(0,2*pi),rr.uniform(.4,3.6),rr.uniform(.6,1.),rr.uniform(0,6.28),rr.uniform(.7,1.35)) for _ in P]
        def f(t):
            for o,(a,b,v,q,k) in zip(P,pr):
                d=t-b*.95+.2
                if d<=0: o.hide_render=True; continue
                o.hide_render=False; r=6+34*v*(1-math.exp(-d*.62)); a2=(0 if a<pi else pi)+(a%pi-pi/2)*.62; r*=1.15; o.location=(r*math.cos(a2)*1.35,r*math.sin(a2),1.2+k*1.+d*1.15*k*(1+r/26)+1.5*(1-math.exp(-d))); g=(1.5+3.5*(1-math.exp(-d*.7))+r*.035)*k; o.scale=(g*1.12,g,g*.92); o.rotation_euler=(q+d*.32,q*2,q+d*.2)
        anim.append(f); K=lambda t:((-22,-80,2.6),(L(0,-2,ss(1,4,t)),0,L(27,max(27,hz(t)+19),ss(1.3,2.8,t))),L(25,24,ss(0,3.6,t)))
    else: # уже высоко: догоняем, внизу огни степи и столб дыма
        P=dym(120,m.m); pr=[(rr.uniform(0,2*pi),i/len(P),rr.uniform(.7,1.3),rr.uniform(0,6.28)) for i in range(len(P))]
        def f(t):
            for o,(a,u,k,q) in zip(P,pr): d=31+u*230; g=(1.7+u*13)*k; o.location=(math.cos(a)*u*7,math.sin(a)*u*7,hz(t)-d); o.scale=(g,g,g*1.25); o.rotation_euler=(q,q*2+t*.4,q); o.hide_render=o.location.z<2
        anim.append(f); og=gorod(900,1,(-1500,1500),(-900,2600),1,6); K=lambda t:(tuple(Vector((L(-34,-58,ss(0,3.2,t)),L(-46,-74,ss(0,3.2,t)),hz(t)+L(66,30,ss(0,3.2,t))))),(0,0,hz(t)+L(20,16,ss(0,3.2,t))),L(27,30,ss(0,3.2,t)))
    def g(t):
        pw=(ss(T0-.35,T0+.25,t) if n==1 else 1.)*(1+.10*math.sin(t*67)+.07*math.sin(t*121)); e.location=(math.sin(t*31)*.04*pw,0,hz(t)); e.rotation_euler=(0,0,0) if n==1 else (math.radians(-3-t*1.6),math.radians(2+t*1.),math.radians(18)); l.data.energy=2.6e6*pw if n==1 else 5e5*pw; sila.inputs[1].default_value=(2.1 if n==1 else 1.8)*pw; val.inputs[2].default_value=max(3,hz(t)-14) if n==1 else hz(t)-34; l.location.z=-5 if n==1 and t<1.3 else -10
        for o in F: o.hide_render=pw<.03; o.scale=(1.,1.,max(.05,pw)*(1 if n==1 else 1.25))
    l2=w.lamp('AREA',(0,-44,30),(0,-60,0),1.,(1.,.50,.2),26); anim.append(g); anim.append(lambda t: setattr(l2.data,'energy',15000*(ss(T0-.35,T0+.25,t) if n==1 else 0)))
dict(eat=kuhnya,ripple=kuhnya,under=kuhnya,bus1=avtobus_salon,bus2=avtobus_salon,jet1=jet1,jet2=jet2,start1=lambda:start(1),start2=lambda:start(2))[Q]()
J=json.load(open(f'{S}/kin/{Q}.json')) if K is None else None
if J:
    for i,b in enumerate(J['teni']): # тела людей: камере не видны, но бросают тень и отражаются
        c=dict(alik=(.45,.10,.03),beka=(.32,.03,.06),dias=(.05,.08,.14),cond=(.55,.65,.06)).get(b['who'],(.16,.16,.20)); v=np.array(b['v']).reshape(-1,3); f=np.array(b['id']).reshape(-1,3); o=w.mesh('telo',v.tolist(),f.tolist(),flat('telo%d'%i,c,.8)); o.visible_camera=False
if FR=='glb':
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in ZAS]; bpy.ops.export_scene.gltf(filepath=f'{S}/kin/{Q}.glb',use_selection=True,export_materials='NONE',export_apply=True,export_texcoords=False,export_normals=False); print('ЗАСЛОНЫ',len(ZAS)); sys.exit()
cd=bpy.data.cameras.new('cam'); co=link(bpy.data.objects.new('cam',cd)); s.camera=co; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.clip_start=.02; cd.clip_end=20000
if Q=='ripple': cd.dof.use_dof=True; cd.dof.aperture_fstop=5.6
for o in s.objects:
    if o.type=='LIGHT': o.visible_camera=False; o.visible_glossy=o.data.type!='AREA'
r=s.render; r.engine='CYCLES'; c=s.cycles; c.samples=SM; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=5; c.diffuse_bounces=2 if J else 1; c.glossy_bounces=2; c.transparent_max_bounces=16; c.volume_bounces=0; c.transmission_bounces=2; c.sample_clamp_indirect=3; c.sample_clamp_direct=20; c.use_light_tree=True; c.seed=4; r.use_simplify=True; r.simplify_subdivision_render=1; c.texture_limit_render='1024'
r.resolution_percentage=100; r.resolution_x=W; r.resolution_y=round(W*16/9); r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.image_settings.exr_codec='DWAA'; r.use_persistent_data=True; vl=s.view_layers[0]; vl.use_pass_mist=True; s.world.mist_settings.start=mist[0]; s.world.mist_settings.depth=mist[1]
if ':' in FR or '-' in FR: a,b=FR.split(':')[0].split('-'); F=list(range(int(a),int(b)+1,int(FR.split(':')[1]) if ':' in FR else 1)); F=F+([int(b)] if F[-1]!=int(b) else [])
else: F=[int(q) for q in FR.split(',')]
os.makedirs(OUT,exist_ok=True); json.dump({'ex':EX},open(OUT+'/ex.json','w'))
for f in F:
    p=f'{OUT}/{f:04d}.exr'
    if os.path.exists(p): continue
    t=f/30; t0=time.time(); [g(t) for g in anim]
    q=J['cam'][f] if J else dict(zip('p t mm'.split(),K(t))); co.location=q['p']; co.rotation_euler=(Vector(q['t'])-Vector(q['p'])).to_track_quat('-Z','Y').to_euler(); cd.lens=q['mm']; cd.dof.focus_distance=(Vector(q['t'])-Vector(q['p'])).length; bpy.context.view_layer.update()
    r.filepath=OUT+f'/tmp{os.getpid()}.exr'; bpy.ops.render.render(write_still=True); os.replace(r.filepath,p); print(f'КАДР {Q} {f} {time.time()-t0:.1f} с',flush=True)

# Кухня героев в перспективе. blender -b --python komnata.py -- <ракурс> <out.png> <свет 1|0> [ширина] [сэмплы]; REAL=1 — настоящие люди
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stroi import *; import render as R
S=os.environ['S']; TX=S+'/tx'; os.makedirs(TX,exist_ok=True); REAL=int(os.environ.get('REAL','0')); FN=os.path.abspath(HD+'/../../../../fonts')
kovyor=lambda:TX+'/kovyor.png'
kalendar=lambda:TX+'/kal.png'
etiketka=lambda:TX+'/dosh.png'
kleenka=lambda:TX+'/kleenka.png'
def kart(name,p,rough=.6,em=0,bump=None): # картинка по развёртке
    q=M(name); t=q.n('ShaderNodeTexImage',image=w.img(p)); q.set(Base_Color=t.outputs[0],Roughness=rough); em and q.set(Emission_Color=t.outputs[0],Emission_Strength=em); bump and q.set(Normal=q.n('ShaderNodeBump',{'Height':t.outputs[0],'Strength':bump,'Distance':.004}).outputs[0]); return q.m
def list_(m,c,a,b,z=None): # прямоугольник с развёрткой: центр c, вектора a (вправо), b (вверх)
    c,a,b=map(Vector,(c,a,b)); o=w.mesh('l',[tuple(c-a-b),tuple(c+a-b),tuple(c+a+b),tuple(c-a+b)],[(0,1,2,3)],m,[(0,0),(1,0),(1,1),(0,1)]); return o
def shtora(x0,x1,y,z0,z1,m,sk=7,amp=.045,seed=1,sbor=0): # ткань складками; sbor — подхват
    r=random.Random(seed); n,k=150,26; V=[]
    for j in range(k+1):
        v=j/k; z=z1+(z0-z1)*v; g=1-sbor*math.sin(math.pi*min(1,v*1.3))**2*.55
        for i in range(n+1):
            u=i/n; ph=u*sk*2*math.pi; V.append((x0+(x1-x0)*u*g,y+amp*(.35+.65*v)*(math.sin(ph+.5*math.sin(ph*.37+seed))+.3*math.sin(ph*2.1+v*2)),z+.012*math.sin(ph)*(v>.97)))
    o=w.mesh('shtora',V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(k) for i in range(n)],m,None,True); return o
def skrugl(o,r=.01,s=3): b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=s; b.limit_method='ANGLE'; return o
def komnata(sv,s1=0): # s1=1 — обстановка первой серии: гладильная доска, стол с компьютером, люди — из three.js
    X0,X1,Y0,Y1,H=-2.1,2.1,-2.9,2.3,2.62
    # пол, стены, потолок
    w.rect(X0,X1,Y0,Y1,0,pbr('pol','herringbone_parquet',.9,(.95,.80,.66),0,.5),'pol')
    ob=M('oboi'); g=ob.n('ShaderNodeNewGeometry'); xyz=ob.n('ShaderNodeSeparateXYZ',{0:g.outputs['Position']}).outputs; mt=lambda op,a,b=0.: ob.n('ShaderNodeMath',{0:a,1:b},operation=op).outputs[0]; s_=mt('ADD',xyz[0],xyz[1]); st=mt('FRACT',mt('MULTIPLY',s_,4.2)); pol=ob.ramp(st,.46,.50,(0,0,0,1),(1,1,1,1)); nz=ob.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':90.,'Detail':3.}).outputs[0]; ob.set(Base_Color=ob.mix(pol,(.60,.36,.17,1),(.66,.42,.22,1)),Roughness=ob.mix(pol,(.7,)*3+(1,),(.5,)*3+(1,)),Normal=ob.n('ShaderNodeBump',{'Height':nz,'Strength':.12,'Distance':.004}).outputs[0]); ob=ob.m
    wx0,wx1,wz0,wz1=-1.05,.75,.92,2.22; D=Dom(); bl=flat('bel',(.80,.79,.76),.35); D.box(ob,X0,wx0,Y1,Y1+.35,0,H); D.box(ob,wx1,X1,Y1,Y1+.35,0,H); D.box(ob,wx0,wx1,Y1,Y1+.35,0,wz0); D.box(ob,wx0,wx1,Y1,Y1+.35,wz1,H); D.box(ob,X0-.2,X0,Y0,Y1+.3,0,H); D.box(ob,X1,X1+.2,Y0,Y1+.3,0,H); D.box(ob,X0,X1,Y0-.2,Y0,0,H)
    pot=stena('potolok',(.78,.75,.70),.6,.12,'white_plaster_02' if os.path.exists(w.PH+'/tex/white_plaster_02') else 'yellow_plaster_02',.2); D.box(pot,X0-.2,X1+.2,Y0-.2,Y1+.35,H,H+.1)
    for a in((X0,X1,Y1-.018,Y1),(X0,X0+.018,Y0,Y1),(X1-.018,X1,Y0,Y1)): D.box(flat('plint',(.22,.10,.04),.4),*a,0,.075)
    for q in range(4): D.box(bl,X0,X1,Y1-.10+.02*q,Y1,H-.10+.022*q,H-.075+.022*q+.01); [D.box(bl,*x,Y0,Y1,H-.10+.022*q,H-.075+.022*q+.01) for x in((X0,X0+.10-.02*q),(X1-.10+.02*q,X1))]
    D.dom('korobka')
    # окно: две створки, форточки, подоконник, ручки
    D=Dom(); yf=Y1+.17; nk=[0]; b0=D.box
    def bx(m,a,b,c,d,e,f): nk[0]+=1; q=nk[0]*.00035; b0(m,a,b,c-q,d+q,e,f) # одинаковые плоскости не накладываются
    D.box=bx
    for a,b,c,d in((wx0,wx0+.07,wz0,wz1),(wx1-.07,wx1,wz0,wz1),(wx0,wx1,wz0,wz0+.07),(wx0,wx1,wz1-.07,wz1),(-.19,-.09,wz0,wz1),(wx0,wx1,1.80,1.86)): D.box(bl,a,b,yf-.04,yf+.05,c,d)
    for a,b in((wx0+.07,-.19),(-.09,wx1-.07)):
        for c,d in((wz0+.07,1.80),(1.86,wz1-.07)): [D.box(bl,*q,yf-.055,yf+.03,*z) for q,z in (((a,a+.045),(c,d)),((b-.045,b),(c,d)),((a,b),(c,c+.045)),((a,b),(d-.045,d)))]
    hr=flat('hrom',(.7,.7,.72),.18,1.); D.box(hr,-.215,-.195,yf-.10,yf-.05,1.28,1.42); D.box(hr,-.085,-.065,yf-.10,yf-.05,1.28,1.42); D.box(bl,wx0,wx1,Y1,Y1+.35,wz0-.001,wz0+.002); D.dom('rama'); skrugl(w.box(wx0-.12,wx1+.12,Y1-.20,Y1+.12,wz0-.04,wz0,bl,'podok'),.012)
    gl=M('steklo_ok'); t=gl.t; tr=gl.n('ShaderNodeBsdfTransparent'); gs=gl.n('ShaderNodeBsdfGlossy',{'Roughness':.01}); mx=gl.n('ShaderNodeMixShader',{0:.07}); gl.l(tr.outputs[0],mx.inputs[1]); gl.l(gs.outputs[0],mx.inputs[2]); gl.l(mx.outputs[0],next(n for n in t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); list_(gl.m,(-.15,yf,1.57),(.86,0,0),(0,0,.6))
    # шторы и тюль, карниз
    tk=lambda n,c,tr_: M(n).set(Base_Color=(*c,1),Roughness=.85,Subsurface_Weight=0.).m; or_=M('shtora'); u=or_.n('ShaderNodeTexNoise',{'Vector':or_.n('ShaderNodeNewGeometry').outputs['Position'],'Scale':240.}).outputs[0]; or_.set(Base_Color=(.62,.20,.045,1),Roughness=.85,Normal=or_.n('ShaderNodeBump',{'Height':u,'Strength':.15,'Distance':.002}).outputs[0]); or_.b.inputs['Sheen Weight'].default_value=.4
    shtora(wx0-.38,wx0+.16,Y1-.13,.10,2.42,or_.m,6,.045,1); shtora(wx1-.14,wx1+.36,Y1-.13,.10,2.42,or_.m,6,.045,4)
    ty=M('tyul'); tr=ty.n('ShaderNodeBsdfTransparent'); df=ty.n('ShaderNodeBsdfTranslucent',{'Color':(.85,.83,.78,1)}); mx=ty.n('ShaderNodeMixShader',{0:.20}); ty.l(tr.outputs[0],mx.inputs[1]); ty.l(df.outputs[0],mx.inputs[2]); ty.l(mx.outputs[0],next(n for n in ty.t.nodes if n.type=='OUTPUT_MATERIAL').inputs[0]); shtora(wx0+.05,-.55,Y1-.08,.14,2.42,ty.m,9,.028,7); shtora(.32,wx1-.02,Y1-.08,.14,2.42,ty.m,8,.028,9)
    kar=flat('karniz',(.20,.09,.035),.35); w.curve([(wx0-.5,Y1-.12,2.46),(wx1+.48,Y1-.12,2.46)],.016,kar); q=Dom(); [q.tochen(kar,[(0,-.04),(.03,-.02),(.036,.01),(.02,.04),(0,.05)],14) for _ in(0,)]; [q.dom('shar',(kar,),(x,Y1-.12,2.46)) for x in(wx0-.52,wx1+.5)]; [w.curve([(wx0-.4+i*.083*((wx1-wx0+.76)/1.83)*1.,Y1-.12,2.445),(wx0-.4+i*.083*((wx1-wx0+.76)/1.83),Y1-.12,2.415)],.009,hr) for i in range(23)]
    # батарея
    q=Dom(); [skr(q,x) for x in ()]
    for i in range(10): x=-.72+i*.085; q.tochen(bl,[(0,.16),(.030,.17),(.034,.20),(.026,.24),(.026,.70),(.034,.74),(.030,.77),(0,.78)],10,x,Y1-.13); q.tochen(bl,[(0,.16),(.030,.17),(.034,.20),(.026,.24),(.026,.70),(.034,.74),(.030,.77),(0,.78)],10,x,Y1-.07)
    q.dom('batareya',(bl,)); w.curve([(-.75,Y1-.10,.20),(.2,Y1-.10,.20),(.2,Y1-.05,.02)],.016,bl); w.curve([(-.75,Y1-.10,.74),(.2,Y1-.10,.74),(.2,Y1-.05,H)],.016,bl)
    # вид из окна: дворы, панельки, горы
    r=random.Random(8); ok=okno_mat('dalokna',(1.15 if sv else .0),(1,.58,.22),.42); r2=[(-26,48,30,27),(8,62,34,30),(-4,95,40,36),(38,74,26,42),(-58,80,34,30),(26,120,30,48)]
    for i,(x,y,W,h) in enumerate(r2):
        q=Dom(); c=stena('dom%d'%i,[(.42,.36,.30),(.36,.35,.36),(.44,.34,.26)][i%3],.15,.3,'precast_concrete_wall'); q.box(c,-W/2,W/2,0,11,0,h); q.box(flat('krd',(.05,.05,.055),.8),-W/2-.3,W/2+.3,-.3,11.3,h,h+.8)
        for z in np.arange(1.4,h-2,3.):
            q.box(flat('shov',(.16,.14,.13),.9),-W/2,W/2,-.03,0,z-.75,z-.66)
            for a in np.arange(-W/2+1.3,W/2-1.5,2.9):
                q.box(ok,a,a+1.5,-.05,0,z,z+1.45); q.box(flat('ramd',(.6,.6,.58),.6),a+.98,a+1.05,-.08,0,z,z+1.45)
                if r.random()<.34: q.box(c,a-.3,a+1.9,-1.15,0,z-.75,z+.25); q.box(ok,a-.25,a+1.85,-1.12,-1.08,z+.27,z+1.4)
        q.dom('dal',(),(x,y,-12.5))
    m=w.mountains(1500,700); m.location.z=-110; w.sky('qwantani_night_puresky',.35 if sv else .5,2.,(.42,.60,1.))
    # ковёр на стене и на полу
    kv=kart('kovyor',kovyor(),.95,0,.8); kv.node_tree.nodes['Principled BSDF' if 'Principled BSDF' in kv.node_tree.nodes else next(n.name for n in kv.node_tree.nodes if n.type=='BSDF_PRINCIPLED')].inputs['Sheen Weight'].default_value=.4; list_(kv,(X0+.012,.75,1.42),(0,.92,0),(0,0,.66)).rotation_euler=(0,0,0); bax=flat('bah',(.75,.55,.28),.9); w.curve([[(X0+.014,-.17+i*.0184,.76),(X0+.03,-.17+i*.0184+r.uniform(-.006,.006),.69)] for i in range(100)],.0028,bax); list_(kv,(-.15,.15,.008),(0,1.25,0),(-.85,0,0))
    # стол с клеёнкой, стулья
    tx,ty_,tz=-.15,.62,.76; D=Dom(); wd=pbr('derevo','wood_table_001',1.4,(.7,.5,.36),0,.3) if os.path.exists(w.PH+'/tex/wood_table_001') else flat('derevo',(.25,.12,.05),.4); D.box(wd,tx-.56,tx+.56,ty_-.40,ty_+.40,tz-.035,tz-.004); [D.box(wd,tx+a-.03,tx+a+.03,ty_+b-.03,ty_+b+.03,0,tz-.035) for a in(-.5,.5) for b in(-.34,.34)]; D.box(wd,tx-.5,tx+.5,ty_-.35,ty_-.33,tz-.12,tz-.03); skrugl(D.dom('stol'),.006)
    kl=kart('kleenka',kleenka(),.28); n=40; V=[];U=[]
    for j in range(n+1):
        for i in range(n+1):
            a,b=(i/n-.5)*1.46,(j/n-.5)*1.14; ox,oy=max(0,abs(a)-.57),max(0,abs(b)-.41); z=tz-(ox+oy)*.95; V.append((tx+max(-.575,min(.575,a))+math.copysign(ox*.12+.01*math.sin(b*28)*min(1,ox*12),a),ty_+max(-.415,min(.415,b))+math.copysign(oy*.12+.01*math.sin(a*28)*min(1,oy*12),b),z)); U.append((i/n*1.46/.6,j/n*1.14/.6))
    w.mesh('kleenka',V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)],kl,U,True)
    CH=((tx-.86,ty_-.02,math.pi/2),(tx+.03,ty_+.74,0),(tx+.86,ty_-.02,-math.pi/2)); [w.putph('dining_chair_02',x,y,0,a) for x,y,a in (CH[1:2] if s1 else CH)]
    # на столе: доширак, вилки, чай, хлеб, телефон
    et=kart('etik',etiketka(),.32); bel=flat('plast',(.86,.84,.80),.3); lap=flat('lapsha',(.80,.52,.17),.4); bul=flat('bulyon',(.45,.16,.03),.12)
    for x,y,a in((tx-.36,ty_-.05,.4),(tx+.02,ty_+.22,2.2),(tx+.36,ty_-.06,4.0)):
        q=Dom(); q.tochen(bel,[(0,0),(.040,0),(.041,.006)],40); q.tochen(et,[(.041,.006),(.0565,.098)],40,uvk=(1,1/.0932)); q.tochen(bel,[(.0565,.098),(.0595,.099),(.0595,.104),(.055,.104),(.052,.085)],40); q.tochen(bul,[(.053,.090),(0,.090)],24); o=q.dom('dosh',(bel,et),(x,y,tz+.002),a); rr=random.Random(int(x*99)); w.curve([[(x+.04*math.cos(b+c)*k,y+.04*math.sin(b+c)*k,tz+.0915+.006*math.sin(k*9+c)) for k in np.linspace(.2,1,7) for b in (k*3.,)] for c in [rr.uniform(0,6.28) for _ in range(34)]],.0021,lap)
        vil=flat('vilka',(.75,.75,.77),.15,1.); w.curve([(x+.01,y,tz+.09),(x+.06*math.cos(a*2),y+.06*math.sin(a*2),tz+.155),(x+.10*math.cos(a*2),y+.10*math.sin(a*2),tz+.19)],.0032,vil)
    def pred(n,x,y,z=tz+.003,a=0,s=1.): return w.putph(n,x,y,z,a,s)
    pred('jug_01',tx-.10,ty_-.02,a=.5,s=.85); pred('food_apple_01',tx+.18,ty_+.06); pred('lemon',tx+.15,ty_-.03,tz+.04); pred('wooden_bowl_01',tx-.42,ty_+.25,s=.7)
    ph_=skrugl(w.box(-.037,.037,-.078,.078,0,.009,flat('tel',(.012,.012,.014),.12),'tel'),.004); ph_.location=(tx-.13,ty_-.26,tz+.003); ph_.rotation_euler[2]=.5
    # правая стена: холодильник в углу, тумбы, мойка, плита, шкафы, фартук
    be=flat('holod',(.76,.75,.72),.22); q=skrugl(w.box(1.42,2.06,1.56,2.22,.05,1.20,be,'hol'),.03,4); skrugl(w.box(1.42,2.06,1.56,2.22,1.215,1.88,be,'hol2'),.03,4); [skrugl(w.box(1.365,1.39,1.62,1.64,a,b,hr,'ruch'),.006) for a,b in((.85,1.14),(1.28,1.52))]; [w.box(1.365,1.42,1.62,1.64,a,a+.02,hr,'r') for a in(.86,1.11,1.29,1.49)]
    list_(kart('kal',kalendar(),.7),(1.418,1.90,1.52),(0,-.145,0),(0,0,.20)); [w.orb(Vector(p),.013,(1,1,1),0) if 0 else skrugl(w.box(p[0]-.008,p[0],p[1]-.016,p[1]+.016,p[2]-.016,p[2]+.016,flat('mg%d'%i,c,.4),'mag'),.004) for i,(p,c) in enumerate((((1.418,1.90,1.73),(.05,.2,.6)),((1.418,2.12,1.72),(.7,.5,.05)),((1.418,2.13,1.1),(.1,.45,.15)),((1.418,1.72,1.09),(.6,.05,.05)),((1.418,1.98,1.02),(.7,.3,.5))))]; list_(flat('zap',(.8,.72,.35),.8),(1.417,1.99,.96),(0,-.045,0),(0,0,.045))
    fas=pbr('fasad','wood_table_001',.9,(.95,.80,.62),0,.15) if os.path.exists(w.PH+'/tex/wood_table_001') else flat('fasad',(.4,.22,.1),.4); sto=pbr('stoleshn','granite_tile',2.2,(.5,.45,.42)); pl=pbr('fartuk','long_white_tiles',1.6,(.95,.90,.80),0,.5) if os.path.exists(w.PH+'/tex/long_white_tiles') else bl
    D=Dom(); D.box(flat('cok',(.04,.03,.025),.6),1.54,2.08,-.02,1.50,0,.10); D.box(fas,1.50,2.08,-.02,1.50,.10,.83); D.box(sto,1.45,2.09,-.04,1.53,.83,.87); D.box(pl,2.085,2.098,-1.4,1.55,.87,1.42)
    for i in range(3): a=-.01+i*.505; D.box(fas,1.478,1.50,a,a+.49,.12,.64 if i else .82); i and D.box(fas,1.478,1.50,a,a+.49,.655,.82); D.box(hr,1.455,1.465,a+.14,a+.35,.60 if i else .77,.612 if i else .782); i and D.box(hr,1.455,1.465,a+.14,a+.35,.735,.747)
    for i in range(4): a=-.55+i*.505; D.box(fas,1.74,2.08,a,a+.495,1.45,2.18); D.box(fas,1.722,1.74,a+.005,a+.49,1.46,2.17); D.box(hr,1.70,1.71,a+(.42 if i%2 else .06),a+(.432 if i%2 else .072),1.52,1.66)
    skrugl(D.dom('garnitur'),.004)
    q=Dom(); st_=flat('nerzh',(.62,.62,.63),.22,1.); q.box(st_,1.55,2.0,.55,1.0,.868,.876); q.box(flat('chasha',(.10,.10,.10),.35,1.),1.60,1.95,.60,.95,.874,.879); skrugl(q.dom('moyka'),.01); w.curve([(1.98,.78,.87),(1.98,.78,1.13),(1.94,.78,1.19),(1.84,.78,1.20),(1.80,.78,1.16),(1.80,.78,1.13)],.011,hr,res=6)
    w.putph('electric_stove',1.79,-.36,0,-math.pi/2,.56); w.putph('vintage_electric_kettle',1.83,.20,.87,-1.9,.85); w.putph('pot_enamel_01',1.80,-.22,.52 if 0 else .50,.3,.0001); w.putph('pot_enamel_01',1.78,.42,.87,1.2,1.); w.putph('wooden_cutting_board',1.93,1.22,.88,1.57); w.putph('multi_cleaner_bottle',2.0,.52,.87,.4,.9); w.putph('bananas',1.76,1.24,.94,1.2,.55); w.putph('vintage_microwave',1.72,1.89,1.88,-math.pi/2,.62)
    # левая стена: полка, телевизор, роутер, часы; угол: растение, веник
    D=Dom(); D.box(wd,X0,X0+.36,1.42,2.22,2.02,2.05) if 0 else D.box(wd,X0,X0+.40,-.95,-.25,1.30,1.33); D.box(wd,X0,X0+.26,-.95,-.25,1.75,1.775); D.dom('polka'); tv=w.putph('Television_01',X0+.24,-.60,1.333,math.pi/2,.62); 
    D=Dom(); ch=flat('chern',(.015,.015,.017),.35); D.box(ch,X0+.05,X0+.19,-.55,-.30,1.777,1.81); [D.tochen(ch,[(.006,1.80),(.005,1.97)],8,X0+.17-.0,y) for y in(-.53,-.32)]; skrugl(D.dom('router'),.004); [w.orb(Vector((X0+.192,-.50+i*.03,1.795)),.0035,(.1,1.,.25) if i<4 else (1,.5,.05),30 if sv else 0) for i in range(5)] if sv else None
    w.putph('book_encyclopedia_set_01',X0+.13,-.80,1.777,math.pi/2,.5) if os.path.exists(w.PH+'/mod/book_encyclopedia_set_01/book_encyclopedia_set_01.blend') else None
    w.putph('wall_clock',1.18,Y1-.002,2.10,0,1.05); w.putph('potted_plant_04',-.75,Y1-.03,wz0+.002,0,.9); w.putph('potted_plant_04',.48,Y1-.03,wz0+.002,2.,.8); w.putph('potted_plant_01',-1.72,1.86,0,1.,.72)
    # люстра
    w.putph('modern_ceiling_lamp_01',tx,ty_+.05,H-1.17*.62,0,.62)
    if s1: return pervaya(X0,Y1,wd,bl,hr,tx,ty_,tz)
    P=((CH[0][0]+.05,CH[0][1],'alik'),(CH[1][0],CH[1][1]-.05,'beka'),(CH[2][0]-.05,CH[2][1],'dias'))
    for (x,y,n),(_,_,a) in zip(P,CH):
        f=f'{S}/kuh/{n}-{sv}{"r" if REAL else ""}.blend'
        if not os.path.exists(f): print('НЕТ человека',f); continue
        with bpy.data.libraries.load(f) as (q,b): b.objects=q.objects
        e=link(bpy.data.objects.new('mesto',None)); e.location=(x,y,.575); e.rotation_euler[2]=a
        for o in b.objects: link(o); o.type=='ARMATURE' and setattr(o,'parent',e)
    return tx,ty_,tz
def pervaya(X0,Y1,wd,bl,hr,tx,ty_,tz):
    # гладильная доска с рубашкой и утюгом; стол Алихана: монитор, клавиатура, лампа; доска с планами
    gd=pbr('chehol','rough_linen',3.,(.42,.62,.92),0,.3) if os.path.exists(w.PH+'/tex/rough_linen') else flat('chehol',(.25,.42,.7),.8); D=Dom(); P=[(-.62,-.16),(.30,-.17),(.52,-.12),(.62,0),(.52,.12),(.30,.17),(-.62,.16)]; D.T=Matrix.Rotation(-math.pi/2,4,'X'); D.extr(gd,[(a,b) for a,b in P],.0,.03); D.T=Matrix(); o=skrugl(D.dom('doska'),.012); o.location=(.93,.36,.92); o.rotation_euler[2]=math.radians(-22); T=Matrix.Translation((.93,.36,0))@Matrix.Rotation(math.radians(-22),4,'Z'); w.curve([[tuple(T@Vector(p)) for p in q] for q in(((-.45,.12,0),(.35,.12,.89)),((-.45,-.12,0),(.35,-.12,.89)),((.45,.12,0),(-.35,.12,.89)),((.45,-.12,0),(-.35,-.12,.89)),((-.45,-.14,.01),(-.45,.14,.01)),((.45,-.14,.01),(.45,.14,.01)))],.011,hr)
    si=flat('utyug',(.03,.16,.55),.2); q=Dom(); q.box(flat('podoshva',(.7,.7,.72),.15,1.),-.115,.10,-.05,.05,0,.012); q.box(si,-.115,.075,-.046,.046,.012,.07); q.dom('ut'); u=skrugl(bpy.context.scene.objects['ut'],.02,3); u.location=T@Vector((-.02,-.02,.952)); u.rotation_euler[2]=math.radians(-40); rr=Matrix.Translation(u.location)@Matrix.Rotation(u.rotation_euler[2],4,'Z'); w.curve([tuple(rr@Vector(p)) for p in((-.10,0,.065),(-.09,0,.125),(-.02,0,.14),(.05,0,.125),(.065,0,.07))],.013,si); w.curve([tuple(rr@Vector((-.11,0,.09))),tuple(T@Vector((-.40,.05,1.0))),tuple(T@Vector((-.62,.12,.6))),(1.42,.9,.35)],.005,flat('prov',(.02,.02,.022),.5))
    ru=M('rub'); ru.set(Base_Color=(.80,.82,.86,1),Roughness=.85); n=26; V=[]; 
    for j in range(n+1):
        for i in range(n+1):
            a=(i/n-.5)*.62-.12; b=(j/n-.5)*.62; ox=max(0,abs(b)-.165); z=.955-ox*.98+.004*math.sin(a*60+b*9)+.003*math.sin(b*70); V.append(tuple(T@Vector((a+.01*math.sin(b*20),math.copysign(min(abs(b),.168)+ox*.10+.012*math.sin(a*32)*min(1,ox*9),b),z))))
    w.mesh('rubashka',V,[(j*(n+1)+i,j*(n+1)+i+1,(j+1)*(n+1)+i+1,(j+1)*(n+1)+i) for j in range(n) for i in range(n)],ru.m,None,True)
    D=Dom(); D.box(wd,X0+.02,X0+.62,.95,2.0,.72,.75); [D.box(wd,X0+a,X0+a+.04,b,b+.04,0,.72) for a in(.05,.55) for b in(.98,1.93)]; D.box(wd,X0+.05,X0+.60,1.62,1.97,.35,.72); skrugl(D.dom('pism'),.005); ch=flat('mon',(.012,.012,.014),.25); q=Dom(); q.box(ch,-.31,.31,-.02,.02,.10,.50); q.box(ch,-.03,.03,.0,.03,0,.2); q.box(ch,-.12,.12,-.07,.09,0,.012); m_=skrugl(q.dom('monitor'),.008); Tm=Matrix.Translation((X0+.36,1.52,.752))@Matrix.Rotation(math.radians(48),4,'Z'); m_.matrix_world=Tm; list_(kart('ekran',TX+'/ekran.png',.3,2.2),(0,-.0215,.30),(.295,0,0),(0,0,.185)).matrix_world=Tm; kb=skrugl(w.box(-.2,.2,-.06,.06,0,.018,flat('kl',(.05,.05,.055),.5),'kl'),.006); kb.matrix_world=Tm@Matrix.Translation((0,-.24,0)); w.lamp('AREA',tuple(Tm@Vector((0,-.05,.3))),tuple(Tm@Vector((0,-1,.3))),2.2,(.62,.78,1.),.4)
    list_(kart('plany',TX+'/plany.png',.8),(X0+.03,1.45,1.55),(0,-.34,0),(0,0,.23)); D=Dom(); [D.box(wd,X0+.005,X0+.04,*q) for q in((1.09,1.12,1.30,1.80),(1.78,1.81,1.30,1.80),(1.09,1.81,1.29,1.32),(1.09,1.81,1.78,1.81))]; D.dom('ramka'); return tx,ty_,tz
VID=dict(obsh=((.40,-2.30,1.52),(-.17,1.0,1.03),30.),bok=((-1.75,-1.75,1.72),(.62,1.25,1.02),25.),stol=((.62,-.95,1.42),(-.2,.9,.98),30.),okno=((-.15,-.9,1.35),(-.15,2.,1.36),26.))
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; sv=int(a[2]); W=int(a[3]) if len(a)>3 else 540; smp=int(a[4]) if len(a)>4 else 24
    w.reset(); tx,ty_,tz=komnata(sv); s=bpy.context.scene
    if sv: w.lamp('POINT',(tx,ty_+.05,1.90),e=62,col=(1,.74,.46),size=.11); w.lamp('AREA',(.3,-1.2,2.5),(0,.6,.9),16,(1,.80,.58),1.6); w.lamp('AREA',(1.92,.6,1.43),(1.8,.6,.8),5,(1,.85,.65),.5); w.lamp('AREA',(-.15,2.9,1.7),(-.15,0,1.),10,(.45,.62,1.),1.2)
    else: # блэкаут: телефон на столе светит вверх, свеча, луна в окно
        w.lamp('SPOT',(tx-.13,ty_-.26,tz+.02),(tx+.02,ty_+.35,1.6),26,(.86,.93,1.),.02,130,.8); fl=flat('fonarik',(.95,.97,1.),.3,0,60); w.box(tx-.16,tx-.15,ty_-.30,ty_-.29,tz+.013,tz+.0145,fl,'f'); w.lamp('AREA',(-.3,3.3,2.3),(-.1,.4,.8),46,(.40,.58,1.),1.3)
        q=Dom(); q.tochen(flat('vosk',(.85,.78,.62),.5),[(0,0),(.022,0),(.021,.095),(.012,.10),(0,.094)],20); q.tochen(flat('blyud',(.7,.68,.62),.3),[(0,-.001),(.055,.004),(.062,.012)],24); q.dom('svecha',(),(tx+.17,ty_-.20,tz+.003)); w.orb(Vector((tx+.17,ty_-.20,tz+.122)),.0085,(1,.56,.16),110); w.lamp('POINT',(tx+.17,ty_-.20,tz+.135),e=7.5,col=(1,.52,.18),size=.02)
    p,t,mm=VID[a[0]]; R.cam(p,t,mm); s.camera.data.sensor_height=36; s.camera.data.sensor_fit='VERTICAL'; s.camera.data.clip_start=.02; s.camera.data.clip_end=9000
    for o in s.objects:
        if o.type=='LIGHT': o.visible_glossy=o.data.type!='AREA'; o.visible_camera=False
    s.cycles.sample_clamp_indirect=3; s.cycles.use_light_tree=True; R.shot(a[1],W,round(W*16/9),smp,.35 if sv else .9,b=6); print('СНЯТО',a[0],sv)

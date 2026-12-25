# места вне класса
from sets import *
import sets as S
def leaf_tree(x,y,h=6,col=('#d89a3a','#c8702c','#e8b84a'),seed=1,dens=900,bare=0,z=0,trunk='#4a382c',spread=.36):
    r=random.Random(seed); pts=[]; tips=[]
    def br(p,d,l,rad,n):
        q=p+d*l; m=(p+q)/2+Vector((r.uniform(-1,1),r.uniform(-1,1),0))*l*.05; pts.append([(*p,rad),(*m,rad*.85),(*q,rad*.68)])
        if n==0: tips.append(q); return
        for k in range(r.choice([2,3,3])):
            a=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(.1,.8))); br(q,(d*.75+a*.62).normalized(),l*r.uniform(.62,.82),rad*.62,n-1)
        if n<3: tips.append(q)
    br(Vector((x,y,z)),Vector((r.uniform(-.06,.06),r.uniform(-.06,.06),1)),h*.30,h*.021,4); curve(pts,1,F(trunk,.9),'derevo',1)
    if bare: return
    V=[];Fc=[]; 
    for k in range(dens):
        t=r.choice(tips); c=t+Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,.8)))*h*.055; s=h*r.uniform(.010,.019); u=Vector((r.uniform(-1,1),r.uniform(-1,1),r.uniform(-1,1))).normalized(); v=u.orthogonal().normalized(); i=len(V); V+=[tuple(c+u*s*1.5),tuple(c+v*s),tuple(c-u*s*1.5),tuple(c-v*s)]; Fc.append((i,i+1,i+2,i+3))
    n=len(Fc)//3
    for k in range(3): mesh('listva',V,Fc[k*n:(k+1)*n],F(col[k%len(col)],.8,Subsurface_Weight=.1))
def topol(x,y,h=14,col=('#c8a03a','#a8883a','#dcb850'),seed=1,z=0):
    r=random.Random(seed); curve([(x,y,z,h*.016),(x,y,z+h*.95,.02)],1,F('#6a5a4a',.9),'derevo',1); V=[];Fc=[]
    for k in range(2600): 
        u=r.random(); a=r.uniform(0,6.28); w=h*.085*math.sin(math.pi*min(1,.12+u*.88))**.7*r.uniform(.4,1.05); c=Vector((x+math.cos(a)*w,y+math.sin(a)*w,z+h*(.12+.88*u))); s=h*r.uniform(.006,.011); d=Vector((r.uniform(-1,1),r.uniform(-1,1),1.2)).normalized(); v=d.orthogonal().normalized(); i=len(V); V+=[tuple(c+d*s*1.7),tuple(c+v*s),tuple(c-d*s*1.7),tuple(c-v*s)]; Fc.append((i,i+1,i+2,i+3))
    n=len(Fc)//3; [mesh('listva',V,Fc[k*n:(k+1)*n],F(col[k],.8)) for k in range(3)]
def gory(y=900,h=170,x0=-900,x1=900,col='#5a6f8c',snow='#e8eef6',seed=3,z=-10):
    r=random.Random(seed); N=150; Mm=26; V=[]
    for j in range(Mm+1):
        for i in range(N+1):
            u=i/N; v=j/Mm; X=x0+(x1-x0)*u; e=(noise.fractal(Vector((u*5+seed,v*.9,0)),.9,2.1,7)*.5+.62)*h; V.append((X,y+(1-v)*-220,z+max(0,e*(v**1.15))+noise.fractal(Vector((u*22,v*9,3)),1,2,4)*h*.05*v))
    f=[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(Mm) for i in range(N)]
    m=M('gora'); g=m.n('ShaderNodeNewGeometry'); s=m.n('ShaderNodeSeparateXYZ',{'Vector':g.outputs['Position']}); ns=m.n('ShaderNodeTexNoise',{'Vector':g.outputs['Position'],'Scale':.03,'Detail':6.}).outputs[0]; a=m.n('ShaderNodeMath',{0:ns,1:h*.55,2:s.outputs[2]},operation='MULTIPLY_ADD').outputs[0]; q=m.n('ShaderNodeMath',{0:a,1:1/(h*1.3)},operation='MULTIPLY').outputs[0]; m.set(Base_Color=m.ramp(q,.42,.52,(*hx(col),1),(*hx(snow),1)),Roughness=.95); return mesh('gora',V,f,m.m)
def okno(x,y,z,wd,ht,face='-y',lit=None,fr='#f0ece0',cur=None):
    s={'-y':-1,'+y':1}[face]; g=F('#24384c',.08) if not lit else F(lit,.5,0,2.2); box(x-wd/2,x+wd/2,y-.02 if s<0 else y,y if s<0 else y+.02,z,z+ht,g,'steklo'); m=F(fr,.5)
    for a,b,c,d in((-wd/2-.05,-wd/2+.04,0,ht),(wd/2-.04,wd/2+.05,0,ht),(-.03,.03,0,ht),(-wd/2,wd/2,-.05,.04),(-wd/2,wd/2,ht-.04,ht+.05),(-wd/2,wd/2,ht*.68,ht*.68+.05)): box(x+a,x+b,min(y+s*.07,y),max(y+s*.07,y),z+c,z+d,m,'rama')
    box(x-wd/2-.12,x+wd/2+.12,min(y,y+s*.16),max(y,y+s*.16),z-.1,z-.05,m,'otliv')
    if cur: box(x-wd/2+.05,x-wd/2+wd*.3,y+s*.021,y+s*.024,z+.05,z+ht,F(cur,.9),'shtora')
def lamp(x,y,h=4.2,col='#ffcf8a',e=260,on=1,z=0):
    m=F('#23262c',.5,.4); cyl(x,y,z,z+.5,.1,m,'fonar',.07); cyl(x,y,z+.5,z+h,.045,m,'fonar'); 
    for s in(-1,1): curve([(x,y,z+h-.5),(x+s*.25,y,z+h-.1),(x+s*.5,y,z+h-.15)],.022,m,'fonar'); ball(x+s*.5,y,z+h-.32,.15,F(col,.4,0,9 if on else 0),'fonar_sv'); 
    if on: pt((x,y-.25,z+h-.45),col,e,.2)
def skam(x,y,rot=0,c='#8a5a34'):
    O=[box(-.9,.9,-.22+k*.12,-.13+k*.12,.43,.47,F(c,.7),'skam',.01) for k in range(4)]+[box(-.9,.9,.27,.30,.58+k*.14,.68+k*.14,F(c,.7),'skam',.01) for k in range(3)]+[box(q-.04,q+.04,-.24,.32,0,.43,F('#2a2e34',.5,.4),'skam') for q in(-.7,.7)]+[box(q-.03,q+.03,.27,.33,.4,1.0,F('#2a2e34',.5,.4),'skam') for q in(-.7,.7)]
    for o in O: o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')@o.matrix_world
# ── ШКОЛА снаружи: фасад вдоль X при y=0, крыльцо в центре
def shkola(wet=.9,dawn=0,trees=1,lit=0):
    A=P('painted_plaster_wall',.3,hx('#e8cf9a')); C=P('painted_plaster_wall',.3,hx('#b8694a')); wh=F('#f2ece0',.6)
    rect(-40,40,-40,.2,0,P('worn_asphalt',.22,(.95,.95,1.),wet,.5,.8),'road'); rect(-40,40,-6,.2,.012,P('square_concrete_pavers',.4,(1,.96,.9),wet*.6),'road')
    box(-26,26,.0,9,.0,10.4,A,'wall'); box(-26,26,-.06,.02,0,.9,C,'wall'); box(-26.2,26.2,-.35,9.2,10.4,10.9,wh,'wall')
    for f in range(3):
        for k in range(-7,8):
            if f==0 and abs(k)<=1: continue
            okno(k*3.2,0,1.5+f*3.1,1.7,1.9,lit='#ffcf80' if lit and (k*7+f*5)%4==0 else None,cur=['#c8d8e0','#e8c890',None,'#a8c0a8'][(k*3+f)%4])
    for k in range(-7,8): box(k*3.2+1.45,k*3.2+1.75,-.08,.02,.9,10.4,wh,'wall')
    # крыльцо
    for i in range(4): box(-3.4-.3*i,3.4+.3*i,-2.6-.32*i,0,0,.60-.15*i,P('granite_tile',.6,(.9,.86,.84),.4),'kr',.01)
    box(-3.7,3.7,-2.9,.0,3.55,3.95,wh,'koz',.02); pic('s_mektep.png',(0,-2.93,3.76),5.6,.62,'-y',.12); box(-3.75,3.75,-2.95,0,3.95,4.0,F('#34506a',.4),'koz')
    for x in(-3.2,3.2): cyl(x,-2.5,.6,3.55,.2,wh,'kol'); cyl(x,-2.5,.6,.78,.27,wh,'kol'); cyl(x,-2.5,3.38,3.55,.27,wh,'kol')
    for x in(-.95,.95): box(x-.9,x+.9,-.07,.03,.6,3.0,P('oak_veneer_01',.6,(.8,.42,.22)),'dv',.01); box(x-.55,x+.55,-.09,.0,1.5,2.75,F('#ffd48a',.3,0,1.6 if lit or wet else .3),'dv'); box(x-.03,x+.03,-.1,0,1.5,2.75,wh,'dv'); box(x-.55,x+.55,-.1,0,2.05,2.1,wh,'dv')
    for x in(-2.5,2.5): okno(x,0,1.5,.8,1.4); G('planter_box_01',x*1.0,-2.2,.6,0,.38)
    ball(0,-1.4,3.42,.13,F('#ffe0a0',.4,0,7),'plaf'); pt((0,-1.4,3.2),'#ffd090',170,.15)
    if trees:
        for k,(x,y,h) in enumerate([(-6.4,-3.2,6.4),(6.6,-3.6,6),(-10.5,-4,7),(11,-4.4,6.6),(-15,-3,7)]): leaf_tree(x,y,h,seed=k+2,dens=1500)
        for x in(-5.2,5.2): skam(x,-1.2,0); box(x-1.5,x+1.5,-2.6,-2.2,0,.35,F('#8a9a8a',.8),'klumba',.05); [G('shrub_02',x-1+k*.6,-2.4,.3,k,.6) for k in range(4)]
        r=random.Random(4); V=[];Fc=[]
        for k in range(900): x,y=r.gauss(0,8),r.uniform(-12,-3); s=r.uniform(.03,.07); a=r.uniform(0,6.3); i=len(V); V+=[(x+math.cos(a+q)*s*(1.5 if j%2==0 else .8),y+math.sin(a+q)*s*(1.5 if j%2==0 else .8),.03) for j,q in enumerate((0,1.57,3.14,4.71))]; Fc.append((i,i+1,i+2,i+3))
        for k in range(3): mesh('list_z',V,Fc[k*300:(k+1)*300],F(['#d8953a','#c8662a','#e0b84a'][k],.7))
# ── КОМНАТА Диаса (стол у окна)
def komnata(noch=1,laptop=0,okno=1):
    A=P('painted_plaster_wall',.35,hx('#5f7390')); 
    rect(-2.2,2.2,-2.4,2.0,0,P('wood_floor_worn',.5,(.9,.75,.6)),'floor'); rect(-2.2,2.2,-2.4,2.0,2.7,F('#8a94a4',.9),'ceil'); box(-2.3,-2.2,-2.4,2,0,2.7,A,'wall'); box(2.2,2.3,-2.4,2,0,2.7,A,'wall')
    if okno: [box(a[0],a[1],2.0,2.25,a[2],a[3],A,'wall') for a in((-2.2,-.95,0,2.7),(.95,2.2,0,2.7),(-.95,.95,0,.95),(-.95,.95,2.35,2.7))]
    wh=F('#d8dce4',.5); okno and [box(q-.035,q+.035,2.1,2.16,.95,2.35,wh,'win') for q in(-.92,0,.92)]; okno and [box(-.95,.95,2.1,2.16,z-.03,z+.03,wh,'win') for z in(.97,2.33)]; okno and box(-1.05,1.05,1.84,2.1,.92,.96,wh,'sill')
    for s in((-1,1) if okno else ()):
        pts=[(s*(.78+.62*k/24),1.93+.04*math.sin(k*1.6)) for k in range(25)]; mesh('shtora',[(a,b,z) for a,b in pts for z in(.3,2.5)],[(2*k,2*k+2,2*k+3,2*k+1) for k in range(24)],F('#a8493c',.9),smooth=True)
    if okno: curve([(-1.5,1.93,2.52),(1.5,1.93,2.52)],.014,F('#3a2a24',.5),'karniz')
    # ночной город за окном
    r=random.Random(9); rect(-60,60,8,90,-9,F('#0c1424',.9),'zem')
    for k in range(26):
        x=-26+k*2.1; y=r.uniform(24,44); h=r.uniform(5,17); box(x,x+r.uniform(1.6,3),y,y+3,-9,-9+h,F('#1a2740',.9),'dom')
        for q in range(int(h*1.6)): box(x+r.uniform(.1,1.4),x+0,y-.05,y-.02,0,0,F('#ffcf80',.5),'n') if 0 else None
        for q in range(int(h*.9)):
            a=x+r.uniform(.15,1.3); b=-9+r.uniform(.5,h-.5); box(a,a+.28,y-.06,y-.02,b,b+.36,F(r.choice(['#ffc878','#ffb060','#ffe0a8']),.5,0,3.2),'ogni')
    gory(300,60,-300,300,'#1c2a44','#7088a8',5,-9)
    # стол
    tp=P('oak_veneer_01',.9,(.95,.66,.42)); box(-1.05,1.05,.95,1.72,.73,.765,tp,'stol',.01); [box(q-.03,q+.03,1.0,1.68,0,.73,tp,'stol') for q in(-1.0,1.0)]; box(.45,1.0,1.02,1.68,.2,.73,tp,'stol'); [box(.47,.98,1.0,1.02,.23+k*.17,.38+k*.17,P('oak_veneer_01',.9,(1.05,.74,.5)),'stol',.005) for k in range(3)]
    G('desk_lamp_arm_01',.78,1.52,.765,2.4,.55); spot((.52,1.34,1.24),(.1,1.2,.77),105,'#ffc070',62,.05,.7); pt((.5,1.3,1.18),'#ffc070',5,.05)
    G('book_encyclopedia_set_01',-.72,1.55,.765,0,.24); G('alarm_clock_01',.2,1.62,.765,3.1,.13); okno and G('potted_plant_04',-.35,1.93,.96,0,.26); G('stationery_supplies',.42,1.62,.765,0,.13)
    if not laptop:
        for k,(x,y,a,c) in enumerate([(-.35,1.2,.3,'#d8363a'),(-.52,1.32,-.4,'#e85a5a'),(.32,1.12,.9,'#f0e8d8'),(-.15,1.42,-.2,'#d8363a')]): o=box(-.07,.07,-.05,.05,0,.002,F(c,.8),'bumaga'); o.matrix_world=Matrix.Translation((x,y,.767+k*.001))@Matrix.Rotation(a,4,'Z')
    # полка, плакаты, кровать, вещи
    for z in(1.55,1.95): box(-2.2,-1.92,-.2,1.5,z,z+.03,tp,'polka')
    pic('books.jpg',(-1.93,.2,1.75),.8,.33,'+x'); pic('books.jpg',(-1.93,.9,2.14),1.0,.3,'+x'); ball(-2.03,1.2,1.7,.11,F('#e8e4dc',.5),'myach'); 
    okno and pic('p1.jpg',(1.62,1.985,1.75),.5,.7,'-y',name='pl'); okno and pic('p2.jpg',(-1.62,1.985,1.72),.5,.7,'-y',name='pl'); pic('karta.jpg',(2.18,.3,1.7),1.3,.9,'-x',name='pl'); pic('p6.jpg',(2.18,1.35,1.75),.46,.66,'-x',name='pl')
    box(1.2,2.2,-2.0,.4,.0,.32,P('oak_veneer_01',.9,(.7,.5,.36)),'krov'); box(1.22,2.18,-2.0,.38,.32,.52,F('#34507a',.95),'krov',.06); box(1.3,2.1,-.1,.34,.52,.66,F('#d8dce8',.95),'krov',.06); bag(-1.75,.35,0,'#b5302f',1.2,1.15)
    cyl(0,.0,0,.012,.85,F('#3f5a80',.95),'kover'); box(-.3,.3,.3,.8,.44,.5,F('#2a3444',.7),'stul',.04); cyl(0,.55,.06,.44,.03,F('#2a2e34',.4,.6),'stul')
    for k in range(18): x=-2.0+k*.235; ball(x,1.96,2.42-.05*math.sin(k*1.05)**2,.018,F(['#ffc060','#ff8a5a','#ffe0a0'][k%3],.4,0,14),'girl')
    world('#1c2c50',1.3); area((0,2.6,1.7),(0,0,.8),1.8,1.4,'#6a8cd0',60); area((0,-.4,2.65),(0,-.4,0),3,3,'#5a70a8',14)
# ── ВЫПУСКНОЙ: актовый зал
def zal(col=1):
    rect(-7,7,-7,7,0,P('herringbone_parquet',.6,(.95,.62,.42),bump=.15),'floor'); _x=[n for n in S._m if n[0]=='herringbone_parquet']; rect(-7,7,-7,7,5.4,F('#3a2a34',.9),'ceil'); A=P('painted_plaster_wall',.3,hx('#6a4a5a')); [box(*a,0,5.4,A,'wall') for a in((-7.1,-7,-7,7),(7,7.1,-7,7),(-7,7,-7.1,-7),(-7,7,7,7.1))]
    box(-5.2,5.2,4.6,7,0,.9,P('oak_veneer_01',.5,(.7,.42,.28)),'scena',.02); rect(-5.2,5.2,4.6,7,.905,P('wood_floor_worn',.5,(.8,.6,.45)),'scena')
    N=190; pts=[(-5.4+10.8*k/N,6.7+.13*math.sin(k*.95)) for k in range(N+1)]; mesh('zanaves',[(a,b,z) for a,b in pts for z in(.9,5.1)],[(2*k,2*k+2,2*k+3,2*k+1) for k in range(N)],F('#a01c34',.75),smooth=True)
    for s in(-1,1): pts=[(s*(4.2+1.6*k/30),4.75+.12*math.sin(k*1.3)) for k in range(31)]; mesh('zanaves',[(a,b,z) for a,b in pts for z in(.1,5.2)],[(2*k,2*k+2,2*k+3,2*k+1) for k in range(30)],F('#7c1228',.75),smooth=True)
    pic('s_vyp.png',(0,6.45,3.7),4.6,.86,'-y',.7,'vyv')
    for j,(y,sag,z0) in enumerate([(3.4,.75,4.9),(.6,.95,5.0),(-2.2,.8,5.0),(5.2,.5,4.8)]):
        L=[(-7+14*k/40,y,z0-sag*(1-((k/40*4)%1*2-1)**2)*.8) for k in range(41)]; curve(L,.008,F('#1a1418',.6),'girl'); [ball(p[0],p[1],p[2]-.06,.05,F(['#ffcf7a','#ffb45a','#ffe2a8'][k%3],.4,0,26),'girl') for k,p in enumerate(L)]
    r=random.Random(2)
    for s in(-1,1):
        for k in range(20): z=.4+k*.23; ball(s*(5.0-.0*k)+r.uniform(-.16,.16)-s*max(0,(z-3.4))*1.2,4.3+r.uniform(-.14,.14),z,r.uniform(.14,.2),F(['#e8b04a','#f4ead8','#c8344a','#e8b04a'][k%4],.25),'shar')
        for k in range(5): G('plastic_monobloc_chair_01' if 0 else 'SchoolChair_01',s*6.4,-4+k*1.3,0,-s*1.57,.86)
        box(s*5.9-.4,s*5.9+.4,4.9,5.5,.9,2.4,F('#16161a',.6),'kolonka',.03); [cyl(s*5.9,4.89,1.2+q,1.21+q,.01,F('#333',.5),'k') for q in()]
    ball(0,1.6,4.35,.34,F('#dfe6ee',.08,1),'disko'); curve([(0,1.6,4.6),(0,1.6,5.4)],.01,F('#222222',.5),'disko')
    for k in range(70): x,y=r.uniform(-6,6),r.uniform(-6,4); box(x,x+.05,y,y+.035,.002,.006,F(r.choice(['#e8b04a','#c8344a','#f4ead8','#5a8ac0']),.5),'konf')
    # стол с пуншем
    box(-6.2,-4.6,-.6,.4,0,.78,F('#f0e8dc',.9),'stol',.02); cyl(-5.4,-.1,.78,.98,.2,F('#c8344a',.15),'punch',.26); [cyl(-5.9+k*.2,-.45+(k%2)*.16,.78,.9,.035,F('#e8f0f4',.1),'stak',.045) for k in range(5)]
    world('#2a1c30',.5); spot((-4.5,3.8,5.0),(-.8,0,0),46,'#ff9a5a',900,.1); spot((4.8,3.6,5.0),(1.2,-.4,0),46,'#8a6aff' if col else '#ffb060',760,.1); spot((0,-5,5.2),(0,2,1),70,'#ffc890',420,.3); area((0,5.8,4.9),(0,3,0),6,.6,'#ff6a5a',120)
# ── КБТУ: парадный вход (Толе би). Здание с колоннами
def kbtu(noch=0,wet=0):
    A=P('painted_plaster_wall',.18,hx('#e6d2a2')); wh=F('#efe6d0',.6); G2=P('granite_tile',.5,(.8,.62,.56),wet); 
    rect(-60,60,-50,2,0,P('concrete_pavement' if 1 else '',.25,(.95,.9,.86),wet,.4),'road'); box(-31,31,2.4,14,0,21,A,'wall'); box(-46,-31,5,16,0,17,A,'wall'); box(31,46,5,16,0,17,A,'wall'); box(-31.4,31.4,-1.2,14.4,19,20.2,wh,'wall'); box(-31.8,31.8,-1.6,14.8,20.2,21,wh,'wall'); box(-46.4,46.4,4.4,16.4,17,17.8,wh,'wall')
    for i in range(6): box(-27-i*.4,27+i*.4,-1.6-i*.42,2.4,0,1.8-.3*i,G2,'kr',.02)
    lt='#ffcb80' if noch else None
    for i in range(-5,6):
        x=i*5; cyl(x-2.5,-.2,1.8,19,.62,wh,'kol',.54,36); box(x-2.5-.85,x-2.5+.85,-1.05,.65,1.8,2.3,wh,'kol',.04); box(x-2.5-.8,x-2.5+.8,-1.0,.6,18.3,19,wh,'kol',.04)
        for j in range(4):
            if j==0 and abs(i)<=1: continue
            okno(x,2.4,3.0+j*4.1,1.9,2.6,lit=lt if noch and (i*3+j*5)%7<4 else None)
    cyl(27.5,-.2,1.8,19,.62,wh,'kol',.54,36)
    for x in(-5,0,5): box(x-1.5,x+1.5,2.2,2.45,1.8,6.2,P('oak_veneer_01',.4,(.7,.4,.2)),'dv',.03); [box(x+q-.5,x+q+.5,2.15,2.25,2.6,5.7,F('#ffd48a',.3,0,2.4 if noch else .4),'dv') for q in(-.7,.7)]
    pic('s_kbtu.png',(0,-1.62,20.6),6,1.1,'-y',.1 if not noch else .6,'vyv')
    for s in(-1,1):
        for i in range(4):
            for j in range(4): okno(s*(33.5+i*3.4),5,2.6+j*3.6,1.5,2.1,lit=lt if noch and (i+j*3)%3==0 else None)
    for k,(x,y) in enumerate([(-17,-9),(17,-9.5),(-26,-12),(26,-12),(-10.5,-13),(11,-14)]): leaf_tree(x,y,8.5,seed=k+11,dens=1900); box(x-1.2,x+1.2,y-1.2,y+1.2,0,.35,wh,'klumba',.04)
    for k in range(4): lamp(-9+k*6,-7.5,4.6,on=noch); 
    for x in(-6.5,6.5): skam(x,-9,0)
    r=random.Random(4); V=[];Fc=[]
    for k in range(1200): x,y=r.gauss(0,12),r.uniform(-24,-4); s=r.uniform(.05,.1); a=r.uniform(0,6.3); i=len(V); V+=[(x+math.cos(a+q)*s*(1.5 if j%2==0 else .8),y+math.sin(a+q)*s*(1.5 if j%2==0 else .8),.03) for j,q in enumerate((0,1.57,3.14,4.71))]; Fc.append((i,i+1,i+2,i+3))
    for k in range(3): mesh('list_z',V,Fc[k*400:(k+1)*400],F(['#d8953a','#c8662a','#e0b84a'][k],.7))
# ── АТРИУМ: лестница, галерея, стеклянный верх
def atrium():
    A=P('painted_plaster_wall',.3,hx('#e8dcc0')); wh=F('#f4eee0',.5); mr=P('marble_01',.5,(1.05,1.,.92))
    rect(-9,9,-10,9,0,mr,'floor'); 
    for i in range(-8,9,2): box(i-.03,i+.03,-10,9,.001,.004,F('#b88a5a',.4),'floor')
    [box(*a,0,10,A,'wall') for a in((-9.2,-9,-10,9),(9,9.2,-10,9),(-9,9,9,9.2))]
    # парадная лестница к площадке, наверху галерея
    for k in range(14): box(-2.6,2.6,1.6+k*.32,9,k*.16,(k+1)*.16,mr,'lest',.008); box(-1.5,1.5,1.585+k*.32,1.6+k*.32+.32,(k)*.16+.0,(k+1)*.16+.006,F('#a02c38',.9),'lest_k')
    for s in(-1,1):
        L=[(s*2.75,1.5+k*.32,k*.16+.95) for k in range(15)]; curve(L,.045,P('wood_table_001',1.,(.9,.55,.35)),'per'); [cyl(s*2.75,1.6+k*.32,k*.16,k*.16+.95,.02,F('#c8a050',.3,.9),'per') for k in range(14)]
        box(s*6-3.2 if s>0 else -9,9 if s>0 else -6+3.2,2.6,9,3.3,3.65,wh,'gal'); [cyl(s*q,2.9,0,3.3,.26,wh,'kol',.23) for q in(3.4,6.2,8.6)]; [cyl(s*q,2.9,3.65,8.6,.22,wh,'kol',.2) for q in(3.4,6.2,8.6)]
        curve([(s*2.8,2.7,4.6),(s*9,2.7,4.6)],.045,P('wood_table_001',1.,(.9,.55,.35)),'per'); [cyl(s*(2.8+k*.25),2.7,3.65,4.6,.016,F('#c8a050',.3,.9),'per') for k in range(25)]
        for k,p in enumerate(['p3','p4','p5'] if s<0 else ['p6','p1','p2']): pic(p+'.jpg',(s*8.98,-6+k*2.6,1.95),1.0,1.4,'+x' if s<0 else '-x',.15,frame=wh)
        G('potted_plant_01',s*3.5,1.2,0,1,1.7); G('potted_plant_02',s*7.6,-1.2,0,1,1.3); skam(s*5.6,-2.0,0,'#a86a3a')
        for x in(4.4,7.4): okno(s*x,9,4.4,1.7,2.9,lit='#c8b890')
    okno(0,9,3.6,3.6,4.4,lit='#c8b890')
    for i in range(-4,5): box(i*2.2-.05,i*2.2+.05,-10,9,8.9,9.05,F('#8a7a60',.5),'ferma')
    for j in range(-4,5): box(-9,9,j*2.2-.05,j*2.2+.05,8.9,9.05,F('#8a7a60',.5),'ferma')
    for k,x in enumerate((-3.4,0,3.4)): cyl(x,-1,6.6,6.66,.8,F('#c8a050',.3,.9),'lustra'); cyl(x,-1,6.4,6.6,.74,F('#ffe6b8',.4,0,4),'lustra'); curve([(x,-1,6.6),(x,-1,8.9)],.01,F('#5a4a34',.5),'lustra')
    world('#c8d8ec',.42); sun(-38,52,'#ffd8a0',3.4,1.5); area((0,-1,8.6),(0,-1,0),14,14,'#e8eef8',240)
# ── БИБЛИОТЕКА вечером
def bibl():
    A=P('painted_plaster_wall',.3,hx('#5a4a44')); wd=P('oak_veneer_01',.6,(.62,.36,.2)); rect(-7,7,-7,6,0,P('herringbone_parquet',.6,(.8,.52,.36)),'floor'); rect(-7,7,-7,6,4.4,F('#4a3a34',.9),'ceil'); box(-7,7,6,6.1,0,.8,A,'wall'); box(-7,7,6,6.1,3.9,4.4,A,'wall')
    for i in range(8): x=-7+i*2; box(x-.12,x+.12,5.9,6.1,.8,3.9,wd,'win'); 
    for z in(.8,2.4,3.88): box(-7,7,5.92,6.08,z-.05,z+.05,wd,'win')
    for s in(-1,1):
        for y in range(5): 
            Y=-5+y*2.1; box(s*6.9-.05,s*6.9+.05,Y-1,Y+1,0,3.3,wd,'shkaf'); [box(s*6.7-.2,s*6.7+.2,Y-1,Y+1,.1+k*.6,.13+k*.6,wd,'shkaf') for k in range(6)]; [pic('books.jpg',(s*6.52,Y,.36+k*.6),1.92,.44,'-x' if s>0 else '+x') for k in range(5)]; [box(s*6.7-.2,s*6.7+.2,Y+q-.03,Y+q+.03,0,3.3,wd,'shkaf') for q in(-1,1)]
    for j,y in enumerate((-2.4,.6,3.4)):
        for x in(-2.9,0,2.9):
            n=f'st{j}'; box(x-1.15,x+1.15,y-.45,y+.45,.72,.77,wd,n,.01); [box(x+q-.05,x+q+.05,y-.35,y+.35,0,.72,wd,n) for q in(-1,1)]
            box(x-.26,x+.26,y+.0,y+.08,1.0,1.13,F('#ffa840',.4,0,2.2),'abazhur',.03); cyl(x,y+.04,.77,1.01,.015,F('#c8a050',.3,.9),n); cyl(x,y+.04,.77,.785,.08,F('#c8a050',.3,.9),n); area((x,y+.04,.93),(x,y+.04,0),.9,.06,'#ffb050',24); pt((x,y-.12,1.05),'#ffb050',7,.1)
            box(x-.75,x-.45,y-.2,y+.02,.77,.80,F('#7a3a3a',.8),n); box(x-.72,x-.48,y-.19,y+.0,.80,.84,F('#3a5a7a',.8),n); box(x+.4,x+.72,y-.22,y+.0,.77,.778,F('#f4ecd8',.9),n)
            for q in(-.5,.5): (j,x)!=(1,0) and G('WoodenChair_01',x+q,y-.75,0,3.14,.95); (j,x)!=(0,0) and G('WoodenChair_01',x+q,y+.78,0,0,.95)
    r=random.Random(3)
    for k in range(60): x=r.uniform(-24,24);y=r.uniform(30,46);z=r.uniform(-3,14); box(x,x+.34,y,y+.1,z,z+.46,F(r.choice(['#ffcf80','#ffb860','#a8c8ff']),.5,0,3),'ogni')
    gory(300,70,-300,300,'#22345a','#8aa0c8',6,-10); world('#22335c',1.0)
# ── КОФЕЙНЯ внутри: окно на улицу (y=+3), стойка (y=−3)
def kofe(noch=1,bar=1,dozhd=1):
    br=P('brown_planks_03',.5,(.7,.45,.3)); A=P('painted_plaster_wall',.35,hx('#7a4a3a')); wd=P('wood_table_001',.8,(1,.7,.48)); rect(-4.5,4.5,-3.6,3,0,P('wood_floor_worn',.5,(.8,.6,.45)),'floor'); rect(-4.5,4.5,-3.6,3,3.1,F('#4a342c',.9),'ceil'); box(-4.6,-4.5,-3.6,3,0,3.1,A,'wall'); box(4.5,4.6,-3.6,3,0,3.1,A,'wall'); box(-4.5,4.5,-3.7,-3.6,0,3.1,A,'wall')
    box(-4.5,4.5,3,3.15,0,.55,br,'wall'); box(-4.5,4.5,3,3.15,2.75,3.1,br,'wall'); [box(x-.06,x+.06,2.98,3.14,.55,2.75,F('#2a1c18',.5),'win') for x in(-4.4,-1.6,1.6,4.4)]; box(-4.5,4.5,2.7,3,.5,.55,wd,'sill')
    # стойка
    box(-3.4,1.6,-2.2,-1.55,0,1.05,br,'bar',.01); box(-3.5,1.7,-2.3,-1.45,1.05,1.1,wd,'bar',.012); 
    box(-1.0,-.1,-2.25,-1.75,1.1,1.55,F('#c8ccd0',.2,.9),'mash',.04); box(-.95,-.15,-1.76,-1.72,1.3,1.5,F('#22262a',.4),'mash'); [cyl(-.8+k*.5,-1.7,1.18,1.28,.03,F('#22262a',.3),'mash') for k in(0,1)]; [cyl(-.9+k*.16,-2.0,1.55,1.64,.045,F('#f4ece0',.3),'chash',.055) for k in range(5)]
    [cyl(.5+k*.14,-1.75,1.1,1.2,.045,F(['#f4ece0','#d8a060','#7a9a8a'][k%3],.3),'chash',.055) for k in range(5)]; box(-3.1,-2.1,-2.1,-1.6,1.1,1.5,F('#e8f0f0',.05,0,0,Transmission_Weight=.9),'vitr',.01); [ball(-2.9+k*.2,-1.85,1.18,.07,F(['#c8823a','#e0a050'][k%2],.7),'bulka',.7) for k in range(5)]
    for z in(1.7,2.15): box(-3.3,1.4,-3.6,-3.35,z,z+.04,wd,'polka'); 
    r=random.Random(8)
    for z in(1.74,2.19):
        for k in range(22): x=-3.2+k*.205; h=r.uniform(.12,.26); cyl(x,-3.47,z,z+h,r.uniform(.04,.065),F(r.choice(['#c86a3a','#4a7a7a','#e8d8b8','#7a3a3a','#d8a850','#5a4a3a']),.35),'banka')
    pic('menu.jpg',(3.0,-3.58,2.0),1.7,1.32,'+y',.25,frame=wd); G('wall_clock',2.0 if not bar else 1.75,-3.56,2.55,math.pi,.42)
    # столики у окна
    for k,x in enumerate((-3.0,0,3.0)):
        n=f'tb{k}'; cyl(x,2.0,.72,.76,.42,wd,n); cyl(x,2.0,.02,.72,.035,F('#22262a',.4,.6),n); cyl(x,2.0,0,.03,.24,F('#22262a',.4,.6),n); cyl(x-.12,1.95,.76,.84,.04,F('#f4ece0',.3),n,.05); cyl(x-.12,1.95,.76,.765,.08,F('#f4ece0',.3),n)
        for s in(-1,1): G('dining_chair_02',x+s*.72,2.0,0,-s*1.57,.9)
        cyl(x,2.0,2.0,2.22,.2,F('#c8582a',.5),'lampa',.06); ball(x,2.0,2.0,.07,F('#ffd08a',.4,0,20),'lampa'); curve([(x,2.0,2.2),(x,2.0,3.1)],.008,F('#1a1414',.5),'lampa'); pt((x,2.0,1.88),'#ffb868',46,.08)
    for x in(-2.6,-.9,.8): cyl(x,-1.75,2.25,2.42,.16,F('#2a6a6a',.4),'lampa',.05); ball(x,-1.75,2.25,.06,F('#ffd08a',.4,0,20),'lampa'); curve([(x,-1.75,2.4),(x,-1.75,3.1)],.008,F('#1a1414',.5),'lampa'); pt((x,-1.75,2.12),'#ffb868',40,.08)
    G('potted_plant_01',4.0,2.4,0,0,1.5); G('potted_plant_02',-4.1,-.6,0,0,1.2)
    # улица за окном
    rect(-30,30,3.2,30,-.15,P('worn_asphalt',.3,(.5,.5,.6),1.,.4),'road')
    for k in range(9): x=-14+k*3.5; box(x,x+3.4,15,20,-.2,9,F(['#2a2c40','#342c3c','#26324a'][k%3],.9),'dom'); [okno(x+.9+(q%2)*1.5,15,1.0+(q//2)*2.5,.9,1.4,lit=['#ffc878',None,'#ffb060',None,None][(k*2+q)%5]) for q in range(6)]
    for x in(-6,1.5,8): lamp(x,7,4,e=240)
    world('#1c2744',.8)
# ── АРБАТ снаружи: ряд домов, кофейня в центре (y=0)
def arbat(wet=1.,vitr=1,tb=(-2.9,-1.3,2.5)):
    rect(-40,40,-40,.3,0,P('square_concrete_pavers',.42,(.8,.8,.88),wet,.5),'road')
    D=[(-19,7.4,8.5,'#4a4a62'),(-11.4,7.2,10,'#5a4450'),(-4,8,8.8,'#6a4a48'),(4.2,7.4,10.4,'#454f6a'),(11.8,8,8.6,'#5c4a5a')]
    for k,(x,wd,h,c) in enumerate(D):
        A=P('painted_plaster_wall',.3,hx(c)); box(x,x+wd,0,7,0,h,A,'wall'); box(x-.1,x+wd+.1,-.25,.1,h-.35,h,F('#9a8a88',.7),'karn'); box(x,x+wd,-.12,.05,3.35,3.55,F('#9a8a88',.7),'karn'); n=int(wd//1.8)
        for j in range(int((h-4)//2.6)):
            for i in range(n): okno(x+(i+.5)*wd/n,0,4.3+j*2.7,.95,1.6,lit=['#ffc878',None,None,'#ffb060',None,None,'#a8c0ff'][(k*3+i*2+j*5)%7],cur='#d8a878' if (i+j)%3==0 else None)
    # кофейня: витрина, маркиза, вывеска
    fr=F('#241618',.5); x0,x1=-4,4; box(x0+.2,x1-.2,-.22,.0,0,.5,P('brown_planks_03',.5,(.6,.34,.24)),'vit'); 0
    if vitr:
        pic('vitrina.jpg',(0,-.06,1.625),7.6,2.25,'-y',1.5,'vit0') if os.path.exists(TX+'vitrina.jpg') else box(x0+.2,x1-.2,-.065,-.05,.5,2.75,F('#ffb25a',.6,0,.8),'vit0')
        for k,q in enumerate((-2.8,-1.2,2.4)): ball(q,-.12,2.15,.09,F('#ffe0a0',.4,0,16),'vit_l'); cyl(q,-.12,2.18,2.36,.16,F('#c8582a',.5),'vit_l',.05)
        for q in tb: cyl(q,-.12,1.12,1.16,.34,F('#7a4a2c',.6),'vit_t'); cyl(q,-.12,.5,1.12,.025,fr,'vit_t'); cyl(q+.1,-.13,1.16,1.24,.04,F('#fff4e0',.4),'vit_t')
    for q in(x0+.2,-2.1,.0,1.4,x1-.2): box(q-.05,q+.05,-.24,-.04,.5,2.75,fr,'vit')
    box(x0+.2,x1-.2,-.24,-.04,2.7,2.85,fr,'vit'); box(.05,1.35,-.26,-.04,0,2.7,fr,'dver'); box(.17,1.23,-.28,-.2,.5,2.55,F('#ffc070',.4,0,1.5),'dver'); box(.2,.24,-.36,-.28,1.0,1.5,F('#c8a050',.3,.9),'dver')
    for k in range(16): a=x0+.1+k*(7.8/16); mesh('markiza',[(a,-.24,3.25),(a+.4875,-.24,3.25),(a+.4875,-1.25,2.72),(a,-1.25,2.72)],[(0,1,2,3)],F(['#b8402f','#f0e4d0'][k%2],.8)); mesh('markiza',[(a,-1.25,2.72),(a+.4875,-1.25,2.72),(a+.4875,-1.25,2.5),(a,-1.25,2.5)],[(0,1,2,3)],F(['#b8402f','#f0e4d0'][k%2],.8))
    pic('s_kofe.png',(0,-.3,3.62),3.6,.62,'-y',5.,'vyv'); pt((0,-1.0,3.5),'#ff9a6a',60,.2); area((-1.2,-.4,1.8),(-1.2,-5,0),5,1.8,'#ffb25a',260); area((.7,-.4,1.6),(.7,-5,0),1,1.8,'#ffb25a',60)
    pic('s_kitap.png',(-7.8,-.16,3.0),3.4,.6,'-y',1.1,'vyv'); pic('s_gul.png',(7.9,-.16,3.0),3.2,.6,'-y',1.3,'vyv')
    for q,c in((-7.8,'#7aa0c8'),(7.9,'#e88aa0')): box(q-2.8,q+2.8,-.1,-.02,.6,2.6,F(c,.5,0,.5),'vit'); [box(q+a-.04,q+a+.04,-.16,0,.6,2.6,fr,'vit') for a in(-2.8,-.95,.95,2.8)]
    r=random.Random(3); [ball(6+r.uniform(0,3.8),-.7+r.uniform(-.2,.2),.35+r.uniform(0,.3),.12,F(r.choice(['#e84a6a','#f4c0d0','#f0d060','#ffffff']),.8),'cvety') for k in range(26)]; box(5.8,10,-1.0,-.4,0,.35,F('#4a5a4a',.8),'cvety')
    for x in(-6.2,6.4,-14,14): lamp(x,-4.2,4.4,e=330)
    for x in(-9.6,9.8): leaf_tree(x,-3.6,6.4,seed=int(x+30),bare=1); cyl(x,-3.6,0,.5,.55,F('#6a5a54',.8),'kadka',.62)
    skam(-7.7,-3.1); skam(7.9,-3.3); G('metal_trash_can' if 0 else 'planter_box_01',3.6,-.75,0,0,.5)
    world('#22305a',.75)
# ── ДВОР с тополями на закате: дорога домой
def doroga():
    rect(-60,60,-20,160,0,P('worn_asphalt',.22,(1.1,1.,.92),.35,.4),'road'); 
    for s in(-1,1): box(s*3.1-.1,s*3.1+.1,-20,120,0,.16,F('#b8aea0',.9),'bord'); rect(3.2 if s>0 else -14,14 if s>0 else -3.2,-20,120,.05,P('leafy_grass',.4,(1.2,.95,.5)),'road')
    for k in range(9): topol(-4.6,2+k*6,13+k%3,seed=k+3); topol(4.8,5+k*6,12.4+k%3*1.2,seed=k+23)
    A=P('painted_plaster_wall',.25,hx('#d8b088'))
    for k in range(3):
        y=6+k*22; box(-22,-9.5,y,y+14,0,14,A,'wall')
        for j in range(4):
            for i in range(5): 
                Y=y+1.6+i*2.7; box(-9.52,-9.44,Y-.6,Y+.6,1.4+j*3.1,3.0+j*3.1,F('#34506a',.1),'ok'); box(-9.44,-9.38,Y-.03,Y+.03,1.4+j*3.1,3.0+j*3.1,F('#f0e8d8',.6),'ok')
        box(10.5,22,y+8,y+22,0,14,A,'wall'); [box(10.44,10.52,y+9.6+i*2.7-.6,y+9.6+i*2.7+.6,1.4+j*3.1,3.0+j*3.1,F('#ffcf90',.1,0,.6 if (i+j)%3==0 else 0),'ok') for i in range(5) for j in range(4)]
    for k in range(18): cyl(3.35,-6+k*2.4,.05,1.0,.03,F('#3a6a5a',.6),'zabor'); 
    curve([(3.35,-8,.95),(3.35,36,.95)],.03,F('#3a6a5a',.6),'zabor'); curve([(3.35,-8,.5),(3.35,36,.5)],.025,F('#3a6a5a',.6),'zabor')
    lamp(-3.6,9,5,on=0); lamp(-3.6,24,5,on=0); gory(700,210,-600,600,'#6a6a94','#ffd8b8',4,-5)
    r=random.Random(4); V=[];Fc=[]
    for k in range(1500): x,y=r.gauss(0,2.6),r.uniform(-6,30); s=r.uniform(.03,.07); a=r.uniform(0,6.3); i=len(V); V+=[(x+math.cos(a+q)*s*(1.5 if j%2==0 else .8),y+math.sin(a+q)*s*(1.5 if j%2==0 else .8),.06) for j,q in enumerate((0,1.57,3.14,4.71))]; Fc.append((i,i+1,i+2,i+3))
    for k in range(3): mesh('list_z',V,Fc[k*500:(k+1)*500],F(['#e0a03a','#c8702a','#ecc85a'][k],.7))

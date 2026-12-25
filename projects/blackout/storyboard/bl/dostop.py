# Достопримечательности Алматы. blender -b --python dostop.py -- <что> <out.png> <свет 1|0> [ширина] [сэмплы]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stroi import *; import render as R
PERS=os.environ.get('PERS','')
def sobor(sv):
    ohr=stena('ohra',(.80,.50,.16),gr=.3); bel=stena('belyi',(.78,.74,.66),bump=.12,gr=.25); zel=flat('krysha',(.05,.13,.10),.35,.6); st=okno_mat('okna',1.1*sv,tem=.1); zo=ZOL(); kam=pbr('kam','granite_tile',.4,(.75,.7,.68)); dv=flat('dver',(.10,.035,.015),.45); CH=[(.72,.10,.06),(.86,.62,.12),(.05,.22,.50),(.80,.78,.70),(.06,.34,.22)]; ch=cheshuya('chesh',CH,22,1.15); ch2=cheshuya('chesh2',CH,14,1.0)
    D=Dom(); b=D.box
    def karniz(x0,x1,y0,y1,z,h=.55): b(bel,x0-.25,x1+.25,y0-.25,y1+.25,z,z+h*.4); b(bel,x0-.5,x1+.5,y0-.5,y1+.5,z+h*.4,z+h); [b(bel,x+.1,x+.35,y0-.46,y0,z-.28,z) for x in np.arange(x0,x1-.3,.62)]
    def okno(x,y,z,wd=1.3,h=2.9,kok=1):
        P=ark(wd,h); D.extr(st,P,y-.02,y+.1,x,z); D.ramka(bel,P,.26,y-.22,y+.05,x,z); b(bel,x-.045,x+.045,y-.10,y,z,z+h-.1); [b(bel,x-wd/2,x+wd/2,y-.09,y,z+q-.035,z+q+.035) for q in np.arange(h*.25,h-wd*.35,h*.25)]; b(bel,x-wd/2-.45,x+wd/2+.45,y-.36,y+.05,z-.28,z-.06)
        if kok: D.ramka(bel,ark(wd+.9,h*.42+.45,ost=.55),.20,y-.32,y+.05,x,z+h*.62); D.extr(bel,ark(.42,.5,ost=.4),y-.36,y,x,z+h+.32)
    def kolon(x,y,z0,z1,r=.33): D.tochen(bel,[(r*1.5,z0),(r*1.5,z0+.3),(r*1.15,z0+.42),(r,z0+.6),(r*.86,z1-.5),(r*1.1,z1-.42),(r*1.1,z1-.32),(r*1.45,z1-.2),(r*1.45,z1)],18,x,y)
    def krest(x,y,z,h=2.6): b(zo,x-.07,x+.07,y-.05,y+.05,z,z+h); b(zo,x-h*.27,x+h*.27,y-.05,y+.05,z+h*.60,z+h*.60+.14); b(zo,x-h*.13,x+h*.13,y-.05,y+.05,z+h*.80,z+h*.80+.1); D.tochen(zo,[(0,z+h),(.1,z+h+.08),(0,z+h+.18)],8,x,y)
    def luk(x,y,z,r): # луковка с крестом
        P=[(.55,0),(.62,.10),(.80,.30),(.98,.62),(1.,.90),(.90,1.22),(.64,1.58),(.36,1.92),(.16,2.24),(.06,2.6),(.03,2.9)]; D.tochen(zo,[(a*r,z+q*r) for a,q in P],24,x,y); krest(x,y,z+2.8*r,2.1*r+.7)
    def glava(x,y,z,r,hb,n=8,big=0): # барабан с окнами + чешуйчатый купол + фонарик + луковка
        a0=math.pi/n; D.tochen(ohr,[(r,z),(r,z+hb)],n,x,y,a0,False); D.tochen(bel,[(r+.02,z),(r+.3,z),(r+.3,z+.35),(r+.1,z+.5)],n,x,y,a0); D.tochen(bel,[(r+.1,z+hb-.5),(r+.35,z+hb-.3),(r+.62,z+hb),(r+.62,z+hb+.22),(r*.9,z+hb+.3)],n,x,y,a0)
        for i in range(n):
            a=a0+2*math.pi*(i+.5)/n; T0=D.T.copy(); D.T=T0@Matrix.Translation((x,y,z))@Matrix.Rotation(a+math.pi/2,4,'Z'); rr=r*math.cos(math.pi/n); ww=2*r*math.sin(math.pi/n); okno(0,-rr,.8,ww*.42,hb-1.7,0); D.ramka(bel,ark(ww*.80,.62*ww,ost=.5),.13,-rr-.55,-rr,0,hb+.1); D.extr(ohr,ark(ww*.80,.62*ww,ost=.5),-rr-.40,-rr,0,hb+.1); D.T=T0
            q=a0+2*math.pi*i/n; D.tochen(bel,[(.22,z+.4),(.2,z+hb-.4)],10,x+(r+.05)*math.cos(q),y+(r+.05)*math.sin(q))
        zz=z+hb+.3; P=[(r*math.cos(t)*1.03,zz+r*1.3*math.sin(t)) for t in np.linspace(0,1.25,14)]; D.tochen(ch,P,48,x,y); D.tochen(zo,[(P[-1][0]+.12,P[-1][1]-.1),(P[-1][0]+.2,P[-1][1]+.12),(r*.26,P[-1][1]+.25)],24,x,y); D.tochen(bel,[(r*.25,P[-1][1]+.2),(r*.25,P[-1][1]+r*.62),(r*.36,P[-1][1]+r*.68),(r*.36,P[-1][1]+r*.76),(r*.16,P[-1][1]+r*.86)],8,x,y); luk(x,y,P[-1][1]+r*.84,r*.30+.12)
    # цоколь, основной объём
    b(kam,-13.4,13.4,-.4,46,0,1.1); b(ohr,-12.6,12.6,0,45,1.1,11.5); b(ohr,-15.4,15.4,17,33,1.1,11.5); b(kam,-16.1,16.1,16.4,33.6,0,1.1); karniz(-12.6,12.6,0,45,11.3); karniz(-15.4,15.4,17,33,11.3); D.extr(zel,[(-13,0),(13,0),(5,3.4),(-5,3.4)],0,45,0,11.9)
    for s in(-1,1):
        for x in(6.9,10.6): okno(s*x,0,2.6,1.5,3.6)
        for x in(6.9,10.6): D.extr(st,ark(1.1,1.5),-.02,.1,s*x,8.3); D.ramka(bel,ark(1.1,1.5),.2,-.2,.05,s*x,8.3)
        for x in(4.9,8.75,12.35): b(bel,s*x-.38,s*x+.38,-.30,.1,1.1,11.3); b(bel,s*x-.5,s*x+.5,-.42,.1,1.1,1.8); b(bel,s*x-.5,s*x+.5,-.42,.1,10.6,11.3)
    b(bel,-12.7,12.7,-.32,.05,7.15,7.55)
    # боковые стены
    for s in(-1,1):
        T0=D.T.copy(); D.T=Matrix.Rotation(s*math.pi/2,4,'Z')
        for y in(4,8.5,13,37,41.5): okno(s*y,-12.6,2.6,1.5,3.6)
        for y in(20,25,30): okno(s*y,-15.4,2.6,1.7,4.6)
        D.T=T0
    # паперть: ступени, портик, фронтон, дверь
    for i in range(8): b(kam,-5.4-.32*(8-i),5.4+.32*(8-i),-7.2-.36*(8-i),0,i*.155,(i+1)*.155)
    b(ohr,-4.6,4.6,-4.2,0,1.24,7.2); karniz(-4.7,4.7,-6.6,0,7.0,.7)
    for x in(-4.3,-2.5,2.5,4.3): kolon(x,-6.2,1.24,7.0,.36)
    for x in(-4.3,4.3): kolon(x,-3.9,1.24,7.0,.36)
    D.extr(bel,[(-5.4,0),(5.4,0),(0,2.7)],-7.0,-6.5,0,7.7); D.extr(ohr,[(-4.3,.28),(4.3,.28),(0,2.25)],-7.08,-6.9,0,7.7); D.extr(zel,[(-5.7,-.05),(0,2.85),(5.7,-.05),(5.7,.18),(0,3.1),(-5.7,.18)],-7.2,0,0,7.72); D.tochen(zo,[(.0,0),(.5,.02)],20); 
    P=ark(2.6,4.6); D.extr(dv,ark(2.6,4.6),-4.26,-4.1,0,1.24); D.extr(st,[(a*.86,q*.86+3.2) for a,q in [(1.3*math.cos(t),1.3*math.sin(t)) for t in np.linspace(0,math.pi,12)]],-4.30,-4.2,0,1.24); D.ramka(bel,P,.42,-4.5,-4.1,0,1.24)
    for x in(-.62,.62): b(st,x-.42,x+.42,-4.31,-4.2,2.6,4.1); [b(bel,x-.47,x+.47,-4.33,-4.2,q,q+.07) for q in(2.53,3.32,4.1)]; D.tochen(zo,[(.05,2.1),(.05,2.5)],8,x*.25,-4.38)
    for x in(-3.5,3.5): okno(x,-4.2,2.4,1.0,2.7,0)
    for x in(-1.9,1.9): D.tochen(st,[(0,5.0),(.16,5.05),(.2,5.35),(.12,5.6),(0,5.62)],10,x,-6.2)
    # второй ярус: килевидный фронтон с большим окном
    b(ohr,-4.9,4.9,-.6,6.4,11.3,15.2); D.extr(ohr,ark(9.8,7.4,18,.32),-.8,.2,0,11.8); D.ramka(bel,ark(9.8,7.4,18,.32),.55,-1.15,.2,0,11.8); D.ramka(bel,ark(8.2,6.2,18,.3),.22,-1.0,0,0,12.); okno(0,-.8,12.5,2.6,4.2,0); [okno(s*2.9,-.8,12.5,1.0,2.5,0) for s in(-1,1)]
    # колокольня
    z=17.2; b(ohr,-3.7,3.7,-.4,7,z-2,z+6.2); karniz(-3.7,3.7,-.4,7,z+5.9,.7); okno(0,-.4,z+1.0,1.9,3.9); [kolon(s*x,-.62,z+.2,z+5.7,.24) for s in(-1,1) for x in(1.75,3.35)]; T0=D.T.copy()
    for s in(-1,1): D.T=Matrix.Translation((0,3.3,0))@Matrix.Rotation(s*math.pi/2,4,'Z'); okno(0,-3.7,z+1.,1.9,3.9)
    D.T=T0
    for s in(-1,1): D.tochen(ch2,[(.9,z+6.6),(.7,z+7.6),(.2,z+8.8),(.06,z+9.2)],12,s*3.0,.4); luk(s*3.0,.4,z+8.9,.28)
    z=23.8; cy=3.3; D.tochen(ohr,[(3.25,z),(3.25,z+7.)],8,0,cy,math.pi/8); D.tochen(bel,[(3.3,z),(3.7,z+.05),(3.7,z+.5),(3.3,z+.6)],8,0,cy,math.pi/8); D.tochen(bel,[(3.3,z+6.4),(3.6,z+6.6),(3.95,z+7.),(3.95,z+7.25),(2.9,z+7.3)],8,0,cy,math.pi/8)
    for i in range(8):
        a=2*math.pi*i/8; D.T=Matrix.Translation((0,cy,0))@Matrix.Rotation(a,4,'Z'); rr=3.25*math.cos(math.pi/8); P=ark(1.25,4.0); D.extr(st if sv else dv,P,-rr-.02,-rr+.1,0,z+1.2); D.ramka(bel,P,.2,-rr-.2,-rr+.05,0,z+1.2); [b(bel,-.62,.62,-rr-.1,-rr,z+1.2+q,z+1.27+q) for q in(.35,.7,1.05)]; D.extr(ohr,ark(2.3,1.9,ost=.6),-rr-.5,-rr,0,z+7.1); D.ramka(bel,ark(2.3,1.9,ost=.6),.17,-rr-.62,-rr,0,z+7.1); D.T=Matrix.Translation((0,cy,0))@Matrix.Rotation(a+math.pi/8,4,'Z'); D.tochen(bel,[(.2,z+.5),(.18,z+6.5)],10,0,-3.3)
    D.T=T0; D.tochen(ch,[(3.3,z+7.3),(2.7,z+9.2),(1.9,z+11.8),(1.25,z+14.)],8,0,cy,math.pi/8,uvk=(1,1)); D.tochen(zo,[(1.45,z+13.9),(1.5,z+14.2),(1.0,z+14.4)],16,0,cy); D.tochen(bel,[(.95,z+14.3),(.95,z+16.2),(1.25,z+16.4),(1.25,z+16.6),(.7,z+16.9)],8,0,cy); luk(0,cy,z+16.7,1.15)
    # главы: две передние, четыре вокруг креста, большая средняя
    for s in(-1,1): glava(s*8.7,4.6,12.2,2.9,4.4); glava(s*9.2,19.5,13,3.1,4.8); glava(s*9.2,31,13,3.1,4.8)
    b(ohr,-7,7,18,32,11.5,16); karniz(-7,7,18,32,15.8,.7); glava(0,25,16.4,6.1,7.2,12)
    o=D.dom('sobor',(ch,zo)); return o
def les(n,x0,x1,y0,y1,zap=None,seed=1,h=(8,13)): # деревья вокруг
    r=random.Random(seed); br=pbr('kora','bark_brown_02',1.,(.7,.66,.6)); lf=flat('list',(.16,.06,.012),.8); 
    base=[w.tree(seed*10+i,10.,br,lf,flat('pobelka',(.62,.62,.58),.8)) for i in range(5)]
    k=0
    while k<n:
        x,y=r.uniform(x0,x1),r.uniform(y0,y1)
        if zap and zap(x,y): continue
        s=r.uniform(*h); a=r.uniform(0,6.28)
        for d in r.choice(base): o=link(bpy.data.objects.new('drv',d)); o.location=(x,y,0); o.scale=(s/10,)*3; o.rotation_euler[2]=a
        k+=1
def fonar(x,y,sv,h=4.4,e=260,c=(1,.66,.34)):
    q=Dom(); cug=flat('chugun',(.015,.017,.018),.45,.7); q.tochen(cug,[(.22,0),(.22,.12),(.13,.3),(.10,.9),(.055,1.1),(.045,h-.5),(.10,h-.45),(.06,h-.35)],12); q.box(cug,-.5,.5,-.02,.02,h-.55,h-.5)
    pl=flat('plafon%d'%sv,(1,.66,.34),.3,0,7*sv) if sv else flat('plafon0',(.5,.5,.48),.2)
    for s in(-.5,.5): q.tochen(pl,[(.03,h-.5),(.15,h-.42),(.21,h-.24),(.15,h-.06),(0,h)],14,s,0); q.tochen(cug,[(.16,h-.05),(.05,h+.08),(0,h+.16)],10,s,0)
    q.dom('fonar',loc=(x,y,0)); sv and w.lamp('POINT',(x,y-.02,h-.25),e=e,col=c,size=.25)
def zemlya(tex='concrete_pavement',sc=.35,wet=.18,r=260): w.rect(-r,r,-r,r,0,pbr('ploshad',tex,sc,(.62,.62,.66),wet),'pol')
def gazon(x0,x1,y0,y1): w.box(x0,x1,y0,y1,-.2,.16,pbr('bord','granite_tile',.8,(.8,.8,.8)),'b',.03); w.rect(x0+.3,x1-.3,y0+.3,y1-.3,.19,pbr('listva','dry_decay_leaves',.45,(.75,.7,.62)),'g')
def nebo(sv,rot=0.,k=None): w.sky('qwantani_night_puresky',k if k is not None else (.16 if sv else .42),rot,(.38,.58,1.))
def podsvet(P,e,c=(1,.70,.38),to=None,ang=70):
    for x,y,z,tx,ty,tz in P: w.lamp('SPOT',(x,y,z),(tx,ty,tz),e,c,.3,ang,.8)
def s_sobor(sv):
    nebo(sv,.4); zemlya(); sobor(sv)
    for s in(-1,1): gazon(*sorted((s*6.2,s*40)),-46,-13)
    les(46,-48,48,-44,70,lambda x,y:(abs(x)<9 and y<0) or (abs(x)<20 and -14<y<52),3)
    for s in(-1,1): [fonar(s*5.4,y,sv,e=200) for y in(-40,-30,-20)]; [w.putph('painted_wooden_bench',s*5.6,y,0,s*math.pi/2) for y in(-35,-25)]
    if sv: podsvet([(s*x,-13,.4,s*x*.8,2,z) for s in(-1,1) for x,z in((3,20),(11,10))],2600); podsvet([(s*9,-11,.4,0,3,33) for s in(-1,1)],16000,ang=34); podsvet([(s*17,-4,.5,s*9,4.6,17) for s in(-1,1)],5200,ang=45); podsvet([(s*21,6,12,0,25,26) for s in(-1,1)],16000,ang=60); w.lamp('POINT',(0,-5.4,6.2),e=260,col=(1,.72,.4),size=.3)
    else: w.lamp('SUN',(-30,-50,60),(0,0,10),.055,(.55,.70,1.),.02); w.lamp('SPOT',(.8,-41,.7),(0,-5,3),2600,(1,.9,.74),.06,40,.6)
    if PERS: lyudi_na([('babushka',-2.6,-25,2.6),('puhovik',2.3,-22,-.4+math.pi),('devushka',1.5,-22.4,2.2),('ded',-1.7,-24.3,-2.3)] if sv else [('alik',-1.5,-24,math.pi+.1),('beka',0.,-23.4,math.pi-.1),('dias',1.4,-24.2,math.pi)],PERS)
    R.cam((-3.8,-41,1.65),(.2,0,17.2),26); return .35 if sv else .05
def s_gost(sv):
    nebo(sv,2.2); zemlya('worn_asphalt',.25,.45,600); be=stena('beton',(.52,.45,.38),.25,.3,'precast_concrete_wall',.4); tem=flat('temn',(.055,.045,.04),.6); st=okno_mat('okna',1.15*sv,tem=.62); zo=M('korona').set(Base_Color=(.95,.60,.20,1),Metallic=.85,Roughness=.28).m; vit=okno_mat('vitr',1.0*sv,(1,.52,.18),0.); gr=pbr('gran','granite_tile',.3,(.5,.42,.38)); sht=flat('shtory',(.55,.38,.20),.9)
    D=Dom(); A,B=25.,9.; f=lambda x:B*(1-.42*(x/A)**2); H0,E=11.,3.05; N=25; nb=24; X=np.linspace(-A,A,nb+1); r=random.Random(5)
    def poyas(m,z0,z1,k): # лента по дуге фасада с выносом k
        for s in(-1,1):
            V=[]; 
            for x in np.linspace(-A,A,49): V+=[(x,s*(f(x)+k),z0),(x,s*(f(x)+k),z1),(x,s*(f(x)-.9),z0),(x,s*(f(x)-.9),z1)]
            D.add(V,sum([[(4*i,4*i+4,4*i+5,4*i+1),(4*i+1,4*i+5,4*i+7,4*i+3),(4*i,4*i+2,4*i+6,4*i+4)] for i in range(48)],[]),m)
    for s in(-1,1): D.extr(be,[(s*A,0),(s*(A+2.6),0),(s*(A+2.6),H0+N*E+7),(s*A,H0+N*E+7)],-B*.72,B*.72)
    for s in(-1,1):
        for q in(-3.2,0,3.2): [D.box(st,*sorted((s*(A+2.61),s*(A+2.66))),q-.45,q+.45,H0+i*E+1,H0+i*E+2.2) for i in range(N)]
        D.box(tem,*sorted((s*(A+2.6),s*(A+2.75))),-1.9,-1.4,H0,H0+N*E+5); D.box(tem,*sorted((s*(A+2.6),s*(A+2.75))),1.4,1.9,H0,H0+N*E+5)
    for i in range(N+1):
        z=H0+i*E; poyas(be,z-.18,z+.16,.55); i<N and poyas(be,z+.16,z+.98,.62)
    for i in range(N):
        z=H0+i*E
        for j in range(nb):
            x0,x1=X[j],X[j+1]
            for s in(-1,1):
                y0,y1=f(x0)-.75,f(x1)-.75; g=.12; m=st; D.add([(x0+g,s*y0,z+.2),(x1-g,s*y1,z+.2),(x1-g,s*y1,z+E-.3),(x0+g,s*y0,z+E-.3)],[(0,1,2,3)],m)
                if s<0:
                    k=(x0+x1)/2; ym=-(y0+y1)/2; D.box(tem,k-.04,k+.04,ym-.12,ym+.05,z+.2,z+E-.3)
                    if r.random()<.45: q=r.choice((x0+.15,x1-.75)); D.box(sht,q,q+.6,ym-.09,ym-.03,z+.2,z+E-.35)
        for x in X[1:-1]:
            for s in(-1,1): D.box(tem,x-.07,x+.07,*sorted((s*(f(x)-.9),s*(f(x)+.5))),z,z+E)
    zt=H0+N*E; poyas(tem,zt,zt+1.6,.1); poyas(vit,zt+1.7,zt+4.4,.25); poyas(be,zt+4.5,zt+5.4,1.0); poyas(zo,zt+5.4,zt+5.8,1.2)
    # корона: лепестки-паруса по дуге
    for s in(-1,1):
        L=np.linspace(-A+.3,A-.3,18)
        for a,bb in zip(L[:-1],L[1:]):
            c=(a+bb)/2; hh=6.2+1.6*(1-(c/A)**2); V=[];n=8
            for t in range(n+1):
                u=t/n; wd=(bb-a)*.49*(1-u**2.1)+.05; out=1.1+1.9*u**1.7; V+=[(c-wd,s*(f(c-wd)+out),zt+5.6+hh*u),(c,s*(f(c)+out-.75*(1-u)),zt+5.6+hh*u),(c+wd,s*(f(c+wd)+out),zt+5.6+hh*u)]
            D.add(V,sum([[(3*t,3*t+1,3*t+4,3*t+3),(3*t+1,3*t+2,3*t+5,3*t+4)] for t in range(n)],[]),zo)
            D.box(zo,a-.09,a+.09,*sorted((s*(f(a)+.9),s*(f(a)+1.25))),zt+5.4,zt+5.6+hh*.72)
    D.tochen(tem,[(.25,zt+5),(.12,zt+18)],8); 
    # стилобат: два этажа витрин, козырёк, колонны
    D.box(gr,-38,38,-22,20,0,.7); D.box(be,-36,36,-19,18,4.7,5.6); D.box(be,-33,33,-17,17,9.4,10.9); D.box(vit,-34.5,34.5,-17.5,17,.7,4.7); D.box(vit,-31.5,31.5,-15.6,16,5.6,9.4)
    for x in np.arange(-34.5,34.6,2.3): D.box(tem,x-.07,x+.07,-17.75,-17.4,.7,4.7)
    for x in np.arange(-31.5,31.6,2.1): D.box(tem,x-.06,x+.06,-15.8,-15.5,5.6,9.4)
    D.box(tem,-34.5,34.5,-17.7,-17.45,3.3,3.45); D.box(tem,-31.5,31.5,-15.75,-15.55,7.4,7.5)
    for x in np.arange(-33,33.1,6.6): D.box(gr,x-.4,x+.4,-21.6,-20.8,.7,4.7)
    D.box(be,-10,10,-27,-17,4.9,5.5); D.box(zo,-10.1,10.1,-27.15,-27,4.9,5.5); [D.box(gr,x-.35,x+.35,-26.4,-25.7,0,4.9) for x in(-9,-3,3,9)]
    for i in range(4): D.box(gr,-12,12,-27.5-.4*(4-i),-22,i*.17,(i+1)*.17)
    D.dom('gost',(zo,)); lt=flat('buk%d'%sv,(1,.46,.12),.4,0,3.5*sv) if sv else flat('buk0',(.55,.40,.2),.4); tekst('ҚАЗАҚСТАН',2.1,lt,(0,-27.0,5.7),ext=.12)
    w.box(-600,600,-44,-43.7,-.1,.16,pbr('bord','granite_tile',.8,(.8,.8,.8)),'b'); w.box(-600,600,-43.7,-28,-.1,.14,pbr('trot','pavement_03',.5,(.7,.7,.7),.5),'t')
    pn=flat('razm',(.6,.6,.58),.6); [w.rect(x,x+4,-52.1,-51.95,.012,pn) for x in range(-80,80,9)]; [w.rect(-600,600,y,y+.15,.012,pn) for y in(-60.2,-45.2)]
    les(34,-90,90,-41,30,lambda x,y: abs(x)<39 and y>-34 or abs(x)<13,6,(7,12)); 
    for x in(-32,-17,17,32): fonar(x,-42.6,sv,7.5,900)
    if sv: podsvet([(x,-30,1,x*.9,-9,75) for x in(-20,-7,7,20)],60000,(1,.62,.32),ang=50); podsvet([(x,-f(x)-3.2,zt+4.6,x,-f(x)-1.6,zt+13) for x in(-21,-14,-7,0,7,14,21)],2600,(1,.64,.25),ang=100); w.lamp('AREA',(0,-22,4.6),(0,-22,0),500,(1,.75,.45),8.)
    else: w.lamp('SUN',(-40,-60,70),(0,0,20),.05,(.55,.70,1.),.02)
    from avto import avto as av
    for k,x,y,r_,c in(('w124',-13,-48.4,1,'chern'),('nexia',2.5,-48.2,1,'belyi'),('sportage',15,-48.5,1,'serebro'),('vaz07',-4,-56.2,-1,'vishnya'),('logan',11,-56.,-1,'bezh')): av(k,x,y,r_*math.pi/2,c,1,1,beam=300)
    if PERS: lyudi_na([('kostyum',-6,-42.2,1.2),('palto',4.5,-42.4,-1.4),('student',7.4,-41.6,.3)],PERS)
    w.mountains(2600,900); R.cam((-30,-84,2.0),(1.,-4,41),25); return .3 if sv else .3
def s_kok(sv):
    nebo(sv,1.1); bt=stena('bt',(.62,.60,.57),.12,.2,'precast_concrete_wall',.3); kr=flat('kr',(.55,.03,.02),.45); bl=flat('bl',(.72,.72,.70),.45); tem=flat('temn',(.03,.032,.036),.4,.5); st=okno_mat('okna',4.*sv,tem=.05); pl=okno_mat('paluba',2.2*sv,(1,.78,.5),0.); D=Dom(); K=6; a0=math.pi/6
    # башня 371 м: шестигранный ствол с рёбрами, две площадки, антенна
    D.tochen(bt,[(14.5,0),(12,18),(9.2,60),(7.6,110),(6.6,146)],K,0,0,a0); 
    for i in range(K):
        a=a0+2*math.pi*i/K; [D.tochen(bt,[(1.3*k,z) for k,z in((1,0),(.9,60),(.75,146),(.6,250))],8,0,0) for _ in ()]
        for (r0,z0),(r1,z1) in zip([(14.5,0),(12,18),(9.2,60),(7.6,110),(6.6,146),(5.6,200),(5.,252)],[(12,18),(9.2,60),(7.6,110),(6.6,146),(5.6,200),(5.,252),(4.,262)]):
            p,q=Vector((r0*math.cos(a),r0*math.sin(a),z0)),Vector((r1*math.cos(a),r1*math.sin(a),z1)); d=(q-p).normalized(); u=d.cross(Vector((-math.sin(a),math.cos(a),0))).normalized(); t=d.cross(u); W=.75*r0/8+.25; D.add([p+u*W+t*W,p+u*W-t*W,p-u*W-t*W,p-u*W+t*W,q+u*W+t*W,q+u*W-t*W,q-u*W-t*W,q-u*W+t*W],[(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],bl)
    D.tochen(bt,[(6.6,146),(5.6,200),(5.,252)],K,0,0,a0)
    for z in range(8,250,8): r=np.interp(z,[0,18,60,110,146,200,252],[14.5,12,9.2,7.6,6.6,5.6,5.]); D.tochen(bl,[(r+.15,z),(r+.35,z+.15),(r+.35,z+.6),(r+.15,z+.75)],K,0,0,a0)
    for z,r,h in((146,14.5,15),(252,9.5,10)):
        D.tochen(bt,[(6.,z-h*.55),(r*.8,z),(r,z+.8),(r,z+1.4)],36); D.tochen(pl,[(r-.4,z+1.4),(r-.1,z+h*.30)],36); D.tochen(bt,[(r+.5,z+h*.30),(r+.5,z+h*.42),(r-.6,z+h*.42)],36); D.tochen(pl,[(r-1.,z+h*.42),(r-1.,z+h*.66)],36); D.tochen(bt,[(r-.4,z+h*.66),(r-.4,z+h*.76),(r*.5,z+h*.95),(4.4,z+h)],36)
        for i in range(36): a=2*math.pi*i/36; D.tochen(tem,[(.12,z+1.3),(.12,z+h*.70)],6,(r-.1)*math.cos(a),(r-.1)*math.sin(a))
        for i in range(6): a=2*math.pi*i/6; D.tochen(bl,[(.7,z+h),(.7,z+h+2.6),(0,z+h+2.7)],10,5*math.cos(a),5*math.sin(a))
    z=262
    for i,(r,h) in enumerate(((3.4,16),(3.,16),(2.4,15),(2.,14),(1.5,14),(1.1,12),(.7,12),(.35,10))): D.tochen(kr if i%2==0 else bl,[(r,z),(r,z+h)],12); D.tochen(tem,[(r+.6,z+h-.3),(r+.6,z+h)],12); z+=h
    T=D.dom('bashnya'); 
    T.location=(34,150,4)
    # склон, тропа, станция
    n=150; X,Y=np.meshgrid(np.linspace(-190,190,n),np.linspace(-60,240,n)); from mathutils import noise as ns
    hgt=lambda x,y: 30*math.exp(-(((x-34)/95)**2+((y-120)/100)**2))-26*(1/(1+math.exp((x+62)/13)))-3+1.3*ns.noise(Vector((x*.03,y*.03,1)))+.25*ns.noise(Vector((x*.2,y*.2,3)))
    Z=np.array([hgt(a,b) for a,b in zip(X.ravel(),Y.ravel())]); idx=np.arange(n*n).reshape(n,n); g=w.mesh('sklon',np.stack([X.ravel(),Y.ravel(),Z],1).tolist(),np.stack([idx[:-1,:-1],idx[:-1,1:],idx[1:,1:],idx[1:,:-1]],-1).reshape(-1,4).tolist(),pbr('trava','dry_decay_leaves',.22,(.55,.55,.42)),None,True)
    T.location.z=hgt(34,150)-1
    if sv:
        rd=flat('rd',(1,.03,.02),.4,0,60)
        for zz,r in((90,9.6),(146,15.4),(252,10.5),(294,4),(323,3),(349,2.2),(371,1.)):
            for a in(-2.3,-1.57,-.8): w.orb(T.location+Vector((r*math.cos(a),r*math.sin(a),zz)),.55,(1,.05,.03),60)
    br=pbr('kora','bark_brown_02',1.,(.7,.66,.6)); lf=flat('list',(.12,.05,.01),.8); r=random.Random(2); base=[]
    base=[w.tree(70+i,10.,br,lf) for i in range(5)]
    for i in range(260):
        x,y=r.uniform(-85,150),r.uniform(-20,230)
        if abs(x-tx(y))<4.5 or (abs(x-38)<24 and 58<y<108) or (abs(x-20)<30 and y<20): continue
        s=r.uniform(6,12); q=r.random()*6.28
        for d in r.choice(base): o=link(bpy.data.objects.new('drv',d)); o.location=(x,y,hgt(x,y)-.1); o.scale=(s/10,)*3; o.rotation_euler[2]=q
    pav=pbr('tropa','pavement_03',.6,(.7,.68,.64),.5); ys=np.linspace(-30,75,60); V=[];
    for y in ys: x=tx(y); zz=hgt(x,y)+.22; V+=[(x-1.9,y,zz),(x+1.9,y,zz)]
    w.mesh('tropa',V,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(59)],pav); per=flat('per',(.04,.042,.045),.4,.8)
    for s in(-1.8,1.8): w.curve([(tx(y)+s,y,hgt(tx(y),y)+1.25) for y in ys],.035,per); [w.curve([(tx(y)+s,y,hgt(tx(y),y)),(tx(y)+s,y,hgt(tx(y),y)+1.25)],.03,per) for y in ys[::2]]
    for y in(-8,6,20,34,48): x=tx(y)-2.2; zz=hgt(x,y); e0=len(bpy.data.objects); fonar(0,0,sv,3.6,170); [setattr(o,'location',Vector(o.location)+Vector((x,y,zz))) for o in list(bpy.context.scene.objects)[-2:] if o.name.startswith(('fonar','l'))]
    S=Dom(); sx,sy=38,82; zz=hgt(sx,sy)-2; S.tochen(bt,[(17,zz-4),(17,zz+3)],48,sx,sy); S.tochen(okno_mat('zal',1.5*sv,(1,.70,.36),0.),[(16,zz+3),(16,zz+8)],48,sx,sy); S.tochen(bt,[(17.4,zz+3),(17.4,zz+3.4),(16,zz+3.4)],48,sx,sy); S.tochen(bt,[(16,zz+8),(18.4,zz+8.3),(18.4,zz+9.6),(17.6,zz+9.8),(0,zz+10.2)],48,sx,sy)
    for i in range(48): a=2*math.pi*i/48; S.tochen(tem,[(.13,zz+3),(.13,zz+8)],6,sx+16.05*math.cos(a),sy+16.05*math.sin(a))
    S.dom('stanciya'); lt=flat('buk%d'%sv,(1,.50,.14),.4,0,3.2*sv) if sv else flat('buk0',(.6,.5,.35),.4); tekst('Көктөбе',4.6,lt,(sx-2,sy-15.6,zz+10.6),(math.pi/2,0,-.12),'Inter-Black.otf',.18); [w.curve([(sx-11+i*3.6,sy-15,zz+9.8),(sx-11+i*3.6,sy-15.2,zz+11.6)],.08,per) for i in range(6)]
    # канатка: опора, трос, кабины
    op=Dom(); zo=hgt(-24,34); op.tochen(bl,[(.75,zo-2),(.55,zo+21)],16,-24,34); op.box(bl,-27.4,-20.6,33.6,34.4,zo+20.6,zo+21.2); [op.tochen(tem,[(.32,0),(.32,.12)],12,-24+s*3.2,34) for s in ()]; op.dom('opora'); K0=[]
    for s in(-3.2,3.2):
        P=[Vector((sx-14,sy-6+s,zz+9)),Vector((-24+s,34,zo+21.6)),Vector((-150+s,-130,-20))]; L=[]
        for a,b,c in((P[0],P[1],2.4),(P[1],P[2],7.)): L+=[a.lerp(b,u)-Vector((0,0,4*c*u*(1-u))) for u in np.linspace(0,1,18)]
        w.curve(L,.035,tem); K0.append(L)
    def kabina(p,c,rot):
        q=Dom(); m=flat('kab'+str(c),c,.25,.1,0); q.box(m,-1.15,1.15,-.95,.95,-3.6,-2.65); q.box(okno_mat('kabst%d'%sv,3.*sv,(1,.75,.45),0.),-1.08,1.08,-.88,.88,-2.65,-1.55); q.box(m,-1.15,1.15,-.95,.95,-1.55,-1.35); [q.box(m,x-.05,x+.05,y-.05,y+.05,-2.65,-1.5) for x in(-1.1,0,1.1) for y in(-.9,.9)]; q.box(tem,-.05,.05,-.05,.05,-1.35,.1); q.box(tem,-.35,.35,-.08,.08,0,.18); o=q.dom('kabina',loc=p,rot=rot); b=o.modifiers.new('b','BEVEL'); b.width=.12; b.segments=3; b.limit_method='ANGLE'
    A_,C_=Vector((sx-10,sy-8,zz+9)),Vector((-39.5,-31,60.5)); L=[A_.lerp(C_,u)-Vector((0,0,16*u*(1-u))) if u<=1 else C_+(C_-A_).normalized()*(u-1)*90+Vector((0,0,14*(u-1))) for u in np.linspace(0,1.6,60)]; w.curve([tuple(p) for p in L],.05,tem); kabina(C_,(.62,.05,.03),.55); kabina(L[22],(.05,.16,.42),.55)
    kabina(K0[0][9],(.62,.05,.03),.9); kabina(K0[1][22],(.05,.16,.42),.9); kabina(K0[0][24],(.75,.42,.04),.9)
    gorod(5200,sv,(-3600,1200),(500,6500),-300) ; w.rect(-9000,9000,-3000,12000,-335,flat('niz',(.012,.015,.022),.95))
    if sv: podsvet([(34+a,150+b,8,34,150,h) for a,b,h in((-30,-40,120),(30,-40,120),(-24,-44,240),(24,-44,300))],900000,(.55,.70,1.),ang=30); podsvet([(sx+a,sy-30,zz,sx,sy-10,zz+6) for a in(-14,14)],3000)
    else: w.lamp('SUN',(-60,-60,70),(0,0,20),.05,(.55,.70,1.),.02)
    cx,cy=tx(-26),-26
    if PERS: lyudi_na([],PERS)
    R.cam((-58,-52,60),(24,130,150),21); return .3 if sv else .0
def tx(y): return -2+16*math.sin((y+30)*.021)+y*.12
def s_nurly(sv):
    nebo(sv,3.); zemlya('worn_asphalt',.25,.45,700); st=okno_mat('okna',1.0*sv,tem=.5); gl=M('steklo2').set(Base_Color=(.018,.035,.055,1),Roughness=.05,Metallic=.65).m; gr=pbr('gran','granite_tile',.22,(1.1,.78,.66)); tem=flat('temn',(.03,.03,.034),.4,.6); vit=okno_mat('vitr',1.0*sv,(1,.52,.18),.0); D=Dom(); r=random.Random(9)
    def bash(x,y,W,L,fl,a=0): # башня: гранитные углы, стеклянные грани с сеткой, уступы и пирамида-каркас
        T0=D.T.copy(); D.T=Matrix.Translation((x,y,0))@Matrix.Rotation(a,4,'Z'); E=3.4; H=fl*E+6
        D.box(gl,-W/2+.6,W/2-.6,-L/2+.6,L/2-.6,0,H)
        for sx in(-1,1):
            for sy in(-1,1): D.box(gr,*sorted((sx*W/2,sx*(W/2-3.1))),*sorted((sy*L/2,sy*(L/2-3.1))),0,H+2.2); D.box(gr,*sorted((sx*(W/2-.4),sx*(W/2-2.7))),*sorted((sy*(L/2-.4),sy*(L/2-2.7))),H+2.2,H+4.4)
        for (w0,q) in((W,L),(L,W)):
            for s in(0,1,2,3):
                if (s%2)!=(0 if (w0,q)==(W,L) else 1): continue
                T1=D.T.copy(); D.T=T1@Matrix.Rotation(s*math.pi/2,4,'Z'); n=int((w0-6.4)/1.55); xs=np.linspace(-w0/2+3.2,w0/2-3.2,n+1)
                for i in range(fl):
                    z=6+i*E; D.box(gr if i%6==5 else tem,-w0/2+3,w0/2-3,-q/2+.42,-q/2+.62,z-.42,z+.12)
                    for j in range(n):
                        if r.random()<.30: D.box(st,xs[j]+.06,xs[j+1]-.06,-q/2+.55,-q/2+.62,z+.15,z+E-.45)
                for xx in xs: D.box(tem,xx-.05,xx+.05,-q/2+.38,-q/2+.62,4,H)
                D.box(vit,-w0/2+3.1,w0/2-3.1,-q/2+.5,-q/2+.62,.5,4.6); D.box(gr,-w0/2+3,w0/2-3,-q/2+.2,-q/2+.65,4.7,5.6); D.box(gr,-w0/2+2.6,w0/2-2.6,-q/2+.1,-q/2+1,H-.4,H+1.4)
                D.T=T1
        z=H+4.4; h=W*.62; P=[Vector((sx*(W/2-1.5),sy*(L/2-1.5),z)) for sx,sy in((-1,-1),(1,-1),(1,1),(-1,1))]; t=Vector((0,0,z+h)); C=[]
        D.add([tuple(p*1.) for p in [Vector((q.x*.62,q.y*.62,z-2)) for q in P]]+[(0,0,z+h*.55)],[(0,1,4),(1,2,4),(2,3,4),(3,0,4)],gl)
        for i in range(4): C+=[[P[i],t],[P[i],P[(i+1)%4]],[P[i].lerp(t,.45),P[(i+1)%4].lerp(t,.45)],[(P[i]+P[(i+1)%4])/2,t]]
        M_=D.T.copy(); w.curve([[tuple(M_@p) for p in c] for c in C]+[[tuple(M_@t),tuple(M_@(t+Vector((0,0,7))))]],.20,tem); sv and w.orb(M_@(t+Vector((0,0,7))),.35,(1,.05,.03),50); D.T=T0
    bash(-24,10,22,22,20,.0); bash(24,6,21,21,16,.0); bash(-2,34,17,17,23,.0); bash(6,14,13,13,9,0)
    D.box(gr,-36,36,-8,24,0,.6); D.box(gl,-13,13.5,2,20,.6,15); D.box(gr,-13.4,13.9,1.6,20,14.6,16.2); D.box(vit,-12.4,13,1.8,2.1,.7,5.)
    for x in np.linspace(-13,13.5,14): D.box(tem,x-.06,x+.06,1.75,2.1,.6,15)
    for z in range(6,15,3): D.box(tem,-13,13.5,1.75,2.1,z,z+.16)
    D.dom('nurly'); 
    for i,(x,y,W,H) in enumerate(((-70,60,30,42),(72,58,34,38),(100,20,26,30),(-105,25,30,34))): q=Dom(); q.box(stena('dal%d'%i,(.3,.27,.25),.2),-W/2,W/2,-9,9,0,H); [q.box(st,a,a+1.5,-9.06,-9,z,z+1.6) for z in np.arange(3,H-3,3.2) for a in np.arange(-W/2+1.5,W/2-2,3.2) if r.random()<.8]; q.dom('dal',loc=(x,y,0))
    w.box(-700,700,-22,-8,-.1,.15,pbr('trot','pavement_03',.5,(.7,.7,.7),.5),'t'); pn=flat('razm',(.6,.6,.58),.6); [w.rect(x,x+4,-31.1,-30.95,.012,pn) for x in range(-90,90,9)]; [w.rect(-700,700,y,y+.15,.012,pn) for y in(-39.4,-23)]
    les(26,-95,95,-19,-11,lambda x,y:abs(x)<9,8,(6,10)); [fonar(x,-20.8,sv,7.5,900) for x in(-40,-18,18,40)]
    from avto import avto as av
    for k,x,y,r_,c in(('sentra',-14,-26.7,1,'belyi'),('pajero',1,-26.6,1,'chern'),('golf2',13,-26.8,1,'krasn'),('avtobus',-8,-35.3,-1,None),('accord',9,-35,-1,'grafit')): av(k,x,y,r_*math.pi/2,c,1,1,beam=300)
    if PERS: lyudi_na([('kostyum',-3.4,-19,1.4),('devushka',3.2,-19.4,-1.3),('rabochiy',6,-18.4,-1.6)],PERS)
    if sv: podsvet([(x,-14,1,x,4,50) for x in(-30,-18,18,30)],70000,(1,.62,.36),ang=60); podsvet([(-46,-30,8,-24,6,40),(50,-34,8,24,2,34)],90000,(.55,.62,1.),ang=60)
    else: w.lamp('SUN',(-40,-60,60),(0,0,20),.05,(.55,.70,1.),.02)
    w.mountains(2600,900); R.cam((-14,-66,1.9),(-2,4,33),22); return .35 if sv else .45
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; sv=int(a[2]); W=int(a[3]) if len(a)>3 else 540; smp=int(a[4]) if len(a)>4 else 24
    w.reset(); ex=globals()['s_'+a[0]](sv); s=bpy.context.scene; s.camera.data.clip_end=20000; s.camera.data.sensor_height=36; s.camera.data.sensor_fit='VERTICAL'
    for o in s.objects:
        if o.type=='LIGHT' and o.data.type=='AREA': o.visible_glossy=False
    s.cycles.sample_clamp_indirect=3; s.cycles.use_light_tree=True; R.shot(a[1],W,round(W*16/9),smp,ex,b=4); print('СНЯТО',a[0],sv)

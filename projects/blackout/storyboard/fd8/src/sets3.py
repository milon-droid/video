# места прогрева (7 роликов)
from sets import *
from sets2 import *
import sets as S
SN=lambda s=.25,d=1.: P('painted_plaster_wall',s,(1.55*d,1.62*d,1.8*d),0,.8)
def sneg(x0,x1,y0,y1,z=.02,bug=.05,seed=1,n=60):
    """снежное полотно с буграми"""
    r=random.Random(seed); Mx,My=n,n; V=[(x0+(x1-x0)*i/Mx,y0+(y1-y0)*j/My,z+bug*(noise.fractal(Vector((i*.23+seed,j*.23,1)),1,2,4)+.4)) for j in range(My+1) for i in range(Mx+1)]
    return mesh('road',V,[(j*(Mx+1)+i,j*(Mx+1)+i+1,(j+1)*(Mx+1)+i+1,(j+1)*(Mx+1)+i) for j in range(My) for i in range(Mx)],SN(),smooth=True)
def shapka(x0,x1,y0,y1,z,h=.12): return box(x0,x1,y0,y1,z,z+h,F('#dfe8f6',.9),'sneg_s',min(.05,h*.45))
def bashnya(x,y,z,h=70):
    m=F('#c8ccd8',.5,0,.25); cyl(x,y,z,z+h*.55,h*.035,m,'bashnya',h*.02); cyl(x,y,z+h*.55,z+h,h*.014,m,'bashnya',.1); [cyl(x,y,z+h*q,z+h*q+h*.03,h*.045,F('#e86a50',.5,0,1.2),'bashnya') for q in(.42,.56)]; ball(x,y,z+h,h*.02,F('#ff4040',.5,0,14),'bashnya')
def dom(x0,x1,y0,y1,h,col,face='-y',lit=.35,seed=1,fl=3.0,step=2.6,z=0,snow=1,glow=2.2):
    r=random.Random(seed); A=P('painted_plaster_wall',.25,hx(col)); box(x0,x1,y0,y1,z,z+h,A,'wall'); snow and box(x0-.2,x1+.2,y0-.2,y1+.2,z+h,z+h+.3,F('#dfe8f6',.9),'kr_s',.05)
    L=['#ffc878','#ffb060','#ffe0a8','#a8c8ff']; W=lambda: F(r.choice(L),.5,0,glow) if r.random()<lit else F('#1c2a40',.1)
    for f in range(int((h-1)//fl)):
        Z=z+1.3+f*fl
        if face in('-y','+y'):
            n=int((x1-x0)//step); Y=y0 if face=='-y' else y1; s=-1 if face=='-y' else 1
            for i in range(n): X=x0+(i+.5)*(x1-x0)/n; box(X-.55,X+.55,min(Y,Y+s*.04),max(Y,Y+s*.04),Z,Z+1.5,W(),'okna'); box(X-.62,X+.62,min(Y,Y+s*.1),max(Y,Y+s*.1),Z-.1,Z-.02,F('#e8ecf4',.8),'okna')
        else:
            n=int((y1-y0)//step); X=x1 if face=='+x' else x0; s=1 if face=='+x' else -1
            for i in range(n): Y=y0+(i+.5)*(y1-y0)/n; box(min(X,X+s*.04),max(X,X+s*.04),Y-.55,Y+.55,Z,Z+1.5,W(),'okna'); box(min(X,X+s*.1),max(X,X+s*.1),Y-.62,Y+.62,Z-.1,Z-.02,F('#e8ecf4',.8),'okna')
def opora_x(x,y,h,m): [curve([(x+a*(.8-.68*z/h),y,z-1),(x-a*(.8-.68*(z+1.4)/h),y,z+.4)],.035,m,'opora') for z in range(0,int(h)-1,2) for a in(-1,1)]
def noch_nebo(c='#1c2a56',e=.8): world(c,e)
def ukaz(tex,x,y,z=2.6,w_=1.5,h=.34): cyl(x-w_/2-.05,y,0,z+.3,.035,F('#8a90a0',.4,.6),'ukaz'); pic(tex,(x,y-.03,z),w_,h,'-y',.55,'ukaz')
def avto_stoit(x,y,col,rot=0):
    O=[box(-.85,.85,-2.1,2.1,.35,.95,F(col,.25,.3),'avto',.16),box(-.7,.7,-1.0,1.3,.95,1.42,F('#1a2434',.08),'avto',.16),box(-.72,.72,-1.0,1.3,1.4,1.52,F('#e4ecf8',.9),'avto',.05)]+[cyl(0,0,0,.2,.32,F('#16161a',.8),'avto') for _ in range(4)]
    for o,(a,b) in zip(O[3:],((-.8,-1.35),(.8,-1.35),(-.8,1.35),(.8,1.35))): o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')@Matrix.Translation((a-.1,b,.32))@Matrix.Rotation(math.pi/2,4,'Y')@Matrix.Translation((0,0,-.0))
    for o in O[:3]: o.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')@o.matrix_world
    for q in(-.6,.6): e=ball(q,-2.12,.68,.1,F('#dfe8ff',.3,0,.6),'avto'); e.matrix_world=Matrix.Translation((x,y,0))@Matrix.Rotation(rot,4,'Z')@e.matrix_world
# ── ПРОСПЕКТ зимой, вдаль — горы и Кок-Тобе
def prosp(sg='s_dostyk.png',lit=.4,bash=1,col=('#8a7a6a','#6a6a80','#94806a','#7a6a78')):
    rect(-60,60,-20,240,0,P('worn_asphalt',.22,(.62,.62,.72),.75,.5,.9),'road')
    for s in(-1,1):
        o=sneg(3.6 if s>0 else -9,9 if s>0 else -3.6,-20,90,.1,.05,3+s); box(s*3.6-.12,s*3.6+.12,-20,120,0,.2,F('#9aa0b0',.9),'bord'); box(min(s*3.8,s*4.6),max(s*3.8,s*4.6),-20,120,0,.42,F('#dfe8f6',.95),'road_s',.14)
        for k in range(5): y=2+k*17; dom(9*s if s>0 else -24,24 if s>0 else -9,y,y+15,11+((k*5+s)%3)*3.2,col[(k+s)%4],'-x' if s>0 else '+x',lit,k*7+s+20)
        for k in range(8): leaf_tree(s*6.4,3+k*8.5,8,seed=k+5+s,bare=1)
        for k in range(7): lamp(s*4.9,-1+k*9,5.2,'#ffc884',330 if k<4 else 90)
    r=random.Random(3)
    for k in range(9): c=F('#ff3a30',.4,0,10) if k%2 else F('#fff2d0',.4,0,14); x=1.6 if k%2 else -1.6; y=26+k*9; [ball(x+q,y,.7,.13,c,'fary') for q in(-.55,.55)]
    for k in range(3): avto_stoit((2.75 if k%2 else -2.75),6+k*9,['#8a2a30','#d8dce4','#2a4a7a'][k])
    ukaz(sg,3.95 if sg!='s_abaya.png' else -3.95,2.2)
    gory(420,150,-420,420,'#2a3a66','#a8bce0',5,-12)
    if bash:
        V=[];N=60
        for j in range(12):
            for i in range(N+1): X=-150+300*i/N; V.append((X,150+j*7,-6+max(0,44*math.exp(-((X-6)/52)**2)*math.sin(min(1.57,j/7)))+noise.fractal(Vector((X*.05,j*.3,2)),1,2,4)*2))
        mesh('gora_k',V,[(j*(N+1)+i,j*(N+1)+i+1,(j+1)*(N+1)+i+1,(j+1)*(N+1)+i) for j in range(11) for i in range(N)],F('#34466a',.95),smooth=True); bashnya(9,196,34,52); [ball(r.uniform(-30,40),r.uniform(170,190),r.uniform(16,36),.5,F('#ffd080',.4,0,12),'ogni') for k in range(26)]
def ostanov():
    m=F('#2a4a5a',.4,.3); rect(-60,60,-40,60,0,P('worn_asphalt',.22,(.62,.62,.72),.7,.5,.9),'road'); sneg(-30,30,-1.2,14,.12,.05,7); box(-30,30,-1.5,-1.1,0,.24,F('#9aa0b0',.9),'bord'); box(-30,30,-1.35,-.95,.1,.42,F('#dfe8f6',.95),'road_s',.12)
    [cyl(x,y,.1,2.5,.05,m,'ost') for x in(-2.4,0,2.4) for y in(1.9,)]; box(-2.7,2.7,.2,2.1,2.5,2.6,m,'ost',.02); shapka(-2.72,2.72,.18,2.12,2.6,.2); box(-2.4,2.4,1.92,1.95,.5,2.4,F('#5a7a92',.05,0,.35),'ost'); pic('s_ost.png',(0,.18,2.36),3.0,.34,'-y',1.,'ost'); [box(-1.7,1.7,1.35+k*.14,1.46+k*.14,.55,.59,F('#8a5a34',.7),'skam',.01) for k in range(3)]; [box(q-.04,q+.04,1.35,1.75,.1,.55,m,'skam') for q in(-1.5,1.5)]; area((0,1.1,2.48),(0,1.1,0),4.6,.5,'#ffe8c0',120)
    for k in range(5): dom(-34+k*14,-21+k*14,12,24,12+(k%3)*3,['#8a7a6a','#6a6a80','#94806a','#7a6a78'][k%4],'-y',.38,k+40)
    [leaf_tree(x,5+abs(x)%3,8.5,seed=int(x+30),bare=1) for x in(-9,-4.6,5,9.6)]; [lamp(x,3.4,5.2,'#ffc884',420) for x in(-6.4,6.4)]; ukaz('s_abaya.png',4.0,.6); gory(420,150,-420,420,'#2a3a66','#a8bce0',9,-12); cyl(-3.2,1.2,.1,.85,.24,m,'urna')
def pano():
    """смотровая Кок-Тобе: город внизу"""
    rect(-12,12,-6,2.2,0,P('square_concrete_pavers',.42,(.9,.9,1.),.4,.5),'road'); sneg(-12,12,-6,2.1,.03,.04,4,40); m=F('#3a4460',.4,.5); curve([(-12,2,1.1),(12,2,1.1)],.04,m,'peri'); curve([(-12,2,.6),(12,2,.6)],.022,m,'peri'); [cyl(-12+k*1.2,2,0,1.1,.03,m,'peri') for k in range(21)]; shapka(-12,12,1.96,2.04,1.13,.05)
    r=random.Random(7); rect(-900,900,60,1500,-130,F('#101a34',.95),'zem'); V={c:[] for c in('#ffc878','#ffb060','#ffe6b8','#a8c8ff')}
    def dot(x,y,s,c): V[c].append((x,y,s))
    for i in range(-14,15):       # проспекты сеткой
        for k in range(150): y=130+k*8.5; dot(i*46+math.sin(k*.05)*3,y,.45+y*.0007,'#ffb060')
    for j in range(24):
        for k in range(170): dot(-680+k*8,150+j*52,.4+j*.028,'#ffc878')
    for k in range(5200): dot(r.uniform(-700,700),r.uniform(120,1400),r.uniform(.3,.8),r.choice(list(V)))
    for c,L in V.items():
        vs=[];fs=[]
        for x,y,s in L: i=len(vs); z=-128+r.uniform(0,9); vs+=[(x-s,y,z-s),(x+s,y,z-s),(x+s,y,z+s),(x-s,y,z+s)]; fs.append((i,i+1,i+2,i+3))
        mesh('ogni',vs,fs,F(c,.5,0,2.2))
    for k in range(26): x,y=r.uniform(-260,260),r.uniform(170,620); h=r.uniform(20,60); box(x,x+14,y,y+12,-130,-130+h,F('#22305a',.9),'dom_d')
    lamp(-3.4,1.2,4.2,'#ffc884',300)
def dvor():
    rect(-40,40,-40,40,0,P('worn_asphalt',.22,(.62,.62,.72),.6,.5,.9),'road'); sneg(-20,20,-16,-.0,.05,.06,5); dom(-16,16,0,12,15.4,'#a89478','-y',.3,77,3.0,2.7); box(-1.3,1.3,-1.7,0,2.7,2.86,F('#8a90a0',.7),'koz'); shapka(-1.32,1.32,-1.72,0,2.86,.2); [cyl(q,-1.6,0,2.7,.05,F('#5a6070',.4,.5),'koz') for q in(-1.2,1.2)]; box(-.65,.65,-.1,.02,.1,2.3,F('#4a3a34',.5,.2),'dver',.01); box(-.35,.35,-.12,-.08,1.3,2.0,F('#ffcf90',.3,0,1.2),'dver'); box(-1.1,1.1,-1.3,0,0,.12,F('#9aa0b0',.9),'kr'); pic('s_pod.png',(0,-1.72,2.78),1.3,.2,'-y',.5,'vyv'); ball(0,-.9,2.62,.1,F('#ffe0a0',.4,0,9),'plaf'); pt((0,-1.0,2.45),'#ffc884',150,.12)
    [skam(x,-1.1,0) for x in(-2.7,2.7)]; [shapka(x-.9,x+.9,-1.35,-.85,.47,.1) for x in(-2.7,2.7)]; [leaf_tree(x,-4-abs(x)%2,8,seed=int(x+60),bare=1) for x in(-6.4,6.8,-11)]; lamp(4.6,-4.6,4.6,'#ffc884',300); [avto_stoit(x,-5.2,c,1.57) for x,c in((-6.6,'#d8dce4'),(7.4,'#7a2a34'))]

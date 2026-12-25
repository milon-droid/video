# Кадры серии на Назарбаева в Blender. blender -b --python kadry.py -- <кадр> <out.png> [ширина] [сэмплы]; PERS — папка шагающих людей
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import polet_bl as P; from stroi import lyudi_na,okno_mat,Dom; import render as R; from avto import *; import bpy,math,random; from mathutils import Vector; import world as w
a=sys.argv[sys.argv.index('--')+1:]; k,out=a[0],a[1]; W=int(a[2]) if len(a)>2 else 540; sm=int(a[3]) if len(a)>3 else 16; D=os.environ['PERS']; WARM=(1.,.84,.66); COLD=(.55,.72,1.)
P.reset(); P.town(); P.mast(-12.5,-8.5,7.5); P.mast(12.6,15.8,-7.5); r=random.Random(5); s=bpy.context.scene; pi=math.pi
G=['nexia','vaz07','golf2','sportage','w124','logan','tucson','pajero','b3','golf4','priora','sentra']; CC=['belyi','chern','serebro','grafit','vishnya','siniy','zelen','bezh']
def potok(y0,y1,L=(-5.6,-1.9,1.9,5.6)): # пробка: слева едут на нас, справа — от нас
    for i,x in enumerate(L):
        y=y0+i*1.3
        while y<y1: up=x>0; avto(r.choice(G),x,y,pi if up else 0,r.choice(CC),0 if up else 1,1 if up else 0,beam=60,lampy=y<y0+9,ng=26000 if y>y0+9 else 60000); y+=r.uniform(5.6,7.)
def tolpa(N,z=0): lyudi_na(N,D,8)
if k=='zebra': # массовка идёт на камеру по зебре, наши впереди
    potok(25,95); [avto(q,x,y,rr,c,1,1,beam=120,ng=60000) for q,x,y,rr,c in(('sentra',-6.4,11,.9,'belyi'),('tucson',5.6,10.5,2.4,'siniy'),('logan',1.6,14,.2,'serebro'))]
    tolpa([('dias',-.75,-1.2,.05),('alik',.15,-1.75,-.06),('beka',1.0,-1.1,-.08),('puhovik',-2.1,.5,.1),('devushka',1.95,.3,-.12),('babushka',-3.2,-.3,.12),('palto',-.2,1.0,0),('kostyum',2.9,1.2,-.1),('ded',-1.25,2.1,.1),('student',.95,1.9,0),('tetya',3.7,.1,-.14),('rabochiy',-3.0,2.3,.12)])
    w.lamp('SPOT',(-2.6,-8.5,.9),(0,-.5,1.1),1500,WARM,.10,52,.8); w.lamp('SPOT',(3.2,-8.6,.9),(.5,-.5,1.1),1100,WARM,.10,52,.8); [w.lamp('AREA',(x,4.6,3.4),(0,0,1.2),160,COLD,1.4) for x in(-3.5,3.5)]; cam=((.1,-6.0,1.2),(.05,0,1.18),31); ex=.8
elif k=='sverhu': # зебра сверху: люди и фары
    potok(13,60); avto('logan',1.9,-4.6,pi,'belyi',1,1,taxi=True,beam=300); avto('pajero',-1.9,-13,0,'chern',1,1,beam=120); avto('golf4',5.4,-7.3,pi,'serebro',1,1,beam=260)
    tolpa([('dias',-.6,0,pi/2),('alik',.6,.6,pi/2),('beka',-1.7,.5,pi/2),('alish',1.8,-.2,pi/2),('puhovik',3.9,.4,-pi/2),('babushka',4.6,-.7,-pi/2),('palto',-4.6,-.4,pi/2),('kostyum',-5.6,.6,pi/2),('devushka',2.7,1.1,-pi/2),('ded',-3.4,.9,pi/2)])
    w.lamp('AREA',(0,-2,8),(0,0,0),240,COLD,3); cam=((.6,-8.2,5.0),(.1,1.6,.2),22); ex=.7
elif k=='taksi': # таксист тормозит перед нашими: взгляд от бампера
    potok(25,90); t=avto('sentra',.4,-5.2,pi,'belyi',1.4,1,taxi=True,beam=380); tolpa([('dias',-1.0,.1,.35),('alik',.15,.5,.1),('beka',1.25,.1,-.25),('student',-3.6,1.2,pi/2),('palto',3.9,1.0,-pi/2),('tetya',5.0,.2,-pi/2)])
    w.lamp('AREA',(-4.6,-8,3.2),(.4,-5.2,.8),200,WARM,1.6); w.lamp('SPOT',(-.3,-2.9,.7),(0,.4,1.1),900,WARM,.08,70,.8); [w.lamp('AREA',(x,4,3.4),(0,0,1.2),140,COLD,1.4) for x in(-3.5,3.5)]; cam=((-2.6,-10.2,1.45),(.25,-1.2,.98),37); ex=.8
c=R.cam(*cam).data; c.sensor_height=36; c.sensor_fit='VERTICAL'; c.clip_end=20000
for o in s.objects:
    if o.type=='LIGHT' and o.data.type=='AREA': o.visible_glossy=False
s.cycles.use_light_tree=True; s.cycles.sample_clamp_indirect=3; R.shot(out,W,round(W*16/9),sm,ex,b=4); print('СНЯТО',k)

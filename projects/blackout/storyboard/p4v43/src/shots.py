# blender -b --python shots.py -- <кадр> <out.png> [pct] [samples]
import sys,os; sys.path.insert(0,os.path.dirname(__file__)); from world import *
import world as w
KID=1.22
def far(y=70,x=.2,k=1.): # далёкие фары КамАЗа — зритель видит их раньше героев
    for s in(-1,1): orb((x+s*.93,y,1.),.13,(1,.86,.6),900*k,'far')
    lamp('POINT',(x,y-.6,1.05),e=9000*k,col=WARM,size=.5)
def s01_city():
    street(y0=-60,y1=420,wet=1.2,leaves=0,zebra=True); sky('rogland_clear_night',.24,2.2,(.45,.62,1.),.38); moon(.55,(-7,-4,8)); lamp('AREA',(-3,-4,6),(0,2.5,1),320,(.75,.86,1.),2); fog(.0035,(-160,160,-60,700,-.5,40))
    for n,x,y in(('beka_wb',-.6,2),('alik_wb',.7,1.2),('dias_wb',1.9,3.4),('alish_wb',-1.9,4)): hero(n,x,y)
    lamp('SPOT',(.6,1.6,1.25),(.1,12,0),1800,COLD,.06,60,.8); lamp('POINT',(.3,2.6,2.2),e=60,col=COLD,size=.05); box(.5,.6,1.75,1.8,1.2,1.36,flat('p',COLD,.4,0,60))
    for i in range(9): sedan(rnd.choice((-5.4,-2.2,2.4,5.6)),14+i*11+rnd.random()*5,rnd.choice((0,math.pi)),col=rnd.choice(((.3,.3,.32),(.05,.06,.08),(.35,.06,.05),None)))
    cam((1.0,-13.2,7.6),(.2,22,3.6),27); return dict(exposure=1.0)
def s02_brake():
    street(wet=1.2); sky(k=.3); moon(.05); fog(.012); t=sedan(-1.55,-4.7,math.pi,front=1.6,tail=1.4,taxi=True,beam=420)
    hero('beka_halt',-.95,.2); hero('alik_shock',.2,1.5); hero('alish_front',1.5,3.0); hero('dias_cover',-2.3,2.4); sedan(5.1,-1.5,math.pi,tail=1,col=(.05,.07,.1)); sedan(-5.2,9,0,front=.7,beam=250,col=(.3,.02,.02))
    lamp('AREA',(6,-8,5),(-1,-4,1),45,COLD,3); cam((.50,-10.4,1.4),(-.98,0,1.30),40,(-.95,0,1.3),2.4,-.04); return dict(exposure=.1)
def s03_driver():
    street(wet=1.1); sky(k=.3); moon(.04); fog(.010); sedan(0,0,math.pi,taxi=True,front=1.2,tail=0,beam=500)
    hero('drv_out',-1.02,.05,1.62,(-6,5),z=-.10,zcut=1.0,depth=.1); lamp('SPOT',(-3.6,5.2,1.0),(-1,0,1.25),420,WARM,.12,45,.8); lamp('POINT',(-.5,.45,1.12),e=2.2,col=(1,.6,.3),size=.1); lamp('AREA',(-4,-3,4),(-.8,0,1.2),60,COLD,2)
    for i,(x,y) in enumerate(((-4.4,-9),(3.,-13),(-1.3,-19),(4.6,-24),(-4.5,-29))): sedan(x,y,math.pi,front=.9,beam=160,col=(.2,.2,.22))
    cam((-2.9,3.1,1.36),(-.80,0,1.26),42,(-1.05,.2,1.35),2.,.05); return dict(exposure=.1)
def s04_dias():
    street(wet=1.); sky(k=.25); moon(.03); fog(.012); blk=pbr('trim','fabric_leather_02',2.5,(.5,.5,.55),dark=.35); ch=flat('rub',(.01,.01,.012),.35)
    # салон: рама задней двери, стекло опущено, пассажирка спиной-боком
    import mathutils
    out=[(-1.6,-1.),(2.,-1.),(2.,2.6),(-1.6,2.6)]; inn=[(-.62,1.0),(.60,.98),(.60,1.42),(.50,1.56),(.10,1.62),(-.34,1.57),(-.62,1.26)]
    cu=bpy.data.curves.new('door','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=.035; cu.bevel_depth=.018; cu.bevel_resolution=3
    for P in(out,inn): q=cu.splines.new('POLY'); q.points.add(len(P)-1); q.use_cyclic_u=True; [setattr(q.points[i],'co',(*p,0,1)) for i,p in enumerate(P)]
    cu.materials.append(blk); d=link(bpy.data.objects.new('door',cu)); d.rotation_euler=(math.pi/2,0,0); curve([(x*.985,-.05,1.2+(z-1.2)*.985) for x,z in inn+inn[:1]],.012,ch)
    box(-.75,.7,-.13,-.03,.86,.95,blk,'sill',.03); curve([(-.2,-.1,.80),(-.18,-.16,.80),(.18,-.16,.80),(.2,-.1,.80)],.016,flat('chr',(.6,.6,.62),.25,1))
    hero('dias_look',-.02,.36,1.75,(0,-3),z=-.20); hero('taxp_back',.245,-.58,1.55,z=-.36)
    orb((-.052,.205,1.088),.007,(.85,.93,1.),500,'led'); lamp('SPOT',(-.052,.18,1.088),(.25,-.8,1.05),7,COLD,.03,110,.8); lamp('SPOT',(-.17,.02,1.1),(.02,.45,1.33),5,COLD,.05,80,.8)
    for i in range(6): sedan(rnd.uniform(-7,5),7+i*3.6,rnd.choice((0,1.6,-1.6)),front=1 if i%2 else 0,tail=0 if i%2 else 1,beam=120,col=(.15,.15,.17))
    lamp('AREA',(-3,1.6,2.6),(0,.4,1.3),26,(1,.55,.25),1.); lamp('AREA',(-.5,-.9,1.55),(.2,-.1,.9),1.6,COLD,.3); cam((-.02,-1.5,1.24),(-.02,.3,1.27),37,(.02,.30,1.3),2.8,-.03); return dict(exposure=.5)
def s05_jam():
    street(y0=-50,y1=260,wet=1.2,leaves=0,zebra=False); sky(k=.4); moon(.12,(-6,-3,8)); fog(.007,(-60,60,-40,300,-.5,22)); C=[None,(.35,.35,.37),(.04,.05,.07),(.3,.03,.03),(.6,.6,.58),(.1,.16,.1)]
    for li,(x,fr) in enumerate(((-5.6,1),(-3.1,1),(-.6,1),(2.2,0),(4.4,0),(6.3,0))):
        y=-12+li*1.7
        while y<150:
            if not(x in(-.6,2.2) and -4<y<7): near=y<45; sedan(x+rnd.uniform(-.2,.2),y,(0 if fr else math.pi)+rnd.uniform(-.05,.05),front=(1 if fr else 0),tail=(0 if fr else 1),beam=70 if near else 0.01,col=rnd.choice(C),taxi=(rnd.random()<.06))
            y+=rnd.uniform(5.3,6.6)
    for n,x,y,f in(('beka_run',.55,-1.6,None),('alik_run',1.35,1.2,None),('dias_run',.2,3.6,None),('alish_run',1.1,5.8,None)): hero(n,x,y)
    phone((1.62,.95,1.2),(.6,-6,.2),60); lamp('AREA',(.6,-6,4),(.8,1,1),160,(.8,.88,1.),2); cam((.6,-10.8,5.2),(.75,9,1.5),31,(.8,0,1),5.6); return dict(exposure=.25)
def girlset(hz=1.,wr=(4.4,1.2,2.75)):
    street(wet=1.15); sky(k=.32); moon(.10,(-7,-4,9)); sedan(*wr,hazard=hz,col=(.04,.06,.10)); lamp('POINT',(3.2,-.9,.8),e=70*hz,col=AMB,size=.2)
def s06_wide():
    girlset(2.4,(2.75,2.4,2.75)); fog(.009); hero('kid_side',0,-1.2,KID,(-2,-9)); hero('alik_wb',.86,-6.0); hero('beka_wb',-1.08,-7.7); lamp('SPOT',(2.1,-5.0,1.2),(.2,1,.2),170,COLD,.05,36,.9); lamp('SPOT',(-4,-1,9),(0,0,.4),260,(.7,.82,1.),.3,24,1.)
    cam((-.45,-11.2,1.42),(.02,0,1.36),36,(0,-1.2,1),2.8,.0); return dict(exposure=.35)
def s07_girl():
    girlset(2.4,(3.4,3.2,2.6)); fog(.008); far(85,-1.6,1.1); hero('kid_sad',0,0,KID,(.1,-3)); lamp('SPOT',(2.3,-.5,1.1),(0,0,.95),130,AMB,.15,40,.8); lamp('AREA',(-1.5,-1.5,1.5),(0,0,.95),13,COLD,.7); lamp('SPOT',(-1.2,1.8,2.2),(0,0,1.),160,COLD,.1,30,.8)
    cam((-.14,-1.62,.80),(.02,0,.905),50,(0,-.1,1.),1.8,-.035); return dict(exposure=.1)
def s08_faces():
    girlset(0,(7,16,2.6)); fog(.008); hero('beka_say',-.42,0,1.75); hero('alik_worry',.36,.42,1.72); hero('dias_worry',-.93,1.1,1.80); hero('alish_focus',.05,1.6,1.84)
    lamp('SPOT',(2.6,-1.2,1.0),(-.1,.5,1.45),330,AMB,.18,60,.8); lamp('AREA',(-2.6,-1.4,2.4),(-.2,.4,1.4),26,COLD,1.2); lamp('SPOT',(-2.2,3.6,3.),(0,.6,1.4),420,COLD,.15,45,.8)
    cam((.0,-3.0,1.28),(-.24,.4,1.42),43,(-.42,0,1.5),2.2,.02); return dict(exposure=.05)
def s09_promise():
    girlset(1.8,(4.2,5.,2.6)); fog(.014); far(62,.3,1.2); hero('kid_side',.36,.04,KID,(-.35,-3),flip=True); hero('beka_care',-.26,0,1.72,(.2,-3),foot=1230,flip=True)
    lamp('SPOT',(-.1,-1.6,.35),(.1,0,1.05),45,COLD,.05,60,.8); lamp('SPOT',(2.4,-.6,.9),(0,0,.95),90,AMB,.15,45,.8); lamp('AREA',(-1.8,-1.8,1.8),(0,0,1),16,COLD,.8)
    cam((.10,-2.45,.92),(.05,0,1.06),42,(0,-.05,1.1),2.0); return dict(exposure=.15)
def s10_truck():
    street(wet=1.05); sky(k=.3); moon(.12,(-6,4,8)); fog(.0045); kamaz(.55,7.6,.05,1,1500); sedan(5.4,2.2,2.8,hazard=1.6,col=(.04,.06,.1))
    hero('kid_back',.02,-.35,KID); hero('beka_guardb',-.60,-.2); hero('alik_step',-1.5,1.0); hero('dias_blind',1.12,.1); hero('alish_back',1.95,1.9)
    lamp('AREA',(-5,-4,5),(0,4,2),30,COLD,4); lamp('AREA',(.3,2.6,.25),(.5,8,1.9),16,WARM,2.); cam((-.3,-4.9,.40),(.22,6,1.72),31,(0,0,1),2.8,.045); return dict(exposure=-.1)
def s11_cab():
    street(wet=1.1,y1=60); sky(k=.4); moon(.12); fog(.006); R=lambda p:p
    for s in(-1,1): lamp('SPOT',(s*.95,-9.0,1.),(s*.3,3,0),1700,WARM,.12,58,.85)
    hero('kid_shock',.55,0,KID,(0,-14)); hero('beka_guard',-.1,-.2,1.75,(0,-14)); hero('alik_guard',-1.5,.9,1.75,(0,-14)); hero('dias_cover',1.8,.9,1.75,(0,-14)); hero('alish_front',.95,2.4,1.75,(0,-14))
    y=-8.3; dk=pbr('dash','fabric_leather_02',2.2,(.55,.5,.48),dark=.45,bump=.8); mt=pbr('met','rusty_painted_metal',.8,(.9,.3,.06),dark=.5); rub=flat('rub',(.012,.012,.014),.4)
    box(-1.25,1.25,y-.55,y-.02,1.15,1.62,dk,'dash',.07); box(-1.3,1.3,y-.12,y+.02,2.66,3.6,dk,'top',.05); box(-1.3,1.3,y-3,y,2.86,2.95,dk,'roof'); box(-1.25,1.25,y-.6,y-.1,.2,1.3,dk,'low',.05)
    for s in(-1,1): curve([(s*1.22,y-.02,1.5),(s*1.13,y-.06,2.7)],.075,mt); box(*sorted((s*1.2,s*1.9)),y-1.6,y,1.0,2.95,dk,'wall',.04)
    bpy.ops.mesh.primitive_torus_add(location=(-.47,y-.62,1.66),major_radius=.265,minor_radius=.019,major_segments=64,rotation=(.62,0,0)); bpy.context.object.data.materials.append(flat('wheel',(.02,.02,.022),.35))
    for i,x in enumerate((-.66,-.5,-.34)): bpy.ops.mesh.primitive_cylinder_add(radius=.062,depth=.012,location=(x,y-.555,1.53),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(flat('g',(1.,.42,.1),.4,0,1.6))
    for x in(.12,.2,.28): orb((x,y-.56,1.5),.009,(1,.1,.05) if x>.15 else (.2,1,.3),18)
    box(.08,.44,y-.2,y-.17,2.50,2.62,rub,'mirror',.02); lamp('POINT',(-.5,y-.75,1.45),e=4,col=(1,.45,.15),size=.12); lamp('AREA',(.8,y-1.6,2.7),(-.3,y-.6,1.7),5,COLD,.5)
    def gm(ms):
        for o in ms:
            for m in o.data.materials:
                b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED'); i=b.inputs['Base Color']; t=m.node_tree; c=(.62,.012,.012) if m.name.split('.')[0] in('Material_125','Material_126') else (.75,.72,.66); [t.links.remove(l) for l in list(i.links)]; i.default_value=(*c,1)
    d,dim=model('glove',height=.40,mats=gm); g=put(d,.27,y-.34,2.06,.5,1,'glove'); g.rotation_euler=(.10,.16,.5); lamp('SPOT',(.75,y-1.1,1.75),(.27,y-.34,2.2),14,(1,.8,.6),.08,30,.8); lamp('SPOT',(-.2,y+1.2,2.0),(.27,y-.34,2.2),60,WARM,.1,24,.8)
    hero('drv_back',-.50,y-.98,1.75,z=.72,zcut=.5); lamp('SPOT',(-.3,y+1.5,1.6),(-.6,y-1.,2.1),70,WARM,.2,40,.8)
    cam((.02,y-2.05,2.12),(-.12,y+2.2,1.86),23,(.27,y-.34,2.2),8,-.035); return dict(exposure=.1)
def s12_knows():
    girlset(0,(8,16,2.6)); fog(.006); hero('alish_know',0,0,1.84,(.05,-3)); hero('alik_shock',-.78,1.7,1.75); hero('dias_cover',.95,2.3,1.80)
    lamp('SPOT',(-1.15,-1.7,.95),(0,0,1.62),230,WARM,.05,50,.7); lamp('SPOT',(1.6,1.6,2.2),(0,0,1.6),200,COLD,.08,36,.8); lamp('SPOT',(-3.4,-2,1.),(0,2.2,1.4),260,WARM,.1,50,.8)
    cam((.05,-1.52,1.50),(0,0,1.60),52,(0,-.1,1.62),1.6,.05); return dict(exposure=-.25)
def s13_pov():
    street(wet=.95,leaves=1300); sky(k=.2); moon(.08,(-6,6,9)); fog(.0065)
    for s in(-1,1): lamp('SPOT',(s*.95,-7.6,.98),(s*.25,2,.55),3000,WARM,.1,44,1.)
    hero('kid_shock',.62,.05,KID); hero('beka_guard',-.05,-.25,1.75); hero('alik_guard',-1.25,.9); hero('dias_cover',1.5,.8); hero('alish_know',.75,2.2,1.84); lamp('AREA',(5,6,6),(0,0,1),120,COLD,3)
    cam((.1,-5.7,2.1),(.06,1,1.14),39,(0,0,1),2.8,-.02); return dict(exposure=0)
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; reset(); kw=globals()[a[0]](); render(a[1],int(a[2]) if len(a)>2 else 40,int(a[3]) if len(a)>3 else 48,**kw)

# 13 моментов × 3 варианта (a — 2D тушь, b — 2.5D живопись, c — третья постановка). Камера у каждого своя.
from world import *
import shots
KID=1.22; Wd=lambda **k: street(wet=k.pop('wet',1.1),wear=.36,**k)
def base(m=.10,s=.32,**k): Wd(**k); sky(k=s); moon(m,(-6,-4,8))
def four(L): [hero(*a) if len(a)>3 else hero(*a) for a in L]
def hz(x=4.4,y=1.2,r=2.75,k=2.2): sedan(x,y,r,hazard=k,col=(.04,.06,.10)); lamp('POINT',(x-1.2,y-1.6,.8),e=70*k,col=AMB,size=.2)
def far(y=70,x=.2,k=1.):
    for s in(-1,1): orb((x+s*.93,y,1.),.13,(1,.86,.6),900*k,'far')
    lamp('POINT',(x,y-.6,1.05),e=9000*k,col=WARM,size=.5)
# 1 город
def f01a():
    base(.5,.4,y1=420,leaves=0); four([('beka_wb',-.5,1.6),('alik_wb',.5,1.0),('dias_wb',1.6,2.4),('alish_wb',-1.6,2.8)]); lamp('SPOT',(.6,1.4,1.3),(.2,11,0),1800,COLD,.06,55,.8); lamp('AREA',(-3,-4,6),(0,2,1),260,COLD,2)
    for i in range(7): sedan(rnd.choice((-5.4,5.6)),12+i*12,rnd.choice((0,math.pi)),col=(.3,.3,.32))
    cam((.5,-9.5,6.4),(.1,22,3.2),27)
def f01b():
    base(.25,.4,y1=420); four([('beka_wb',-.42,.2),('alik_wb',.45,-.2),('dias_wb',1.25,1.0),('alish_wb',-1.2,1.2)]); lamp('SPOT',(.6,.2,1.2),(.2,9,0),1400,COLD,.06,60,.8); lamp('AREA',(-4,-3,4),(0,0,1.2),90,COLD,2); cam((.1,-4.9,.55),(.02,6,1.95),30)
def f01c():
    base(.2,.35,y1=300); four([('beka_run',-.35,0),('alik_run',.55,.7),('dias_run',-1.25,1.2),('alish_run',1.45,1.9)]); lamp('SPOT',(.25,-.6,1.15),(.05,-6,0),260,COLD,.05,70,.8); lamp('AREA',(3,-3,1.2),(0,0,1.3),70,COLD,1.5); lamp('SPOT',(-3,6,4),(0,0,1),900,COLD,.2,50,.8); cam((0,-5.6,.32),(0,3,1.35),31)
# 2 такси тормозит
def f02a():
    base(.06,.28); sedan(-.35,5.2,0,front=1.5,taxi=True,beam=500); hero('beka_back',.42,0); hero('alik_back',-1.0,.6); lamp('AREA',(4,-3,4),(0,1,1),30,COLD,2); cam((.75,-3.1,1.35),(-.05,3,1.22),32)
def f02b():
    base(.25,.4); sedan(-1.0,-3.6,math.pi+.16,front=1.4,tail=1.6,taxi=True,beam=420); hero('beka_halt',-.7,.6); hero('alik_shock',.9,1.6); hero('dias_cover',-2.3,2.2); lamp('AREA',(3,-6,7),(0,0,0),160,COLD,3); cam((2.0,-9.2,5.0),(-.35,-.4,.75),37)
def f02c():
    base(.08,.3); sedan(-.95,-1.0,math.pi,front=1.5,tail=0,taxi=True,beam=420); hero('beka_halt',.10,2.5); hero('alish_front',1.05,3.6); hero('alik_shock',1.7,2.7); lamp('AREA',(1.6,-3,.6),(-.6,-1,.4),12,COLD,.8); cam((1.0,-3.9,.42),(-.12,2.0,1.05),27)
# 3 водитель
def f03a():
    base(.08,.3); sedan(0,1.5,0,front=.9,taxi=True,beam=160); hero('drv_out',1.0,1.75,1.62,(.7,-6),z=-.10,zcut=1.0,depth=.1,flip=True); lamp('AREA',(1.2,-1.6,1.8),(.4,1.4,1.2),26,WARM,.8); lamp('AREA',(-3,-1,3),(0,1.5,1),40,COLD,2)
    for i in range(4): sedan((-3.9,3.9)[i%2],7+i*4,0,front=.8,beam=100,col=(.2,.2,.22))
    cam((2.0,-2.6,1.30),(.80,1.5,1.12),36)
def f03b():
    base(.08,.3); sedan(-.9,0,math.pi,front=1.,taxi=True,beam=300); hero('drv_out',-1.92,.05,1.62,(-3,5),z=-.10,zcut=1.0,depth=.1); hero('beka_back',-3.12,2.1,1.75,(-3.12,9)); lamp('SPOT',(-4.4,4.2,1.0),(-1.9,0,1.3),320,WARM,.12,45,.8); lamp('AREA',(-5,0,3),(-2,0,1.2),50,COLD,2); sedan(-1.0,-7,math.pi,front=.9,beam=150); cam((-3.35,3.9,1.52),(-1.85,0,1.18),33)
def f03c():
    base(.08,.3); sedan(0,0,math.pi,taxi=True,front=1,beam=300); hero('drv_out',-1.02,.05,1.62,(-3,5),z=-.10,zcut=1.0,depth=.1); lamp('SPOT',(-3.2,3.4,1.1),(-1,0,1.3),260,WARM,.12,45,.8); lamp('AREA',(-3,-1,2.4),(-1,0,1.3),24,COLD,1); cam((-2.0,2.05,1.36),(-.96,0,1.325),40,roll=.07)
# 4 «не она»
def f04a():
    base(.08,.3); sedan(0,0,math.pi,taxi=True,tail=1,front=.6,beam=120); hero('dias_look',-1.35,.55,1.80,(-3,4)); lamp('SPOT',(-1.62,.9,1.12),(-1.25,.5,1.5),14,COLD,.05,80,.8); lamp('AREA',(-4.5,2,2.5),(-1,0,1.2),60,COLD,1.5); cam((-3.5,3.7,1.34),(-.98,.2,1.22),35)
def f04b(): shots.s04_dias(); cam((-.03,-1.18,1.27),(-.03,.3,1.30),34,(.02,.3,1.3),4)
def f04c():
    base(.08,.3); sedan(2.5,5.5,math.pi,taxi=True,tail=1.8,front=1); sedan(-3.4,7,math.pi,tail=1.4,col=(.1,.1,.12)); hero('dias_look',0,0,1.80); lamp('SPOT',(2.0,-1,1.2),(0,0,1.5),110,RED,.2,50,.8); lamp('AREA',(-1.6,-1.6,1.8),(0,0,1.5),12,COLD,.7); cam((-.12,-2.35,1.36),(.12,0,1.42),38)
# 5 пробка
def jam(near=30,skip=(-4,7),end=130):
    C=[None,(.35,.35,.37),(.04,.05,.07),(.3,.03,.03),(.6,.6,.58)]
    for li,(x,fr) in enumerate(((-5.6,1),(-3.1,1),(-.75,1),(2.3,0),(4.6,0))):
        y=-14+li*1.7
        while y<end:
            if not(abs(x-.75)<1.7 and skip[0]<y<skip[1]): sedan(x+rnd.uniform(-.15,.15),y,0 if fr else math.pi,front=1 if fr else 0,tail=0 if fr else 1,beam=60 if y<near else .01,col=rnd.choice(C),taxi=rnd.random()<.08)
            y+=rnd.uniform(5.3,6.4)
def f05a():
    base(.12,.35,leaves=0,zebra=False); jam(skip=(-20,-3)); four([('beka_run',.35,-5.6),('alik_run',1.15,-4.4),('dias_run',-.25,-3.7),('alish_run',.85,-2.6)]); lamp('AREA',(.4,-10,1.0),(.5,-5,1.2),90,(1,.88,.68),1.2); cam((.45,-10.4,.75),(.45,0,1.55),31)
def f05b():
    base(.3,.45,leaves=0,zebra=False,trees=False); jam(near=20,end=70); four([('beka_wb',.6,-.6),('alik_wb',1.0,1.0),('dias_wb',.5,2.8),('alish_wb',.95,4.4)]); lamp('AREA',(.7,-2,9),(.7,2,0),1500,COLD,3); cam((2.4,-7.5,9.5),(.8,2.6,0),34)
def f05c():
    base(.12,.35,leaves=0,zebra=False); jam(skip=(-20,-2)); four([('beka_wb',.35,-5.0),('alik_wb',1.25,-4.2),('dias_wb',-.35,-3.2),('alish_wb',.8,-2.2)]); lamp('AREA',(3,-9,3),(.5,-4,1),60,RED,2); cam((.5,-9.6,1.95),(.6,4,1.55),33)
# 6 девочка одна
def f06a():
    base(.55,.45); hz(3.6,3.4,2.6,3); hero('kid_side',0,0,KID,(0,-4)); lamp('SPOT',(-2,-2,9),(0,0,0),1100,COLD,.3,26,.9); cam((.4,-5.2,7.2),(.25,.45,0),42)
def f06b():
    base(.1,.32); hz(3.3,3.6,2.7,2.4); hero('kid_back',-.32,0,KID); four([('beka_run',-1.25,10.5),('alik_run',.75,9.8),('dias_run',-.15,11.6),('alish_run',1.8,11.8)]); lamp('SPOT',(.9,9.4,1.2),(-.3,0,.8),900,COLD,.06,40,.9); lamp('AREA',(-2,-2,2),(-.3,0,.8),9,COLD,1); cam((.12,-2.7,.72),(.02,4,1.12),29)
def f06c():
    base(.2,.35); hz(3.2,-1.3,2.0,2.8); hero('kid_side',.2,0,KID,(-9,-3)); box(-8.6,-8.25,-4.1,-3.75,0,6,flat('tree',(.02,.02,.03),.9),'tree'); lamp('SPOT',(-3,-6,6),(.2,0,.5),500,COLD,.3,30,.9); cam((-8.4,-2.7,1.35),(1.0,.2,1.12),34)
# 7 девочка крупно
def f07a():
    base(.1); hz(3.4,3.2,2.6,2.4); far(85,-1.6,1.1); hero('kid_sad',0,0,KID,(.1,-3)); lamp('SPOT',(2.3,-.5,1.1),(0,0,.95),130,AMB,.15,40,.8); lamp('AREA',(-1.5,-1.5,1.5),(0,0,.95),13,COLD,.7); cam((-.14,-1.62,.80),(.02,0,.905),46,roll=-.035)
def f07b():
    base(.2,.35); hz(2.8,2.0,2.6,2.4); hero('kid_side',0,0,KID,(0,-3)); lamp('SPOT',(2.3,-.3,1.3),(0,0,.95),150,AMB,.15,40,.8); lamp('AREA',(-.8,-1.8,2.4),(0,0,.95),26,COLD,.7); cam((-.35,-1.75,2.0),(.06,.12,.80),38)
def f07c():
    base(.06); far(60,-1.2,1.5); hero('kid_sad',0,0,KID,(0,-3)); lamp('SPOT',(1.6,-.8,1.0),(0,0,1.),70,AMB,.1,40,.8); lamp('AREA',(-1.2,-1.2,1.2),(0,0,1.),10,COLD,.5); cam((0,-1.25,1.0),(0,0,1.045),88)
# 8 услышали
def f08a():
    base(.1); hero('beka_say',-.45,0,1.75); hero('alik_worry',.36,.42,1.72); hero('dias_worry',-.98,1.1,1.80); hero('alish_focus',.08,1.6,1.84); lamp('SPOT',(2.6,-1.2,1.0),(-.1,.5,1.45),330,AMB,.18,60,.8); lamp('AREA',(-2.6,-1.4,2.4),(-.2,.4,1.4),34,COLD,1.2); cam((.0,-3.0,1.0),(-.22,.4,1.36),38,roll=.04)
def f08b():
    base(.08); hero('beka_worry',-.12,0,1.75); hero('alik_worry',.55,1.5,1.72); hero('alish_focus',-.72,1.9,1.84); lamp('SPOT',(1.8,-.9,1.2),(-.1,0,1.6),150,AMB,.15,40,.8); lamp('AREA',(-1.4,-1.3,1.8),(-.1,0,1.55),14,COLD,.7); lamp('SPOT',(2.6,-1,1.2),(0,1.7,1.5),200,AMB,.18,60,.8); cam((-.02,-1.5,1.50),(0,0,1.53),44)
def _f(n,h):
    def g():
        base(.08); hero(n,0,0,h); lamp('SPOT',(1.8,-.9,h-.5),(0,0,h-.15),130,AMB,.15,40,.8); lamp('AREA',(-1.4,-1.3,h),(0,0,h-.15),14,COLD,.7); cam((0,-1.5,h-.22),(0,0,h-.20),60)
    return g
f08c1,f08c2,f08c3,f08c4=_f('beka_worry',1.75),_f('alik_worry',1.72),_f('dias_worry',1.80),_f('alish_focus',1.84)
# 9 обещание
def f09a():
    base(.1); far(48,.05,1.6); hero('kid_side',.44,.04,KID,(-.35,-3),flip=True); hero('beka_care',-.34,0,1.72,(.2,-3),foot=1230,flip=True); lamp('SPOT',(-.1,-1.6,.35),(.1,0,1.05),45,COLD,.05,60,.8); lamp('AREA',(-1.8,-1.8,1.8),(0,0,1),16,COLD,.8); cam((.05,-3.3,.42),(.05,0,1.0),36)
def f09b():
    base(.1); far(40,-.9,1.4); hero('kid_sad',.18,.7,KID,(-.2,-3)); hero('beka_back',-.50,-.35,1.75); lamp('SPOT',(1.8,-.8,1.0),(.2,.7,.95),90,AMB,.15,40,.8); lamp('AREA',(-.2,-.6,.7),(.2,.7,.95),6,COLD,.3); cam((.12,-2.5,1.18),(-.02,.7,.92),40)
def f09c():
    base(.4,.4); hz(3.5,2.6,2.6,2.6); hero('kid_side',.4,.04,KID,(-.35,-3),flip=True); hero('beka_care',-.36,0,1.72,(.2,-3),foot=1230,flip=True); hero('alik_back',-1.5,-1.4); lamp('SPOT',(0,-1,7),(0,0,0),800,COLD,.3,28,.9); cam((-.5,-6.0,4.3),(.08,.2,.55),42)
# 10 КамАЗ
def f10a():
    base(.12,.3); kamaz(.55,7.6,.05,1,1500); hero('kid_back',.02,-.35,KID); hero('beka_guardb',-.60,-.2); hero('alik_step',-1.5,1.0); hero('dias_blind',1.12,.1); lamp('AREA',(-5,-4,5),(0,4,2),30,COLD,4); lamp('AREA',(.3,2.6,.25),(.5,8,1.9),16,WARM,2.); cam((-.3,-4.9,.40),(.22,6,1.72),31,None,2.8,.045)
def f10b():
    base(.15,.32); kamaz(.1,4.6,.14,1,700); lamp('AREA',(-1.5,-4,.4),(0,1.5,1.8),70,WARM,1.5); lamp('AREA',(-5,1,5),(0,3,2),120,COLD,3); cam((-1.0,-3.0,.35),(.12,2,1.72),26,roll=-.07)
def f10c():
    base(.15,.35); kamaz(-2.7,2.0,math.pi/2,1,1500); hero('kid_shock',4.3,.6,KID,(4.3,-12)); hero('beka_guard',3.5,.4,1.75,(3.5,-12)); lamp('AREA',(-2,-7,5),(-1,0,1),240,COLD,4); cam((.6,-14.5,1.1),(.6,0,2.0),29)
# 11 кабина
def f11a(): shots.s11_cab(); y=-8.3; lamp('SPOT',(.9,y-1.2,2.1),(.27,y-.34,2.25),26,(1,.85,.7),.08,40,.8); cam((.34,y-1.15,2.12),(.12,y+.6,2.17),34)
def f11b(): shots.s11_cab(); y=-8.3; lamp('AREA',(.5,y-2.2,2.6),(-.5,y-1,1.9),16,COLD,.6); cam((.05,y-2.7,2.25),(-.12,y+2.2,1.78),25)
def f11c():
    shots.s11_cab(); y=-8.3
    for o in list(bpy.data.objects):
        if o.name.startswith(('hero_drv','mirror')): bpy.data.objects.remove(o)
    rub=flat('rubc',(.012,.012,.014),.4); X=.26; fy=y-.30
    for a in((-.23,.23,2.565,2.60),(-.23,.23,2.375,2.41),(-.25,-.205,2.375,2.60),(.205,.25,2.375,2.60)): box(X+a[0],X+a[1],fy-.03,fy+.03,a[2],a[3],rub,'mirror',.012)
    box(X-.21,X+.21,fy+.012,fy+.018,2.40,2.575,flat('mglass',(.05,.06,.08),.2),'mirror')
    h=hero('drv',X,fy+.006,1.80,rot=0,z=2.4865-1.60,depth=.004); b=bpy.context.scene
    # в зеркале видны только глаза: лицо обрезано рамкой
    me=h.data; import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm,geom=[v for v in bm.verts if not(-.205<v.co.x<.205 and 2.405-h.location.z<v.co.z<2.57-h.location.z)],context='VERTS'); bm.to_mesh(me); bm.free()
    lamp('SPOT',(X,fy-.9,2.3),(X,fy,2.48),7,WARM,.05,30,.8); lamp('SPOT',(.9,y-1.2,2.0),(.27,y-.34,2.2),20,(1,.85,.7),.08,36,.8); cam((.25,y-1.18,2.33),(.245,y,2.345),36)
# 12 Нурсултан
def f12a():
    base(.06,.25); hero('alish_know',0,0,1.84,(.05,-3)); lamp('SPOT',(-1.15,-1.7,.95),(0,0,1.62),230,WARM,.05,50,.7); lamp('SPOT',(1.6,1.6,2.2),(0,0,1.6),200,COLD,.08,36,.8); cam((.05,-1.52,1.50),(0,0,1.60),50,roll=.05)
def f12b():
    base(.08,.28); hero('alish_front',.02,-.4,1.84); hero('alik_guard',-.86,.8); hero('dias_cover',.95,1.0,1.80); hero('kid_back',.55,1.9,KID); lamp('SPOT',(-.9,-6,.9),(0,0,1.2),1400,WARM,.1,44,.8); lamp('SPOT',(.9,-6,.9),(0,0,1.2),1000,WARM,.1,44,.8); lamp('AREA',(3,4,4),(0,0,1.3),120,COLD,2); cam((.05,-3.6,.62),(.02,0,1.22),34)
def f12c():
    base(.06,.2); hero('alish_know',0,0,1.84,(.0,-3)); lamp('SPOT',(-.9,-1.3,1.1),(0,0,1.62),110,WARM,.05,50,.7); lamp('SPOT',(1.6,1.2,2.2),(0,0,1.6),160,COLD,.08,36,.8); cam((0,-1.25,1.62),(0,0,1.628),96,roll=.12)
# 13 глазами КамАЗа
def lights(y=-7.6,e=2600):
    for s in(-1,1): lamp('SPOT',(s*.95,y,.98),(s*.25,2,.55),e,WARM,.1,44,1.)
def f13a():
    base(.08,.22,leaves=1300); lights(); hero('kid_shock',.62,.05,KID); hero('beka_guard',-.05,-.25,1.75); hero('alik_guard',-1.25,.9); hero('dias_cover',1.5,.8); hero('alish_know',.75,2.2,1.84); cam((.1,-5.7,2.1),(.06,1,1.14),39,roll=-.03)
def f13b():
    base(.1,.25); kamaz(-1.7,2.2,math.pi,1,1500); hero('kid_shock',.75,9.2,KID); hero('beka_guard',.05,8.9); hero('alik_guard',-1.2,10); hero('dias_cover',1.6,10); lamp('AREA',(1.4,-1,1.4),(-.4,1.5,1.2),40,WARM,1); lamp('AREA',(.6,5,3),(.4,9,1),160,WARM,2); cam((1.9,-3.2,1.5),(-.25,8.5,1.2),27,roll=.05)
def f13c():
    base(.06,.22); lights(-6,1500); hero('beka_guard',-.05,-.1,1.75,(0,-3)); hero('kid_shock',.40,.35,KID,(0,-3)); hero('alik_guard',-1.05,1.6); lamp('AREA',(2,2,3),(0,0,1.4),50,COLD,1); cam((.12,-2.35,.95),(.10,0,1.24),36,roll=.08)

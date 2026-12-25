# Места 3D-версии с готовыми моделями Poly Haven (CC0): blender -b -P sets3d.py -- <имя> <out.png>; SLOI=bg|fg — слои за героем и перед ним. PH — папка моделей (phget.py)
import os; _H=os.path.dirname(os.path.abspath(__file__)); _f=__file__; __file__=_H+'/sets.py'; exec(open(__file__).read().split("if n=='orbit'")[0].split("if n in('orbit'")[0]); PH=os.environ.get('PH','/tmp/claude-0/s/539531042971/scratchpad/ph')+'/'; LAY=os.environ.get('SLOI','')
FG=[]
def ph(a,x,y,z,r=0,s=1,pick=None,fg=0,h=None):
    """модель на точку (x,y,z — низ), r — поворот, h — высота в метрах, pick — только эти части"""
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=PH+a+'/'+a+'.gltf'); new=[o for o in bpy.data.objects if o not in old]
    if pick: [bpy.data.objects.remove(o) for o in list(new) if not any(p in o.name for p in pick)]; new=[o for o in bpy.data.objects if o not in old]
    bpy.context.view_layer.update(); P=[o.matrix_world@Vector(c) for o in new if o.type=='MESH' for c in o.bound_box]; lo=[min(p[k] for p in P) for k in range(3)]; hi=[max(p[k] for p in P) for k in range(3)]
    if h: s=h/(hi[2]-lo[2])
    e=bpy.data.objects.new('e',None); C.objects.link(e); q=bpy.data.objects.new('q',None); C.objects.link(q); q.parent=e; q.location=(-(lo[0]+hi[0])/2,-(lo[1]+hi[1])/2,-lo[2])
    for o in new:
        if not o.parent: o.parent=q
    e.scale=(s,)*3; e.location=(x,y,z); e.rotation_euler=(0,0,r); 
    if fg: FG.extend(o for o in new if o.type=='MESH')
    return new
def F(o): FG.extend(o if isinstance(o,(list,tuple)) else [o]); return o
def swe(c,p,e=60): F(ball((p[0],p[1],p[2]),.016,mat('#ffc04a',.5,e),16,(1,1,2.5))); lamp('POINT',p[0],p[1]-.02,p[2]+.06,c,(1,.5,.18),.03)
if n=='stol':   # кухня у стола: сервиз, лампа, радио; камера близко
    wl=mat('#3f6a68',.9,0,3); wd=mat('#6b4427',.5,0,5); wh=mat('#e9e2d2',.5); dk=mat('#1a1f2a',.6)
    box(0,2,-.05,6,7,.1,mat('#7a5636',.5,0,6)); box(0,3.1,1.5,6,.1,3.2,wl); box(-1.75,1,1.5,.1,6,3.2,wl); box(1.75,1,1.5,.1,6,3.2,wl); box(0,2,2.75,6,7,.1,mat('#7d776a',.95)); [box(-1.7+i*.115,3.03,.45,.105,.03,.9,mat('#8a5a34',.55,0,4),bev=.008) for i in range(31)]; box(0,3.0,.92,3.6,.07,.05,wd)
    # окно: рама, шторы, ночь
    box(.12,3.02,1.72,1.05,.04,1.15,mat('#0b1838',.2,.55)); [box(.12+a,2.98,1.72+b,c,.09,d,wh) for a,b,c,d in((0,.6,1.2,.08),(0,-.6,1.28,.1),(-.55,0,.08,1.2),(.55,0,.08,1.2),(0,0,.05,1.15))]; [box(-.33+i*.17,3.0,1.22+h/2,.13,.01,h,mat('#050a16')) for i,h in enumerate((.28,.46,.34,.55,.25,.4))]; ball((.42,2.99,2.02),.075,mat('#e6eeff',.5,6),24,(1,.2,1))
    for sx in(-1,1):
        v=[(.12+sx*(.42+.36*u+(.0 if w>.45 else -.0)),2.88+.035*sin(u*34),2.42-1.5*w) for w in[i/16 for i in range(17)] for u in[j/40 for j in range(41)]]; mesh(v,[(a*41+b,a*41+b+1,a*41+b+42,a*41+b+41) for a in range(16) for b in range(40)],mat('#a4382c',.85),True)
    cyl(.12,2.9,2.46,.018,1.9,mat('#b88a4a',.3,0,0,.8),0,1.5708); 
    ph('painted_wooden_cabinet',-1.05,2.72,0,0,h=.95); ph('electric_stove',1.12,2.68,0,0,h=.92); ph('pot_enamel_01',1.0,2.62,.92,.3,1.25); ph('vintage_electric_kettle',1.3,2.75,.92,-.4,.95); ph('brass_pot_01',-1.42,2.78,.95,.2,.9); ph('ceramic_vase_01',-.62,2.8,.95,0,.75); ph('potted_plant_04',.42,2.86,1.17,0,.75); ph('potted_plant_02',-.2,2.8,1.17,.6,.42); ph('painted_wooden_shelves',-1.12,2.98,1.42,0,.95); ph('wall_clock',1.14,3.03,1.72,0,1.15); ph('hanging_picture_frame_01',1.68,1.9,1.3,-1.5708,.8); ph('russian_food_cans_01',-1.13,2.9,1.86,.1,1.3); ph('jug_01',-1.12,2.9,1.62,.4,.7)
    ph('modern_ceiling_lamp_01',.55,1.9,1.98,0,.8); ph('painted_wooden_chair_01',-.95,1.5,0,-.5); ph('painted_wooden_chair_01',1.0,1.55,0,.5)
    T=.76; ph('round_wooden_table_01',0,.52,0,0,1,fg=1,h=T); A=dict(fg=1)
    ph('tea_set_01',-.36,.30,T,.25,1.15,['cup_small_01','plate_small_01','saucer_01'],**A); ph('tea_set_01',.0,.18,T,1.4,1.15,['cup_small_01'],**A); ph('tea_set_01',.36,.33,T,2.6,1.15,['cup_small_01'],**A)
    ph('vintage_oil_lamp',.47,.66,T,.4,.62,**A); ph('wooden_candlestick',-.5,.62,T,0,.95,**A); swe(15,(-.5,.62,T+.24)); ph('boombox',-.98,2.45,.95,.25,.62); ph('wooden_cutting_board',.12,.46,T,.35,.8,**A); ph('croissant',.09,.47,T+.03,.8,.95,**A); ph('croissant',.2,.44,T+.03,-.4,.9,**A); ph('wooden_bowl_01',-.17,.62,T,.5,.78,**A); [ph('food_apple_01',-.17+a,.62+b,T+.03+c,i,.72,**A) for i,(a,b,c) in enumerate(((-.05,0,0),(.05,.02,0),(0,-.05,.012),(0,.03,.05)))]; ph('small_plastic_torch',.27,.12,T,1.9,.75,**A); ph('russian_food_cans_01',.33,.72,T,-.3,1.0,**A)
    lamp('POINT',.47,.62,T+.36,26,(1,.55,.22),.05); lamp('AREA',.1,-1.2,2.2,34,(1,.72,.48),1.4,(0,1,.9)); lamp('AREA',.12,2.75,1.8,38,(.36,.55,1),1.0,(0,.4,.8)); lamp('POINT',1.1,2.2,1.6,9,(1,.6,.3),.15); lamp('POINT',-1.1,2.2,1.5,9,(1,.6,.3),.15); sky((.02,.03,.06),(.02,.03,.06),(.03,.04,.08),1); cam((.0,-1.42,1.5),(0,1.4,1.28),46)
if n=='doma':   # дома в степи под вспышкой: окна горят, люди целы
    gm=mat('#4a4230',.95,0,1); land(-40,40,-6,90,170,lambda x,y:.18*ns(x*.3,y*.3)+.02*max(0,y-24)+(0 if y<26 else 1.4*ns(x*.05,y*.05)*min(1,(y-26)/20)),gm)
    wh=mat('#d8cdb8',.8); bl=mat('#4a86a8',.6); rf=mat('#6a3a30',.75,0,12); wi=mat('#ffb04a',.4,2.6); wd=mat('#5a3a26',.7,0,5)
    def dom(x,y,s,r,w=1):
        old=set(bpy.data.objects); box(0,0,1.25,4.4,3.4,2.5,wh)
        v=[(-2.6,-2.1,2.45),(2.6,-2.1,2.45),(2.6,2.1,2.45),(-2.6,2.1,2.45),(-2.6,0,4.1),(2.6,0,4.1)]; mesh(v,[(0,1,5,4),(2,3,4,5),(0,4,3),(1,2,5),(0,3,2,1)],rf)
        for a in(-1.25,1.25):
            box(a,-1.71,1.4,.95,.05,1.05,wi if w else mat('#141a26',.2)); [box(a+p,-1.76,1.4+q,c,.07,d,bl) for p,q,c,d in((0,.56,1.15,.09),(0,-.56,1.2,.1),(-.52,0,.09,1.15),(.52,0,.09,1.15),(0,0,.05,1.05),(0,.12,.95,.05))]; [box(a+t*.78,-1.74,1.4,.36,.05,1.12,bl) for t in(-1,1)]; lamp('POINT',a,-2.3,1.3,30,(1,.6,.25),.2) if w else 0
        box(0,-1.72,1.0,.75,.06,1.9,wd); box(0,-2.0,.1,1.3,.7,.2,wd); box(1.3,.5,3.9,.5,.5,1.5,mat('#8a5a48',.9)); e=bpy.data.objects.new('d',None); C.objects.link(e)
        for o in bpy.data.objects:
            if o not in old and o is not e and not o.parent: o.parent=e
        e.location=(x,y,0); e.scale=(s,)*3; e.rotation_euler=(0,0,r)
    dom(-.4,12,1,.18); dom(5.4,19,1,-.25); dom(-7.2,20,1,.3); dom(1.6,29,1,.05); dom(-3.2,40,1,-.1); dom(9.5,36,1,.2)
    for i in range(30): x=-9+i*.62; box(x,7.6+.1*sin(i),.45,.1,.05,1.0+.12*sin(i*2.7),wd)
    box(0,7.65,.62,18.6,.04,.08,wd); box(0,7.65,.28,18.6,.04,.08,wd)
    for a,b in((-4.8,10),(4.2,14),(3.2,24),(-6,32)):
        cyl(a,b,3,.09,6,wd); box(a,b,5.5,1.5,.08,.1,wd); [cyl(a+t,b,5.66,.04,.16,mat('#cfe0e0',.2)) for t in(-.6,0,.6)]
    glow((1,.72,.4),1.2); ball((1.5,85,26),2.6,mat('#ffffff',.5,60)); lamp('SUN',0,0,9,2.4,(1,.68,.38),.03,(-1,-11,3)); lamp('AREA',0,-2,7,320,(.4,.5,1),5,(0,10,1)); sky((.02,.02,.10),(.16,.07,.20),(.98,.36,.14),1.0,1.4); clouds((1.0,.4,.22),(.12,.05,.16),.465,.7); cam((-.3,1.6,1.7),(.45,12,3.75),25)
# общие настройки рендера из sets.py
_L=open(_H+'/sets.py').read().split('\n'); _i=[k for k,l in enumerate(_L) if 'ПОСТРОЕНО' in l][0]; _j=max(k for k in range(_i+1) if 'CYCLES' in _L[k]); exec('\n'.join(_L[_j:_i+1])); sc.render.image_settings.file_format='PNG'
if LAY:
    f=set(o.name for o in FG)
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE'):
            if LAY=='bg' and o.name in f: o.visible_camera=False
            if LAY=='fg' and o.name not in f: o.visible_camera=False
    if LAY=='fg': sc.render.film_transparent=True; sc.render.image_settings.color_mode='RGBA'
    sc.render.filepath=out[:-4]+'_'+LAY+'.png'
else: sc.render.filepath=out
bpy.ops.render.render(write_still=True)

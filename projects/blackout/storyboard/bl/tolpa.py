# Люди в студии и массовка. blender -b --python tolpa.py -- <папка людей> <out.png> <имена> <вид ryad|portret|rost> [ширина] [высота] [сэмплы]
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from stroi import *; import render as R
a=sys.argv[sys.argv.index('--')+1:]; D_,out,N,v=a[0],a[1],a[2].split(','),a[3]; W,H,sm=[int(q) for q in (a[4:]+['1600','900','24'][len(a)-4:])]; w.reset(); s=bpy.context.scene; s.render.resolution_x=W; s.render.resolution_y=H
R.world((.34,.40,.52),.35); fl=pbr('pol','worn_asphalt' if v=='ryad' else 'grey_plaster_03',.5,(.7,.7,.75),.25 if v=='ryad' else 0); w.rect(-30,30,-30,30,0,fl); w.box(-30,30,4.5,4.6,0,14,flat('fon',(.05,.065,.10),.9),'fon')
R.area((-4,-6,5),(0,0,1),900,2.2,(1,.84,.66)); R.area((5.5,-3,3.6),(0,0,1),420,2.4,(.62,.76,1)); [R.area((x,3.4,4.),(x*.6,0,1.2),260 if v=='ryad' else 60,1.,(.6,.76,1)) for x in(-3.5,0,3.5)]
f=int(os.environ.get('KADR','8')); K=len(N)
if v=='ryad':
    P=[((i-(K-1)/2)*.60+(.0 if i%2 else .10),(0. if i%2==0 else 1.0)+.18*math.sin(i*2.4),.10*math.sin(i*1.9)) for i in range(K)]
else: P=[(0,0,0)]
for n,(x,y,r) in zip(N,P): lyudi_na([(n,x,y,r)],D_,f)
s.frame_set(f); bpy.context.view_layer.update()
if v=='ryad': R.cam((0,-K*.60*1.18-1.2,1.35),(0,0,.90),40)
else:
    r=next(o for o in s.objects if o.type=='ARMATURE'); h=r.matrix_world@r.pose.bones['head'].head
    if v=='portret': R.cam(h+Vector((.30,-1.55,.06)),h+Vector((0,0,-.035)),78)
    else: R.cam((h.x+.7,h.y-4.4,1.25),(h.x,h.y,.90),58)
c=s.camera.data; c.sensor_width=c.sensor_height=36; c.sensor_fit='VERTICAL' if H>W else 'HORIZONTAL'
R.shot(out,W,H,sm,.15,b=4); print('СНЯТО',out)

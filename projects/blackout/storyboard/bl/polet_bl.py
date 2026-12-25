# Пролёт по перекрёстку Назарбаева, v2 (2026-12-25): настоящие модели машин и люди MPFB в стиле серии, губы по голосу.
# blender -b --python polet_bl.py -- <папка> <кадры 0-320|40,75> [ширина] [сэмплы]; REAL=1 — реалистичные люди. Кадр/30 = секунда от начала плана rug.
import sys,os,math,json,time,wave,random,numpy as np; HD=os.path.dirname(os.path.abspath(__file__)); PD=HD+'/../polet3d/src'; sys.path[:0]=[HD,PD]
import bpy; from mathutils import Vector,Matrix
exec(open(PD+'/polet_video.py').read().replace('\nmain()','\n').replace('os.path.abspath(__file__)',f'"{PD}/x.py"'),globals()) # город, столбы, путь камеры
key.__globals__['WARM']=(1.,.84,.68); from avto import *; from polet_dan import *; HD=os.path.dirname(os.path.abspath(__file__))
REAL=int(os.environ.get('REAL','0')); PERS=os.environ['PERS']
def gruz(n,car=None):
    with bpy.data.libraries.load(f'{PERS}/{n}.blend') as (a,b): b.objects=a.objects
    r=None
    for o in b.objects: link(o); r=o if o.type=='ARMATURE' else r
    if car: r.parent=car; r.matrix_parent_inverse=Matrix()
    return r
def machiny():
    C=[]; N=[('sentra','belyi'),('accord','vishnya'),('tucson','siniy'),('logan','serebro'),('pajero','chern'),('golf4','serebro'),('vaz07','zelen'),('b3','grafit')]; ok={0:VOD['vodA'][3],1:VOD['vodB'][3],2:VOD['vodW'][3]}
    for i,((x,z,yw,_),(k,c)) in enumerate(zip(NAZ,N)): C.append(avto(k,x,z+YO,(180-yw)*DG,c,1,1,ok.get(i,0)))
    G=['nexia','vaz07','golf2','sportage','w124','logan','tucson','pajero','b3','golf4','priora','sentra']; CC=['belyi','chern','serebro','grafit','vishnya','siniy','zelen','bezh','belyi','serebro']; r=random.Random(11); n=0; pr=[None]*2
    def one(x,y,rot,f,t):
        k=r.choice([g for g in G if g not in pr]); pr[:]=[pr[1],k]; far=y>44 or abs(x)>17; avto(k,x,y,rot,CC[G.index(k)%len(CC)] if far else r.choice(CC),f,t,beam=60,lampy=not far,ng=26000 if far else 60000)
    for li,x in enumerate((-5.6,-1.9,1.9,5.6)):
        y=34+li*1.3
        while y<128: up=x>0; one(x+r.uniform(-.15,.15),y,(math.pi if up else 0)+r.uniform(-.03,.03),0 if up else 1,1 if up else 0); y+=r.uniform(5.6,7.2)
    for s in(-1,1):
        for li in range(2):
            x=22+li*2
            while x<66: one(s*x,YO+4+(s*2.0+li*3.4*s),(-s)*math.pi/2 if li%2 else s*math.pi/2,1,0); x+=r.uniform(6,8)
    avto('avtobus',9.9,43,math.pi,None,0,1,lampy=False); return C
def main2():
    a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; os.makedirs(out,exist_ok=True); fr=list(range(*(lambda q:(int(q[0]),int(q[1])+1))(a[1].split('-')))) if '-' in a[1] else [int(q) for q in a[1].split(',')]; W_=int(a[2]) if len(a)>2 else 720; smp=int(a[3]) if len(a)>3 else 16; T0=time.time()
    reset(); town(); C=machiny(); mast(-12.5,-8.5,7.5); mast(12.6,15.8,-7.5); avto('logan',1.7,-6.9,math.pi,'belyi',1,1,taxi=True,beam=420); print('машины',round(time.time()-T0),flush=True)
    V=[gruz(n,C[VOD[n][0]]) for n in VOD]; [gruz(q[0]) for q in LYUDI+NASHI]; print('люди',round(time.time()-T0),flush=True)
    for n,v in zip(VOD,V): # камера смотрит в лицо именно этой машины; свет на лицо
        t0v=VOD[n][6]; car=C[VOD[n][0]]; bpy.context.scene.frame_set(int((t0v+.6)*30)); h=v.matrix_world@(v.pose.bones['head'].head+Vector((0,0,.10 if REAL else .13))); mw=car.matrix_world.to_3x3(); key(h,mw@Vector((1,-.45,0)),30,85)
        for q in CAM:
            if t0v-.1<=q[0]<t0v+1.95 and q[8]>.4: dx,dy,dz=h.x-q[1],h.y-YO-q[3],h.z-.05-q[2]; r=math.hypot(dx,dy); q[4]=min((math.degrees(math.atan2(dx,dy))+k for k in(-360,0,360)),key=lambda u:abs(u-q[4])); q[5]=math.degrees(math.atan2(dz,r)); q[9]=math.hypot(r,dz)-.05; q[7]=600; q[6]*=1.12
    for o in bpy.context.scene.objects:
        if o.type=='LIGHT' and o.data.type=='AREA': o.visible_glossy=False
    s=bpy.context.scene; cd=bpy.data.cameras.new('cam'); co=link(bpy.data.objects.new('cam',cd)); s.camera=co; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.clip_end=20000; cd.dof.use_dof=True; co.rotation_mode='QUATERNION'
    r=s.render; r.engine='CYCLES'; c=s.cycles; c.samples=smp; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=4; c.diffuse_bounces=1; c.glossy_bounces=2; c.transparent_max_bounces=14; c.volume_bounces=0; c.transmission_bounces=2; c.sample_clamp_indirect=3; c.sample_clamp_direct=20; c.use_light_tree=True; c.seed=4; r.use_simplify=True; r.simplify_subdivision_render=1; c.texture_limit_render='1024'
    r.resolution_percentage=100; r.resolution_x=W_; r.resolution_y=round(W_*16/9); s.view_settings.view_transform='AgX'; s.view_settings.look='AgX - Medium High Contrast'; s.view_settings.exposure=.3; r.image_settings.media_type='MULTI_LAYER_IMAGE'; r.image_settings.file_format='OPEN_EXR_MULTILAYER'; r.image_settings.color_depth='16'; r.image_settings.exr_codec='DWAA'; r.use_persistent_data=bool(int(os.environ.get('PD','0')))
    vl=s.view_layers[0]; vl.use_pass_mist=True; s.world.mist_settings.start=6; s.world.mist_settings.depth=170; s.world.mist_settings.falloff='LINEAR'
    for f in fr:
        p=f'{out}/{f:04d}.exr'
        if os.path.exists(p) or os.path.exists(p+'.lock'): continue
        open(p+'.lock','w').close(); t0=time.time(); t,x,y,z,yaw,pi,fo,cx,bl,fd=path(f/30); q=Vector((math.sin(yaw*DG)*math.cos(pi*DG),math.cos(yaw*DG)*math.cos(pi*DG),math.sin(pi*DG))); co.location=(x,z+YO,y); co.rotation_quaternion=q.to_track_quat('-Z','Y'); cd.lens=fo/1920*36; cd.shift_x=-(cx-540)/1920; cd.dof.focus_distance=max(.5,fd); cd.dof.aperture_fstop=2.8/max(.02,bl)
        s.frame_set(f)
        s.render.filepath=out+f'/tmp{os.getpid()}.exr'; bpy.ops.render.render(write_still=True); os.replace(s.render.filepath,p); os.remove(p+'.lock'); print(f'КАДР {f} {time.time()-t0:.1f} с',flush=True)
if __name__=='__main__': main2()

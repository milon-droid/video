# Один человек пролёта → свой .blend с готовым движением (лёгкие текстуры). blender -b --python persona.py -- <папка> имя,имя…   REAL=1 — реалистичный
import sys,os,math,time,numpy as np; HD=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HD,HD+'/../p4v43/src']
import bpy; from mathutils import Vector,Matrix; import world as w; import tipazhi as TP; from lyudi import *; from polet_dan import *; HD=os.path.dirname(os.path.abspath(__file__))
REAL=int(os.environ.get('REAL','0')); chel=TP.sozdat if REAL else TP.nash; DG=math.pi/180; KON=int(os.environ.get('KON','342')); IDUT=int(os.environ.get('IDUT','0'))
def golos(n):
    import subprocess; p=f'{HD}/../../assets/vo/s2/{n}-fit.wav'; a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','12000','-f','f32le','-'],capture_output=True).stdout,np.float32); e=np.array([np.sqrt((a[i:i+400]**2).mean()+1e-9) for i in range(0,len(a)-400,400)]); e=np.convolve(e,[.25,.5,.25],'same'); return np.clip(e/np.percentile(e,92),0,1.1)
class Vod:
    def __init__(s,n,C):
        i,k,c,ok,(x,y,z),g,t0=VOD[n]; s.n=n; s.car=C[i]; s.t0=t0; s.e=golos(g); s.r=chel(n,poza=None); s.body=bpy.data.objects[s.r['telo']]; pz=s.r.pose.bones['pelvis'].head.z; s.r.location=(x,y+.10,z-pz); s.keys=[q for q in s.body.data.shape_keys.key_blocks if 'mouth-open' in q.name]; s.base=s.keys[0].value if s.keys else 0
    def go(s,f):
        t=f/30; u=(t-s.t0)*30; a=float(np.interp(u,np.arange(len(s.e)),s.e,0,0)); on=float(np.clip((t-s.t0+.7)/.35,0,1)*np.clip((s.t0+len(s.e)/30+.9-t)/.4,0,1))
        for q in s.keys: q.value=.06+a*.62
        for b in s.r.pose.bones: b.rotation_mode='QUATERNION'; b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0)
        w1=math.sin(t*15.5)*on*(.5+.5*a); w2=math.sin(t*6.1+1); P=SIDIT(); up={'vodA':[('upperarm_l',(.80,-.40,.10+.06*w1)),('lowerarm_l',(.40,-.95,.22+.22*w1)),('hand_l',(.35,-.85,.45+.3*w1))],'vodB':[('upperarm_l',(.80,-.35,.08)),('lowerarm_l',(.38+.10*w1,-.95,.18+.12*w1)),('hand_l',(.45+.25*w1,-.55,.70),70)],'vodW':[('upperarm_l',(.78,-.45,.10+.05*w1)),('lowerarm_l',(.22,-.85+.15*w1,.62)),('hand_l',(.5,-.35+.5*w1,.75),60)]}[s.n]
        P['aim']=P['aim'][:6]+[q for q in P['aim'][6:] if q[0].endswith('_r')]+up; s.r.rotation_euler[2]=0
        P['rot']=[('spine_01','X',-6),('spine_02','Z',12),('spine_03','Z',14),('spine_03','Y',10+3*w2*on),('neck_01','Z',18),('head','Z',26+3*w2+3*w1),('head','X',(5+5*a)*on)]
        P['kulak']={'l':{'vodA':1.,'vodB':.06,'vodW':.12}[s.n],'r':.9}; # повороты корпуса заданы в осях машины
        M=s.r.matrix_world.to_3x3(); s.r.matrix_world=Matrix(); postav(s.r,P); x,y,z=VOD[s.n][4]; bpy.context.view_layer.update(); pz=s.r.pose.bones['pelvis'].head; s.r.location=(x-pz.x,y+.10-pz.y,z-pz.z); s.r.rotation_euler=(0,0,0)
    def golova(s): bpy.context.view_layer.update(); return s.r.matrix_world@(s.r.pose.bones['head'].head+Vector((0,0,.10 if REAL else .13)))
class Hod: # идёт или стоит; наши переходят зебру
    def __init__(s,n,x,y,yaw,v,t0=0): s.r=chel(n,poza=None); s.p=(x,y); s.yaw=yaw*DG; s.v=v; s.t0=t0; s.f0=hash(n)%97/97 if 0 else (sum(map(ord,n))%17)/17; s.r.rotation_euler[2]=s.yaw; s.st=not v; s.done=0
    def go(s,t):
        if s.st and s.done: return
        d=s.v*(t-s.t0); s.r.location=(0,0,0); s.r.rotation_euler[2]=0
        for b in s.r.pose.bones: b.rotation_mode='QUATERNION'; b.rotation_quaternion=(1,0,0,0); b.location=(0,0,0)
        bpy.context.view_layer.update(); P=shag((s.f0+d/1.45)%1,1.) if s.v else dict(STOIT); s.v or P.update(rot=[('head','Z',12*math.sin(s.f0*40)),('neck_01','X',4)]); postav(s.r,P); bpy.context.view_layer.update(); lo=min(s.r.pose.bones[q].tail.z for q in('foot_l','foot_r')); s.r.rotation_euler[2]=s.yaw; q=Matrix.Rotation(s.yaw,3,'Z')@Vector((0,-1,0)); s.r.location=(s.p[0]+q.x*d,s.p[1]+q.y*d,(.13 if abs(s.p[0])>7.4 else 0)-lo+.035); s.done=1

def kadr(r,f,loc=False):
    for b in r.pose.bones:
        b.keyframe_insert('rotation_euler' if b.rotation_mode=='XYZ' else 'rotation_quaternion',frame=f)
    if loc: r.keyframe_insert('location',frame=f)
def legche(px):
    for m in bpy.data.materials: # подповерхностный свет у зубов и глаз тормозил кадр в десятки раз
        for nd in (m.node_tree.nodes if m.node_tree else []):
            if nd.type=='BSDF_PRINCIPLED' and (not REAL or 'body' not in m.name.lower()): nd.inputs['Subsurface Weight'].default_value=0
    for i in bpy.data.images:
        if i.size[0]>px: k=px/max(i.size); i.scale(max(4,int(i.size[0]*k)),max(4,int(i.size[1]*k)))
        if i.size[0] and not i.packed_file:
            try: i.pack()
            except Exception as e: print('НЕ упакована',i.name,e)
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; os.makedirs(a[0],exist_ok=True)
    for n in a[1].split(','):
        T0=time.time(); w.reset(); car=w.link(bpy.data.objects.new('CAR',None)); vo=n in VOD and not IDUT; prim=vo or n in [q[0] for q in NASHI]
        if vo: P=Vod(n,{i:car for i in range(3)}); r=P.r; r.parent=None
        elif IDUT: P=Hod(n,0,0,0,1.05); r=P.r
        else: q=next(q for q in LYUDI+[(m,x,y,90,.95,10.2) for m,x,y in NASHI] if q[0]==n); P=Hod(*q); r=P.r
        ms=[o for o in bpy.data.objects if o.type!='ARMATURE' and o is not car and o.name!='CAR']; T1=time.time()
        for o in ms: o.hide_viewport=True
        for f in range(0,KON,2) if (vo or not P.st) else [0]:
            P.go(f) if vo else P.go(f/30)
            for b in r.pose.bones: b.rotation_mode!='XYZ' and b.keyframe_insert('rotation_quaternion',frame=f); b.rotation_mode=='XYZ' and b.keyframe_insert('rotation_euler',frame=f)
            r.keyframe_insert('location',frame=f); r.keyframe_insert('rotation_euler',frame=f)
        if vo:
            for f in range(0,KON):
                a_=float(np.interp((f/30-P.t0)*30,np.arange(len(P.e)),P.e,0,0))
                for q in P.keys: q.value=.06+a_*.62; q.keyframe_insert('value',frame=f)
            r.parent=None
        for o in ms: o.hide_viewport=False
        if not vo: # пешеходы видны мельком: без сглаживания (оно съедало гигабайты) и зубов
            for o in list(ms):
                if o.get('vid') in('teeth_base','tongue01'): ms.remove(o); bpy.data.objects.remove(o); continue
                for m in list(o.modifiers):
                    if m.type=='SUBSURF': o.modifiers.remove(m)
        bpy.data.objects.remove(car); np_=sum(len(o.data.polygons) for o in ms if o.type=='MESH'); legche(1024 if prim else 512); bpy.ops.outliner.orphans_purge(do_recursive=True); bpy.ops.wm.save_as_mainfile(filepath=f'{a[0]}/{n}.blend',compress=False); print('ЧЕЛОВЕК',n,len(getattr(P,'keys',[])),round(T1-T0),round(time.time()-T0),'с',np_,flush=True)

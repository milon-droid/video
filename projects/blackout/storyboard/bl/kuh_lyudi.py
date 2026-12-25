# Наши трое за кухонным столом → $S/kuh/<имя>-<свет>.blend. blender -b --python kuh_lyudi.py -- <папка> имя-свет,…  (REAL=1 — настоящие)
import sys,os,math; HD=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HD,HD+'/../p4v43/src']
import bpy; from mathutils import Vector,Matrix; import world as w; import tipazhi as TP; from lyudi import *; import persona as PE
N=[('thigh_l',(.14,-1,.02)),('thigh_r',(-.14,-1,.02)),('calf_l',(.04,.12,-1)),('calf_r',(-.05,.05,-1)),('foot_l',(.08,-1,-.35)),('foot_r',(-.08,-1,-.35))]
L=lambda u,l,h,r=0: [('upperarm_l',u),('lowerarm_l',l),('hand_l',h,r)]
Rr=lambda u,l,h,r=0: [('upperarm_r',u),('lowerarm_r',l),('hand_r',h,r)]
STOL=L((.30,-.62,-.66),(-.55,-.85,.06),(-.6,-.8,-.05)),Rr((-.30,-.62,-.66),(.55,-.85,.06),(.6,-.8,-.05))
POZY={ # (мимика, руки, корпус/голова, кулаки)
 'alik-1':('rech',L((.35,-.70,-.55),(-.15,-.80,.62),(-.1,-.6,.8),-50)+STOL[1],[('spine_02','X',8),('head','Z',18),('head','X',-3)],{'l':.35,'r':.4}),
 'beka-1':({'mouth-corner-puller':.35,'eyebrows-left-inner-up':.4,'eyebrows-right-inner-up':.4},STOL[0]+STOL[1],[('spine_02','X',7),('head','Z',-14),('head','Y',4)],{'l':.35,'r':.35}),
 'dias-1':('zlost',STOL[0]+Rr((-.34,-.75,-.50),(.42,-.02,.95),(.3,.35,.9)),[('spine_02','X',9),('head','Z',-20),('head','Y',-5)],{'l':.4,'r':.85}),
 'alik-0':('strah',STOL[0]+Rr((-.4,-.66,-.55),(.1,-.75,.66),(.1,-.5,.9),40),[('spine_02','X',4),('head','Z',34),('head','X',-8)],{'l':.3,'r':.1}),
 'beka-0':('strah',L((.32,-.70,-.50),(-.42,-.75,.52),(-.3,-.7,.6),-60)+STOL[1],[('spine_02','X',4),('head','Z',-6),('head','X',4)],{'l':.7,'r':.3}),
 'dias-0':('trevoga',STOL[0]+STOL[1],[('spine_02','X',5),('head','Z',-34),('head','X',-7)],{'l':.4,'r':.4})}
if __name__=='__main__':
    a=sys.argv[sys.argv.index('--')+1:]; os.makedirs(a[0],exist_ok=True)
    for q in a[1].split(','):
        n,sv=q.split('-'); mim,A,Rt,K=POZY[q]; w.reset(); r=(TP.sozdat if PE.REAL else TP.nash)(n,poza=dict(rot=Rt,aim=N+A,kulak=K),mim=mim); PE.legche(1024 if not PE.REAL else 2048)
        for o in bpy.data.objects:
            for m in list(getattr(o,'modifiers',[])):
                if m.type=='SUBSURF' and 'hooded' in o.name: o.modifiers.remove(m)
        p=r.pose.bones['pelvis'].head; r.location=(-p.x,-p.y,-p.z); bpy.ops.outliner.orphans_purge(do_recursive=True); bpy.ops.wm.save_as_mainfile(filepath=f'{a[0]}/{q}{"r" if PE.REAL else ""}.blend'); print('ГОТОВ',q,flush=True)

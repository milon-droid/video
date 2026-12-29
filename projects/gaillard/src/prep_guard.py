"""Рыцарь (Castle Guard, pooiloui2, CC BY) → man_guard.blend + man_guard.npz: стойка, веса и суставы для lyudi.py. python3 prep_guard.py <BIG>"""
import bpy,sys,numpy as np
from mathutils import Vector
B=sys.argv[1];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;bpy.ops.import_scene.gltf(filepath=f'{B}/glb/guard.glb')
o=next(x for x in sc.objects if x.type=='MESH' and x.name.startswith('Object_6'));A=next(x for x in sc.objects if x.type=='ARMATURE')
A.animation_data_clear() if A.animation_data else None;A.data.pose_position='REST';bpy.context.view_layer.update()
dg=bpy.context.evaluated_depsgraph_get();m=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);m.transform(o.matrix_world);n=len(m.vertices);P=np.empty(n*3);m.vertices.foreach_get('co',P);P=P.reshape(-1,3)
J={b.name.rsplit('_',1)[0]:np.array(A.matrix_world@b.head_local) for b in A.data.bones};up=J['Head']-J['Hips'];print('вверх',up,'лево',J['LeftArm']-J['RightArm'],P.min(0),P.max(0))
ax=np.array(up)/np.linalg.norm(up);lf=J['LeftArm']-J['RightArm'];lf=lf-ax*(lf@ax);lf/=np.linalg.norm(lf);bk=np.cross(ax,lf);M=np.array([lf,bk,ax]);P=P@M.T;J={k:M@v for k,v in J.items()};s=1.85/(P[:,2].max()-P[:,2].min());c=np.array([J['Hips'][0],J['Hips'][1],P[:,2].min()]);P=(P-c)*s;J={k:(v-c)*s for k,v in J.items()}
mp={'Hips':'root','Spine':'sp','Neck':'hd','Head':'hd'}
def to(b):
    for k,q in (('LeftShoulder','sp'),('RightShoulder','sp'),('LeftArm','shl'),('LeftForeArm','ell'),('LeftHand','ell'),('RightArm','shr'),('RightForeArm','elr'),('RightHand','elr'),('LeftUpLeg','hipl'),('LeftLeg','knl'),('LeftFoot','knl'),('LeftToe','knl'),('RightUpLeg','hipr'),('RightLeg','knr'),('RightFoot','knr'),('RightToe','knr'),('Hips','root'),('Spine','sp'),('Neck','hd'),('Head','hd')):
        if b.startswith(k): return q
    return 'root'
N=['root','sp','hd','shl','ell','hipl','knl','shr','elr','hipr','knr'];G={g.index:N.index(to(g.name)) for g in o.vertex_groups};W=np.zeros((n,11))
for v in m.vertices:
    for g in v.groups: W[v.index,G[g.group]]+=g.weight
W/=np.maximum(W.sum(1,keepdims=True),1e-6);m.vertices.foreach_set('co',P.ravel());m.vertex_groups if False else None;q=bpy.data.objects.new('guard',m);bpy.data.libraries.write(f'{B}/glb/man_guard.blend',{q},fake_user=True)
K=dict(root='Hips',sp='Spine',hd='Neck',shl='LeftArm',ell='LeftForeArm',hipl='LeftUpLeg',knl='LeftLeg',shr='RightArm',elr='RightForeArm',hipr='RightUpLeg',knr='RightLeg');np.savez(f'{B}/glb/man_guard.npz',W=W,J=np.array([J[K[k]] for k in N]),hand=np.array([J['LeftHand'],J['RightHand']]));print({k:J[K[k]].round(2).tolist() for k in N},P.min(0).round(2),P.max(0).round(2))

import sys,os,time; HD=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HD); import bpy; from tipazhi import *; import render as R
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
a=sys.argv[sys.argv.index('--')+1:]; out=a[0]; R.studio(); L=[]
for i,n in enumerate(a[1].split(',')):
    try: r=nash(n[:-1]) if n[-1]=='N' else sozdat(n); r.location.x=i*20; L.append((n,r))
    except Exception as e: import traceback; traceback.print_exc()
bpy.context.view_layer.update()
for n,r in L:
    x=r.location.x
    for o in bpy.data.objects:
        if o.type=='LIGHT' or o.name=='pol': o['x0']=o.get('x0',o.location.x); o.location.x=o['x0']+x
    h=(r.matrix_world@r.pose.bones['head'].head).z+.10; bpy.context.scene.camera and setattr(bpy.context.scene.camera.data.dof,'use_dof',False)
    if 'l' in a[2]: R.cam((x+.30,-1.5,h+.03),(x,-.03,h-.05),70,5.6); R.shot(f'{out}/{n}-l.png',400,480,int(a[3]))
    if 't' in a[2]: R.cam((x+.9,-4.2,1.15),(x,0,h/2+.08),46); R.shot(f'{out}/{n}-t.png',260,480,int(a[3])//2)
    print('OK',n)

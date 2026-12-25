import sys,os; HD=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HD,HD+'/../p4v43/src']; import bpy; from mathutils import Vector; import world as w; import render as R
w.reset(); S=os.environ['S']; a=sys.argv[sys.argv.index('--')+1:]; R.world((.55,.62,.8),.6); R.area((-2.5,-4,3.6),(0,0,1.3),160,1.4); R.area((3,2,3),(0,0,1.4),120,1); fr=int(a[1])
for i,n in enumerate(a[0].split(',')):
    with bpy.data.libraries.load(f'{S}/pers/{n}.blend') as (x,b): b.objects=x.objects
    for o in b.objects: w.link(o)
    r=next(o for o in b.objects if o.type=='ARMATURE'); bpy.context.scene.frame_set(fr); h=r.matrix_world@r.pose.bones['head'].head; f=(r.matrix_world.to_3x3()@r.pose.bones['head'].matrix.to_3x3()@Vector((0,0,1))).normalized(); e=w.link(bpy.data.objects.new('e',None)); f.z=0; f.normalize(); q=Vector((-f.y,f.x,0))
    l=w.lamp('AREA',h+f*2+q*1.2+Vector((0,0,.8)),h,60,(1,.95,.9),1.)
    R.cam(h+f*1.5+q*.35+Vector((0,0,.12)),h+Vector((0,0,.06)),50); R.shot(f'{S}/l/{n}-l.png',360,420,8,b=3); c=h-Vector((0,0,.62)); R.cam(c+f*4.2+q*1.,c,40); R.shot(f'{S}/l/{n}-t.png',300,420,6,b=3)
    for o in b.objects: bpy.data.objects.remove(o)
    bpy.data.objects.remove(l); print('снято',n,flush=True)

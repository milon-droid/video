import bpy,sys,math,numpy as np
B=sys.argv[1];out=sys.argv[2];bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;X=[]
for i,n in enumerate(sys.argv[3:]):
    b=set(sc.objects);bpy.ops.import_scene.gltf(filepath=f'{B}/glb/{n}.glb');ms=[o for o in sc.objects if o not in b and o.type=='MESH'];bpy.context.view_layer.update()
    for o in ms: M=o.matrix_world.copy();o.parent=None;o.data=o.data.copy();o.data.transform(M);o.matrix_world.identity()
    for q in bpy.data.objects:q.select_set(q in ms)
    bpy.context.view_layer.objects.active=ms[0];len(ms)>1 and bpy.ops.object.join();o=ms[0];me=o.data;P=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',P);P=P.reshape(-1,3);lo,hi=P.min(0),P.max(0);print(n,'poly',len(me.polygons),(hi-lo).round(2),[(m.name) for m in me.materials]);s=1/(hi[2]-lo[2]);P=(P-[(lo[0]+hi[0])/2,(lo[1]+hi[1])/2,lo[2]])*s;me.vertices.foreach_set('co',P.ravel());me.name='tr_'+n;X.append(me)
    q=bpy.data.objects.new('v',me);sc.collection.objects.link(q);q.location=(i*1.3,0,0)
    for z in [z for z in sc.objects if z not in b and z is not q]: z.hide_render=True
bpy.data.libraries.write(f'{B}/glb/trees.blend',set(X),fake_user=True)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.7,.8,1,1);L=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN'));L.data.energy=4;L.rotation_euler=(.8,.3,.5);sc.collection.objects.link(L)
c=bpy.data.cameras.new('c');c.type='ORTHO';k=len(X);c.ortho_scale=1.35*k;C=bpy.data.objects.new('c',c);sc.collection.objects.link(C);C.location=(.65*(k-1),-9,.55);C.rotation_euler=(math.pi/2,0,0);sc.camera=C
r=sc.render;r.engine='CYCLES';sc.cycles.samples=8;sc.cycles.use_denoising=True;sc.cycles.transparent_max_bounces=20;r.resolution_x=380*k;r.resolution_y=340;r.filepath=out;bpy.ops.render.render(write_still=True)

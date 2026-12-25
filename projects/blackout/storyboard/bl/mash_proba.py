import sys,os; HD=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[HD,HD+'/../p4v43/src']; import bpy; import world as w; import render as R; from mathutils import Vector
w.reset(); S=os.environ['S']; R.world((.6,.65,.75),1.); R.area((-6,-6,8),(0,0,0),900,5)
for i,k in enumerate(sys.argv[sys.argv.index('--')+1].split(',')):
    try: d,dm=w.model('c_'+k if k!='nexia' else k)
    except Exception as e: print('НЕТ',k,e); continue
    o=w.put(d,0,0); l=max(dm); s=4.6/l; o.scale=(s,)*3; print('==',k,[round(x*s,2) for x in dm],len(d.polygons),[m.name[:16] for m in d.materials if m][:40]); bpy.context.view_layer.update()
    R.cam((4.6,-6.6,3.2),(0,0,.6),38); R.shot(f'{S}/c-{k}.png',330,230,6,b=3); o.location.x=500

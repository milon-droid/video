import sys,os,time; HD=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HD); import bpy; from lyudi import *
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
t=time.time(); r=chelovek('Alik',vol=('#4a2c1c','kudri',{}),vc='#3a2418',glaza='green',odezhda=[('toigo_basic_tucked_t-shirt',tkan('t','#2f4a63')),('elvs_male_shirt_untucked_bd1',tkan('s','#b4552a',kind='клетка')),('punkduck_male_classic_jeans',None),('punkduck_running_shoes_01',None)],poza=STOIT); print('T',time.time()-t,r.dimensions, [b.name for b in r.data.bones])
import render as R; R.studio(); S=os.environ['S']; R.cam((0,-2.1,1.55),(0,0,1.52),70); R.shot(S+'/p1.png',500,640,40); R.cam((.9,-3.6,1.2),(0,0,.92),50); R.shot(S+'/p2.png',420,640,24)

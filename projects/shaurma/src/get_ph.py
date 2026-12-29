import json,urllib.request as U,os,sys
from concurrent.futures import ThreadPoolExecutor as P
R='/tmp/claude-0/s/470318469109/scratchpad/ph/'
g=lambda u:U.urlopen(U.Request(u,headers={'User-Agent':'video-research/1.0'}),timeout=40).read()
def sv(u,p):
    os.makedirs(os.path.dirname(p),exist_ok=True)
    if not os.path.exists(p):open(p,'wb').write(g(u))
def model(a):
    try:
        f=json.loads(g('https://api.polyhaven.com/files/'+a))['gltf']['1k']['gltf'];sv(f['url'],R+a+'/a.gltf');[sv(v['url'],R+a+'/'+k) for k,v in f['include'].items()];return a+' ok'
    except Exception as e:return a+' '+str(e)
def tex(a):
    try:
        f=json.loads(g('https://api.polyhaven.com/files/'+a))
        for k,n in (('Diffuse','c'),('nor_gl','n'),('Rough','r')):sv(f[k]['1k']['jpg']['url'],R+a+f'/{n}.jpg')
        return a+' ok'
    except Exception as e:return a+' '+str(e)
def hdr(a):
    f=json.loads(g('https://api.polyhaven.com/files/'+a))['hdri']['2k']['hdr'];sv(f['url'],R+a+'.hdr');return a+' ok'
with P(8) as e:
    r=[e.submit(model,a) for a in 'korean_fire_extinguisher_01 yellow_onion mounted_fluorescent_lights machete metal_stool_01 cardboard_box_01 plastic_crate_01 WetFloorSign_01 wooden_cutting_board exterior_aircon_unit street_lamp_01 propane_tank trashbag russian_food_cans_01 pot_enamel_01 street_rat multi_cleaner_5_litre'.split()]+[e.submit(tex,a) for a in 'blue_floor_tiles_01 dirty_carpet metal_plate_02 snow_02 asphalt_snow brown_floor_tiles'.split()]+[e.submit(hdr,a) for a in ('snowy_park_01','moonless_golf','dikhololo_night','kloppenheim_02')]
    for x in r:
        try:print(x.result())
        except Exception as z:print(z)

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
    r=[e.submit(model,a) for a in 'rubber_duck_toy alarm_clock_01 painted_wooden_nightstand wooden_bookshelf_worn ArmChair_01 mid_century_lounge_chair WoodenChair_01 hanging_picture_frame_01 hanging_picture_frame_02 hanging_picture_frame_03 potted_plant_01 potted_plant_02 potted_plant_04 desk_lamp_arm_01 gamepad boombox Ukulele_01 cardboard_box_01 metal_office_desk classic_laptop book_encyclopedia_set_01 vintage_cabinet_01 painted_wooden_cabinet throw_pillows_01 football modern_ceiling_lamp_01'.split()]+[e.submit(tex,a) for a in 'laminate_floor_02 wood_floor herringbone_parquet painted_plaster_wall yellow_plaster plastered_wall_04 poly_wool_herringbone knitted_fleece cotton_jersey rough_linen waffle_pique_cotton denim_fabric quatrefoil_jacquard_fabric dirty_carpet white_planks_clean wool_boucle'.split()]
    for x in r:print(x.result())

import json,urllib.request,os,sys
from concurrent.futures import ThreadPoolExecutor
def get(u,j=False):
    r=urllib.request.Request(u,headers={'User-Agent':'storyboard/1.0'}); d=urllib.request.urlopen(r,timeout=120).read(); return json.loads(d) if j else d
def save(u,p):
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p) or '.',exist_ok=True); open(p,'wb').write(get(u))
tex={'asphalt_02':'4k','asphalt_04':'4k','worn_asphalt':'4k','pavement_03':'2k','yellow_plaster_02':'2k','worn_plaster_wall':'2k','grey_plaster_03':'2k','precast_concrete_wall':'2k','rusty_painted_metal':'2k','leather_red_02':'2k','dry_decay_leaves':'2k','concrete_pavement':'2k','bark_brown_02':'1k','fabric_leather_02':'2k'}
hdr=['qwantani_night_puresky','rogland_clear_night','kloppenheim_02_puresky','qwantani_moonrise_puresky']
mod=['covered_car','street_lamp_01','street_lamp_02','metal_trash_can','water_manhole_cover','trashbag','painted_wooden_bench','concrete_road_barrier','shrub_03','rusted_wheel_rim_01','old_tyre','utility_box_01','modular_electricity_poles']
jobs=[]
for t,r in tex.items():
    try: f=get('https://api.polyhaven.com/files/'+t,1)
    except Exception as e: print(t,e); continue
    for k in ('Diffuse','Rough','nor_gl','Displacement'):
        if k in f: jobs.append((f[k][r]['jpg']['url'],f'tex/{t}/{k}.jpg'))
for h in hdr:
    f=get('https://api.polyhaven.com/files/'+h,1); jobs.append((f['hdri']['4k']['hdr']['url'],f'hdr/{h}.hdr'))
for m in mod:
    try: f=get('https://api.polyhaven.com/files/'+m,1)['blend']['2k']['blend']
    except Exception as e: print(m,e); continue
    jobs.append((f['url'],f'mod/{m}/{m}.blend'))
    for p,x in f['include'].items(): jobs.append((x['url'],f'mod/{m}/{p}'))
def j(a):
    try: save(*a)
    except Exception as e: print(a[1],e)
list(ThreadPoolExecutor(8).map(j,jobs)); print(len(jobs))

# мебель и материалы для квартиры (Poly Haven, CC0) → /opt/ph
import json,urllib.request,os
from concurrent.futures import ThreadPoolExecutor
os.chdir('/opt/ph')
def get(u,j=False): d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'storyboard/1.0'}),timeout=120).read(); return json.loads(d) if j else d
def save(a):
    u,p=a
    if os.path.exists(p): return
    os.makedirs(os.path.dirname(p),exist_ok=True); open(p,'wb').write(get(u))
MOD='electric_stove dining_chair_02 painted_wooden_chair_01 wall_clock television_02 Television_01 vintage_electric_kettle tea_set_01 modern_ceiling_lamp_01 potted_plant_01 potted_plant_04 pot_enamel_01 wooden_cutting_board brass_pan_01 wicker_basket_01 throw_pillows_01 bananas food_apple_01 painted_wooden_cabinet hanging_picture_frame_01 fancy_picture_frame_01 plastic_container lemon vintage_microwave metal_office_desk classic_laptop WoodenTable_01 wooden_table_02 ceramic_vase_01 wooden_spoon jug_01 multi_cleaner_bottle plastic_broom book_encyclopedia_set_01 desk_lamp_arm_01 Chandelier_03 carved_wooden_plate wooden_bowl_01 modern_wooden_cabinet long_life_food boombox'.split()
TEX='herringbone_parquet diagonal_parquet floor_tiles_06 white_plaster_02 beige_wall_001 caban wood_table_001 curly_teddy_natural dirty_carpet long_white_tiles bi_stretch painted_concrete red_sandstone_wall castle_brick_02_red corrugated_iron_02 white_plaster_rough_01 granite_tile rough_linen grass_path_2 snow_02 rock_face_03'.split()
jobs=[]
def m(k):
    try:
        f=get('https://api.polyhaven.com/files/'+k,1)['blend']['1k']['blend']; r=[(f['url'],f'mod/{k}/{k}.blend')]+[(x['url'],f'mod/{k}/{p}') for p,x in f['include'].items()]; return r
    except Exception as e: print('мод',k,e); return []
def t(k):
    try: f=get('https://api.polyhaven.com/files/'+k,1); return [(f[q]['2k']['jpg']['url'],f'tex/{k}/{q}.jpg') for q in('Diffuse','Rough','Displacement') if q in f]
    except Exception as e: print('текс',k,e); return []
with ThreadPoolExecutor(8) as p:
    for r in list(p.map(m,MOD))+list(p.map(t,TEX)): jobs+=r
    for _ in p.map(lambda a: (lambda: save(a))() ,jobs): pass
print('готово',len(jobs))

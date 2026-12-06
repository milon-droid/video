#!/usr/bin/env python3
# OSM (.osm XML) → сцена для движка мира (src/s2/world): метры, x — восток, z — север, центр в точке (lat0, lon0).
# python3 -I scripts/osm2scene.py ../osm/abay-baitursynov.osm src/s2/world/abay.json 43.24104 76.92737 [радиус_м]
# Бренды не берём: магазины → общие вывески по типу (АПТЕКА, ПРОДУКТЫ…). Лицензия данных ODbL: «© OpenStreetMap contributors».
import sys, json, math, xml.etree.ElementTree as ET
src, dst, lat0, lon0 = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]); R = float(sys.argv[5]) if len(sys.argv) > 5 else 380
root = ET.parse(src).getroot()
kx, ky = 111320 * math.cos(math.radians(lat0)), 110540
N, NT = {}, {}
for n in root.findall('node'):
    i = n.get('id'); N[i] = ((float(n.get('lon')) - lon0) * kx, (float(n.get('lat')) - lat0) * ky)
    t = {x.get('k'): x.get('v') for x in n.findall('tag')}
    if t: NT[i] = t
WAYS = {}
for w in root.findall('way'):
    WAYS[w.get('id')] = ([x.get('ref') for x in w.findall('nd')], {x.get('k'): x.get('v') for x in w.findall('tag')})
r1 = lambda v: round(v, 1)
def pts(nd): return [[r1(N[i][0]), r1(N[i][1])] for i in nd if i in N]
def near(p, pad=0): return math.hypot(p[0], p[1]) < R + pad
def anynear(ps, pad=60): return any(near(p, pad) for p in ps)
def area(ps): return sum(ps[i - 1][0] * ps[i][1] - ps[i][0] * ps[i - 1][1] for i in range(len(ps))) / 2  # >0 — против часовой
LANE = 3.4
out = dict(origin=[lat0, lon0], radius=R, buildings=[], roads=[], paths=[], crossings=[], grass=[], ditches=[], trees=[], lamps=[], signals=[], stops=[],
           metro=[], shops=[], benches=[], fences=[])
# мультиполигоны-здания (outer)
for rel in root.findall('relation'):
    t = {x.get('k'): x.get('v') for x in rel.findall('tag')}
    if 'building' in t:
        for m in rel.findall('member'):
            if m.get('type') == 'way' and m.get('role') == 'outer' and m.get('ref') in WAYS:
                nd, tg = WAYS[m.get('ref')]; WAYS[m.get('ref')] = (nd, {**t, **tg})
for wid, (nd, t) in WAYS.items():
    ps = pts(nd)
    if len(ps) < 2 or not anynear(ps): continue
    if 'building' in t and len(ps) >= 4:
        ps = ps[:-1] if ps[0] == ps[-1] else ps
        if area(ps) < 0: ps = ps[::-1]  # против часовой (x восток, z север)
        lv = t.get('building:levels'); kind = t['building']
        lv = int(float(lv)) if lv and lv.replace('.', '').isdigit() else (4 if kind in ('apartments', 'university', 'yes') else 1 if kind in ('garages', 'garage', 'roof', 'kiosk') else 2)
        h = float(t['height']) if t.get('height', '').replace('.', '').isdigit() else lv * (3.3 if kind == 'apartments' and lv <= 5 else 3.0)
        out['buildings'].append(dict(id=wid, p=ps, lv=lv, h=r1(h), kind=kind, roof=kind == 'roof', name=t.get('name', ''), street=t.get('addr:street', ''), num=t.get('addr:housenumber', '')))
    elif t.get('highway') in ('primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service'):
        hw = t['highway']; lanes = t.get('lanes'); lanes = int(lanes) if lanes and lanes.isdigit() else {'primary': 4, 'secondary': 4, 'tertiary': 2}.get(hw, 2 if hw != 'service' else 1)
        w = float(t['width']) if t.get('width', '').replace('.', '').isdigit() else lanes * LANE + (0 if hw != 'service' else 1.5)
        out['roads'].append(dict(p=ps, w=r1(w), lanes=lanes, kind=hw, oneway=t.get('oneway') == 'yes', name=t.get('name', '')))
    elif t.get('highway') in ('footway', 'pedestrian', 'cycleway', 'steps', 'path'):
        if t.get('footway') == 'crossing' or t.get('cycleway') == 'crossing': out['crossings'].append(dict(p=ps))
        else: out['paths'].append(dict(p=ps, kind=t['highway'], side=t.get('footway') == 'sidewalk'))
    elif t.get('landuse') in ('grass', 'forest') or t.get('natural') in ('wood', 'scrub') or t.get('leisure') in ('park', 'garden', 'playground', 'pitch'):
        if len(ps) >= 3: out['grass'].append(dict(p=ps, wood=t.get('landuse') == 'forest' or t.get('natural') == 'wood', kind=t.get('leisure', t.get('landuse', t.get('natural')))))
    elif t.get('waterway') in ('ditch', 'drain', 'canal', 'stream'): out['ditches'].append(dict(p=ps))
    elif t.get('natural') == 'tree_row':  # аллея вдоль арыка → деревья через 7 м
        for a, b in zip(ps, ps[1:]):
            L = math.hypot(b[0] - a[0], b[1] - a[1])
            for k in range(int(L // 7) + 1):
                f = k * 7 / L if L else 0; out['trees'].append([r1(a[0] + (b[0] - a[0]) * f), r1(a[1] + (b[1] - a[1]) * f)])
    elif t.get('barrier') in ('fence', 'wall'): out['fences'].append(dict(p=ps))
SHOP = {'pharmacy': 'АПТЕКА', 'convenience': 'ПРОДУКТЫ', 'supermarket': 'СУПЕРМАРКЕТ', 'cafe': 'КОФЕ', 'fast_food': 'ФАСТФУД', 'restaurant': 'РЕСТОРАН',
        'bank': 'БАНК', 'atm': 'БАНКОМАТ', 'clothes': 'ОДЕЖДА', 'shoes': 'ОБУВЬ', 'hairdresser': 'САЛОН', 'beauty': 'САЛОН КРАСОТЫ', 'dentist': 'СТОМАТОЛОГИЯ',
        'bakery': 'ПЕКАРНЯ', 'mobile_phone': 'САЛОН СВЯЗИ', 'florist': 'ЦВЕТЫ', 'bureau_de_change': 'ОБМЕН', 'clinic': 'КЛИНИКА'}
for i, t in NT.items():
    p = N[i]
    if not near(p, 40): continue
    P = [r1(p[0]), r1(p[1])]
    if t.get('natural') == 'tree': out['trees'].append(P)
    elif t.get('highway') == 'street_lamp': out['lamps'].append(P)
    elif t.get('highway') == 'traffic_signals': out['signals'].append(P)
    elif t.get('highway') == 'bus_stop': out['stops'].append(P)
    elif t.get('railway') == 'subway_entrance': out['metro'].append(P)
    elif t.get('amenity') == 'bench': out['benches'].append(P)
    k = t.get('shop') or t.get('amenity')
    if k in SHOP: out['shops'].append(dict(p=P, t=SHOP[k], k=k))
for k in out:
    if isinstance(out[k], list): print(k, len(out[k]))
json.dump(out, open(dst, 'w'), ensure_ascii=False, separators=(',', ':'))

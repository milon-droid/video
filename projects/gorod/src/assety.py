"""Скачать всё для серии 1: python3 assety.py <BIG>. Материалы и небо Poly Haven (CC0), карта Sentinel-2 cloudless 2016 by EOX (CC BY 4.0), рельеф AWS Terrain Tiles."""
import sys, os, json, math, io, time, urllib.request as U
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
import numpy as np
B = sys.argv[1]
def G(u):
    for k in range(5):
        try: return U.urlopen(U.Request(u, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
        except Exception as e: err = e; time.sleep(1.5 * (k + 1))
    raise err
def hdr(n, q='2k'):
    f = f'{B}/ph/{n}.hdr'; os.path.exists(f) or open(f, 'wb').write(G(f'https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/{q}/{n}_{q}.hdr')); return n
def texs(n):
    d = json.loads(G(f'https://api.polyhaven.com/files/{n}'))
    for k, q in (('d', 'Diffuse'), ('n', 'nor_gl')):
        f = f'{B}/ph/{n}_{k}.jpg'; os.path.exists(f) or open(f, 'wb').write(G(d[q]['2k']['jpg']['url']))
    return n
def xy(lon, lat, z): n = 2 ** z; r = math.radians(lat); return (lon + 180) / 360 * n, (1 - math.asinh(math.tan(r)) / math.pi) / 2 * n
def karta(n, lo0, la0, lo1, la1, z, kind='s2'):              # кусок карты; рамка в долях тайла пишется рядом
    f = f'{B}/geo/{n}.' + ('jpg' if kind == 's2' else 'npy')
    if os.path.exists(f): return n
    x0, y0 = map(math.floor, xy(lo0, la1, z)); x1, y1 = map(math.floor, xy(lo1, la0, z)); W, H = x1 - x0 + 1, y1 - y0 + 1; im = Image.new('RGB', (W * 256, H * 256))
    def t(q): x, y = q; u = f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg' if kind == 's2' else f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'; return q, Image.open(io.BytesIO(G(u))).convert('RGB')
    with ThreadPoolExecutor(8) as P:
        for (x, y), i in P.map(t, [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]): im.paste(i, ((x - x0) * 256, (y - y0) * 256))
    if kind == 's2': im.save(f, quality=93)
    else: a = np.asarray(im, float); np.save(f, (a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768).astype('f4'))
    json.dump([x0 / 2 ** z, y0 / 2 ** z, (x1 + 1) / 2 ** z, (y1 + 1) / 2 ** z], open(f'{B}/geo/{n}.json', 'w')); return f'{n} {W}x{H}'
J = [lambda n=n: hdr(n) for n in ('kloofendal_48d_partly_cloudy_puresky', 'kloofendal_43d_clear_puresky', 'goegap', 'qwantani_sunset_puresky')] + [lambda n=n: texs(n) for n in ('leafy_grass', 'oak_veneer_01', 'aerial_sand', 'coast_sand_01', 'dry_ground_rocks', 'gravelly_sand', 'red_brick_03')]
J += [lambda a=a: karta(*a) for a in (('afr', 18, 8, 46, 36, 6), ('tri', 31.5, 20.3, 38, 24, 9), ('bir', 33.1, 21.65, 34.25, 22.1, 13), ('cuba', -86, 18.5, -73, 25, 8), ('livan', 34.3, 32.6, 37.3, 35, 10), ('ukr', 21, 44, 41, 53, 7), ('mir', -179.9, -60, 179.9, 75, 3),
    ('tri_h', 31.5, 20.3, 38, 24, 8, 'h'), ('bir_h', 33.1, 21.65, 34.25, 22.1, 12, 'h'))]
def go(f):
    try: return f()
    except Exception as e: return 'ОШИБКА ' + repr(e)[:150]
with ThreadPoolExecutor(4) as P: [print(r, flush=True) for r in P.map(go, J)]

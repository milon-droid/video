"""Поиск 3D-моделей и примеров по слову: лист картинок + список.
python3 -I find3d.py "yurt" <лист.jpg> [--all]     --all: и те, что только посмотреть (реф), иначе лишь скачиваемые без входа
python3 -I find3d.py get <uid> <файл.glb>          скачать (Objaverse); автора и лицензию печатает — в подпись к ролику"""
import sys, os, json, gzip, io, urllib.request as U, urllib.parse as Q
from concurrent.futures import ThreadPoolExecutor as P
from PIL import Image, ImageDraw, ImageFont
HF = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'; IDX = os.path.expanduser('~/.cache/objaverse-paths.json.gz'); ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
get = lambda u: U.urlopen(U.Request(u, headers={'User-Agent': 'video-research/1.0'}), timeout=60).read()
def index():
    if not os.path.exists(IDX): os.makedirs(os.path.dirname(IDX), exist_ok=True); b = get(HF + 'object-paths.json.gz'); open(IDX, 'wb').write(b)
    return json.load(gzip.open(IDX))
def main(a):
    idx = index()
    if a[0] == 'get':
        x = json.loads(get('https://api.sketchfab.com/v3/models/' + a[1])); open(a[2], 'wb').write(get(HF + idx[a[1]])); print(f"{x['name']} — {x['user']['displayName']}, {(x.get('license') or {}).get('label')}, {x['viewerUrl']}, {os.path.getsize(a[2]) / 1e6:.1f} МБ"); return
    al = '--all' in a; r = []; p = dict(type='models', q=a[0], count=24)
    if not al: p['downloadable'] = 'true'
    u = 'https://api.sketchfab.com/v3/search?' + Q.urlencode(p)
    for _ in range(3):
        j = json.loads(get(u)); r += j['results']; u = j.get('next')
        if not u: break
    r = [x for x in r if al or x['uid'] in idx][:20]
    ph = json.loads(get('https://api.polyhaven.com/assets?t=models')); w = a[0].lower().split(); h = [(k, v) for k, v in ph.items() if any(q in (k + ' ' + ' '.join(v.get('tags', []))).lower() for q in w)][:5]
    def one(x):
        try: t = min(x['thumbnails']['images'], key=lambda i: abs(i['width'] - 400))['url']; im = Image.open(io.BytesIO(get(t))).convert('RGB')
        except Exception: im = Image.new('RGB', (400, 225), '#888')
        return im, x['name'], ('скачать' if x['uid'] in idx else 'только реф') + ' · ' + str((x.get('license') or {}).get('label') or '-').replace('Attribution', 'BY').replace('NonCommercial', 'NC'), x['uid']
    def two(kv):
        try: im = Image.open(io.BytesIO(get(kv[1]['thumbnail_url']))).convert('RGB')
        except Exception: im = Image.new('RGB', (400, 225), '#888')
        return im, kv[0], 'Poly Haven · CC0', kv[0]
    with P(6) as e: S = list(e.map(two, h)) + list(e.map(one, r))
    if not S: print('ничего'); return
    F = lambda s: ImageFont.truetype(next(f for f in (ROOT + '/fonts/Inter.ttf', ROOT + '/fonts/Inter-Regular.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf') if os.path.exists(f)), s)
    C = 5; W, Hh = 330, 262; sh = Image.new('RGB', (C * W, -(-len(S) // C) * Hh), 'white'); d = ImageDraw.Draw(sh)
    for i, (im, n, s, uid) in enumerate(S): x, y = i % C * W, i // C * Hh; im = im.resize((W - 8, round(im.height * (W - 8) / im.width))).crop((0, 0, W - 8, 204)); sh.paste(im, (x + 4, y + 4)); d.text((x + 8, y + 212), n[:36], font=F(16), fill='black'); d.text((x + 8, y + 234), s, font=F(14), fill='#567'); print(uid, '|', n[:50], '|', s)
    sh.save(a[1], quality=88)
main(sys.argv[1:])
